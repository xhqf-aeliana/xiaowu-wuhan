'use strict';

const xiaowuChatText = {
  'zh-CN': { waiting: '小武正在想怎么回答…', stop: '停止', stopped: '已停止生成。',
    unavailable: '问答服务暂时连不上，这条问题可以再发一次。', interrupted: '这条回复中断了。',
    offline: '单文件可查看已收录的导览问答。打开接待网页版可以自由提问和追问。',
    reconnecting: '问答服务暂时连不上。发送下一条消息时会重新连接。',
    sources: '参考资料', stops: '在导览图看路线', share: '分享路线', copied: '已复制这条路线',
    copyFailed: '可以选中回复文字复制。', speech: '正在生成语音…',
    mapLink: '在导览图定位', backToChat: '回到对话', mapReady: '可以在导览图查看武汉的景点。',
    routeReady: '按刚才的顺序看这几个站点。', mapChoices: '你想去哪一处？',
    mapMissing: '导览里暂时找不到这个地点。可以试试用景点的全称。',
    mapAsk: '想去哪里？告诉我景点名，我帮你在导览里找。' },
  'zh-TW': { waiting: '小武正在想怎麼回答…', stop: '停止', stopped: '已停止產生。',
    unavailable: '問答服務暫時連不上，可以再送出一次。', interrupted: '這則回覆中斷了。',
    offline: '單一檔案可查看已收錄的導覽問答。開啟接待網頁版可以自由提問和追問。',
    reconnecting: '問答服務暫時連不上。送出下一則訊息時會重新連線。',
    sources: '參考資料', stops: '在導覽圖看路線', share: '分享路線', copied: '已複製這條路線',
    copyFailed: '可以選取回覆文字複製。', speech: '正在產生語音…',
    mapLink: '在導覽圖定位', backToChat: '回到對話', mapReady: '可以在導覽圖查看武漢的景點。',
    routeReady: '依照剛才的順序查看這幾個站點。', mapChoices: '你想去哪一處？',
    mapMissing: '導覽裡暫時找不到這個地點，可以試試景點的全名。',
    mapAsk: '想去哪裡？告訴我景點名，我幫你在導覽裡找。' },
  'en-US': { waiting: 'Xiao Wu is thinking…', stop: 'Stop', stopped: 'Answer stopped.',
    unavailable: 'The chat service is unavailable. Try sending your question again.', interrupted: 'This answer was interrupted.',
    offline: 'This file contains the guide’s saved answers. Open the hosted guide for free-form chat and follow-ups.',
    reconnecting: 'The chat service is unavailable. Sending a question will reconnect.',
    sources: 'Sources', stops: 'Show stops on the map', share: 'Share route', copied: 'Route copied',
    copyFailed: 'Select the answer text to copy it.', speech: 'Preparing audio…',
    mapLink: 'View on map', backToChat: 'Back to chat', mapReady: 'You can explore Wuhan’s landmarks on the guide map.',
    routeReady: 'Here are the stops in order.', mapChoices: 'Which place would you like to see?',
    mapMissing: 'I couldn’t find that place in the guide. Try its full name.',
    mapAsk: 'Where would you like to go? Tell me the name of the place.' },
  'ja-JP': { waiting: '小武が考えています…', stop: '停止', stopped: '回答を停止しました。',
    unavailable: '接続できません。もう一度質問を送ってください。', interrupted: '回答が途切れました。',
    offline: 'このファイルでは収録済みの案内を表示できます。ウェブ版では自由に質問できます。',
    reconnecting: '接続できません。次の質問を送ると再接続します。',
    sources: '参考資料', stops: '案内図で経路を見る', share: '経路を共有', copied: '経路をコピーしました',
    copyFailed: '回答の文字を選んでコピーできます。', speech: '音声を準備しています…',
    mapLink: '案内図を見る', backToChat: '会話に戻る', mapReady: '武漢の名所を案内図で確認できます。',
    routeReady: '立ち寄り先を順番に確認できます。', mapChoices: 'どこに行きますか？',
    mapMissing: '案内図で見つかりませんでした。正式な名前でお試しください。',
    mapAsk: 'どこへ行きたいですか？場所を教えてください。' },
  'ko-KR': { waiting: '샤오우가 답변을 생각하고 있어요…', stop: '중지', stopped: '답변을 중지했어요.',
    unavailable: '연결이 끊겼어요. 질문을 다시 보내 주세요.', interrupted: '답변이 중단됐어요.',
    offline: '이 파일에서는 저장된 안내를 볼 수 있어요. 웹 버전에서 자유롭게 질문하고 이어서 대화할 수 있어요.',
    reconnecting: '연결할 수 없어요. 다음 질문을 보내면 다시 연결해요.',
    sources: '참고 자료', stops: '지도에서 경로 보기', share: '경로 공유', copied: '경로를 복사했어요',
    copyFailed: '답변의 글을 선택해 복사할 수 있어요.', speech: '음성을 준비하고 있어요…',
    mapLink: '지도에서 보기', backToChat: '대화로 돌아가기', mapReady: '안내 지도에서 우한의 명소를 볼 수 있어요.',
    routeReady: '이 순서대로 방문지를 확인할 수 있어요.', mapChoices: '어디로 갈까요?',
    mapMissing: '안내 지도에서 찾기 어려워요. 장소의 전체 이름으로 입력해 주세요.',
    mapAsk: '어디로 갈까요? 장소 이름을 알려 주세요.' }
};

function resolveChatMap(question, recent, findNamedPlaces) {
  const text = question.normalize('NFKC').toLowerCase().trim().replace(/[。！？.!?]+$/g, '');
  if (/(?:别|別|不要|不用|先不|无需|無需)\s*(?:直接|[帮幫]我)?\s*(?:[导導]航|定位|打[开開])|\b(?:don.t|do not) (?:open|navigate)\b/.test(text)) return null;
  const command = text.replace(/^(?:(?:好的?|那就?|麻[烦煩]|[请請]|可以|能不能|能|[现現]在|直接|[帮幫给給]我|please\b|(?:can|could) you\b)[\s,，]*)+/, '');
  const clause = command.split(/[，,。；;]/, 1)[0];
  const navigation = clause.match(/^(?:(?:从|從).{1,36}?)?(?:[导導]航|定位|[带帶]我(?=去|[过過]去)|navigate\b)\s*(.*)$/);
  if (navigation && (/(?:怎[么麼]|如何)\s*[导導]航/.test(clause) || /^\s*(?:怎么|怎麼|如何)/.test(navigation[1]))) return null;
  const opensMap = /[导導][览覽]|地[图圖]|\bmap\b/.test(clause) &&
    /打[开開]|定位|[标標](?:出|在|到|一下)|放到|^(?:在.{0,8}(?:地[图圖]|[导導][览覽]).{0,5}[看找]|看(?:一下)?地[图圖]|上地[图圖]|(?:open|show)\b)/.test(clause);
  const wantsRoute = /路[线線]|行程|全部|都.{0,5}(?:打[开開]|放到|看)|\b(?:route|itinerary|all stops)\b/.test(clause);
  const opensRoute = wantsRoute && /打[开開]|放到|^(?:open|show)\b/.test(clause);
  const order = clause.match(/第([一二两兩三四1-4])(?:个|個|站)?/);
  const choiceReply = recent.choosing && /^第[一二两兩三四1-4](?:个|個|站)?吧?$/.test(clause);
  if (!navigation && !opensMap && !opensRoute && !choiceReply) return null;

  const subject = navigation ? navigation[1].replace(/^(?:从|從).{1,36}?[到往]/, '') : clause;
  const named = findNamedPlaces(subject);
  if (named.length) {
    return { places: named, mode: named.length === 1 ? 'place' : wantsRoute ? 'route' : 'choices' };
  }
  if (order && recent.places.length) {
    const number = '一二三四'.indexOf(order[1].replace(/[两兩]/, '二')) + 1 || Number(order[1]);
    const place = recent.places[number - 1];
    return place ? { places: [place], mode: 'place' } : { places: recent.places, mode: 'choices' };
  }
  const remainder = subject
    .replace(/(?:打[开開]|定位|[标標](?:出[来來]?|在|到|一下)|放到|地[图圖]|[导導][览覽](?:[图圖])?|路[线線]|行程|武[汉漢]|\b(?:open|show|the|map|on|to|route|itinerary|wuhan)\b)/g, '')
    .trim();
  const pointsBack = /^(?:(?:到|去|[过過]去|往|把|放|在|[上里裡内內]|看一下|看看|看|一下|吧|呢|[吗嗎]|那个|那個|这个|這個|那里|那裡|这里|這裡|它[们們]?|[刚剛]才(?:你)?(?:(?:提到|推[荐薦]|[说說])的?)?|上(?:一条|一條|面)(?:的)?|这[两兩]个|這[两兩]個|都|全部|地方|地[点點]|景[点點]|那一处|there\b|it\b|that\b)[\s，,]*)*$/.test(remainder);
  if (!pointsBack) return { places: [], mode: 'missing' };
  if (!recent.places.length) return { places: [], mode: opensMap && !wantsRoute && !remainder ? 'overview' : 'ask' };
  const mode = recent.places.length === 1 ? 'place' : wantsRoute || recent.itinerary && opensMap ? 'route' : 'choices';
  return { places: recent.places, mode };
}

function createReceptionClient() {
  const endpoint = name => new URL('api/chat' + name, location.href);
  const hosted = /^https?:$/.test(location.protocol);
  let health = hosted ? null : { chat: false };
  let checking;

  function status() {
    if (checking) return checking;
    if (health && !health.retry) return Promise.resolve(health);
    const signal = typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(2000) : undefined;
    checking = fetch(endpoint('/health'), { signal, cache: 'no-store' })
      .then(async response => {
        if (response.status >= 500) return { chat: false, retry: true };
        if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return { chat: false };
        const result = await response.json();
        return { chat: result?.chat === true, voice: result?.voice === true };
      })
      .catch(() => ({ chat: false, retry: true }))
      .then(result => {
        health = result;
        checking = null;
        return health;
      });
    return checking;
  }
  const ready = status();

  async function reply(question, locale, history, signal, onText) {
    const response = await fetch(endpoint(''), {
      method: 'POST', signal, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, locale, history })
    });
    if (!response.ok || !response.body) throw new Error('chat unavailable');
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let result;
    function consume(line) {
      if (!line.trim()) return;
      const event = JSON.parse(line);
      if (event.type === 'delta' && typeof event.text === 'string') onText(event.text);
      if (event.type === 'done') result = event;
      if (event.type === 'error') throw new Error(event.error);
    }
    try {
      for (;;) {
        const packet = await reader.read();
        if (packet.done) break;
        buffer += decoder.decode(packet.value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();
        lines.forEach(consume);
      }
      consume(buffer + decoder.decode());
    } finally {
      await reader.cancel().catch(() => {});
    }
    if (!result) throw new Error('incomplete answer');
    return result;
  }

  async function speech(text, signal) {
    const response = await fetch(endpoint('/voice'), {
      method: 'POST', signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ text })
    });
    if (!response.ok) throw new Error('voice unavailable');
    if (response.headers.get('content-type')?.includes('application/json')) {
      const { id } = await response.json();
      if (!/^[A-Za-z0-9_-]{24}$/.test(id)) throw new Error('invalid audio id');
      return endpoint('/voice/' + id + '.wav').href;
    }
    return response.blob();
  }

  return { ready, status, reply, speech };
}
