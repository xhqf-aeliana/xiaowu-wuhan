'use strict';

// Positions follow the hand-painted atlas. Destination links use the named places.
const WuhanAtlasRegions = [
  {
    id: 'huangpi', name: '黄陂木兰', label: '黄陂', featured: 'm-mulan-tianchi', x: .42, y: .175,
    description: '木兰文化生态旅游区有登山、峡谷、草原和杜鹃花海四种游览选择。',
    sites: [
      { id: 'm-mulan-tianchi', name: '木兰天池', town: '黄陂', x: .55, y: .171, sourcePage: '006–007',
        aliases: ['木兰天池景区'], metro: '导航至木兰天池景区', address: '黄陂区长轩岭镇石门山',
        description: '沿森林峡谷看溪潭、瀑布与大天池。山水体验项目以景区公告为准。' },
      { id: 'm-mulan-shan', name: '木兰山', town: '黄陂', x: .36, y: .109, sourcePage: '006–007',
        aliases: ['木兰山景区'], metro: '导航至木兰山景区', address: '黄陂区胜景大道 77 号',
        description: '适合登山、看奇石和古道，山顶可远眺黄陂北部丘陵。' },
      { id: 'm-mulan-grass', name: '木兰草原', town: '黄陂', x: .47, y: .262, sourcePage: '006–007',
        aliases: ['木兰草原风景区'], metro: '导航至木兰草原景区', address: '黄陂区王家河街道',
        description: '在开阔草原看季节花海。小火车和演出场次以景区公告为准。' },
      { id: 'm-mulan-yunwu', name: '木兰云雾山', town: '黄陂', x: .217, y: .194, sourcePage: '006–007',
        aliases: ['云雾山', '木兰云雾山景区'], metro: '导航至木兰云雾山景区', address: '黄陂区李家集街道泡桐店一带',
        description: '山谷以野生杜鹃著称，春季可沿景区步道赏花，实际花期随天气变化。' }
    ]
  },
  {
    id: 'xinzhou', name: '新洲文脉与湿地', label: '新洲', featured: 'm-wenjin', x: .811, y: .309,
    description: '问津书院适合看古建筑，涨渡湖以水上池杉林见长。两个地点可分开安排。',
    sites: [
      { id: 'm-wenjin', name: '问津书院', town: '新洲', x: .78, y: .237, sourcePage: '024',
        aliases: ['孔子问津书院'], metro: '导航至问津书院景区', address: '新洲区旧街街道孔子河畔',
        description: '看书院院落和碑刻，了解新洲流传的孔子问津故事。' },
      { id: 'm-zhangdu', name: '涨渡湖湿地', town: '新洲', x: .883, y: .337, sourcePage: '120',
        aliases: ['涨渡湖', '涨渡湖湿地公园', '水上森林'], navigation: '涨渡湖湿地公园',
        metro: '导航至涨渡湖湿地公园', address: '新洲区涨渡湖一带',
        description: '以池杉与水面相映的湿地风景见长。沿开放区域游览。' }
    ]
  },
  {
    id: 'dongxihu', name: '东西湖与园博园', label: '东西湖', featured: 'm-gardenexpo', x: .181, y: .375,
    description: '园博园适合看园林展园，金银湖适合散步亲水。',
    sites: [
      { id: 'm-gardenexpo', name: '武汉园博园', town: '东西湖', x: .278, y: .326, sourcePage: '009、077、203',
        aliases: ['园博园'], metro: '7 号线 · 园博园站',
        description: '逛城市主题展园、看园林和水景，也可到园内长江文明馆参观。' },
      { id: 'm-jinyinhu', name: '金银湖湿地公园', town: '东西湖', x: .125, y: .413, sourcePage: '122、203',
        aliases: ['金银湖', '金银湖国家城市湿地公园'], navigation: '金银湖国家城市湿地公园',
        metro: '导航至金银湖国家城市湿地公园', address: '东西湖区金山大道',
        description: '以水生植物为主题，可沿湖步行看荷塘和湿地风景。' }
    ]
  },
  {
    id: 'caidian', name: '蔡甸湖山', label: '蔡甸', featured: 'm-jiuzhen', x: .178, y: .65,
    description: '九真山适合登高，后官湖适合沿湖慢走或骑行。',
    sites: [
      { id: 'm-jiuzhen', name: '九真山', town: '蔡甸', x: .125, y: .624, sourcePage: '114',
        aliases: ['九真山景区', '九真山旅游区'], navigation: '九真山风景区',
        metro: '导航至九真山景区', address: '蔡甸区永安街道炉房村',
        description: '从林间步道登山，沿路看池湖、山林和知音文化景观。' },
      { id: 'm-houguan', name: '后官湖湿地公园', town: '蔡甸', x: .284, y: .684, sourcePage: '123',
        aliases: ['后官湖', '后官湖湿地'], metro: '导航至后官湖湿地公园',
        description: '沿湖绿道漫步或骑行，夜泊枫桥一带适合停下来看看湖面。' }
    ]
  },
  {
    id: 'hannan', name: '经开与汉南', label: '经开·汉南', featured: 'm-longling', x: .273, y: .854,
    description: '军山看林间与荷塘，汉南还有手册列出的通航体验点。',
    sites: [
      { id: 'm-longling', name: '龙灵山生态公园', town: '武汉经开区', x: .345, y: .778, sourcePage: '045、049',
        aliases: ['龙灵山'], metro: '导航至龙灵山生态公园', address: '武汉经济技术开发区军山区片',
        description: '沿林间绿道和湿地慢走，花坡和荷塘景色随季节变化。' },
      { id: 'm-hannan-airport', name: '武汉汉南机场', town: '汉南', x: .195, y: .898, sourcePage: '204',
        aliases: ['汉南机场', '武汉汉南通用机场'], metro: '16 号线 · 通航机场站，按场馆活动指引前往',
        description: '手册列作通航体验点。参观范围和体验项目以活动公告为准。' }
    ]
  },
  {
    id: 'jiangxia', name: '江夏山水与村湾', label: '江夏', featured: 'm-zhuwan', x: .762, y: .819,
    description: '纸坊可登八分山，五里界可逛小朱湾和梁湖漫乡。',
    sites: [
      { id: 'm-zhuwan', name: '小朱湾', town: '江夏', x: .711, y: .757, sourcePage: '108、190–191',
        aliases: ['江夏小朱湾', '小朱湾文创村'], metro: '导航至小朱湾', address: '江夏区五里界街道',
        description: '走进梁子湖畔的村湾，看灰瓦白墙的小院和旧巷。' },
      { id: 'm-bafen', name: '八分山', town: '江夏', x: .609, y: .691, sourcePage: '125',
        aliases: ['江夏八分山'], metro: '导航至八分山，按现场步道指引登山', address: '江夏区纸坊街道西北部',
        description: '沿山间步道到观景台，天气好时可以远眺汤逊湖、黄家湖一带。' },
      { id: 'm-liangxiang', name: '梁湖漫乡', town: '江夏', x: .874, y: .853, sourcePage: '109',
        aliases: ['梁湖漫乡景区'], metro: '导航至梁湖漫乡景区', address: '江夏区五里界街道群益村',
        description: '适合看湖、亲子游或在湖畔休息，体验项目以景区公告为准。' }
    ]
  }
];
