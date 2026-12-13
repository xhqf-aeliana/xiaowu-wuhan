'use strict';

(() => {
  const { places, travelRoutes, mondayAlternatives, halfDayHankou, saigGuide, saigDates } = WuhanGuide;
  const $ = id => document.getElementById(id);
  const placeById = new Map(places.map(place => [place.id, place]));
  const visits = JSON.parse($('scenic-visit-data').textContent);
  const views = ['reception', 'wuhan', 'community', 'travel', 'map', 'saig'];
  const markupIcons = {
    home: '<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-6h6v6"/>',
    city: '<path d="M2 20h20M5 20v-7h14v7M3 13l9-5 9 5M7 10V7h10v3M6 7l6-4 6 4M9 16v4m6-4v4"/>',
    community: '<circle cx="12" cy="5" r="2.6"/><circle cx="4.8" cy="15" r="2.5"/><circle cx="19.2" cy="15" r="2.5"/><path d="m10.4 7.2-4 5.1m7.2-5.1 4 5.1m-10 3h8"/>',
    catalog: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    travel: '<rect x="4" y="7" width="16" height="14" rx="2"/><path d="M9 7V4h6v3m-7 4v6m8-6v6"/>',
    map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5zm6-2v16m6-14v16"/>',
    saig: '<path d="M9 21h6m-3-4v4M7 4h10v6a5 5 0 0 1-10 0Zm0 2H3v2a3 3 0 0 0 4 3m10-5h4v2a3 3 0 0 1-4 3"/>',
    language: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18m-9-9a15 15 0 0 1 0 18m0-18a15 15 0 0 0 0 18"/>',
    pin: '<path d="M19 10c0 4-7 10-7 10S5 14 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
    search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>',
    back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
    forward: '<path d="m9 5 7 7-7 7"/>',
    direction: '<path d="m4 10 16-6-6 16-2.4-7.6L4 10Z"/>',
    chat: '<path d="M4 5h16v12H9l-5 4V5Z"/><path d="M8 10h8m-8 3h5"/>',
    ticket: '<path d="M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4V6Z"/><path d="M14 8v2m0 4v2"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 1.5"/>',
    minus: '<path d="M5 12h14"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    microphone: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5.5 11v1.5a6.5 6.5 0 1 0 13 0V11M12 19v3m-3 0h6"/>',
    speaker: '<path d="m10 5-5 4H2v6h3l5 4zm4 4a4.5 4.5 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
    speakerOff: '<path d="m10 5-5 4H2v6h3l5 4zm5 4 6 6m0-6-6 6"/>'
  };
  const visitCopies = {
    'zh-CN': { tickets: '门票', hours: '开放时间', metro: '地铁', arrival: '怎么到', askMetro: '坐地铁怎么去', askArrival: '问到达方式',
      previousPhoto: '上一张照片', nextPhoto: '下一张照片', close: '关闭景点对话', prompt: '问门票或走法',
      question: (place, rail) => rail ? place + '坐地铁怎么去？' : '怎么去' + place + '？' },
    'zh-TW': { tickets: '門票', hours: '開放時間', metro: '地鐵', arrival: '怎麼到', askMetro: '搭地鐵怎麼去', askArrival: '問到達方式',
      previousPhoto: '上一張照片', nextPhoto: '下一張照片', close: '關閉景點對話', prompt: '問門票或交通',
      question: (place, rail) => rail ? place + '搭地鐵怎麼去？' : '怎麼去' + place + '？' },
    'en-US': { tickets: 'Tickets', hours: 'Hours', metro: 'Metro', arrival: 'Getting there', askMetro: 'Ask about the metro', askArrival: 'Ask for directions',
      previousPhoto: 'Previous photo', nextPhoto: 'Next photo', close: 'Close place chat', prompt: 'Ask about this place',
      question: (place, rail) => 'How do I get to ' + place + (rail ? ' by metro?' : '?') },
    'ja-JP': { tickets: '入場料', hours: '開館時間', metro: '地下鉄', arrival: 'アクセス', askMetro: '地下鉄での行き方', askArrival: '行き方を尋ねる',
      previousPhoto: '前の写真', nextPhoto: '次の写真', close: '名所の会話を閉じる', prompt: '入場料や行き方を聞く',
      question: (place, rail) => place + 'への' + (rail ? '地下鉄での' : '') + '行き方は？' },
    'ko-KR': { tickets: '입장권', hours: '운영 시간', metro: '지하철', arrival: '가는 길', askMetro: '지하철로 가는 법', askArrival: '가는 길 묻기',
      previousPhoto: '이전 사진', nextPhoto: '다음 사진', close: '장소 대화 닫기', prompt: '입장권이나 가는 길 묻기',
      question: (place, rail) => place + '에 ' + (rail ? '지하철로 ' : '') + '어떻게 가나요?' }
  };
  const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (markupIcons[name] || '') + '</svg>';
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const normalize = value => value.normalize('NFKC').toLowerCase().trim();

  const langs = {
    'zh-CN': {
      nav: ['接待', '武汉', '社区', '行程', '导览', '赛事'],
      welcome: ['武汉城市接待员', '武汉数命 SPU 城市 AI 接待员', '你好，我是小武', '去哪逛、怎么走，和我聊聊就知道。'],
      entries: [['认识武汉', '三镇与城市地标'], ['探访 SPU 社区', '智民里与光谷'], ['规划武汉行程', '半日到三日路书'], ['了解 SPU 与 SAIG', '理念、赛题与赛程']],
      chat: ['问小武', '想问点什么？', '问武汉、聊行程，也可以接着追问。', '例如，周一带长辈去哪里？', '发送', '清空', '听小武说', '停止', '继续编辑行程', '查看详情'],
      map: ['武汉手绘游览图', '拖动或双指缩放，点地标看详情。', '手绘游览示意', '全览', '全市', '城区', '清单', '地点类型', '全部类型', '人文地标', '山水自然', '街巷美食', 'SPU 社区', '武汉地点'],
      prompts: ['初次来武汉去哪？', '智民里社区怎么去？', '和长辈玩两天', 'SAIG 何时开赛？']
    },
    'zh-TW': {
      nav: ['接待', '武漢', '社區', '行程', '導覽', '賽事'],
      welcome: ['武漢城市接待員', '武漢數命 SPU 城市 AI 接待員', '你好，我是小武', '去哪裡逛、怎麼走，和我聊聊就知道。'],
      entries: [['認識武漢', '三鎮與城市地標'], ['探訪 SPU 社區', '智民里與光谷'], ['規劃武漢行程', '半日到三日路線'], ['了解 SPU 與 SAIG', '理念、賽題與賽程']],
      chat: ['問小武', '想問些什麼？', '武漢怎麼玩、社區怎麼去、比賽何時開始。', '例如，帶長輩在武漢玩兩天', '送出', '清空', '聽小武說', '停止', '編輯行程', '看詳情'],
      map: ['武漢手繪遊覽圖', '拖曳或雙指縮放，點選地標看詳情。', '手繪遊覽示意', '全覽', '全市', '城區', '清單', '地點類型', '全部類型', '人文地標', '山水自然', '街巷美食', 'SPU 社區', '武漢地點'],
      prompts: ['初次來武漢去哪裡？', '智民里社區怎麼去？', '和長輩玩兩天', 'SAIG 何時開賽？']
    },
    'en-US': {
      nav: ['Home', 'Wuhan', 'SPU', 'Trips', 'Guide', 'SAIG'],
      welcome: ['Wuhan visitor guide', 'Digital Life SPU · Wuhan', 'Hi, I’m Xiao Wu', 'Ask where to go and how to get around Wuhan.'],
      entries: [['Explore Wuhan', 'Three towns and landmarks'], ['Visit the SPU community', 'Zhiminli and Optics Valley'], ['Plan a Wuhan trip', 'Half a day to three days'], ['About SPU and SAIG', 'The challenge and schedule']],
      chat: ['Ask Xiao Wu', 'How can I help?', 'Ask about Wuhan, SPU, travel or SAIG.', 'A two-day trip to Wuhan', 'Send', 'Clear', 'Read aloud', 'Stop', 'Edit this trip', 'View details'],
      map: ['Illustrated Wuhan guide', 'Drag or zoom, then choose a landmark.', 'Illustrated overview', 'Overview', 'Citywide', 'Central', 'Places', 'Place type', 'All types', 'Landmarks', 'Outdoors', 'Food streets', 'SPU hubs', 'Wuhan places'],
      prompts: ['What can I visit in Wuhan?', 'How do I get to Zhiminli?', 'Plan a 2-day trip', 'When does SAIG start?']
    },
    'ja-JP': {
      nav: ['受付', '武漢', 'SPU', '旅程', '案内図', '大会'],
      welcome: ['武漢の旅行案内', '武漢 数命 SPU', 'こんにちは、小武です', '武漢の見どころと行き方をご案内します。'],
      entries: [['武漢を知る', '三つの街と見どころ'], ['SPU を訪ねる', '江岸智民里と光谷'], ['武漢の旅程をつくる', '半日から3日まで'], ['SPU と SAIG', '大会の課題と日程']],
      chat: ['小武に聞く', '何をお探しですか？', '観光、コミュニティ、大会をご案内します。', '武漢を2日で巡りたい', '送信', '消去', '読み上げ', '停止', '旅程を編集', '詳しく見る'],
      map: ['武漢の手描き観光マップ', 'ドラッグや拡大で、名所を選べます。', '手描き案内図', '全体表示', '市全域', '市街', '一覧', '名所の種類', 'すべて', '名所', '自然', '食べ歩き', 'SPU 拠点', '武漢の名所'],
      prompts: ['武漢の見どころは？', '智民里への行き方は？', '2日間の観光を計画したい', 'SAIG はいつですか？']
    },
    'ko-KR': {
      nav: ['안내', '우한', 'SPU', '여행', '관광도', '대회'],
      welcome: ['우한 도시 안내', '우한 수명 SPU', '안녕하세요, 샤오우입니다', '우한의 볼거리와 가는 길을 안내해 드려요.'],
      entries: [['우한 둘러보기', '우한의 세 지역과 명소'], ['SPU 커뮤니티 방문', '즈민리와 광구'], ['우한 여행 계획', '반나절부터 3일까지'], ['SPU와 SAIG', '대회 과제와 일정']],
      chat: ['샤오우에게 질문', '무엇이 궁금하세요?', '명소, 커뮤니티, 대회 일정을 물어보세요.', '우한 2일 여행을 계획하고 싶어요', '보내기', '지우기', '읽어주기', '중지', '여행 계획 편집', '자세히 보기'],
      map: ['손그림 우한 관광 지도', '끌거나 확대해서 명소를 찾아보세요.', '손그림 안내도', '전체 보기', '전역', '도심', '목록', '장소 유형', '모든 유형', '명소', '자연', '먹거리', 'SPU 거점', '우한 명소'],
      prompts: ['우한에서 어디를 갈까요?', '즈민리에 어떻게 가나요?', '2일 여행 계획', 'SAIG는 언제 시작하나요?']
    }
  };

  const localBriefs = {
    'zh-CN': [
      '长江与汉水汇合，武汉因此形成汉口、武昌、汉阳三镇格局。汉口逛智民里和黎黄陂路，武昌看黄鹤楼、省博和东湖，汉阳可从古琴台走到晴川阁。',
      '数命 SPU 社区有江岸智民里和光谷创新天地两处园区，合计近 8000 平方米。江岸园区可从地铁 1 / 6 号线大智路站出发，光谷园区可从 11 号线光谷六路站出发。室内参访请向社区确认。'
    ],
    'zh-TW': [
      '長江與漢水在武漢匯流，三鎮為漢口、武昌、漢陽。漢口適合逛老街，武昌有黃鶴樓與東湖，漢陽可步行看古琴台與晴川閣。',
      '數命 SPU 社區位於江岸智民里（地鐵 1 / 6 號線大智路站）與光谷創新天地（地鐵 11 號線光谷六路站）。參訪時間請向社區確認。'
    ],
    'en-US': [
      'Wuhan’s three historic towns meet at the Yangtze and Han rivers. Walk the old streets of Hankou, visit Yellow Crane Tower or East Lake in Wuchang, and discover Qingchuan Pavilion in Hanyang.',
      'The Digital Life SPU Community has two locations. Take Metro Line 1 or 6 to Dazhi Road for Jiang’an Zhiminli, or Line 11 to Guanggu 6th Road for Optics Valley Innovation Tiandi. Contact the community to confirm indoor visits.'
    ],
    'ja-JP': [
      '武漢では長江と漢水が合流します。漢口の歴史街区、武昌の黄鶴楼と東湖、漢陽の晴川閣を訪ねてみましょう。',
      '数命 SPU コミュニティは江岸智民里（地下鉄1・6号線 大智路駅）と光谷創新天地（11号線 光谷六路駅）にあります。見学日時は事前にご確認ください。'
    ],
    'ko-KR': [
      '우한은 장강과 한수가 만나는 도시입니다. 한커우의 옛 거리, 우창의 황학루와 둥후, 한양의 칭촨거를 둘러보세요.',
      '수명 SPU 커뮤니티는 장안 즈민리(지하철 1·6호선 다즈루역)와 광구 혁신천지(11호선 광구6로역)에 있습니다. 방문 일정은 커뮤니티에 확인해 주세요.'
    ]
  };

  const routeTitles = {
    r04: '汉口老街与智民里', r01: '两江名楼与长江大桥', r03: '省博与东湖', r08: '光谷科技研学',
    r02: '东湖四季赏花', r05: '红色历史街区', r06: '东湖绿道慢行', r07: '江夏乡间小游', r09: '亲子乐园与潮玩', r10: '古城地铁漫游'
  };
  const nextRoutes = {
    r01: ['r04', 'r03'], r02: ['r04', 'r08'], r03: ['r04', 'r08'], r04: ['r03', 'r08'],
    r05: ['r06', 'r08'], r06: ['r04', 'r08'], r07: ['r04', 'r03'], r08: ['r04', 'r03'],
    r09: ['r04', 'r03'], r10: ['r04', 'r08']
  };
  const durationLabels = { half: '半日', '1d': '一日', '2d': '两日', '3d': '三日' };
  const companionNotes = {
    solo: '出门前核对场馆预约，跨江时给换乘留出时间。',
    photo: '拍照同行可以留出傍晚时段，汉口红砖街角和两江江滩适合慢逛。',
    family: '亲子同行可把上午留给一个主要场馆，中段安排午餐和休息。',
    elder: '每天优先安排两个时段，步行距离和休息可按体力调整。'
  };
  const startDateField = $('plan-date');
  const tripForm = $('trip-form');
  const chatLog = $('chat-messages');
  const chatInput = $('chat-input');
  const chatPanel = $('reception-chat');
  const conversation = $('scenic-conversation');
  const conversationSheet = $('scenic-conversation-sheet');
  const wideGuide = matchMedia('(min-width: 1120px)');
  const sharedSavedKey = 'xiaowu_wish_bag';
  const locationIndex = places.map(place => ({
    place,
    keys: [place.name, ...place.aliases].map(normalize),
    context: normalize([place.town, place.metro, place.type === 'campus' ? '数命 spu 社区' : ''].join(' '))
  }));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let lang = readLocal('xiaowu_language', 'zh-CN');
  if (!Object.hasOwn(langs, lang)) lang = 'zh-CN';
  let savedItems = readLocal(sharedSavedKey, []);
  if (!Array.isArray(savedItems)) savedItems = [];
  savedItems = savedItems.filter(item => item && typeof item.name === 'string' && typeof item.id === 'string');
  let currentView = 'reception';
  let town = 'all';
  let visibleTrip;
  const autoSpeechKey = 'xiaowu_narration_auto';
  let autoSpeech = readLocal(autoSpeechKey, true) === true;
  let toastTimer;
  let turnNumber = 0;
  const chatPlans = new Map();
  const reception = createReceptionClient();
  let chatMode;
  let activeChat;
  let history = [];
  let latestChatTrip = null;
  let recentMap = { places: [] };
  let chatReturn;
  let mapConversation;
  const playback = createVoicePlayback({
    buttonLabel: (locale, playing) => langs[locale].chat[playing ? 7 : 6],
    onChange: updateLatestVoice,
    notify(locale, button, unavailable) {
      const status = button?.parentElement.querySelector('[data-voice-read-status]');
      const copy = xiaowuVoiceText[locale];
      if (status) status.textContent = unavailable ? copy.playbackUnavailable || copy.playbackRetry : copy.playbackRetry;
      updateLatestVoice();
    }
  });
  const voiceInput = createVoiceInput({
    button: $('voice-microphone'),
    status: $('voice-status'),
    transcript: $('voice-transcript'),
    cancelButton: $('voice-cancel'),
    language: () => lang,
    beforeCapture() {
      playback.stop();
      if (autoSpeech) playback.prime(lang);
    },
    onQuestion: text => ask(text, true),
    onDraft(text) {
      if (chatInput.value.trim()) return false;
      chatInput.value = text;
      fitChatInput();
      return true;
    }
  });

  function readLocal(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  }

  function saveLocal(key, data) {
    try { localStorage.setItem(key, JSON.stringify(data)); } catch { /* Session state remains usable. */ }
  }

  function announce(text) {
    clearTimeout(toastTimer);
    $('toast').textContent = text;
    $('toast').hidden = false;
    toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2300);
  }

  function findPlaces(query, pool = places) {
    const term = normalize(query);
    if (!term) return pool;
    return locationIndex.map(({ place, keys, context }) => {
      const score = keys.includes(term) ? 3 : keys.some(key => key.includes(term)) ? 2 : context.includes(term) ? 1 : 0;
      return { place, score };
    }).filter(item => item.score && pool.includes(item.place))
      .sort((a, b) => b.score - a.score).map(item => item.place);
  }

  function referencedPlaces(text, mapTarget = false) {
    const query = normalize(text);
    return locationIndex.flatMap(({ place, keys }) => {
      const matches = keys.flatMap(key => {
        const offset = query.indexOf(key);
        if (key.length < 2 || offset < 0 || (mapTarget && query[offset + key.length] === '站')) return [];
        return [{ offset, length: key.length }];
      });
      return matches.length ? [{ place, offset: Math.min(...matches.map(match => match.offset)),
        length: Math.max(...matches.map(match => match.length)) }] : [];
    }).sort((a, b) => a.offset - b.offset || b.length - a.length).map(item => item.place);
  }

  function knownPlace(id) {
    return placeById.get(id) || places.find(place => place.legacy?.includes(id));
  }

  function isSaved(place) {
    return savedItems.some(item => knownPlace(item.id) === place || item.name === place.name);
  }

  const mapGuide = createScenicGuide({
    places, escapeHtml, findPlaces, isSaved, visits,
    visitText: () => visitCopies[lang],
    onAskPlace: askAboutPlace
  });

  function updateChatPrompt() {
    chatInput.placeholder = mapConversation ? visitCopies[lang].prompt : langs[lang].chat[3];
  }

  function showMapConversation(place, opener) {
    if (!mapConversation || opener) {
      mapConversation = { place, opener, fromDetailSheet: Boolean(opener && $('scenic-sheet').open) };
    } else mapConversation.place = place;
    const position = { atEnd: chatLog.scrollHeight - chatLog.scrollTop - chatLog.clientHeight < 35, top: chatLog.scrollTop };
    mapGuide.dismiss();
    const layout = $('scenic-layout');
    layout.toggleAttribute('data-conversation', wideGuide.matches);
    if (wideGuide.matches) {
      if (conversationSheet.open) conversationSheet.close();
      layout.append(conversation);
    } else conversationSheet.append(conversation);
    conversation.hidden = false;
    $('scenic-conversation-title').textContent = place.name;
    if (chatPanel.parentElement !== conversation) conversation.append(chatPanel);
    updateChatPrompt();
    if (!wideGuide.matches && !conversationSheet.open) conversationSheet.showModal();
    chatLog.scrollTop = position.atEnd ? chatLog.scrollHeight : position.top;
  }

  function closeMapConversation(restoreFocus = false) {
    const state = mapConversation;
    if (!state) return;
    mapConversation = null;
    if (conversationSheet.open) conversationSheet.close();
    voiceInput.cancel();
    stopReading();
    conversation.hidden = true;
    $('view-reception').append(chatPanel);
    $('scenic-layout').removeAttribute('data-conversation');
    updateChatPrompt();
    if (!restoreFocus) return;
    if (state.fromDetailSheet && !wideGuide.matches && mapGuide.selectedPlace() === state.place) {
      mapGuide.presentSelection();
    } else {
      const control = wideGuide.matches && state.opener?.isConnected ? state.opener : $('scenic-viewport');
      control.focus({ preventScroll: true });
    }
  }

  function askAboutPlace(place, transit, opener) {
    recentMap = { places: [place], itinerary: false };
    showMapConversation(place, opener);
    if (transit) {
      const directions = visits[place.id]?.transit || place.metro;
      const rail = /地鐵|地铁|\d\s*号线|\d\s*號線/.test(directions);
      const question = visitCopies[lang].question(place.name, rail);
      ask(question, false, place);
    } else chatInput.focus({ preventScroll: true });
  }

  function showView(focusHeading = false) {
    if (location.hash === '#main-content') return;
    const [key, search = ''] = location.hash.slice(1).split('?');
    const params = new URLSearchParams(search);
    const catalog = key === 'catalog' || (key === 'map' && params.get('catalog') === '1');
    const target = catalog ? 'map' : views.includes(key) ? key : 'reception';
    const wasCatalog = currentView === 'map' && !$('scenic-catalogue').hidden;
    const changed = target !== currentView || catalog !== wasCatalog;
    const handoff = $('scenic-chat-bar');
    const returnPosition = currentView === 'map' && target === 'reception' && !handoff.hidden ? chatReturn : null;
    const fromChat = target === 'map' && !catalog && Boolean(window.history.state?.xiaowuChatMap && chatReturn);
    if (changed) {
      stopReading();
      voiceInput.cancel();
      if (currentView === 'map') {
        closeMapConversation();
        mapGuide.dismiss();
      }
    }
    currentView = target;
    for (const view of views) $('view-' + view).hidden = view !== target;
    handoff.hidden = !fromChat;
    for (const anchor of document.querySelectorAll('[data-nav]')) {
      if (anchor.dataset.nav === (catalog ? 'catalog' : target)) anchor.setAttribute('aria-current', 'page');
      else anchor.removeAttribute('aria-current');
    }
    if (target === 'map') {
      mapGuide.open({
        placeId: params.get('place'),
        tourId: params.get('tour'),
        scopeId: params.get('scope'),
        routeIds: (params.get('stops') || '').split(',').slice(0, 12),
        showCatalogue: catalog
      });
      if (changed && fromChat && wideGuide.matches && (params.has('place') || params.has('stops'))) {
        showMapConversation(mapGuide.selectedPlace());
      }
    }
    if (returnPosition) {
      requestAnimationFrame(() => {
        if (currentView !== 'reception') return;
        chatLog.scrollTop = returnPosition.transcriptTop;
        scrollTo(0, returnPosition.pageTop);
        if (returnPosition.trigger.isConnected) returnPosition.trigger.focus({ preventScroll: true });
      });
      return;
    }
    if (focusHeading) {
      scrollTo(0, 0);
      const heading = fromChat ? $('scenic-chat-destination') : $('view-' + target).querySelector('h1');
      if (!fromChat) heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }

  function applyLanguage() {
    const pack = langs[lang];
    document.documentElement.lang = lang;
    const catalogue = {
      'zh-CN': ['搜景点、地铁站或片区', '没有匹配的地点。试试其他关键词或地点类型。', '高德地点详情', '在高德搜索'],
      'zh-TW': ['搜尋景點、捷運站或區域', '找不到相符的地點。試試其他關鍵詞或地點類型。', '高德地點詳情', '在高德搜尋'],
      'en-US': ['Search sights, stations or areas', 'No matches. Try another term or place type.', 'View on Amap', 'Search on Amap'],
      'ja-JP': ['名所・駅・地区で検索', '一致する場所がありません。別の語句や種類でお試しください。', '高徳地図で詳細', '高徳地図で検索'],
      'ko-KR': ['명소, 지하철역, 지역 검색', '일치하는 장소가 없어요. 검색어나 장소 유형을 바꿔 보세요.', '가오더 지도 상세', '가오더 지도 검색']
    }[lang];
    const values = Object.fromEntries([
      ...['navHome', 'navWuhan', 'navCommunity', 'navTravel', 'navMap', 'navSaig'].map((key, i) => [key, pack.nav[i]]),
      ...['brand', 'welcomeKicker', 'welcome', 'welcomeDesc'].map((key, i) => [key, pack.welcome[i]]),
      ...['Wuhan', 'Community', 'Travel', 'Saig'].flatMap((name, i) => [
        ['entry' + name, pack.entries[i][0]], ['entry' + name + 'Desc', pack.entries[i][1]]
      ]),
      ...['ask', 'chatTitle', 'chatSub', 'placeholder', 'send', 'reset'].map((key, i) => [key, pack.chat[i]]),
      ['catalogTitle', { 'zh-CN': '武汉地点清单', 'zh-TW': '武漢地點清單', 'en-US': 'Explore Wuhan', 'ja-JP': '武漢の名所一覧', 'ko-KR': '우한 명소 목록' }[lang]],
      ['stopChat', xiaowuChatText[lang].stop],
      ['backToChat', xiaowuChatText[lang].backToChat], ['mapDetails', pack.chat[9]],
      ['mapLocate', xiaowuChatText[lang].mapLink],
      ['visitAsk', pack.chat[0]], ['visitTickets', visitCopies[lang].tickets], ['visitHours', visitCopies[lang].hours],
      ...['mapSearch', 'mapEmpty', 'amapPlace', 'amapSearch'].map((key, i) => [key, catalogue[i]]),
      ...['mapTitle', 'mapDesc', 'mapLegend', 'mapReset', 'mapWide', 'mapUrban', 'mapList', 'mapFilter',
        'mapAll', 'mapLandmark', 'mapNature', 'mapFood', 'mapCampus', 'mapPlaces'].map((key, i) => [key, pack.map[i]]),
      ['cancelVoice', { 'zh-CN': '取消', 'zh-TW': '取消', 'en-US': 'Cancel', 'ja-JP': '取消', 'ko-KR': '취소' }[lang]],
      ['language', '接待语言']
    ]);
    for (const el of document.querySelectorAll('[data-copy]')) el.textContent = values[el.dataset.copy];
    updateChatPrompt();
    $('scenic-search').placeholder = values.mapSearch;
    $('scenic-conversation-close').setAttribute('aria-label', visitCopies[lang].close);
    mapGuide.refreshLanguage();
    if (chatMode) displayChatMode(chatMode);
    $('chat-prompts').replaceChildren(...pack.prompts.map(prompt => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = prompt;
      return button;
    }));
    $('lang-select').value = lang;
    saveLocal('xiaowu_language', lang);
    voiceInput.refresh();
    drawVoiceToggle();
  }

  function mapLink(place) {
    return '#map?place=' + place.id;
  }

  function openChatMap(link) {
    const href = link.getAttribute('href');
    const params = new URLSearchParams(href.split('?')[1]);
    const route = params.get('stops');
    const destinations = (route || params.get('place') || '').split(',').map(id => placeById.get(id)).filter(Boolean);
    if (destinations.length) recentMap = { places: destinations, itinerary: Boolean(route) };
    if (currentView === 'map') {
      if (!wideGuide.matches) closeMapConversation();
      window.history.replaceState(window.history.state, '', href);
      showView();
      if (mapConversation) showMapConversation(mapGuide.selectedPlace());
      $('scenic-viewport').scrollIntoView({ block: 'nearest' });
      $('scenic-viewport').focus({ preventScroll: true });
      return;
    }
    chatReturn = { pageTop: scrollY, transcriptTop: chatLog.scrollTop, trigger: link };
    window.history.pushState({ xiaowuChatMap: true }, '', href);
    showView(true);
  }

  function renderPlaces() {
    const pool = places.filter(place => place.type !== 'campus' && (town === 'all' || place.town === town));
    const chosen = findPlaces($('wuhan-search').value, pool);
    $('places-count').textContent = chosen.length + ' 处';
    $('wuhan-places').innerHTML = chosen.length ? chosen.map(place =>
      '<article class="place-card"><span class="label">' + escapeHtml(place.town) + '</span><h3>' +
      escapeHtml(place.name) + '</h3><p>' + escapeHtml(place.description) + '</p><div class="actions">' +
      '<a class="button secondary" href="' + mapLink(place) + '">看导览</a>' +
      '<button class="text-button" type="button" data-save-place="' + place.id + '" aria-pressed="' + isSaved(place) + '">' +
      (isSaved(place) ? '已收藏' : '收藏') + '</button></div></article>'
    ).join('') : '<p class="muted-note">暂无匹配地点。可换一个片区或搜索词。</p>';
    for (const button of $('wuhan-filters').querySelectorAll('[data-town]')) {
      const active = button.dataset.town === town;
      button.setAttribute('aria-pressed', active);
      button.classList.toggle('is-active', active);
    }
  }

  function renderSaved() {
    $('saved-count').textContent = String(savedItems.length);
    $('saved-list').innerHTML = savedItems.length ? savedItems.map((item, index) => {
      const place = knownPlace(item.id);
      const name = escapeHtml(place?.name || item.name);
      return '<div class="saved-item">' + (place ? '<a href="' + mapLink(place) + '">' + name + ' ↗</a>' : '<span>' + name + '</span>') +
        '<button class="text-button" type="button" data-remove-saved="' + index + '" aria-label="移除 ' + name + '">移除</button></div>';
    }).join('') : '<p class="muted-note">从武汉或导览页面收藏地点。</p>';
  }

  function savePlace(place) {
    if (isSaved(place)) {
      savedItems = savedItems.filter(item => knownPlace(item.id) !== place && item.name !== place.name);
      announce('已取消收藏');
    } else {
      savedItems.push({ id: place.id, name: place.name, type: place.town, note: place.metro });
      announce('已收藏到行程页');
    }
    saveLocal(sharedSavedKey, savedItems);
    renderSaved();
    renderPlaces();
    if (currentView === 'map') mapGuide.updateBookmark();
    $('view-' + currentView).querySelector('[data-save-place="' + place.id + '"]')?.focus({ preventScroll: true });
  }

  function dateFrom(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value > '9999-12-28') return null;
    const date = new Date(value + 'T00:00:00Z');
    return !isNaN(date) && date.toISOString().slice(0, 10) === value ? date : null;
  }

  function tripPlan({ duration, companion, routeId, startDate }) {
    const first = Object.hasOwn(routeTitles, routeId) ? routeId : 'r04';
    const dayCount = { '2d': 2, '3d': 3 }[duration] || 1;
    const start = dateFrom(startDate);
    return {
      title: '武汉' + (durationLabels[duration] || '一日') + '路书',
      note: companionNotes[companion] || companionNotes.solo,
      days: [first, ...nextRoutes[first]].slice(0, dayCount).map((id, index) => {
        const date = start && new Date(start.getTime() + 86400000 * index);
        const week = date?.getUTCDay();
        const month = date ? date.getUTCMonth() + 1 : 0;
        const monday = week === 1 && mondayAlternatives[id];
        let steps = travelRoutes[id].timeline.map((step, i) => {
          if (monday && monday[i]) return { time: step.time, spot: monday[i][0], detail: monday[i][1] };
          if (id === 'r02' && i === 0 && month) {
            const season = month >= 3 && month <= 5 ? '东湖樱花园' : month >= 6 && month <= 8 ? '东湖荷园'
              : month >= 9 && month <= 11 ? '东湖绿道桂花沿线' : '东湖梅园';
            return { ...step, spot: season, detail: '按当期花讯决定是否入园，花期以景区公告为准。' };
          }
          return step;
        });
        if (duration === 'half') steps = id === 'r04' ? halfDayHankou : steps.slice(0, 1);
        else if (companion === 'elder') steps = steps.slice(0, 2);
        const pins = [...new Set(steps.flatMap(step => referencedPlaces(step.spot).map(place => place.id)))];
        const label = '第 ' + (index + 1) + ' 天' + (date ? ' · ' + date.toISOString().slice(0, 10) + ' 周' + '日一二三四五六'[week] : '');
        const closure = steps.some(step => step.detail.includes('常规周一闭馆') || step.detail.includes('通常周一休演'));
        return { label, name: routeTitles[id], steps, pins, closure };
      })
    };
  }

  function renderTrip() {
    visibleTrip = tripPlan(Object.fromEntries(new FormData(tripForm)));
    $('plan-title').textContent = visibleTrip.title;
    const cards = visibleTrip.days.map(day => {
      const map = day.pins.length ? '<a class="button secondary" href="#map?stops=' + day.pins.join(',') + '">看站点</a>' : '';
      return '<article class="surface trip-day"><div class="section-top"><div><span class="day-label">' +
        escapeHtml(day.label) + '</span><h3>' + escapeHtml(day.name) + '</h3></div>' + map + '</div>' +
        (day.closure ? '<p class="day-summary">部分站点已按常规周一休馆安排调整。</p>' : '') +
        '<ol class="timeline">' + day.steps.map(step => '<li><span class="time">' + escapeHtml(step.time) +
          '</span><strong class="stop">' + escapeHtml(step.spot) + '</strong><p class="detail">' + escapeHtml(step.detail) + '</p></li>').join('') +
        '</ol></article>';
    }).join('');
    $('plan-output-card').innerHTML = cards + '<p class="muted-note">' + escapeHtml(visibleTrip.note) + '</p>';
  }

  function dayMapHref(day) {
    return day.pins.length > 1 ? '#map?stops=' + day.pins.join(',')
      : day.pins.length === 1 ? '#map?place=' + day.pins[0] : '';
  }

  function itineraryText(plan = visibleTrip, includeSaved = true) {
    const body = plan.days.map(day => {
      const map = !includeSaved && /^https?:$/.test(location.protocol) && dayMapHref(day);
      return '## ' + day.label + ' · ' + day.name + '\n\n' +
        day.steps.map(step => '- ' + step.time + '　' + step.spot + '\n  ' + step.detail).join('\n') +
        (map ? '\n\n导览图：' + new URL(map, location.href).href : '');
    }).join('\n\n');
    const saved = includeSaved && savedItems.length ? '\n\n## 收藏地点\n\n' + savedItems.map(item => '- ' + item.name + '　' + (item.note || '')).join('\n') : '';
    return '# ' + plan.title + '\n\n' + body + '\n\n' + plan.note +
      '\n\n票价、演出和开放安排以场馆公告为准。' + saved + '\n';
  }

  async function copyText(value, trigger) {
    if (navigator.clipboard?.writeText) {
      try { await navigator.clipboard.writeText(value); return true; } catch { /* Use local-file fallback. */ }
    }
    const field = document.createElement('textarea');
    field.value = value;
    field.style.position = 'fixed';
    field.style.opacity = 0;
    field.readOnly = true;
    document.body.append(field);
    field.select();
    let copied;
    try { copied = document.execCommand('copy'); } catch { copied = false; }
    field.remove();
    trigger?.focus({ preventScroll: true });
    return copied;
  }

  async function copyItinerary() {
    const copied = await copyText(itineraryText(), $('btn-copy-itinerary'));
    announce(copied ? '已复制路书' : '浏览器未授权复制，可以下载路书');
  }

  function downloadItinerary() {
    const url = URL.createObjectURL(new Blob([itineraryText()], { type: 'text/markdown;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = visibleTrip.title + '.md';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function parseTrip(query, previous) {
    const trip = /行程|路[线線书書]|半[日天]|[一二两兩三123][日天]|親子|亲子|itinerary|(?:plan|day).{0,12}trip|旅程|観光.{0,8}計画|여행.{0,4}계획|일 여행/;
    if (/saig|[赛賽]程|比赛|대회|大会/.test(query)) return null;
    const duration = /半[日天]|half[\s-]*day|반나절/.test(query) ? 'half'
      : /[三3][日天일]|(?:3|three)[\s-]*days?/.test(query) ? '3d'
      : /[二两兩2][日天일]|(?:2|two)[\s-]*days?/.test(query) ? '2d'
      : /[一1][日天일]|(?:1|one)[\s-]*day\b/.test(query) ? '1d' : '';
    const companion = /(?:不[带帶])(?:孩子|小朋友|父母|[长長][辈輩]|老人)|一[个個]人|独自|獨自|solo/.test(query) ? 'solo'
      : /父母|[长長][辈輩]|老人|elder|senior|parents/.test(query) ? 'elder'
      : /[亲親]子|孩子|小朋友|kids|family/.test(query) ? 'family'
      : /拍照|photo/.test(query) ? 'photo' : '';
    const patterns = [
      [/黄[鹤鶴][楼樓]|晴川[阁閣]|[长長]江大[桥橋]|yellow crane/, 'r01'],
      [/赏花|梅园|樱花/, 'r02'],
      [/省博|[东東]湖|east lake|hubei museum/, 'r03'],
      [/光谷|空[轨軌]|科技[馆館]|optics valley/, 'r08'],
      [/黎黄陂路|老[街城]|[汉漢]口|巴公房子/, 'r04'],
      [/地[铁鐵]|metro/, 'r10']
    ];
    const theme = patterns.find(([pattern]) => pattern.test(query))?.[1];
    const exactDate = query.match(/\d{4}-\d{1,2}-\d{1,2}/)?.[0];
    const noDate = /[先暂暫]不[定填]日期|取消日期|不[设設]日期/.test(query);
    const relativeDay = query.match(/今天|明天|后天|後天|[周週][一二三四五六日天]|星期[一二三四五六日天]|\bmonday\b/)?.[0];
    const revising = previous && /^(?:那(?:就)?[，, ]*|如果[，, ]*|把|想|能不能|可以|[请請]|麻[烦煩]|[帮幫]我|刚才的|剛才的|上个|上個|这个|這個|[别別]的)*\s*(?:(?:[这這]个|[这這]趟|上次的)?(?:行程|路[书書])[，, ]*)?(?:改|换|換|调|調|只剩|不带|不帶|加一天|多一天|少一天|[先暂暫]不[定填]日期|取消日期|不[设設]日期)/u.test(query)
      && (duration || companion || theme || exactDate || relativeDay || noDate || /(?:加|多|少)一天/.test(query));
    if (!revising && !trip.test(query)) return null;
    const base = revising ? previous : null;
    let startDate = base?.startDate || '';
    if (noDate) startDate = '';
    else if (exactDate) {
      const parts = exactDate.split('-');
      startDate = [parts[0], ...parts.slice(1).map(part => part.padStart(2, '0'))].join('-');
      if (!dateFrom(startDate)) return { invalidDate: true };
    } else if (relativeDay) {
      const now = new Date(Date.now() + 8 * 3600000);
      const weekday = relativeDay === 'monday' ? 1 : '日一二三四五六'.indexOf(relativeDay.slice(-1).replace('天', '日'));
      const daysAhead = relativeDay === '今天' ? 0 : relativeDay === '明天' ? 1 : /[后後]天/.test(relativeDay) ? 2
        : (7 + weekday - now.getUTCDay()) % 7;
      now.setUTCDate(now.getUTCDate() + daysAhead);
      startDate = now.toISOString().slice(0, 10);
    }
    const tripCompanion = companion || base?.companion || 'solo';
    let length = duration || base?.duration || '1d';
    if (base && /(?:加|多|少)一天/.test(query)) {
      const days = { half: 1, '1d': 1, '2d': 2, '3d': 3 }[base.duration] || 1;
      length = Math.max(1, Math.min(3, days + (query.includes('少一天') ? -1 : 1))) + 'd';
    }
    return { duration: length, companion: tripCompanion, routeId: theme || base?.routeId || (tripCompanion === 'family' ? 'r08' : 'r04'),
      startDate, revised: Boolean(base) };
  }

  function correctSpeech(question) {
    return question.replace(/\bs[\s.·]*p[\s.·]*u\b/gi, 'SPU').replace(/\bs[\s.·]*a[\s.·]*i[\s.·]*g\b/gi, 'SAIG')
      .replace(/致民里|知民里|智明里|指名里/g, '智民里').replace(/黄河楼/g, '黄鹤楼')
      .replace(/汉阳[灶兆]/g, '汉阳造')
      .replace(/光[果过](?=创新天地|六路)/g, '光谷').replace(/[黎离梨][黄皇][陂皮]路/g, '黎黄陂路');
  }

  function replyFor(question) {
    const query = normalize(question);
    const pack = langs[lang];
    const match = parseTrip(query, latestChatTrip);
    if (match?.invalidDate) return { message: lang === 'zh-CN' ? '这个日期不存在。请用有效日期重试，例如 2027-01-04。原来的行程没有改动。' : receptionSmallTalk[lang][3] };
    if (match) {
      const { revised, ...trip } = match;
      const plan = tripPlan(trip);
      const hasElderTripClip = trip.duration === '2d' && trip.companion === 'elder' && trip.routeId === 'r04' && !trip.startDate;
      const places = [...new Set(plan.days[0].steps.flatMap(step => referencedPlaces(step.spot)))].slice(0, 4);
      return { title: revised ? '已调整：' + plan.title : plan.title, trip, plan, places, clip: hasElderTripClip ? 'elder-trip' : '', paragraphs: [plan.note, ...plan.days.map(day =>
        day.label + '　' + day.name + '。' + day.steps.map(step => step.spot).join('；') +
        (day.closure ? '。已考虑常规周一休馆。' : '。'))]
      };
    }
    const zhiminli = /智民里|江岸[社园園]|zhiminli|즈민리/.test(query);
    const valleyCampus = /光谷(?:创新天地|創新天地|六路|社区|社區)/.test(query);
    const community = zhiminli || valleyCampus || /社区|社區|community|コミュニティ|커뮤니티/.test(query);
    const competition = /\bsaig\b|[大比参參][赛賽]|[赛賽]程|入[围圍]|报名|報名|签到|大会|대회/.test(query);
    if (competition || (!community && /\bspu\b|超级个体|超級個體/.test(query))) {
      const guide = saigGuide[lang];
      let clip = '';
      if (!competition) clip = 'spu';
      else if (/何时|什么时候|几点|几号|日期|赛程|开赛|^saig[？?]?$/.test(query)) clip = 'saig';
      return { title: guide.title, paragraphs: [guide.intro, guide.event, guide.onsite], href: '#saig', action: guide.action, clip };
    }
    if (community) {
      let clip = 'community';
      if (zhiminli !== valleyCampus) clip = zhiminli ? 'zhiminli' : 'valley-campus';
      return { title: pack.entries[1][0], paragraphs: [localBriefs[lang][1]], href: '#community', action: pack.chat[9], clip };
    }
    const place = referencedPlaces(query)[0];
    if (!place && /[周週]一|星期一|闭馆|monday/.test(query) && lang === 'zh-CN') {
      return {
        title: '周一怎么逛武汉？',
        paragraphs: ['湖北省博物馆、江汉关博物馆等常规周一闭馆。可改逛黄鹤楼、东湖听涛或汉口老街，节假日安排以场馆公告为准。'],
        href: '#travel', action: '打开行程规划', clip: 'monday'
      };
    }
    if (place) {
      const visit = visits[place.id] || {};
      const asksTicket = /[门門]票|票[价價]|[预預][约約]|收[费費]|免[费費]|要[钱錢]|多少[钱錢]|ticket|admission/.test(query);
      const asksHours = /[开開]放|[开開][门門]|[闭閉][馆館园園]|几点|幾點|[周週]一|星期一|hours|when .*open/.test(query);
      const asksTransit = /怎么[去走到]|怎麼[去走到]|地[铁鐵]|交通|how .*get|metro/.test(query);
      const relevant = [
        asksTicket && (visit.tickets || (lang === 'zh-CN' && '导览暂未核实这里的票价或预约要求。')),
        asksHours && (visit.hours || (lang === 'zh-CN' && '导览暂未核实这里的开放时段。')),
        asksTransit && (visit.transit || place.metro)
      ].filter(Boolean);
      if (lang === 'zh-CN' && (asksTicket || asksHours) && (visit.tickets && asksTicket || visit.hours && asksHours)) {
        relevant.push('以上是导览收录的常规信息，出发前请看场馆公告。');
      }
      return { title: place.name, paragraphs: relevant.length ? relevant : [visit.description || place.description, visit.transit || place.metro],
        href: mapLink(place), action: xiaowuChatText[lang].mapLink, clip: relevant.length ? '' : place.id, places: [place],
        sources: visit.sources };
    }
    if (lang === 'zh-CN' && /(?:武汉.{0,8}(?:好玩|推荐|必去|必玩|怎么逛|怎么玩|去哪|玩什么)|(?:好玩|推荐|第一次|初次).{0,10}(?:武汉|江城)|^武汉旅游[。！!？?]?$)/.test(query)) {
      return {
        title: '第一次逛武汉，可以这样选',
        paragraphs: [
          '① 想看武汉地标：登黄鹤楼，看长江和三镇。',
          '② 想慢慢散步：去东湖听涛，从梨园一带进湖边。',
          '③ 想逛老街、拍照片：去黎黄陂路，看巴公房子和红砖老街。',
          '可以直接点地点上图，也可以问我「第二个怎么去？」。'
        ],
        places: ['m-yct', 'm-eastlake', 'm-lihuangpi'].map(id => placeById.get(id)).filter(Boolean),
        placeCards: true, clip: 'wuhan', href: '#travel', action: '按时间排个行程'
      };
    }
    if (!/武[汉漢]|wuhan|漢口|汉口|湖北|江城|三镇|三鎮|우한/.test(query)) return null;
    return { title: pack.entries[0][0], paragraphs: [localBriefs[lang][0]], href: '#wuhan', action: pack.chat[9], clip: 'wuhan' };
  }

  function stopReading() {
    playback.stop();
  }

  function drawVoiceToggle() {
    const copy = xiaowuVoiceText[lang];
    const button = $('voice-auto');
    button.setAttribute('aria-pressed', String(autoSpeech));
    button.setAttribute('aria-label', copy.audioToggle);
    button.querySelector('[data-icon]').innerHTML = icon(autoSpeech ? 'speaker' : 'speakerOff');
    $('voice-auto-text').textContent = autoSpeech ? copy.audioOn : copy.audioOff;
  }

  function updateLatestVoice() {
    const latest = chatLog.lastElementChild?.querySelector('[data-read-reply]');
    const playing = latest?.getAttribute('aria-pressed') === 'true';
    $('read-latest').hidden = !latest;
    $('read-latest-status').textContent = latest?.parentElement.querySelector('[data-voice-read-status]').textContent || '';
    $('read-latest').setAttribute('aria-pressed', String(playing));
    $('read-latest-text').textContent = latest?.querySelector('[data-voice-read-label]').textContent || langs[lang].chat[6];
  }

  function readReply(button, toggle = false) {
    const answer = button.closest('.chat-answer');
    button.parentElement.querySelector('[data-voice-read-status]').textContent = '';
    updateLatestVoice();
    const generated = answer.querySelector('.chat-reply-text')?.textContent;
    const lines = generated ? generated.split('\n').filter(Boolean)
      : [...answer.querySelectorAll(':scope > p')].map(element => element.textContent);
    const text = lines.join('\n');
    const spoken = text.length > 600 ? text.slice(0, 600).replace(/[^。！？]*$/, '') || text.slice(0, 600) : text;
    playback.play({
      button, locale: answer.lang, clip: answer.dataset.voiceClip,
      lines,
      loadAudio: answer.hasAttribute('data-live-voice') ? signal => reception.speech(spoken, signal) : undefined,
      loadingLabel: xiaowuChatText[answer.lang].speech
    }, toggle);
  }

  function audioButton(locale) {
    return '<button class="text-button voice-read" type="button" data-read-reply aria-pressed="false">' +
      icon('speaker') + '<span data-voice-read-label>' + escapeHtml(langs[locale].chat[6]) + '</span></button>' +
      '<span class="voice-read-status" role="status" data-voice-read-status></span>';
  }

  function mountTurn(question, locale) {
    chatLog.lastElementChild?.querySelector('.chat-followups')?.remove();
    const index = ++turnNumber;
    const turn = document.createElement('div');
    turn.className = 'chat-turn';
    turn.dataset.turn = index;
    turn.innerHTML = '<p class="chat-query">' + escapeHtml(question) + '</p><article class="chat-answer" lang="' +
      locale + '" aria-busy="true"><div class="chat-reply-text chat-pending"></div></article>';
    const answer = turn.querySelector('.chat-answer');
    const body = answer.firstElementChild;
    body.textContent = xiaowuChatText[locale].waiting;
    chatLog.hidden = false;
    $('reset-chat').hidden = false;
    $('chat-prompts').hidden = true;
    chatLog.append(turn);
    updateLatestVoice();
    if (chatLog.childElementCount > 8) {
      const earliest = chatLog.firstElementChild;
      if (playback.isPlayingWithin(earliest)) stopReading();
      chatPlans.delete(Number(earliest.dataset.turn));
      earliest.remove();
    }
    chatLog.scrollTop = chatLog.scrollHeight;
    showComposer();
    return { turn, answer, body, index, question, locale, text: '', controller: new AbortController() };
  }

  function showComposer() {
    if (currentView === 'reception') $('chat-form').scrollIntoView({ block: 'nearest' });
  }

  function setChatBusy(busy) {
    $('btn-send-msg').hidden = busy;
    $('btn-stop-chat').hidden = !busy;
  }

  function finishChat(job, notice = '') {
    if (activeChat !== job) return;
    activeChat = null;
    setChatBusy(false);
    job.answer.removeAttribute('aria-busy');
    // Always show a manual control for a spoken answer, even before capabilities are known.
    if (job.text.trim()) {
      job.answer.insertAdjacentHTML('afterbegin', '<div class="chat-answer-audio">' + audioButton(job.locale) + '</div>');
      updateLatestVoice();
    }
    if (!notice) return;
    if (job.text) {
      const note = document.createElement('p');
      note.className = 'chat-partial';
      note.textContent = notice;
      job.answer.append(note);
    } else job.body.textContent = notice;
  }

  function stopChat() {
    const job = activeChat;
    if (!job) return;
    finishChat(job, xiaowuChatText[job.locale].stopped);
    job.controller.abort();
  }

  function narrateAutomatically(answer) {
    const button = answer.querySelector('[data-read-reply]');
    if (autoSpeech && button && (currentView === 'reception' || mapConversation) && !document.hidden) readReply(button);
  }

  function starterQuestions(locale) {
    return locale === 'zh-CN' ? ['武汉有什么好玩的？', '规划武汉两天行程', '智民里怎么去？'] : langs[locale].prompts;
  }

  function addChatFollowups(job, options = []) {
    const labels = { 'zh-CN': '接着问', 'zh-TW': '接著問', 'en-US': 'Suggested follow-ups',
      'ja-JP': '続けて質問', 'ko-KR': '이어서 질문하기' };
    const key = text => normalize(text).replace(/[。？！.!?]+$/u, '');
    const group = document.createElement('div');
    group.className = 'chat-prompts chat-followups';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', labels[job.locale]);
    const seen = new Set([key(job.question)]);
    for (const option of options) {
      const { label, question } = typeof option === 'string' ? { label: option, question: option } : option;
      if (!label || !question || seen.has(key(question))) continue;
      seen.add(key(question));
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.dataset.chatFollowup = question;
      group.append(button);
      if (group.childElementCount >= 3) break;
    }
    if (group.childElementCount) job.answer.append(group);
  }

  function savedFollowups(job, response) {
    if (job.locale !== 'zh-CN') return [];
    if (response.trip) return [
      response.trip.duration === 'half' ? '改成两天' : '改成半天',
      response.trip.companion === 'family' ? '改成带长辈' : '改成带孩子',
      response.trip.startDate ? '先不定日期' : '改到周一'
    ];
    if (response.placeCards) return ['第一个怎么去？', '第二个怎么去？', '规划武汉两天行程'];
    const place = response.places?.length === 1 && response.places[0];
    const visit = place && visits[place.id];
    if (!place) return [];
    const question = normalize(job.question);
    return [
      (visit?.transit || place.metro) && !/怎么[去走到]|地铁|交通/.test(question) && '怎么去？',
      visit?.tickets && !/门票|多少钱|票价|预约/.test(question) && '门票或预约？',
      visit?.hours && !/开放|几点|周一|开门|闭馆/.test(question) && '几点开放？'
    ].filter(Boolean);
  }

  function savedTripActions(job, plan) {
    const [copy, stations] = ({
      'zh-CN': ['复制这份路书', day => '第 ' + day + ' 天站点'],
      'zh-TW': ['複製這份路書', day => '第 ' + day + ' 天站點'],
      'en-US': ['Copy itinerary', day => 'Day ' + day + ' stops'],
      'ja-JP': ['旅程をコピー', day => day + '日目の立ち寄り先'],
      'ko-KR': ['일정 복사', day => day + '일 차 방문지']
    })[job.locale];
    const maps = plan.days.map((day, index) => {
      const href = dayMapHref(day);
      return href ? '<a class="button secondary" data-chat-map href="' + escapeHtml(href) + '">' +
        escapeHtml(stations(index + 1)) + ' ↗</a>' : '';
    }).join('');
    return maps + '<button class="button secondary" type="button" data-copy-chat-trip="' + job.index + '">' +
      escapeHtml(copy) + '</button>';
  }

  function showSavedAnswer(job, response) {
    if (!response) {
      showLocalMessage(job, receptionSmallTalk[job.locale][3], false, starterQuestions(job.locale));
      return;
    }
    if (response.message) {
      showLocalMessage(job, response.message, false);
      return;
    }
    recentMap = { places: response.places || [], itinerary: Boolean(response.trip) };
    job.text = response.paragraphs.join('\n');
    rememberChat(job, job.question);
    const pack = langs[job.locale].chat;
    const next = response.trip
      ? '<button class="button primary" type="button" data-edit-trip="' + job.index + '">' + escapeHtml(pack[8]) + '</button>'
      : '<a class="button secondary"' + (response.href.startsWith('#map') ? ' data-chat-map' : '') +
        ' href="' + response.href + '">' + escapeHtml(response.action) + ' ↗</a>';
    if (response.trip) {
      latestChatTrip = response.trip;
      chatPlans.set(job.index, response.trip);
    }
    job.answer.dataset.voiceClip = response.clip || '';
    const tripActions = response.plan ? savedTripActions(job, response.plan) : '';
    job.answer.innerHTML = '<h3>' + escapeHtml(response.title) + '</h3>' +
      response.paragraphs.map(text => '<p>' + escapeHtml(text) + '</p>').join('') +
      '<div class="actions">' + next + tripActions + '</div>';
    if (response.placeCards || response.sources?.length) {
      showLiveActions(job, { places: response.placeCards ? response.places.map(place => place.id) : [],
        sources: response.sources, saved: true });
    }
    addChatFollowups(job, savedFollowups(job, response));
    finishChat(job);
    chatLog.scrollTop = chatLog.scrollHeight;
    showComposer();
    narrateAutomatically(job.answer);
  }

  function showLocalMessage(job, text, remember = true, options = []) {
    job.text = text;
    job.body.classList.remove('chat-pending');
    job.body.textContent = text;
    if (remember) rememberChat(job, job.question);
    showLiveActions(job, {});
    addChatFollowups(job, options);
    finishChat(job);
    chatLog.scrollTop = chatLog.scrollHeight;
    showComposer();
    narrateAutomatically(job.answer);
  }

  function showLiveActions(job, result) {
    const language = xiaowuChatText[job.locale];
    const related = Array.isArray(result.places) ? [...new Set(result.places)].map(id => placeById.get(id)).filter(Boolean).slice(0, 4) : [];
    const links = related.map(place => '<a class="chat-place-link" data-chat-map href="' + mapLink(place) + '">' +
      '<span class="chat-place-icon" aria-hidden="true">' + icon('pin') + '</span>' +
      '<span><strong>' + escapeHtml(place.name) + '</strong>' +
      (result.compact ? '' : '<small>' + escapeHtml(place.metro) + '</small>') + '</span>' +
      '<span class="chat-place-action">' + escapeHtml(language.mapLink) + icon('forward') + '</span></a>').join('');
    const actions = [];
    if (result.itinerary && related.length > 1) {
      actions.push('<a class="button secondary" data-chat-map href="#map?stops=' + related.map(place => place.id).join(',') + '">' +
        escapeHtml(language.stops) + ' ↗</a>', '<button class="text-button" type="button" data-share-reply>' +
        escapeHtml(language.share) + '</button>');
    }
    if (result.overview) actions.push('<a class="button secondary" data-chat-map href="#map">' + escapeHtml(langs[job.locale].nav[4]) + ' ↗</a>');
    const feature = { wuhan: 0, community: 1, saig: 3 };
    if (!related.length && Object.hasOwn(feature, result.feature)) {
      actions.push('<a class="button secondary" href="#' + result.feature + '">' +
        escapeHtml(langs[job.locale].entries[feature[result.feature]][0]) + ' ↗</a>');
    }
    if (result.voice && job.locale.startsWith('zh')) job.answer.setAttribute('data-live-voice', '');
    const sources = Array.isArray(result.sources) ? result.sources.filter(source => typeof source?.name === 'string').slice(0, 3) : [];
    const references = sources.length ? '<details class="chat-sources"><summary>' + escapeHtml(language.sources) + '</summary>' +
      sources.map(source => {
        const label = escapeHtml(source.name) + (Number.isInteger(source.page) ? ' · PDF p.' + source.page : '');
        const link = typeof source.url === 'string' && source.url.startsWith('https://');
        return '<p>' + (link ? '<a href="' + escapeHtml(source.url) + '" target="_blank" rel="noopener noreferrer">' + label + ' ↗</a>' : label) + '</p>';
      }).join('') + '</details>' : '';
    job.answer.insertAdjacentHTML('beforeend', (links ? '<div class="chat-place-list">' + links + '</div>' : '') +
      (actions.length ? '<div class="actions">' + actions.join('') + '</div>' : '') + references);
    return related;
  }

  function rememberChat(job, question) {
    history = [...history, { role: 'user', content: question }, { role: 'assistant', content: job.text }].slice(-8);
  }

  function displayChatMode(mode) {
    chatMode = mode;
    const copy = xiaowuChatText[lang];
    const privacyNotice = '在线问答会将本次问题和最近对话发送给模型，请勿输入敏感信息。';
    $('chat-offline').textContent = mode.online && lang === 'zh-CN' ? privacyNotice : mode.retry ? copy.reconnecting : copy.offline;
    $('chat-offline').hidden = mode.chat && !(mode.online && lang === 'zh-CN');
  }

  async function showMapAnswer(job, question, request) {
    const mode = chatMode ?? await reception.status();
    if (activeChat !== job) return;
    const copy = xiaowuChatText[job.locale];
    const messages = { overview: copy.mapReady, place: request.places[0]?.metro, route: copy.routeReady,
      choices: copy.mapChoices, missing: copy.mapMissing, ask: copy.mapAsk };
    const itinerary = request.mode === 'route';
    job.text = request.text ?? (itinerary ? messages.route + '\n' + request.places.map(place => place.name).join(' → ') : messages[request.mode]);
    job.body.classList.remove('chat-pending');
    job.body.textContent = job.text;
    if (request.places.length) recentMap = { places: request.places, itinerary, choosing: request.mode === 'choices' };
    else if (request.mode === 'missing') recentMap = { places: [] };
    showLiveActions(job, { places: request.places.map(place => place.id), itinerary,
      compact: request.mode === 'place', overview: request.mode === 'overview', voice: mode.voice, sources: request.sources });
    rememberChat(job, question);
    finishChat(job);
    chatLog.scrollTop = chatLog.scrollHeight;
    showComposer();
    narrateAutomatically(job.answer);
  }

  function hasOriginalGuideClip(question) {
    const q = normalize(question).replace(/[。！!?？]+$/u, '').trim();
    // Only route exact introductory questions here; nuanced questions still use live chat.
    return /^(?:武汉(?:有什么好玩的?|有什么景点|旅游|怎么玩|怎么逛)|第一次去武汉|第一次来武汉|周一带长辈去哪里|周一怎么逛武汉|智民里|光谷创新天地|武汉社区|黄鹤楼(?:公园)?|湖北省博物馆|东湖(?:听涛)?|黎黄陂路|江汉关(?:博物馆)?|saig赛程|什么是spu)$/u.test(q);
  }

  async function ask(question, spoken = false, transitPlace = null) {
    const clean = question.trim().slice(0, 600);
    if (!clean) return;
    if (!spoken) voiceInput.cancel();
    stopChat();
    stopReading();
    if (autoSpeech) playback.prime(lang);
    const job = mountTurn(clean, lang);
    activeChat = job;
    setChatBusy(true);
    const interpreted = spoken ? correctSpeech(clean) : clean;
    const social = localSocialReply(interpreted, job.locale);
    if (social) {
      showLocalMessage(job, social, true, starterQuestions(job.locale));
      return;
    }
    if (transitPlace && lang.startsWith('zh')) {
      const visit = visits[transitPlace.id] || {};
      showMapAnswer(job, interpreted, { mode: 'place', places: [transitPlace], text: visit.transit || transitPlace.metro,
        sources: visit.sources });
      return;
    }
    if (job.locale === 'zh-CN' && hasOriginalGuideClip(interpreted)) {
      const guide = replyFor(interpreted);
      if (guide?.clip && playback.canRead(guide.clip, job.locale)) {
        showSavedAnswer(job, guide);
        return;
      }
    }
    const mapRequest = resolveChatMap(interpreted, recentMap, text => referencedPlaces(text, true));
    const asksMore = /顺便|順便|另外问|另外問|[，,。；;]\s*(?:还想|還想|再告诉|再告訴|今天|明天|几点|幾點|门票|門票|怎么|怎麼|what\b|when\b|how\b|also\b)/i.test(interpreted);
    if (mapRequest && !asksMore) {
      showMapAnswer(job, interpreted, mapRequest);
      return;
    }
    const choice = interpreted.normalize('NFKC').match(/^(?:那\s*)?第([一二两兩三四1-4])(?:个|個|站|处|處)?/u);
    const choiceIndex = choice ? ('一二三四'.indexOf(choice[1].replace(/[两兩]/, '二')) + 1 || Number(choice[1])) - 1 : -1;
    const scope = recentMap.places[choiceIndex] || mapConversation?.place || (recentMap.places.length === 1 ? recentMap.places[0] : null);
    const placeFollowUp = /^(那|它|这|這|那里|裡|そ[こち]|거기)|[门門]票|[开開]放|[开開][门門]|[闭閉][馆館园園]|几点|幾點|[预預][约約]|[周週]一|星期一|多少[钱錢]|免[费費]|怎么[去走到]|怎麼[去走到]|地[铁鐵]|\b(?:ticket|hours|open|close|metro|there|this place)\b/i;
    const named = referencedPlaces(interpreted, true);
    const placeQuestion = placeFollowUp.test(interpreted) || choice !== null;
    const grounded = scope && placeQuestion && !named.length ? (scope.name + '。' + interpreted).slice(0, 600) : interpreted;
    const savedReply = () => {
      if (job.locale === 'zh-CN' && !scope && !named.length && placeQuestion && recentMap.places.length > 1) {
        showLocalMessage(job, '你问的是哪一处？可以说「第一个」或景点名：' +
          recentMap.places.map(place => place.name).join('、') + '。', false,
          recentMap.places.map(place => ({ label: place.name, question: place.name + '，' + interpreted })));
      } else showSavedAnswer(job, replyFor(grounded));
    };
    const mode = await reception.status();
    if (activeChat !== job) return;
    displayChatMode(mode);
    // Keep deterministic, editable itinerary cards for the short planner commands.
    if (mode.chat && !mapRequest && (parseTrip(normalize(interpreted), latestChatTrip)?.revised ||
        /^规划武汉[一二两三12３3][日天]行程[。！？!?]?$/u.test(interpreted))) {
      const structured = replyFor(grounded);
      if (structured?.trip) {
        showSavedAnswer(job, structured);
        return;
      }
    }
    if (!mode.chat) {
      if (mapRequest) showMapAnswer(job, interpreted, mapRequest);
      else savedReply();
      return;
    }
    try {
      const result = await reception.reply(grounded, job.locale, history, job.controller.signal, chunk => {
        if (activeChat !== job) return;
        const following = chatLog.scrollHeight - chatLog.scrollTop - chatLog.clientHeight < 35;
        job.text += chunk;
        job.body.classList.remove('chat-pending');
        job.body.textContent = job.text;
        if (following) chatLog.scrollTop = chatLog.scrollHeight;
      });
      if (activeChat !== job) return;
      job.text = job.text.trim().replace(/\*\*(\S[^*]*?)\*\*/g, '$1').replace(/^#{1,4}\s+/gm, '');
      job.body.textContent = job.text;
      rememberChat(job, grounded);
      const following = chatLog.scrollHeight - chatLog.scrollTop - chatLog.clientHeight < 35;
      if (mapRequest?.places.length) {
        result.places = mapRequest.places.map(place => place.id);
        result.itinerary = mapRequest.mode === 'route';
      }
      recentMap = { places: showLiveActions(job, result), itinerary: Boolean(result.itinerary) };
      finishChat(job);
      if (following) {
        chatLog.scrollTop = chatLog.scrollHeight;
        showComposer();
      }
      narrateAutomatically(job.answer);
    } catch {
      if (activeChat !== job) return;
      displayChatMode(reception.markUnavailable());
      if (job.text) finishChat(job, xiaowuChatText[job.locale].interrupted);
      else if (mapRequest) showMapAnswer(job, interpreted, mapRequest);
      else savedReply();
    }
  }

  function applyChatTrip(options) {
    if (!options) return;
    for (const [name, value] of Object.entries(options)) tripForm.elements.namedItem(name).value = value;
    renderTrip();
    if (location.hash === '#travel') showView(true);
    else location.hash = '#travel';
  }

  function updateEvent() {
    const now = Date.now();
    $('saig-phase').textContent = now < saigDates.onlineStart ? '赛程已安排' : now < saigDates.onlineEnd ? '线上赛报名'
      : now < saigDates.checkIn ? '等待线下赛' : now < saigDates.checkInEnd ? '现场签到中'
      : now < saigDates.onsiteStart ? '等待开赛' : now < saigDates.onsiteEnd ? '线下赛进行中' : '线下赛已结束';
  }

  for (const element of document.querySelectorAll('[data-icon]')) element.innerHTML = icon(element.dataset.icon);
  for (const [id, name] of Object.entries(routeTitles)) {
    const choice = new Option(name, id, false, id === 'r04');
    $('plan-route-id').append(choice);
  }
  $('lang-select').addEventListener('change', event => {
    stopChat();
    stopReading();
    lang = event.target.value;
    voiceInput.cancel();
    applyLanguage();
  });
  $('read-latest').addEventListener('click', () => {
    const button = chatLog.lastElementChild?.querySelector('[data-read-reply]');
    if (!button) return;
    voiceInput.cancel();
    readReply(button, true);
  });
  $('voice-auto').addEventListener('click', () => {
    autoSpeech = !autoSpeech;
    saveLocal(autoSpeechKey, autoSpeech);
    drawVoiceToggle();
    if (autoSpeech) playback.prime(lang);
    else stopReading();
  });
  $('btn-focus-chat').addEventListener('click', () => {
    $('reception-chat').scrollIntoView({ block: 'nearest', behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    chatInput.focus({ preventScroll: true });
  });
  function fitChatInput() {
    chatInput.style.height = 'auto';
    chatInput.style.height = Math.min(108, chatInput.scrollHeight + 2) + 'px';
  }
  chatInput.addEventListener('input', fitChatInput);
  chatInput.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (chatInput.value.trim()) $('chat-form').requestSubmit();
  });
  $('chat-form').addEventListener('submit', event => {
    event.preventDefault();
    ask($('chat-input').value);
    $('chat-input').value = '';
    fitChatInput();
    $('chat-input').blur();
  });
  $('chat-prompts').addEventListener('click', event => {
    if (event.target.matches('button')) ask(event.target.textContent);
  });
  $('btn-stop-chat').addEventListener('click', stopChat);
  $('scenic-return-chat').addEventListener('click', () => window.history.back());
  $('scenic-conversation-close').addEventListener('click', () => closeMapConversation(true));
  conversationSheet.addEventListener('close', () => {
    if (!wideGuide.matches && !conversationSheet.open) closeMapConversation(true);
  });
  wideGuide.addEventListener('change', () => {
    if (mapConversation) showMapConversation(mapConversation.place);
  });
  $('reset-chat').addEventListener('click', () => {
    stopChat();
    stopReading();
    voiceInput.cancel();
    chatPlans.clear();
    latestChatTrip = null;
    history = [];
    recentMap = { places: [] };
    chatLog.replaceChildren();
    updateLatestVoice();
    chatLog.hidden = $('reset-chat').hidden = true;
    $('chat-prompts').hidden = false;
    $('chat-input').focus({ preventScroll: true });
  });
  async function copyChatTrip(button) {
    const config = chatPlans.get(Number(button.dataset.copyChatTrip));
    if (!config) return;
    const locale = button.closest('.chat-answer').lang;
    const copy = xiaowuChatText[locale];
    announce(await copyText(itineraryText(tripPlan(config), false), button) ? copy.copied : copy.copyFailed);
  }

  async function shareReply(button) {
    const answer = button.closest('.chat-answer');
    const content = answer.querySelector('.chat-reply-text')?.textContent.trim();
    if (!content) return;
    const copy = xiaowuChatText[answer.lang];
    if (navigator.share) {
      try { await navigator.share({ text: content }); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    announce(await copyText(content, button) ? copy.copied : copy.copyFailed);
  }
  chatLog.addEventListener('click', event => {
    const followup = event.target.closest('[data-chat-followup]');
    if (followup) {
      if (followup.closest('.chat-turn') !== chatLog.lastElementChild) return;
      ask(followup.dataset.chatFollowup);
      if (event.detail === 0) {
        const next = chatLog.lastElementChild?.querySelector('.chat-answer');
        if (next) {
          next.tabIndex = -1;
          next.focus({ preventScroll: true });
        }
      }
      return;
    }
    const map = event.target.closest('[data-chat-map]');
    if (map && !event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
      event.preventDefault();
      openChatMap(map);
      return;
    }
    const trip = event.target.closest('[data-edit-trip]');
    const copy = event.target.closest('[data-copy-chat-trip]');
    if (copy) {
      copyChatTrip(copy);
      return;
    }
    const read = event.target.closest('[data-read-reply]');
    const share = event.target.closest('[data-share-reply]');
    if (trip) applyChatTrip(chatPlans.get(Number(trip.dataset.editTrip)));
    if (share) shareReply(share);
    if (read) {
      voiceInput.cancel();
      readReply(read, true);
    }
  });
  reception.ready.then(displayChatMode);
  tripForm.addEventListener('change', renderTrip);
  tripForm.addEventListener('submit', event => event.preventDefault());
  $('btn-copy-itinerary').addEventListener('click', copyItinerary);
  $('btn-download-itinerary').addEventListener('click', downloadItinerary);
  $('wuhan-search').addEventListener('input', renderPlaces);
  $('view-wuhan').addEventListener('click', event => {
    const button = event.target.closest('[data-town]');
    if (!button) return;
    town = button.dataset.town;
    $('wuhan-search').value = '';
    renderPlaces();
    if (button.matches('.town-card')) $('wuhan-search').scrollIntoView({ block: 'nearest' });
  });
  $('main-content').addEventListener('click', event => {
    const save = event.target.closest('[data-save-place]');
    if (save) savePlace(placeById.get(save.dataset.savePlace));
    const remove = event.target.closest('[data-remove-saved]');
    if (remove) {
      savedItems.splice(Number(remove.dataset.removeSaved), 1);
      saveLocal(sharedSavedKey, savedItems);
      renderSaved();
      renderPlaces();
      $('saved-panel').querySelector('summary').focus({ preventScroll: true });
    }
  });
  document.addEventListener('click', event => {
    const target = event.target.closest('a[href^="#"]');
    if (target && target.getAttribute('href') === location.hash && (location.hash === '#catalog' || views.includes(location.hash.slice(1)))) showView(true);
  });
  window.addEventListener('hashchange', () => showView(true));
  window.visualViewport?.addEventListener('resize', () => {
    const viewport = window.visualViewport;
    const keyboard = innerHeight - viewport.height > 135;
    document.body.classList.toggle('keyboard-open', keyboard);
    conversationSheet.style.setProperty('--visible-screen', viewport.height + 'px');
    conversationSheet.style.setProperty('--keyboard-inset', Math.max(0, innerHeight - viewport.height - viewport.offsetTop) + 'px');
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      voiceInput.cancel();
      stopReading();
    } else updateEvent();
  });
  setInterval(updateEvent, 60000);
  startDateField.addEventListener('change', () => {
    if (startDateField.value && !dateFrom(startDateField.value)) startDateField.value = '';
  });

  applyLanguage();
  renderPlaces();
  renderSaved();
  renderTrip();
  updateEvent();
  showView();
})();
