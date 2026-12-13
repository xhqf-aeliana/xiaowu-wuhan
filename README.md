# 小武 · 武汉手绘游览图

直接打开 `dist/index.html` 可以浏览导览和使用内置问答。自由提问、连续追问和即时播报使用下面的本机接待服务。

接待页的四个入口对应武汉介绍、数命 SPU 社区、武汉旅游规划和 SPU 与 SAIG。手机端使用底栏导航。接待首页和常用问答支持五种语言，详细地点与路书资料以中文显示。

## 接待问答

在接待页输入问题或用麦克风提问。可以改日期、同行人和路线，或顺着上一条回答继续问。说「能帮我导航过去吗」或「在地图上标出来」时，接待员会接着前面聊过的地点给出「在导览图定位」按钮。点按后，导览图会放大并高亮选中的地标。多个目的地可以点选，路线可以按顺序看站点。导览里的「回到对话」会恢复聊天位置和输入框的草稿。文字路线也可分享给同行人。点「清空」开始新一轮对话。

本机版使用 Python 3 和可访问的 OpenAI 兼容模型服务。先在项目根目录构建网页。

    python scripts/build.py

在一个终端启动模型服务。

    llama-server -m Qwen3.5-4B-Q4_K_M.gguf --alias xiaowu-local --ctx-size 8192 --parallel 1 --reasoning off --reasoning-budget 0 --no-ui --host 127.0.0.1 --port 8131

在项目根目录的另一个终端启动接待服务。

    python scripts/serve_voice.py --chat-base-url http://127.0.0.1:8131/v1

在这台电脑打开 [本机接待页](http://127.0.0.1:8128/)。Qwen 模型文件约 2.74 GB，放到运行模型命令的目录或传入完整路径。[llama.cpp b13007](https://github.com/ggml-org/llama.cpp/releases/tag/b13007) · [Qwen3.5-4B Q4_K_M 模型](https://huggingface.co/unsloth/Qwen3.5-4B-GGUF/resolve/main/Qwen3.5-4B-Q4_K_M.gguf)

其他兼容服务可用 `--chat-base-url` 和 `--chat-model` 配置，API 密钥由接待进程的 `XIAOWU_CHAT_KEY` 环境变量提供。问答检索资料位于 `assets/chat/knowledge.json`。查询武汉近期天气时可读取未来七天的公开预报。[Open-Meteo](https://open-meteo.com/en/docs)

## 语音接待

在接待页按住输入框旁的麦克风，等提示「在听」后开始说，松手识别并提问。录音时手指上滑再松开可以取消。也可以轻点开始，再点一下结束。初次使用时请允许浏览器访问麦克风，再按页面提示操作。

自动播报默认开启。提问后，有语音的回复会自动播放。点聊天区上方的「自动播报开」可以关闭并停止正在播放的回复。页面会记住这个选择。关闭后仍可点「听小武说」单独播放这一条。13 段内置普通话使用同一青年男声，覆盖常用旅行、社区和赛事问题。启动接待服务时可加 `--tts-url http://127.0.0.1:8126/v1/audio/speech`，连接提供 Qwen3-TTS Dylan 音色、模型别名 `guide` 的语音服务，现场生成中文回复的播报。英语、日语和韩语可使用浏览器播报。

Cloudflare 正式站目前使用原版 Dylan 录音播报有录音的导览。任意中文自由问答仍可显示文字，但未配置实时 Dylan 服务前不会换用其他音色。

要使用本机普通话识别，请装好 FFmpeg 并确认命令行可以执行 `ffmpeg`。在项目根目录安装语音依赖，再启动接待服务。

    python -m pip install -r scripts/requirements-voice.txt

识别模型随源码压缩包提供，临时录音在本机转文字后清除。单文件和其他语种使用浏览器语音识别服务，支持情况取决于设备和浏览器。

## 导览与行程

在底栏打开「导览」。「全市」展示武汉城区、黄陂、新洲、东西湖、蔡甸、经开与汉南、江夏。点图中的片区可放大查看景点。点「武汉城区」或「城区」，可以浏览一桥两山、汉口老街、省博与东湖、光谷科技四条游线。

主导航第二项「清单」直接打开 `#catalog`，可以按景点名、地铁站或片区搜索，也可以按人文地标、山水自然、街巷美食和 SPU 社区筛选。手机清单用双列封面展示每个地点的实景照片。点击详情里的「在导览图定位」可切到地图，返回清单时保留搜索和筛选。原来的 `#map?catalog=1` 链接仍可使用。「导览」打开手绘地图，首页「认识武汉」继续提供城市介绍。离线版内置全部图片。照片出处见景点详情与 `assets/visit-details.json`，公开授权照片在详情内附原始出处与授权链接。

手机可单指拖动、双指缩放，电脑可用鼠标拖动和滚轮缩放。图下的加减按钮可以调整大小，点「全览」回到当前图的整体视角。键盘焦点进入图面后，可用方向键移动、加减键缩放，按 0 回到全览。

点封面或图上的地标可打开详情，查看实景照片、介绍、交通和已核对的门票、开放时间。选「在导览图定位」可以高亮这一站。「问小武」带上当前景点继续聊天，「坐地铁怎么去」把这一站的交通发到对话里。手机从底部打开详情和聊天，宽屏可同时查看地图、详情和聊天。图面为片区游览示意。社区卡片列有街区及路口参考位置，接待楼栋和入口请向社区确认。

路书支持半日到三日、同行人、首日主题和选填日期。已有的常规周一休馆安排会调整相应站点。在路书内点「看站点」可依照当天顺序查看已收录地点。馆方、社区和赛事安排以官方通知为准。

## 构建

使用 Python 3 在项目根目录运行。

    python scripts/build.py

构建会生成 `dist/index.html` 与兼容原入口名的 `dist/saig_receptionist_workbench.html`。两者内容相同。静态部署使用整个 `dist` 目录，`dist/audio` 提供可通过网页地址播放的音频文件。完整接待服务同时提供 `/api/chat` 和语音接口，跨设备部署时使用同源 HTTPS 以支持手机麦克风。单文件可离线查看手绘图、游线和收录的地点资料，并内嵌常用播报。开发源码在 `src`，图片在 `assets/images`。总览片区和新增景点在 `src/atlas-regions.js` 维护，手势交互在 `src/map-viewport.js` 维护，地标图标在 `src/landmark-icons.js` 维护。

## 来源

- 总览按随附《武汉概览》的「自然地理」「建置·沿革」梳理方位和片区，景点和活动以随附《2026武汉旅游产品手册》为基础。江岸智民里和光谷创新天地的社区资料参照随附《数命SPU社区说明》。
- 武汉博物馆的轮椅和婴儿车借用、场馆地址与常规开放信息参照市文旅局的参观指南。[武汉市文化和旅游局](https://wlj.wuhan.gov.cn/zfxxgk/fdzdgknr/jgjj/zsdw/202008/t20200827_1437246.shtml)
- 汉阳造文化创意产业园的名称、地址和厂房沿革参照园区运营方，琴台站交通参考汉阳文旅。[武汉城建集团](https://whucg.cn/industrial-real-estate/12895.html) · [汉阳文旅](https://hanyang.hmltec.com/index.php?c=show&id=136)
- 地点卡、路线分享、连续追问、按住说话和播报开关的交互参考了同题作品的公开演示。[豚豚·游江城](https://tuntun.0xray.ai/)
- 普通话录音转文字使用 Sherpa-ONNX 与 Zipformer 中文模型，加入武汉地名词表 `models/mandarin/hotwords.txt`。模型许可证见 `models/mandarin/LICENSE`。[模型来源](https://huggingface.co/csukuangfj/sherpa-onnx-streaming-zipformer-zh-14M-2023-02-23)
- 内置普通话使用 Qwen3-TTS 的 Dylan 音色。口播稿在 `assets/audio/mandarin.json`，模型许可证在 `assets/audio/LICENSE-QWEN.txt`。[Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS)
- 口播按机器合成普通话测评中的字音、停连和重音要求制作。「黎黄陂」的「陂」读 pí，口播稿用同音字控制读音。[教育部发布说明](https://www.moe.gov.cn/jyb_xwfb/gzdt_gzdt/s5987/202603/t20260326_1432152.html) · [武汉市民政局地名资料](https://mzj.wuhan.gov.cn/zwgk_918/zc/zcfg/wmz/202501/t20250115_2518559.shtml)
- 光谷创新天地项目位于光谷六路与神墩一路交汇处。[中信泰富地产项目资料](https://www.cp-properties.cn/index.php?a=show&c=index&catid=27&id=23&m=content)
- 智民里街区参照采用中山大道与天津路交叉口附近的规划位置。[武汉市自然资源和城乡建设局公示](https://spxx.zrzyhgh.wuhan.gov.cn/Listjyh.asp?cid=1509&ctype=2&page=913)
- 高德入口按已核对的地点标识直接打开相应景点，也提供景点名搜索。[高德单点标注文档](https://developer.amap.com/api/uri-api/guide/mobile-web/point) · [黄鹤楼公园](https://ditu.amap.com/place/B001B0IY32) · [汉阳造广告创意园](https://ditu.amap.com/place/B001B16QFV)
- 接待首页背景 `assets/images/wuhan-rivers-illustration.webp`、城区细图 `assets/images/wuhan-scenic-guide.webp` 和全市总览 `assets/images/wuhan-wide-atlas.webp` 由内置 ImageGen 生成。图上文字和可点选的地标由网页叠加。
- 地标图标参考各地点的外观特征绘制。[黄鹤楼原始设计](https://www.wuhan.gov.cn/zjwh/whrw/202608/t20260826_2838750.shtml) · [湖北省博物馆](https://www.hubei.gov.cn/gbhis/2008/2008-5.pdf#page=52) · [湖北省科技馆新馆](https://www.wuhan.gov.cn/zwgk/xxgk/zdjsxm/ssqk/202011/t20201120_1515970.shtml) · [光谷空轨列车](https://jtj.wuhan.gov.cn/jtzx/zwdt/202305/t20230512_2199322.shtml)

全市总览画面的生成提示

> Create a beautiful original square hand-painted visitor atlas of the whole WUHAN municipality, seen in a high bird's-eye viewpoint. This is a SCENIC OVERVIEW canvas with the northern and eastern countryside and the southwest and southern countryside included far outside the central city. Paint original quiet and nostalgic Japanese animation background techniques with warm watercolor and light opaque gouache, textured paper, an earthy cream and sage landscape, airy blue-green waterways, cherry and soft apricot accents, subtle sunlight, recognisable little buildings and uncluttered composition suitable for reading on a phone. Edge-to-edge continuous country and city landscape, not a grid of separate panels, no frames, no title or ANY text or letters or numerals, no pins, no compass, no colored boundary lines, no diagrams or inset panels. Respect these seven very deliberately positioned and distinct vignette clusters, with ample clear smooth grass, sky-blue water or light-toned landscape near every cluster to accept HTML tourist labels later. Wuhan's broad blue Yangtze runs from BOTTOM-LEFT toward middle around x=50%, y=55%, then bends across the upper-right toward the right edge around y=37%; a distinctly narrower Han River enters from the LEFT around y=49% and visibly joins the Yangtze near the compact central city at about x=47%, y=53%. Have a distinct East Lake looping wooded shore just right and slightly below central city. (1) NORTH/Huangpi around x=45%, y=20%: asymmetrical dark-green mountain ridge, a little traditional red-and-ochre roof temple high on one slope, a turquoise elongated ravine lake and open meadows with a scattering of purple flowers. (2) NORTHEAST/Xinzhou around x=80%, y=30%: a low symmetrical Chinese academy courtyard with warm grey tiled roofs and white walls in greenery; a distinctive flooded grove with tall slender rust and green cypresses at the water's edge, away from the main river. (3) NORTHWEST/Dongxihu around x=20%, y=40%: a little classical garden pavilion, broad lotus wetland with a wooden boardwalk and scattered green garden exhibition courtyards. (4) CENTER/Wuhan three towns around x=48%, y=54%: one visibly small but unmistakable golden five-eaved Yellow Crane Tower and miniature historic blue-grey steel Yangtze Bridge between compact city neighborhoods at the confluence; the CITY footprint should occupy only about ten percent of the composition, surrounded by countryside. (5) WEST-SOUTHWEST/Caidian around x=22%, y=63%: rounded forest ridge and a green lakeside path around still Houguan Lake, no text. (6) SOUTHWEST/Hannan around x=25%, y=81%: open Yangtze river meadow and a small grassy curved crescent-shaped park on the river bank, with light reedbeds and no amusement rides. (7) SOUTH-SOUTHEAST/Jiangxia around x=73%, y=78%: white-walled black-tiled and wood Chinese lakeside village by a larger blue Liangzi Lake, soft hills and small lotus beds. Features are illustrated and symbolic rather than surveyed, make the relative arrangement easy to read with highest amount of open land under the upper mountains and alongside the eastern lakes, no giant legend or text. Original illustration, not a photograph. REJECT any writing or symbols inside the artwork.

接待首页背景的生成提示

> Create an original anime-background illustration for the header of a Wuhan pedestrian guide map. Show the meeting of two calm blue rivers, a modest green bridge in the middle distance, a small ochre Chinese tower inspired by Yellow Crane Tower, soft rolling green banks, traditional red-roof buildings peeking through trees, and pale morning clouds. Use hand-painted Japanese pastoral cel-animation backgrounds as the aesthetic reference, with warm gouache, pencil texture, cream sunlight, soft moss green and river blue, evocative of a quiet childhood summer. Horizontal panoramic layout, wide open pale cream daylight on the left third for dark real HTML text, detailed scene concentrated on the right half, scene read from a slightly elevated viewpoint. Keep the composition airy and very readable in a narrow website hero crop. The result is an illustration, not a navigational map. No text, signs, characters, logos, borders, or UI elements.

导览图画面的生成提示

> Create a production-ready, beautifully illustrated WUHAN CHINA scenic visitor-guide-map background, NO TEXT OR LETTERS OR NUMBERS, NO LABELS OR PINS anywhere. A nearly square artwork, ideally square, completely filled edge to edge with a watercolor and opaque gouache pictorial plan on warm cream paper; no separate frame, no inset diagram, no banner. Nostalgic cozy Japanese animated countryside art direction, original imagery, gentle morning golden light, sage green leaf shadows, turquoise blue water, soft orange/vermillion tile roofs and fine ink linework. This is a visitor map seen from a high bird's eye, with memorable buildings painted as little miniature dioramas on very clear miniature terrain. Prioritize beautiful composition while conforming to the following sketch positions so annotations can be layered with HTML: an actual broad winding Yangtze blue-green ribbon runs from the BOTTOM LEFT corner rising toward TOP CENTER and then upper right edge, dividing northwest Hankou from southern Wuchang. A smaller Han River comes in from LEFT MIDDLE (~y=40%) to join near x=36%, y=40%. A single clearly drawn wide grey historic river bridge crosses the broad river at x=35%, y=60%, from Hanyang landing upper left to Wuchang lower right. Draw four unmistakable visual clusters with spacious soft backgrounds between them. Cluster 1 top left, center x=25%, y=24%: Hankou historic waterfront little blocks of brick shikumen rowhouses and one clearly visible pale western customs clock tower. Cluster 2 left and lower middle surrounding bridge, center x=35-45% y=66%: small grey-roof Qingchuan pavilion on green Hanyang hill to left of bridge, iconic and large five-storey golden and ochre Yellow Crane Tower with turned-up roofs and red columns just across bridge near x=51% y=71%, clearly above miniature trees, a few narrow paths. Cluster 3 main right-middle near x=76% y=45%: distinct, irregular turquoise East Lake shore with tiny pale causeway and many trees, one low sprawling traditional dark roof Hubei museum building on the western lakeshore, the water is distinct from Yangtze. Cluster 4 lower right near x=78% y=83%: modest modern Guanggu campus with a silver-blue modern science hall, one tiny elevated blue skytrain visible on viaduct, generous landscaping. On remaining areas gentle clusters of trees, some pathways, pale farmland-park textures. The four spreads should feel like one lovely hand-painted tourist guide, spacious and designed for phone downscaling, landmark silhouettes well defined, high contrast of water and land. Avoid roads or buildings that imply perfect cartography, avoid a huge grid, avoid generic fairytale castle or other cities, avoid people at the edge. No lettering, no title, no border, no captions, no numbered dots, no compass rose, no UI. The artwork is the map only, top-down enough to read like scenic visitor-map signage, not a skyline or a horizontal landscape panorama.
