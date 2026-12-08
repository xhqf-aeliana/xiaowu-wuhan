"""Conversation, guide retrieval and optional speech for the reception page."""

from collections import Counter
from datetime import date, datetime, timedelta, timezone
import json
import re
from threading import Lock
from time import monotonic
import unicodedata
from urllib.parse import urlencode, urlsplit
from urllib.request import ProxyHandler, Request, build_opener, urlopen


SHANGHAI = timezone(timedelta(hours=8))
LANGUAGES = {'zh-CN': '简体中文', 'zh-TW': '繁體中文', 'en-US': 'English', 'ja-JP': '日本語', 'ko-KR': '한국어'}
MAX_QUESTION = 600
MAX_TURNS = 8
MAX_REPLY = 3300
FOLLOW_UP = re.compile(r'^\s*(那|这个|这里|这几个|同上|仍然|如果|要是|换成|改成|这样|然后|它|他们|第二天|下雨呢|几点|需要预约|怎么过去|what if|and if|how about)', re.I)
LOCAL_TOPIC = re.compile(r'武汉|wuhan|武昌|wuchang|汉口|hankou|汉阳|hanyang|光谷|江岸|数命|saig|spu', re.I)
WEATHER_REQUEST = re.compile(r'天气|气温|多少度|降水|雨大吗|会下雨|下不下雨|下雨吗|下雪吗|weather|temperature|will it rain', re.I)
PLAN_REQUEST = re.compile(r'安排|规划|行程|路线|半天|两天|三天|itinerary|plan my|schedule', re.I)
SINGLE_STOP = re.compile(r'只(?:想|要|留|选|去|给|推荐|需要|想去)?\s*[一1](?:个|处|站)|(?:just|only) one (?:indoor |outdoor )?(?:place|stop)', re.I)
STOP_LIMIT = re.compile(r'最多\s*([一二两三四1-4])(?:个|处|站)|(?:at most|up to) ([1-4]) (?:places|stops)', re.I)
TRANSIT_REQUEST = re.compile(r'地铁|交通|坐车|怎么(?:走|去|到|过去)|metro|subway|how (?:to|do i) get', re.I)
MAP_REQUEST = re.compile(r'导览图|地图|定位|on the map|show.*map', re.I)
FORECAST_LABEL = {0: '晴', 1: '晴间多云', 2: '多云', 3: '阴', 45: '雾', 48: '雾', 51: '小毛毛雨',
                  53: '毛毛雨', 55: '较强毛毛雨', 61: '小雨', 63: '中雨', 65: '大雨', 66: '冻雨', 67: '冻雨',
                  71: '小雪', 73: '中雪', 75: '大雪', 77: '雪粒', 80: '阵雨', 81: '阵雨', 82: '强阵雨',
                  85: '阵雪', 86: '强阵雪', 95: '雷阵雨', 96: '雷雨伴冰雹', 99: '强雷雨伴冰雹'}
NO_PROXY = build_opener(ProxyHandler({}))


def normalized(text):
    return unicodedata.normalize('NFKC', text).casefold().replace('臺', '台')


def search_terms(text):
    terms = set(re.findall(r'[a-z][a-z0-9]+|\d{2,}', text))
    for block in re.findall(r'[\u3400-\u9fff]+', text):
        terms.update(block[i:i + 2] for i in range(len(block) - 1))
    return terms


def open_endpoint(url, payload=None, token='', timeout=24):
    data = None if payload is None else json.dumps(payload, ensure_ascii=False).encode('utf-8')
    headers = {'Accept': '*/*'}
    if data is not None:
        headers['Content-Type'] = 'application/json; charset=utf-8'
    if token:
        headers['Authorization'] = f'Bearer {token}'
    request = Request(url, data=data, headers=headers)
    if urlsplit(url).hostname in ('127.0.0.1', 'localhost', '::1'):
        return NO_PROXY.open(request, timeout=timeout)
    return urlopen(request, timeout=timeout)


def validate_turn(payload):
    if not isinstance(payload, dict) or not isinstance(payload.get('question'), str):
        raise ValueError('question required')
    question = payload['question'].strip()
    if not 0 < len(question) <= MAX_QUESTION:
        raise ValueError('question length')
    locale = payload.get('locale', 'zh-CN')
    messages = payload.get('history', [])
    if not isinstance(locale, str) or locale not in LANGUAGES or not isinstance(messages, list):
        raise ValueError('invalid conversation')
    history = []
    for item in messages[-MAX_TURNS:]:
        if not isinstance(item, dict) or item.get('role') not in ('user', 'assistant') or not isinstance(item.get('content'), str):
            raise ValueError('invalid conversation message')
        if item['content'].strip():
            history.append({'role': item['role'], 'content': item['content'].strip()[:1300]})
    return question, locale, history


def stop_limit(question):
    if SINGLE_STOP.search(question):
        return 1
    limit = STOP_LIMIT.search(question)
    if not limit:
        return None
    amount = (limit[1] or limit[2]).translate(str.maketrans('一二两三四', '12234'))
    return int(amount)


class GuideKnowledge:
    def __init__(self, path, visits_path=None):
        self.records = json.loads(path.read_text(encoding='utf-8'))
        if visits_path:
            visits = json.loads(visits_path.read_text(encoding='utf-8'))
            for item in self.records:
                visit = visits.get(item.get('place'))
                if not visit or item['title'] != visit['name']:
                    continue
                facts = [f'{label}：{visit[key]}' for key, label in
                         (('tickets', '票务'), ('hours', '开放时间'), ('transit', '交通'), ('address', '地址'))
                         if visit.get(key)]
                if not facts:
                    continue
                sources = visit.get('sources', [])
                item['text'] = '\n'.join(['景点卡核对资料。' + ' · '.join(source['name'] for source in sources),
                                           *facts, item['text']])
                if sources:
                    linked_source = next((source for source in sources if source.get('url')), sources[0])
                    item['source'], item['url'] = linked_source['name'], linked_source.get('url')
        self.entries = []
        self.frequencies = Counter()
        self.places = {}
        for item in self.records:
            keywords = [normalized(word) for word in [item['title'], *item.get('aliases', [])] if len(word) >= 2]
            terms = search_terms(normalized(' '.join([*keywords, item['text']])))
            self.entries.append((item, keywords, terms))
            self.frequencies.update(terms)
            if item.get('place') and item.get('aliases'):
                self.places[item['place']] = item

    def lookup(self, question, earlier):
        q = normalized(question)
        prior = normalized(earlier)
        active = search_terms(q)
        context = search_terms(prior) - active
        follow = bool(FOLLOW_UP.search(q))
        topical = bool(LOCAL_TOPIC.search(q) or follow and LOCAL_TOPIC.search(prior))
        results = []
        for item, aliases, terms in self.entries:
            matches = [word for word in aliases if word in q]
            exact = max((5.5 + min(len(word), 7) * .5 for word in matches), default=0)
            exact += min(len(matches), 4) * .45
            old = max((4 + min(len(word), 6) * .4 for word in aliases if follow and word in prior), default=0)
            fresh_score = sum(1 / self.frequencies[term] ** .37 for term in active & terms)
            context_score = sum(1 / self.frequencies[term] ** .42 for term in context & terms)
            if not item.get('featured') and not matches and fresh_score < (1.7 if topical else 3.05) and not old:
                continue
            score = exact + fresh_score + (old + context_score) * (.53 if follow else 0)
            if item.get('featured') and score > 1.4:
                score += 1.5
            if item.get('feature') == 'saig' and '社区' in q and not re.search(r'saig|比赛|赛事|报名|赛题|线下赛', q):
                score *= .38
            if score >= (1.7 if topical else 2.35):
                results.append((score, item))
        results.sort(key=lambda candidate: candidate[0], reverse=True)
        used = set()
        selected = []
        for _, item in results:
            key = (item['source'], item.get('page')) if not item.get('featured') else (item['title'],)
            if key in used:
                continue
            used.add(key)
            selected.append(item)
            if len(selected) == 5:
                break
        return selected

    def mentioned_places(self, answer):
        text = normalized(answer)
        found = []
        for place_id, place in self.places.items():
            # Use releases' registered place IDs. Approximate topic aliases are for search only.
            labels = [place['title'].split(' · ')[0], *place['aliases'][:2]]
            mentions = []
            for label in labels:
                if len(label) < 2:
                    continue
                for match in re.finditer(re.escape(normalized(label)), text):
                    start = match.start()
                    previous = text[max(0, start - 8):start]
                    following = text[match.end():match.end() + 14]
                    origin = re.search(r'(?:从|出发地(?:是|在)?|住(?:在|的)?)[“「（(* ]*$', previous)
                    transit = re.match(r'(?:地铁)?站(?:[，。,）) ]|下车|上车|出发|换乘|出站|$)', following)
                    excluded = re.search(r'别去|不去|不用去|排除|不建议|避开|排不了', previous)
                    closed = re.match(r'[”」* ：:，,（(]*(?:常规)?(?:周[一二三四五六日])?闭馆', following)
                    if not (origin or transit or excluded or closed):
                        mentions.append(start)
            if mentions:
                found.append((min(mentions), -len(labels[0]), place_id))
        found.sort()
        return [value[2] for value in found]

    def action_cards(self, answer, question):
        ids = self.mentioned_places(answer)
        if MAP_REQUEST.search(question) or (not ids and TRANSIT_REQUEST.search(question)):
            ids = list(dict.fromkeys([*self.mentioned_places(question), *ids]))
        ids = ids[:stop_limit(question) or 4]
        return {'places': ids, 'itinerary': len(ids) > 1 and bool(PLAN_REQUEST.search(question))}


def forecast_day(question, today):
    text = normalized(question)
    explicit = re.search(r'\b\d{4}-\d{2}-\d{2}\b', text)
    if explicit:
        try:
            return date.fromisoformat(explicit[0])
        except ValueError:
            return today
    if '后天' in text:
        return today + timedelta(days=2)
    if '明天' in text or 'tomorrow' in text:
        return today + timedelta(days=1)
    weekday = re.search(r'(下)?(?:星期|礼拜|周)([一二三四五六日天])', text)
    if weekday:
        target = '一二三四五六日日'.find(weekday[2].replace('天', '日'))
        delta = (7 - today.weekday()) + target if weekday[1] else (target - today.weekday()) % 7
        return today + timedelta(days=delta)
    return today


class WuhanForecast:
    def __init__(self):
        self.cache = None
        self.lock = Lock()

    def get(self, question, history):
        q = normalized(question)
        if not WEATHER_REQUEST.search(q):
            return ''
        city = re.compile(r'武汉|武昌|汉口|汉阳|江汉路|光谷|黄鹤楼|黄陂|蔡甸|东西湖|东湖')
        nearby = any(city.search(item['content']) for item in history[-4:])
        implied = re.match(r'^(?:请问)?(?:今天|明天|后天|(?:下)?周[一二三四五六日])?(?:的)?(?:天气|气温|下不下雨|下雨吗|会下雨|会下雪)', q)
        other = re.search(r'[\u4e00-\u9fff]{2,6}(?:市|区)?(?:的)?天气(?:怎么样|如何|预报|会|好)', q)
        if not city.search(q) and not implied and (other or not nearby):
            return ''
        now = datetime.now(SHANGHAI).date()
        day = forecast_day(q, now)
        if not 0 <= (day - now).days < 7:
            return '武汉天气接口只提供未来七天。用户问到的日期超出可查范围。'
        with self.lock:
            if not self.cache or monotonic() - self.cache[0] > 900:
                query = urlencode({'latitude': 30.59, 'longitude': 114.30, 'timezone': 'Asia/Shanghai',
                    'daily': 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
                    'forecast_days': 7})
                try:
                    with open_endpoint(f'https://api.open-meteo.com/v1/forecast?{query}', timeout=5) as upstream:
                        daily = json.load(upstream)['daily']
                except (OSError, ValueError, KeyError, TypeError):
                    return '本次没有取到武汉实时预报。可给出出游备选，勿编造气温、降水概率或天气。'
                self.cache = monotonic(), daily
            daily = self.cache[1]
        index = (day - now).days
        if index >= len(daily.get('time', [])) or daily['time'][index] != day.isoformat():
            return '该日没有可用的武汉天气数据。'
        code = daily['weather_code'][index]
        return (f'Open-Meteo 武汉预报 {day.isoformat()}，{FORECAST_LABEL.get(code, "天气类型未给出")}，'
                f'{daily["temperature_2m_min"][index]} 至 {daily["temperature_2m_max"][index]}℃，'
                f'最高降水概率 {daily["precipitation_probability_max"][index]}%。这是预报，可能更新。')


class ReceptionChat:
    def __init__(self, knowledge, base_url='', model='', token='', tts_url=''):
        self.knowledge = knowledge
        self.base_url = base_url.rstrip('/')
        self.model = model or 'xiaowu-local'
        self.token = token
        self.tts_url = tts_url
        self.forecast = WuhanForecast()

    def start_reply(self, question, locale, history):
        earlier = '\n'.join([item['content'] for item in history if item['role'] == 'user'][-3:])
        notes = self.knowledge.lookup(question, earlier)
        limit = stop_limit(question)
        is_transit = bool(TRANSIT_REQUEST.search(question))
        transit = [item['transit'] for item in notes if item.get('transit')
                   and item['transit']['origin'] in f'{question} {earlier}']
        if limit == 1 and is_transit and transit and notes[0].get('transit') == transit[0]:
            place_id = notes[0]['place']
            notes = [item for item in notes if item.get('place') == place_id]
        weather = self.forecast.get(question, history)
        notes_text = '\n'.join(f'{item["title"]}（{item["source"]}）：{item["text"]}' for item in notes)
        today = datetime.now(SHANGHAI).strftime('%Y-%m-%d')
        role = '你是小武，负责城市接待。'
        if notes or weather or LOCAL_TOPIC.search(question):
            role += '你熟悉武汉旅行与数命 SPU。'
        guidance = role + (
            '像朋友一样直接聊天。'
            '直接接着最后一句答，沿用之前仍适用的日期、出发地、人数和体力要求。'
            '用户删减或更改了要求就直接改；要求一个地方就只给一个。日常问题自然回答，不牵扯无关的武汉内容。'
            '用短句，先给可执行的建议和交通，再按需补一两句理由。避免机械欢迎语、每次都反问、套话、重复整段问题。'
            '默认只答一两段，复杂路线可以分天。用纯文本短段落，不用加粗标记、引用序号或虚构链接。'
            '本地景点、开放与赛事以参考资料为准。同一景点优先使用标注“景点卡核对资料”的票务、开放和交通信息，别把相邻馆的时间混在一起。'
            '只有资料有明确数字才给具体的步行距离、用时、票价或开放时间。未核实的入口、路况和场馆设施不要猜。'
            '下雨的假设不等于真实天气。'
            '问交通就直接回答交通。导览跳转和地点卡由页面处理，回答里不要声称已打开、已提供链接或完成预约。'
            '武汉以外的普通知识用自己的知识回答；遇到无法核验的实时数据给出查询方向。'
            f'今天是北京时间 {today}。优先用用户本轮提问的语言，界面语言是{LANGUAGES[locale]}。'
        )
        if limit == 1:
            guidance += (
                '本轮只给一个去处。全文只提这一个目的地，省去其他景点和备选。'
            )
        elif limit:
            guidance += f'本轮最多推荐{limit}个目的地。把备选也计入这个数量。'
        if is_transit:
            guidance += '问怎么过去时，写出在哪一站上车、坐哪条线、在哪一站下车。没有出发地时可以只说到达站。'
        evidence = '\n\n以下资料供核对，仅在与问题相关时使用。\n' + notes_text if notes_text else ''
        if weather:
            evidence += f'\n天气资料：{weather}'
        if notes:
            evidence += (
                '\n回答交通时优先写可核实的线路、站名和地址。出站后可以说“按地址导航”，'
                '不要估算走几分钟、距离几米、打车需要多久，也不要沿用你先前回答里的估算。'
                '场馆服务只说资料列出的项目。'
            )
        if transit:
            route = transit[0]
            evidence += (
                f'\n交通核对记录：从{route["origin"]}去{route["destination"]}，'
                f'在{route["start"]}上车，乘{route["line"]}，在{route["end"]}下车。'
                '如果推荐这条地铁走法，直接使用核对过的起止站。'
            )
        messages = [{'role': 'system', 'content': guidance + evidence}, *history, {'role': 'user', 'content': question}]
        response = open_endpoint(f'{self.base_url}/chat/completions', {'model': self.model, 'messages': messages,
            'stream': True, 'max_tokens': 650, 'temperature': .27, 'top_p': .9}, self.token, timeout=80)
        return response, notes, weather

    def links(self, text, question, notes, weather):
        cards = self.knowledge.action_cards(text, question)
        seen = set()
        sources = []
        forecast_source = weather.startswith('Open-Meteo')
        for item in notes:
            if forecast_source and not cards['places'] and not item.get('feature'):
                continue
            if item.get('place') and item['place'] not in cards['places'] and cards['places']:
                continue
            name = item['source']
            if name in seen:
                continue
            sources.append({'name': name, 'page': item.get('page'), 'url': item.get('url')})
            seen.add(name)
            if len(sources) == 2:
                break
        if forecast_source:
            sources.append({'name': 'Open-Meteo 武汉天气预报', 'url': 'https://open-meteo.com/en/docs'})
        feature = next((item.get('feature') for item in notes[:2] if item.get('feature')), None)
        return {**cards, 'feature': feature, 'sources': sources, 'voice': bool(self.tts_url)}

    def speak(self, text):
        spoken = text.replace('黎黄陂', '黎黄皮')
        with open_endpoint(self.tts_url, {'model': 'guide', 'input': spoken, 'language': 'Chinese',
             'response_format': 'wav', 'options': {'speaker': 'Dylan', 'temperature': .78, 'max_tokens': 900}},
             timeout=100) as upstream:
            audio = upstream.read(5 * 1024 * 1024)
        if not audio.startswith(b'RIFF'):
            raise ValueError('invalid speech output')
        return audio
