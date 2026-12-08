'use strict';

const WuhanGuide = (() => {

  const places = [
    { id: 'm-yct', name: '黄鹤楼公园', town: '武昌', coordinates: [30.54708, 114.29705], amapPoi: 'B001B0IY32',
      metro: '5 号线 · 司门口黄鹤楼站', aliases: ['黄鹤楼', '红墙', 'yellow crane tower', '黄鶴楼', '황학루'], legacy: ['sp-1', 'init-2'],
      description: '登楼看长江与武汉三镇，出园后可步行去斗级营和粮道街。' },
    { id: 'm-zhiminli', name: '江岸智民里 · SPU 社区', town: '汉口', coordinates: [30.588768, 114.289709], type: 'campus',
      metro: '1 / 6 号线 · 大智路站', aliases: ['智民里', '江岸社区', 'zhiminli', '즈민리'], legacy: ['init-1'], navigation: '智民里',
      mapReference: '智民里街区参照', address: '中山大道与天津路交叉口一带',
      source: '《数命SPU社区说明》',
      description: '参访数命 SPU 江岸社区，具体接待楼栋与入口请向社区确认。' },
    { id: 'm-hbmuseum', name: '湖北省博物馆', town: '武昌', coordinates: [30.56374, 114.35973], amapPoi: 'B001B0JYXS',
      metro: '8 号线 · 省博湖北日报站', aliases: ['省博', '编钟', '湖北省博物館', 'hubei museum'], legacy: ['sp-4'], closedMonday: true,
      description: '看曾侯乙编钟和越王勾践剑，与东湖听涛可安排在同一天。' },
    { id: 'm-eastlake', name: '东湖听涛 · 梨园站', town: '武昌', coordinates: [30.57712, 114.36456], mapReference: '梨园站 · 东湖听涛方向',
      metro: '8 号线 · 梨园站', aliases: ['东湖', '东湖绿道', '听涛', '梨园', 'east lake', '東湖', '동호'], legacy: ['sp-2'], navigation: '东湖听涛景区 梨园',
      description: '从梨园一带进入湖边，听涛与行吟阁适合慢走。走累了可以沿原路折返。' },
    { id: 'm-lihuangpi', name: '黎黄陂路', town: '汉口', coordinates: [30.58955, 114.29536],
      metro: '1 / 6 号线 · 大智路站一带', aliases: ['黎黄陂', '老汉口', '巴公房子', 'lihuangpi'], legacy: ['sp-12'],
      description: '把一段时间留给街角红砖楼、巴公房子和老里份，顺路可去平和打包厂。' },
    { id: 'm-qingchuan', name: '晴川阁', town: '汉阳', coordinates: [30.55866, 114.27989], amapPoi: 'B001B0IZ9U',
      metro: '从汉阳江滩或龟山公园方向步行', aliases: ['晴川', 'qingchuan', '鉄門関'], closedMonday: true,
      description: '长江北岸临江古建，与黄鹤楼隔江相望，可串联铁门关与汉阳江滩。' },
    { id: 'm-pinghe', name: '平和打包厂旧址', town: '汉口', coordinates: [30.58478, 114.29212],
      metro: '2 / 6 号线 · 江汉路站', aliases: ['平和', '青岛路', 'pinghe'], legacy: ['sp-10'],
      description: '汉口近代工业建筑旧址，离咸安坊和江汉路不远。室内开放以现场为准。' },
    { id: 'm-jianghanguan', name: '江汉关博物馆', town: '汉口', coordinates: [30.57869, 114.29208], amapPoi: 'B001B08BC3',
      metro: '2 / 6 号线 · 江汉路站', aliases: ['江汉关', '武汉关', 'jianghan customs'], legacy: ['sp-7'], closedMonday: true,
      description: '沿江大道上的老海关建筑，可以接着往江滩走，或去附近的武汉关轮渡码头。' },
    { id: 'm-jianghanlu', name: '江汉路步行街', town: '汉口', coordinates: [30.58308, 114.28628], mapReference: '江汉路站 · 步行街参照',
      metro: '2 / 6 号线 · 江汉路站', aliases: ['江汉路', '汉口水塔', 'jianghan road'], legacy: ['sp-9'],
      description: '看近代建筑、逛商街，可步行串起咸安坊、平和打包厂与江汉关。' },
    { id: 'm-xiananfang', name: '咸安坊', town: '汉口', coordinates: [30.58507, 114.29043],
      metro: '2 / 6 号线 · 江汉路站', aliases: ['咸安', '兰陵路'], legacy: ['sp-11'],
      description: '由汉口里份建筑改造的街区，适合和青岛路一带一起步行游览。' },
    { id: 'm-guanggu-spu', name: '光谷创新天地 · SPU 社区', town: '光谷', coordinates: [30.487542, 114.507869], type: 'campus',
      metro: '11 号线 · 光谷六路站', aliases: ['光谷创新天地', '光谷社区', '光谷六路', 'optics valley'], navigation: '光谷创新天地商业公园',
      mapReference: '光谷园区路口参照', address: '光谷六路与神墩一路交汇处',
      source: '《数命SPU社区说明》',
      description: '参访数命 SPU 光谷社区，具体接待楼栋与入口请向社区确认。' },
    { id: 'm-scimuseum', name: '湖北省科技馆', town: '光谷', coordinates: [30.49347, 114.49982],
      metro: '11 号线 · 光谷五路站', aliases: ['湖北省科学技术馆', '省科技馆', '科技研学'], legacy: ['sp-23'], closedMonday: true, navigation: '湖北省科学技术馆',
      description: '适合亲子互动和科技研学。场馆开放及展项预约请以当日公告为准。' },
    { id: 'm-skyrail', name: '光谷空轨 · 光谷五路接驳', town: '光谷', coordinates: [30.48759, 114.49752], mapReference: '光谷五路站 · 空轨接驳',
      metro: '11 号线 · 光谷五路站', aliases: ['光谷空轨', '光谷五路', '光子号'], legacy: ['sp-22'], navigation: '光谷五路站',
      description: '从光谷五路站换乘光谷空轨。运行时刻和现场购票安排以运营方公告为准。' },
    { id: 'm-bridge', name: '武汉长江大桥', town: '武昌', coordinates: [30.55203, 114.28491],
      metro: '武昌司门口或汉阳龟山方向步行', aliases: ['长江大桥', '一桥两山', 'yangtze bridge'], legacy: ['sp-20'],
      description: '连接武汉两岸的公铁两用桥。桥面较长，慢游可在两岸先选一处观景点。' },
    { id: 'm-liangdao', name: '粮道街', town: '武昌', coordinates: [30.55011, 114.30299],
      metro: '5 号线 · 司门口黄鹤楼站一带', aliases: ['粮道', '过早', '油饼包烧卖'],
      description: '找一碗热干面或一份油饼包烧卖，再步行去昙华林看老建筑。' },
    { id: 'm-tanhualin', name: '昙华林', town: '武昌', coordinates: [30.55518, 114.30193],
      metro: '5 号线 · 昙华林武胜门站', aliases: ['昙华', '武昌古城'], legacy: ['sp-15'],
      description: '武昌古城里的历史街区，可以和粮道街、黄鹤楼串联。' },
    { id: 'm-hubuxiang', name: '户部巷', town: '武昌', coordinates: [30.54977, 114.29265],
      metro: '5 号线 · 司门口黄鹤楼站一带', aliases: ['户部', '糊汤粉'],
      description: '武昌小吃街，靠近长江大桥和中华路码头，适合顺路停留。' },
    { id: 'm-whmuseum', name: '武汉博物馆', town: '汉口', coordinates: [30.61381, 114.25098], amapPoi: 'B001B065B6',
      metro: '2 号线 · 汉口火车站一带', aliases: ['武汉市博物馆', '武汉博物館'], legacy: ['sp-5'],
      description: '可了解武汉城市历史，常规闭馆日为周二，假期请查馆方公告。' },
    { id: 'm-gudesi', name: '古德寺', town: '汉口', coordinates: [30.62116, 114.30166],
      metro: '1 号线 · 头道街站一带', aliases: ['古德', '头道街'], legacy: ['sp-14'],
      description: '建筑风格别具特色，游览前可查询场馆开放与预约安排。' },
    { id: 'm-sanyang', name: '汉口江滩 · 知音号', town: '汉口', coordinates: [30.59803, 114.30801],
      metro: '1 / 8 号线 · 黄浦路站一带', aliases: ['汉口江滩', '知音号', '知音號', '长江夜游'], legacy: ['sp-19'], navigation: '知音号',
      description: '沿江滩散步，想登船看《知音号》请先确认当日场次，通常周一休演。' },
    { id: 'm-baqi', name: '八七会议会址纪念馆', town: '汉口', coordinates: [30.58903, 114.29447],
      metro: '1 / 6 号线 · 大智路站一带', aliases: ['八七会议', '八七会址'], legacy: ['sp-13'],
      description: '位于鄱阳街一带，可与巴公房子、黎黄陂路一起游览。' },
    { id: 'm-guqintai', name: '古琴台', town: '汉阳', coordinates: [30.55667, 114.25833], amapPoi: 'B001B0001B',
      metro: '6 号线 · 琴台站一带', aliases: ['琴台', '知音故地'], legacy: ['sp-21'],
      description: '与伯牙子期的知音故事相连，可串联月湖和龟山一带。' },
    { id: 'm-hanyangzao', name: '汉阳造文化创意产业园', shortName: '汉阳造文创园', town: '汉阳', amapPoi: 'B001B16QFV',
      metro: '6 号线 · 琴台站，往龟山北路方向', address: '汉阳区龟北路 1 号',
      aliases: ['汉阳造', '汉阳造遗址', '汉阳造文创园', '汉阳造创意园', '汉阳造艺术区', '漢陽造', '824 创意工厂', 'hanyang art district'],
      source: '武汉城建集团 · 汉阳造文化创意产业园',
      sourceUrl: 'https://whucg.cn/industrial-real-estate/12895.html',
      description: '龟山北麓的老厂房园区，由武汉鹦鹉磁带厂改造，可沿厂区巷道看工业建筑与文创空间。' },
    ...WuhanAtlasRegions.flatMap(region => region.sites)
  ];

  const travelRoutes = {
    'r04': {
      name: '04 都市漫游 · 老汉口开埠里份、智民里社区与《知音号》线',
      summary: '几乎全程步行或短途地铁，串联江汉关、平和打包厂、江岸智民里数命SPU社区、巴公房子、黎黄陂路、古德寺与《知音号》。',
      timeline: [
        { time: '09:00–11:00', spot: '江汉关博物馆 → 汉口外滩近代建筑群', detail: '免费需预约（周一闭馆，若周一可改逛江汉路茑屋书店/汉口水塔），整点听钟声。' },
        { time: '11:00–13:30', spot: '青岛路平和打包厂 → 咸安坊 → 江岸智民里【数命SPU社区 A1–A5】', detail: '参观1905年棉花打包厂与咸安坊石库门，步入智民里体验小武迎宾与AI工坊；午餐在兰陵路或吉庆街品尝老通城豆皮、三镇民生甜食馆。' },
        { time: '14:00–17:00', spot: '巴公房子 → 黎黄陂路 → 同兴里/泰兴里 → 八七会址 → 古德寺', detail: '打卡三角形俄式公寓与百年里份竹床烟火，顺访八七会议会址（周五闭馆）与古德寺（13元）。' },
        { time: '17:30–21:30', spot: '武汉新天地 / 山海关路 → 汉口江滩登船《知音号》', detail: '傍晚逛新天地，19:30登《知音号》（周一休演，可换乘两江游船或古琴号）穿越1930年代大汉口。' }
      ]
    },
    'r01': {
      name: '01 江汉揽胜 · 龟山、晴川阁、长江大桥与黄鹤楼一桥两山线',
      summary: '登名楼、走大桥、瞰两江交汇，从汉阳知音故地一路漫步至武昌千年古城。',
      timeline: [
        { time: '09:00–11:30', spot: '地铁6号线琴台站 → 古琴台 → 龟山公园拂云亭 → 晴川阁', detail: '登龟山拍大桥与黄鹤楼同框，游览临江古建群晴川阁（周一闭馆，龟山与江滩全天开）。' },
        { time: '11:30–13:30', spot: '徒步1.6km武汉长江大桥（或乘大禹航线轮渡） → 粮道街/户部巷', detail: '感受火车从桥下驶过的微震与江风，下桥去粮道街吃赵师傅油饼包烧卖、户部巷吃徐嫂糊汤粉。' },
        { time: '14:00–17:00', spot: '黄鹤楼公园（70元） → 司门口地铁C口红墙 → 斗级营', detail: '登五层揽胜厅看三镇格局，在网红红墙拍黄鹤楼雪糕同框，逛斗级营文创茶馆。' },
        { time: '18:00–20:30', spot: '中华路城市阳台 → 1.5元中华路-武汉关轮渡夜渡长江', detail: '在380米城市阳台守候大桥晚霞，花1.5元乘百年轮渡融入江城璀璨灯火。' }
      ]
    },
    'r03': {
      name: '03 荆楚文脉 · 湖北省博物馆、东湖听涛、武汉大学与楚河汉街线',
      summary: '串联曾侯乙编钟国宝、百湖之市东湖碧波与百年珞珈山校园，文雅舒展。',
      timeline: [
        { time: '09:00–12:30', spot: '湖北省博物馆（免费，提前3–7天预约，周一闭馆）', detail: '直奔曾侯乙展厅与越王勾践剑展厅，观看25分钟编钟古乐演出。' },
        { time: '13:30–15:30', spot: '东湖听涛景区（免费） → 行吟阁 & 碧潭观鱼', detail: '从省博穿地下通道步行15分钟即达，漫步屈原纪念馆、行吟阁亲水长廊。' },
        { time: '15:30–18:00', spot: '武汉大学（万林艺术博物馆/老斋舍樱顶） → 凌波门栈道日落', detail: '打卡陨石造型万林馆与老图书馆，黄昏在东湖南路凌波门栈桥看日落。' },
        { time: '18:30–21:00', spot: '楚河汉街 & 武汉 SKP & 汉秀剧场', detail: '漫步民国风滨水商街享用楚菜晚餐，可观赏红灯笼汉秀剧场世界级水舞秀。' }
      ]
    },
    'r08': {
      name: '08 科技研学 · 省科技馆/建筑科技馆、光谷空轨与SPU光谷社区线',
      summary: '从巨幕科普、7000年建筑智慧到270°透明地板悬挂空轨，深度联动光谷创新天地数命SPU社区。',
      timeline: [
        { time: '09:30–12:00', spot: '湖北省科技馆 或 中国建筑科技馆（免费预约，周一闭馆）', detail: '省科技馆入场先约沉浸式空中影院与64件机器人展品；建筑馆看唐代佛光寺斗拱与火神山展厅。' },
        { time: '12:00–14:00', spot: '武汉大悦城午餐 → 【数命SPU社区 · 光谷创新天地】（地铁11号线光谷六路站）', detail: '探访光谷创新天地数命SPU社区空间，体验AI工坊与科创生态。' },
        { time: '14:30–16:30', spot: '光谷空轨“光子号”（高新大道站上车，日票40元）', detail: '体验GOA3无人驾驶空中列车，透过车尾透明地板俯瞰光谷中央生态大走廊。' },
        { time: '17:00–20:30', spot: '世界城光谷步行街（多莫大教堂） & 光谷广场“星河”灯光', detail: '穿梭欧式风情街区打卡拍照，品尝各地风味美食。' }
      ]
    },
    'r02': {
      name: '02 四季花城 · 东湖随季漫游',
      summary: '把一天留给东湖。按季节选择观花地，湖边漫步和休息点可以灵活调整。',
      timeline: [
        { time: '09:30–12:00', spot: '东湖观花', detail: '春看樱、夏看荷、秋寻桂、冬赏梅。实际花期受气温影响，出发前查看园区花讯。' },
        { time: '12:00–14:00', spot: '湖边午餐与休息', detail: '在上午园区周边就餐，从排骨藕汤或清蒸武昌鱼里选一道楚菜。' },
        { time: '14:00–16:30', spot: '东湖绿道', detail: '就近选择一段湖边步道。带小朋友或长辈可缩短距离，保留休息时间。' }
      ]
    },
    'r05': {
      name: '05 红色印迹 · 老汉口革命旧址群与武昌首义红巷沉浸线',
      summary: '串联中共中央机关旧址、八七会址、八路军办事处与武昌辛亥红楼、红巷五大会址实景剧。',
      timeline: [
        { time: '09:00–11:30', spot: '中共中央机关旧址（胜利街163号） → 八七会议会址（鄱阳街139号）', detail: '看沉浸式实景剧《探路》，重温1927历史转折。' },
        { time: '11:30–13:30', spot: '八路军武汉办事处旧址（长春街57号） → 山海关路过早/午餐', detail: '参观《大武汉1938》展览，步行至山海关路品尝鸡冠饺与煨汤。' },
        { time: '14:30–17:30', spot: '辛亥革命博物院（红楼） → 武昌红巷武汉革命博物馆', detail: '体验《穿越·汉阳兵工厂》3A级XR大空间，逛毛泽东旧居红巷书屋。' },
        { time: '19:00–21:30', spot: '保元里沉浸式实景解谜剧《保元风云》或《夜上黄鹤楼》', detail: '跟随18名演员穿行百年里份解谜互动，沉浸式回望英雄之城。' }
      ]
    },
    'r06': {
      name: '06 湖光山色 · 东湖百公里绿道骑行、磨山楚天台与东湖之眼线',
      summary: '在城中湖生态绿心御风骑行，饱览湖山湿地与樱花粉摩天轮。',
      timeline: [
        { time: '09:00–11:30', spot: '梨园广场楚风园入口 → 湖中道骑行 → 华侨城生态湿地', detail: '租共享单车或乘观光车沿湖中道穿行，看湖鸥翔集。' },
        { time: '12:00–14:00', spot: '磨山大李村文创聚落 & 临湖餐厅午餐', detail: '在大李村手作小院用餐喝咖啡，感受慢节奏森林村落。' },
        { time: '14:00–17:00', spot: '磨山楚城/楚天台 → 中国科学院武汉植物园（35元）', detail: '登楚天台远眺东湖群山，参观保育1.3万种植物的植物园温室。' },
        { time: '17:30–19:30', spot: '欢乐丛林“东湖之眼”摩天轮 & 东湖沙滩日落', detail: '坐樱花粉座舱俯瞰湖光晚霞，夜晚欣赏“幻轮隐幕”光影。' }
      ]
    },
    'r07': {
      name: '07 乡村休闲 · 江夏小朱湾与江夏里',
      summary: '集中安排江夏片区，先逛小朱湾，再到江夏里体验老码头主题街区。预留市郊往返和区间接驳时间。',
      timeline: [
        { time: '上午', spot: '江夏小朱湾', detail: '逛花房、乡间小院，留出往返市区或区间接驳时间。' },
        { time: '下午', spot: '江夏里·武汉老码头文化美食街区', detail: '在码头主题街区就餐。想看演出，可先查街区活动安排，再确定返程。' }
      ]
    },
    'r09': {
      name: '09 潮玩乐园 · 欢乐谷/武汉动物园、武商梦时代室内滑雪与拓高乐',
      summary: '动静结合的全天候潮玩线，零下5℃四季真雪场滑雪与95打位科技高尔夫一网打尽。',
      timeline: [
        { time: '09:30–13:30', spot: '武汉动物园（40元，地铁4号线五里墩站） 或 武汉欢乐谷', detail: '焕新升级的武汉动物园打卡大熊猫、金丝猴；欢乐谷挑战弹射与木制过山车。' },
        { time: '14:30–18:00', spot: '武商梦时代（地铁2号线宝通寺站）：WS热雪奇迹 & WS梦乐园', detail: '全球最大纯商业体！8楼恒温-5℃真雪滑雪（198元起/3h），3楼逛室内悬空乐园，5楼梦之眼望宝通寺。' },
        { time: '18:30–21:30', spot: '梦时代B1「楚风汉味」老街晚餐 或 汉阳拓高乐体育娱乐中心', detail: '体验80年代复古汉口美食街，或赴龙阳湖拓高乐畅玩互动高尔夫竞技。' }
      ]
    },
    'r10': {
      name: '10 地铁阅城 · 黄鹤楼、粮道街与东湖',
      summary: '从武昌古城出发，沿地铁和步行线路，把江景、过早和湖边散步排进一天。',
      timeline: [
        { time: '09:00–11:30', spot: '司门口黄鹤楼站 → 黄鹤楼公园 → 斗级营', detail: '从地铁 5 号线司门口黄鹤楼站出发，选择登楼看江或在斗级营拍古城街景。' },
        { time: '11:30–13:30', spot: '粮道街 → 昙华林', detail: '在粮道街吃油饼包烧卖或热干面，再步行看昙华林老建筑。' },
        { time: '14:30–17:00', spot: '梨园站 → 东湖听涛 → 东湖绿道', detail: '换乘地铁前往 8 号线梨园站，在听涛景区选一段临湖步道。' }
      ]
    }
  };

  const mondayAlternatives = {
    r01: { 0: ['古琴台周边 → 龟山公园 → 汉阳江滩', '晴川阁常规周一闭馆。改在龟山公园与汉阳江滩看江景。'] },
    r03: { 0: ['东湖听涛 → 行吟阁', '湖北省博物馆常规周一闭馆。上午先到听涛，午后沿东湖绿道选一段继续游览。'], 1: ['东湖绿道湖中道', '从听涛或梨园附近选便于折返的绿道段，沿湖慢走或骑行。'] },
    r04: { 0: ['江汉路步行街 → 汉口江滩', '江汉关博物馆常规周一闭馆。沿历史风貌街区步行，可从外侧看江汉关建筑。'], 3: ['山海关路 → 汉口江滩夜景', '《知音号》通常周一休演，可留在江滩看夜景。节假日场次请向运营方确认。'] },
    r08: { 0: ['光谷中央生态大走廊', '省科技馆和中国建筑科技馆常规周一闭馆。上午改在生态大走廊散步，再接午餐和空轨。'] }
  };

  const halfDayHankou = [
    { time: '09:30–11:00', spot: '智民里街区 → 黎黄陂路 → 巴公房子', detail: '从地铁大智路站出发。参访社区室内空间前，先向社区确认接待安排。' },
    { time: '11:00–12:30', spot: '咸安坊 → 兰陵路', detail: '看汉口老里份，在兰陵路吃热干面或三鲜豆皮。' }
  ];

  const saigDates = {
    onlineStart: Date.parse('2026-10-24T00:00:00+08:00'),
    onlineEnd: Date.parse('2026-11-21T00:00:00+08:00'),
    checkIn: Date.parse('2026-12-17T09:00:00+08:00'),
    checkInEnd: Date.parse('2026-12-18T08:00:00+08:00'),
    onsiteStart: Date.parse('2026-12-18T12:00:00+08:00'),
    onsiteEnd: Date.parse('2026-12-20T12:00:00+08:00')
  };

  const saigGuide = {
    'zh-CN': {
      title: '数命 SPU 与 SAIG 国际 AI 大赛',
      intro: 'SPU（Super Person Unit）指超级个体单元。数命科技用它描述个体借助 AI 独立判断、组织任务、完成交付并承担责任的能力。',
      event: 'SAIG 由数命 SPU 江岸社区发起并出资 100 万美元举办，面向全球 AI 开发者、各行业从业者和学生。线下赛以湖北、湖南、江西、河北、台湾五地的真实需求为题。',
      online: '线上赛 10月24日启动，11月20日报名截止，11月23日按赛程公布入围名单。作品为武汉城市 AI 接待员，四项功能各 25 分。',
      onsite: '12月17日 09:00 至 12月18日 08:00 签到和设备检查。线下赛于 12月18日 12:00 开始，12月20日 12:00 截止，随后项目路演与三个月市场验证。均为北京时间。',
      action: '查看赛程和赛题',
      followUps: ['数命 SPU 有哪五项能力？', '江岸智民里社区怎样参访？']
    },
    'zh-TW': {
      title: '數命 SPU 與 SAIG 國際 AI 大賽',
      intro: 'SPU（Super Person Unit）是超級個體單元，指個人借助 AI 獨立判斷、組織任務、完成交付及承擔責任的能力。',
      event: 'SAIG 由數命 SPU 江岸社區發起並出資 100 萬美元舉辦，線下賽使用真實需求。',
      online: '線上賽 10月24日啟動，11月20日報名截止，11月23日按賽程公布入圍名單。',
      onsite: '12月17日 09:00 至 12月18日 08:00 報到。線下賽從 12月18日 12:00 到 12月20日 12:00，之後進行項目展示與三個月市場驗證。均為北京時間。',
      action: '查看賽程與賽題'
    },
    'en-US': {
      title: 'Digital Life SPU and the SAIG International AI Games',
      intro: 'SPU stands for Super Person Unit. It describes someone who uses AI to make decisions, organize tasks, deliver results, and take responsibility for them.',
      event: 'SAIG is organized by the Jiang’an Digital Life SPU Community with US$1 million in event funding. The on-site competition draws on real requests from five regions.',
      online: 'Online entries opened October 24 and closed November 20, 2026. The schedule lists November 23 for the finalist announcement.',
      onsite: 'Check-in runs December 17 at 09:00 through December 18 at 08:00. The competition runs December 18 at 12:00 through December 20 at 12:00, followed by demos and three months of market validation. All times are Beijing time (UTC+8).',
      action: 'View the SAIG schedule'
    },
    'ja-JP': {
      title: '数命 SPU と SAIG 国際 AI 大会',
      intro: 'SPU（Super Person Unit）は、AI を活用し、自ら判断して仕事を組み立て、成果と責任を引き受ける個人を指します。',
      event: 'SAIG は数命 SPU 江岸コミュニティが主催し、実際の依頼を大会の課題にしています。',
      online: 'オンライン予選の応募締切は 2026年11月20日です。',
      onsite: '受付は12月17日 09:00から12月18日 08:00まで。本選は12月18日 12:00から12月20日 12:00までです。すべて北京時間です。',
      action: '大会日程を見る'
    },
    'ko-KR': {
      title: '수명 SPU와 SAIG 국제 AI 대회',
      intro: 'SPU는 Super Person Unit의 약자로, AI를 활용해 스스로 판단하고 과제를 조직하며 결과에 책임을 지는 개인을 뜻합니다.',
      event: 'SAIG는 수명 SPU 장안 커뮤니티가 주최하며 실제 의뢰를 대회 과제로 사용합니다.',
      online: '온라인 접수는 2026년 11월 20일에 마감됩니다.',
      onsite: '현장 등록은 12월 17일 09:00부터 12월 18일 08:00까지입니다. 본선은 12월 18일 12:00부터 12월 20일 12:00까지 열립니다. 모두 베이징 시간입니다.',
      action: '대회 일정 보기'
    }
  };

  return { places, travelRoutes, mondayAlternatives, halfDayHankou, saigDates, saigGuide };

})();
