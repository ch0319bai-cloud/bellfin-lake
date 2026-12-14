# 听澜渔记 · Bellfin Lake

<!-- makefun-badges -->
[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200) [![Rank](https://make.fun/badge/best-fishing-game-20261213-1200/ch0319bai-cloud/bellfin-lake/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200) [![Reward](https://make.fun/badge/best-fishing-game-20261213-1200/ch0319bai-cloud/bellfin-lake/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
<!-- end-badges -->

戴斗笠的大熊猫沿水而行，从秋日峰林游到翠竹丹崖，再上雪山天池。看漂、扬竿、控线，在鱼冲刺时顺着提示带竿。水下只见一道鱼影，入篓才揭晓真身。可以自由垂钓收集鱼拓与诗句，也可以用 40 枚游戏金币参加一局龙门试炼。

参赛项目为 [make.fun · Make the best fishing game](https://make.fun/c/best-fishing-game-20261213-1200)。

![听澜湖入篓的鎏金丹霞锦鲤、题诗和今日渔获](screenshots/01-cover.jpg)

| 竹海峡 · 咬钩 | 雪岭天池 · 控线 | 龙门试炼 · 选牌 |
| --- | --- | --- |
| [![浮漂下沉，等橙点进入金弧](screenshots/02-bite.jpg)](screenshots/02-bite.jpg) | [![跟随浪向，在金心化浪](screenshots/03-reel.jpg)](screenshots/03-reel.jpg) | [![按剩余鱼饵与潮印选择一张牌](screenshots/04-draft.jpg)](screenshots/04-draft.jpg) |

## 本地游玩

在本目录用 Node 22.18 或更高版本执行 `node serve.ts`，再用 Chrome 打开 [本地湖面](http://127.0.0.1:8080/)。也可用任意静态 HTTP 服务器托管 `game/`。无需安装依赖或构建。浏览器首次按键或点击后启动声音。首次进入跟随浏览器语言，按 C 切换中英文。两种语言下都保留中文题字、中英鱼名和题诗的英文意译。

游戏从听澜小筑开始。按 Enter 或 L 展开行旅图，按 1 前往听澜湖。第一次到湖边时按 Enter 跟着钓一尾，按 Esc 跳过。教学时日晷暂停，蓄力、扬竿和化浪会等你操作。第一尾鱼计入正式渔获。已有经验后重学会进入独立练习，结束后回到原进度。

**Quick start** — From the lodge, press L for the map and 1 for Bellfin Lake. Enter starts the guided cast. Esc skips it. Aim for ripples. Hold Space or the left mouse button and release on green. Wait for **BITE**, then tap once. Hold to reel and release to ease the line. Keep tension in green and follow green arrows with A/D or a mouse sweep. Only landed fish reveal their identity. **J** opens the journal, **B** the shop, **G** gear and **U** progression. Press **R** between casts to return home. Click a fish in the tank to see its print. At level 4, **T** on the shore opens Dragon Gate. Spend 40 coins for five bait, draft a blessing before each cast, earn ten seals and land the guardian. **C** switches languages. **H** replays the lesson.

| 操作 | 方法 |
| --- | --- |
| 小筑 | 用 ← → 翻看鱼缸，每页最多三款。点游鱼可查看对应鱼拓。点击装备架配装，点击桌上卷轴选择水域。 |
| 回家 | 在岸边自由垂钓、空竿时按 R 或 Home。往返保留当天的渔获和剩余时间。 |
| 入门 | 空竿时按 H 重学，教学中按 K 跳过。U 打开成长册，↑ ↓ 翻看各级解锁说明。 |
| 找鱼 | 移动鼠标瞄准水上波圈，或用方向键调整目标。绿色准星表示鱼群活跃。 |
| 抛竿 | 按住空格或鼠标左键蓄力。金星标出所瞄距离，绿区按鱼竿射程、瞄准角度和鱼群范围计算。轨迹错开鱼群时，绿区仅标出瞄准点附近。松手后保留本竿力度、实际投距和命中结果。 |
| 扬竿 | 忽略浮漂的轻颤。出现 BITE 时按一下，橙点掠过金色环段时命中可增值 25%。 |
| 控线 | 按住提高张力，松开降低张力。跟随绿区，填满下方金色进度条。避免持续过紧或过松。 |
| 化浪 | 浪向预告变绿时，按提示轻点 A / D、← / → 或向该侧横扫鼠标。成功会拉回张力并推进 15%，张力指针在绿区内的金色小格时推进 23%。需要化浪的鱼累计错过三次就会逃脱。 |
| 查日志 | J 打开渔获记录与鱼诗谱，← → 翻页，Q / E 切换上下卷，1–6 选鱼种，↑ ↓ 选外观。也可点某一条渔获。 |
| 看珍品 | 鎏金或流彩鱼入篓时自动播放动画。空格、Esc 或点击跳过。在鱼诗谱选中已收集的珍品，按 R 回看。 |
| 商店 | B 打开商店，1 买下一档鱼竿，2 买下一档饵料，3 和 4 买听潮铃和流光玉佩。两件饰品自动生效。 |
| 配装 | G 打开行囊。↑ ↓ 选择鱼竿、饵、线，← → 或 1–3 选择款式，Enter 确认。三种鱼线免费。 |
| 游历 | 空竿时按 L 查看山水行旅和可选奖励。按 1–3 或点击已解锁的水域出发。 |
| 试炼 | 4 级后空竿时按 T 选借用的装备，Enter 扣费入场。1–3 选牌，R 换手，T 看牌组。中途退出可在牌组中按 X 再按 Enter。 |
| 帮助 | Esc 或 P 暂停并查看帮助，C 切换中英文，V 切换青绿山水与程序水墨，M 切换声音。 |

小筑和湖畔共用日晷，游戏内从 06:00 到 19:00 共 4 分钟。圆窗外的山水随本次游历的水域变化。太阳沿山脊升落，水面倒影和屋内光束跟着移动，黄昏点灯。菜单、教学、珍品过场和钓获卡暂停时间。日落时已咬钩的鱼还能收完。若当天一直留在小筑且无渔获，天黑后自动进入次日清晨。有渔获则先展示结算。

自由垂钓无需达到每日配额。当天钓满 3 尾、集齐 5 个鱼种、渔获总值达到 500，分别额外获得 15、40、60 金币，每项每天奖励一次。日志记录渔获价值，钱包另计奖励和花费。

进入次日保留装备、余额和最高日收入。鱼诗谱、经验进度、余额、购买记录、当前配装、语言和教学状态会保存在同一浏览器、同一站点。刷新后从小筑清晨开始，恢复自由垂钓的竿、饵和线。当天日志和进行中的试炼不恢复，已付入场费不退。禁用本地存储时，进度只在当前页面保留。可读取旧版六页图册，已绝版的特殊外观标记为旧藏。

## 龙门试炼与山水行旅

每局 5 份饵，松手抛竿才消耗。可在 3 竿、3 饵、3 线中自由搭配，借用装备不改变购买记录。20 张牌分为补给、钓技和奇遇，每竿前从三张里选一张。开局可换手一次，攒到 4 枚潮印再获一次换手机会。比如用「点水」配「聚水」走精准路线，或用「险滩」缩窄绿区换取额外潮印。

每尾入篓得 1 印，珍稀以上、完美扬竿、特殊外观各加 1 印。攒满 10 印后还需钓起守关鱼才拿到 120 金币。日落、用完饵或主动退出会结算，保留钓获、收藏和经验。最后一份饵仍可通关，返饵先于断粮结算。

每尾经验为 10 加上稀有度序号的三倍，再加外观序号的五倍，两项序号均从 0 起算。三地灵感来自[漓江峰林](https://www.liriver.org.cn/page/article/zjlj.ljjj)、[武夷山九曲溪](https://wysgjgy.fujian.gov.cn/gygk/gygl/bsds/201711/t20171114_5511814.htm)与[玉龙雪山蓝月谷](https://www.ynxc.gov.cn/uploadfile/s61/2024/0419/20240419094809765.pdf#page=9)。水域和鱼类设定均为创作。

每次升级会介绍新内容。达到等级即可前往新水域，商店物品还需花金币购买。普通鱼每尾 10 点经验，从 1 级升到 2 级需要 15 尾普通鱼。此后每级单独需要 240、360、510、720、990、1350 点。稀有鱼与珍品可加快成长，跑鱼、奖励金币和回放不给经验。旧存档首次读取时保留原有等级和本级已积累的经验，后续按新门槛升级。

| 等级 | 累计经验 | 新内容 | 探索提示 |
| --- | --- | --- | --- |
| 1 | 0 | 听澜湖 Bellfin Lake | 在波圈练习落点，试用三种鱼线，收集鱼拓。 |
| 2 | 150 | 渔具铺 Tackle Shop | 翠羽竿 80，萤光虫 45。远投与缩短等候各有用处。 |
| 3 | 390 | 竹海峡 Bamboo Gorge | 丹崖、拱桥与萤火。中远水有两种当地特有鱼。 |
| 4 | 750 | 龙门试炼 Dragon Gate | 每局 40 金币。借用装备，选牌挑战守关鱼。 |
| 5 | 1260 | 星竹与月影 Master Tackle | 星竹竿 210，月影飞蝇 120。需逐档升级。 |
| 6 | 1980 | 雪岭天池 Snowcrest | 雪峰、冰岸与飞雪。换上远投竿，早晚各探一次深潭。 |
| 7 | 2970 | 听潮铃 Tide Bell | 160 金币，延长 0.35 秒扬竿时间。 |
| 8 | 4320 | 流光玉佩 Jade Pendant | 260 金币，珍品外观出现概率乘 1.35，可与听潮铃叠加。 |

## 鱼诗谱

每处水域都有莲湾、晴川、深潭三个钓点。莲湾的涌浪缓而久，晴川浪尖来得快，深潭大浪后还会有一股回流。蓄力时显示目标钓点的大鱼概率，按当地鱼种、时段、装备与卡牌的权重合算。命中鱼群可缩短 28% 的等待时间。地点、时段、落点精准度和装备影响鱼群分布。12 种鱼分四档，基础抽取权重依次为 45、25、9、3，实际概率还要按栖息地等条件调整。稀有度越高，扬竿时间和安全区越窄，化浪要求也更高。普通和精良鱼仅有本色。6 种珍稀或传说鱼还有鎏金、流彩外观，共 24 款。三种外观的价值系数依次为 1、1.6、2.25。任意外观达到体长门槛都能解锁诗句。

<details>
<summary>查看全部鱼种与题诗出处，含图鉴剧透</summary>

| 鱼种 | 解锁体长 | 题诗出处 |
| --- | --- | --- |
| 石纹鲈 | 32 cm | 范仲淹[《江上渔者》](https://zh.wikisource.org/zh-hans/江上漁者) |
| 绶带鳟 | 50 cm | 本作原创《溪鳟》 |
| 丹霞锦鲤 | 62 cm | 戴叔伦[《兰溪棹歌》](https://m.gushiwen.cn/mingju/juv_8b6827907f4b.aspx) |
| 翠翎鲈 | 48 cm | 储光羲[《钓鱼湾》](https://zh.wikisource.org/zh-hans/雜詠五首/釣魚灣) |
| 紫须鲶 | 74 cm | 本作原创《夜鲶》 |
| 冠日鱼 | 51 cm | 白居易[《暮江吟》](https://zh.wikisource.org/wiki/暮江吟) |
| 芙蓉金鱼 | 24 cm | 汉乐府[《江南》](https://zh.wikisource.org/zh-hans/江南_%28漢樂府%29) |
| 银月鲫 | 32 cm | 杜甫[《陪郑广文游何将军山林》](https://ctext.org/wiki.pl?chapter=856224&if=gb&remap=gb) |
| 桃花鳜 | 49 cm | 张志和[《渔歌子》](https://www.sard.ruc.edu.cn/essjq/2d1a563520514ec1b191005bff7ef8a4.htm) |
| 星盘鳐 | 56 cm | 本作原创《夜渡》 |
| 青玉龙鱼 | 75 cm | 本作原创《玉龙》 |
| 玄甲鲟 | 95 cm | 本作原创《溯川》 |

</details>

钓获画笺按初遇、刷新纪录、珍品或得诗等情况落印。鱼诗谱记录每个鱼种的最长体长和各款外观的收集次数。珍品动画《金鳞照水》与《流彩映月》按本次钓获的鱼种实时绘制，回看不重复发放金币。

### 钓手的动作

蓄力时熊猫后引，松开时重心前移，扬竿时双爪上提。按住收线时一爪稳住竿柄，另一爪带动摇柄，松手后线轮减速。化浪成功时会顺着带竿方向摆动。提竿太早、断线或脱钩时，熊猫先随竿回弹再垂头。自由垂钓可以立刻重抛，试炼里按键或点击可以跳过失落动作。成功入篓时会眯眼笑着抬爪庆祝，珍品在过场结束后庆祝。

### 五首场景配乐

| 场景 | 曲名 | 听感 |
| --- | --- | --- |
| 听澜小筑 | 灯下归舟 | 低音区的三拍摇篮曲 |
| 听澜湖 | 枫渡 | 滑弦和泛音，随水波舒展 |
| 竹海峡 | 竹雨 | 笛音和轻快的木质节拍 |
| 雪岭天池 | 雪落无声 | 长音和冰磬般的高音 |
| 龙门试炼 | 龙门催潮 | 低鼓与切分拨弦 |

进入新场景时旧曲渐弱，新曲渐入。咬钩和收线时背景音乐降低音量，让浮漂和鱼线的声音更清楚。按 M 可以关闭或恢复声音。

## 美术与声音

游戏采用固定视角的 2.5D 画面。默认画风使用本次开发中以原创文字提示通过 GPT Image 生成的七张本地 WebP 纹理，分别是三联山水、熊猫钓手、十二种鱼、神秘鱼影、苔石钓台、三地水边景物和小筑内景。日轮、河雾、飞鸟、动态倒影、鱼跃水花和光泽变化由 Canvas 2D 实时绘制。听澜湖有浮荷，竹海峡有草洲，雪岭天池有浮冰。按 V 切到由代码绘制的另一套水墨山水。水墨山水与鱼图由本项目的绘图代码预绘成 ink.webp 和 school.webp。两套画风都在浏览器本地运行，不调用图像服务。四张参赛图均为 Chrome 实际游戏截图。

大熊猫的短吻和眼斑参考了[成都大熊猫繁育研究基金会的和花介绍](https://www.pandafoundation.cn/star/22/101/001/2023-04-19/1137.html)。鱼拓、卡牌和珍品动画由程序绘制。Web Audio 合成五声音阶旋律和钓鱼音效，文字使用系统字体。

## 打包与检查

在 PowerShell 下执行以下命令。

```powershell
node --test tests/fishing.test.mjs
$env:MAKEFUN_OUTPUT_DIR = 'out'
node main.ts
$env:MAKEFUN_OUTPUT_DIR = 'out-repeat'
node main.ts
node tools/verify.mjs out out-repeat
```

在 Bash 下可执行 `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`。比赛环境使用默认的 `/output`。入口仅交付游戏、四张截图和官方库生成的 dossier.json。截图信息记录在 `shots.json`，截图原件未经过后期处理。校验脚本会将两个输出目录的每个文件与源码、原图及官方库重建的结果逐字节比较。

## 源文件

| 文件 | 职责 |
| --- | --- |
| game/index.html、game/src/main.js | 画布、自适应缩放、键鼠、固定步长主循环 |
| game/src/fishing.js | 选鱼、抛竿、浮漂、刺鱼、张力、经济和日程 |
| game/src/motion.js | 钓手的姿态、动作衔接、摇轮惯性与竿尖位置 |
| game/src/render.js、lake.js、shanshui.js、pier.js | 线与漂、浪花、湖光、山水与码头 |
| game/src/panda.js、fish.js、volume.js、paint.js | 大熊猫、十二种鱼、曲面着色与画布工具 |
| game/src/portraits.js | 熊猫、钓台、三地水面物件和鱼类纹理，珍品着色 |
| game/src/academy.js | 双语入门教学与成长册 |
| game/src/trial.js、trial-art.js、journey.js | 配装、抽牌、过关与结算、经验和区域分布 |
| game/src/collection.js、rubbing.js、reveal.js | 题诗、鱼拓、印章、本地收藏和珍品过场 |
| game/src/lodge.js、interface.js | 小筑、收藏鱼缸、窗景与光影、操作面板、图鉴和商店 |
| game/src/audio.js、score.js | Web Audio 合成、五首乐谱、场景切换与声音反馈 |
| tools/paint-hills.js、tools/paint-fish.js | 水墨山水与鱼图的绘制源码，成品已随游戏打包 |
| main.ts、vendor/makefun-game.ts | 交付入口与官方原版打包库 |
| serve.ts、tests/fishing.test.mjs、tools/verify.mjs、tools/badges.mjs | 本地预览、玩法测试、交付校验和 README 徽章生成 |

游戏代码与绘制内容按 [MIT](LICENSE) 授权，官方打包库保留 kit 原文件。

## 赛事信息

本项目参加 [make.fun 钓鱼游戏悬赏](https://make.fun/c/best-fishing-game-20261213-1200)，规则见[官方 kit](https://make.fun/c/best-fishing-game-20261213-1200/kit)。页面顶部的徽章由 `node tools/badges.mjs "ch0319bai-cloud/bellfin-lake"` 在本地生成。游戏本身离线运行。
