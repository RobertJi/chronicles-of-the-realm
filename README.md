# 国度编年史 · Chronicles of the Realm

D&D 3E 人物志与编年史的静态网站，用 Astro 搭建。内容都是 Markdown，推送到 GitHub 后由 GitHub Actions 自动发布到 Cloudflare。

## 本地运行

需要 Node 22.23 或更高版本（Astro 7 的要求）。

```bash
npm install
npm run dev      # 本地预览 http://localhost:4321
npm run build    # 生成静态文件到 dist/
```

## 目录

```
src/
  content/
    characters/      人物卡，一个 .md 文件一个人物
    chronicles/      编年史，一个 .md 文件一章故事
    creatures/       生物库，一个 .md 文件一种生物
    abyss/           无底深渊专题：hub.yaml 是专题首页，layers/ 一层一个文件，lords/ 一位领主一个文件
    baator/          巴托九狱专题：文件的摆法和 abyss/ 一样
    celestia/        七重天堂山专题：同上
  content.config.ts  人物卡与编年史的字段定义
  components/        长方形画框、数据卡、人物变迁时间线
  pages/             页面路由
  site.ts            站名、简介、页脚文字
art/
  tasks.json         美术任务清单，每张图一条
  README.md          美术协作说明：画风、人物外形、上传规则
  ABYSS.md           无底深渊专题的美术说明
  BAATOR.md          巴托九狱专题的美术说明
  CELESTIA.md        七重天堂山专题的美术说明
  ELYSIUM.md         极乐境专题的美术说明
  ARBOREA.md         奔放之野专题的美术说明
  YSGARD.md / ARCADIA.md / BYTOPIA.md / BEASTLANDS.md   这四卷的美术说明
  AIR.md / EARTH.md / FIRE.md / WATER.md / NEGATIVE.md / POSITIVE.md   内层位面六卷的美术说明
  ASTRAL.md / ETHEREAL.md / SHADOW.md   过渡位面三卷的美术说明
  OUTLANDS.md / LIMBO.md / MECHANUS.md   外域、混沌海、机械境的美术说明
  PANDEMONIUM.md / CARCERI.md   喧癫空隧、卡瑟利的美术说明
  HADES.md / GEHENNA.md / ACHERON.md   灰色荒野、焦热地狱、阿刻戎的美术说明
  GODS.md            神明和传奇的美术说明：神的头像和圣徽
assets.config.mjs    图片网址前缀（R2）
```

图片不放在仓库里，统一托管在 Cloudflare R2。内容文件里只写图片的 R2 路径，例如 `portrait: aurelia/portrait.webp`；Markdown 正文里的插图写完整网址，例如 `![说明](https://chronicles-assets.robertji.com/aurelia/lore/realm.webp)`。

## 世界志与世界归属

`/worlds/` 是总目录，`/worlds/faerun/` 是费伦卷。Astro 构建时按内容生成各卷索引，不需要数据库。栏目通过网址保存筛选，例如 `/characters/?world=faerun`。加上 `&shared=1` 会同时显示通用资料。打开世界志的单卷时，目录只列该卷有记载的资料。

- 自创人物、编年史、生物、传奇人物、器物、杂记、位面层和领主都可以在 Markdown 文件头填写 `worlds: [faerun]`。有多个世界的记载就写成 `worlds: [faerun, eberron]`，共用同一份正文。人物是自创还是知名人物，仍由所在目录决定。
- 未指定世界或写 `worlds: []` 表示通用。人物、故事和传奇条目请显式填写。通用生物在某卷有记载时，同时写 `worlds` 和 `common: true`，其他卷勾选「包含通用资料」也能找到它。归属依据是本站已有记载，不推断物种的所有可能栖息地。
- 地理条目、地图、插图沿用地理卷目录，边栏按 `on` 中的世界路径归类。大轮诸界由核心规则与灰鹰共用，位面专题在 `hub.yaml` 的 `worlds` 中补记其他世界。神祇按神系和住所归类，同一位神的地理志专页共用此归属。索引逻辑见 `src/lib/world-index.ts`。
- 新增世界先在 `src/lib/settings.ts` 的 `WORLD_IDS` 和 `SETTINGS` 登记标识、名称、简介与封面。已有标识为 `faerun`、`dragonlance`、`greyhawk`、`eberron`、`ravenloft`、`athas`。有地理卷时目录名与标识相同。

运行 `node --test scripts/worlds.test.mjs` 校验归属与链接规则。完成 `npm run build` 后，运行 `node scripts/worlds-check.mjs` 检查各卷链接、锚点和详情页归属，找出遗漏的条目。

## 地理志

页面在 `/gazetteer/`，主导航里的「地理志」。照 3 版的宇宙观分成四部。前三部是大轮的，每部一页、一张图。第四部是主物质界（`/gazetteer/material/`），已有费伦、龙枪、灰鹰、艾伯伦和魔域传奇五卷。

- 外层位面 `/gazetteer/outer/`：诸界罗盘。十六个位面按阵营围成一圈，内圈的阵营环标出善恶、守序混乱的偏向，外域在正中做镜子，指向哪个位面就照出它的题图。
- 内层位面 `/gazetteer/inner/`：元素浑天仪。四元素在赤道上，正负能量在两极；副元素、类元素位面标成暗点。
- 过渡位面 `/gazetteer/transitive/`：三重帷幕。以太、星界、阴影画在主物质界周围。
- 地理志首页是诸界总图，把三部画在一张剖面上，下面是三部的目录。

目录在 `src/content/gazetteer/`，一个专题一个文件：

- `kind` 决定它在哪一部（外层位面 / 内层位面 / 过渡位面）。
- 专题页面做好了就填 `href`（如 `/abyss/`），打开这个专题时导航里亮的是「地理志」。没填 `href` 的在图上和目录里显示为待写，不能点。
- 罗盘上的位置、浑天仪上的方位、三部的说明文字都在 `src/lib/cosmos.ts`。新加的外层位面要在 `WHEEL` 和 `OUTER_GROUPS` 里给它一个位置。
- 题图还没传上 R2 时，图上先显示配色画成的占位，传上去后自动换成题图。

## 位面专题：无底深渊、巴托九狱、七重天堂山

无底深渊在 `/abyss/`，巴托九狱在 `/baator/`，七重天堂山在 `/celestia/`。三卷共用同一套页面：首页、层面页、领主页都在 `src/components/plane/`，各卷在 `src/pages/<卷>/` 下只有几个很短的文件。各卷的名字、路径、强调色和几处说法（统治者叫领主还是圣贤，往后一层是往下还是往上）登记在 `src/lib/planes.ts`。

首页上的小标题和提示语默认用深渊那一卷的说法，别的卷在自己 `hub.yaml` 的 `labels` 里改。`faerun` 和 `minor` 两段可以不写，`politics` 留空时「势力」一节不显示。

要在首页多加一节，写进 `hub.yaml` 的 `extras`：每节一个 `id`、一个题目和几张卡片。领主或圣贤在凡间有修会的，写进他那个文件的 `following`，页面上多出「凡间的追随者」一节。

再加一卷：在 `src/lib/planes.ts` 登记，在 `src/content.config.ts` 照 `baator` 加三个集合，在 `src/lib/lexicon.mjs` 的两处卷名列表里加上它，照 `src/pages/baator/` 建页面文件，在 `src/lib/content.ts` 的 `getPlane` 和 `src/styles/abyss.css` 里加上它，最后在 `src/content/gazetteer/` 里填 `href`。

内容的写法以深渊为例，都在 `src/content/abyss/`：

- 加一层：在 `layers/` 新建一个 `.md`，照着现有文件写。`rulers` 填领主文件里的 `slug`。
- 加一位领主：在 `lords/` 新建一个 `.md`。数据卡写在 `stats` 里，没有就写 `stats: []`。
- 专题首页的综述、历史、血战、势力、其他层面，改 `hub.yaml`。

图位在真图上传到 R2 之前显示一幅占位示意画，画法在 `src/lib/abyss-art.ts`。新加的层面要在那里的 `LAYER_MOTIF` 里挑一种标志物，新加的领主要在 `GLYPH` 里画一个邪徽线稿，不加也能显示，只是占位画比较素。

## 生物库与名词链接

页面在 `/bestiary/`。一种生物一个文件，放在 `src/content/creatures/`：

- `name` 是全站的标准称谓，`aliases` 是其他译名。
- 站内正文（位面专题、编年史）提到标准名或别名时，页面会自动把它变成指向介绍页的链接，每页每个名字只链第一次。领主的名字同样处理。做这件事的是 `src/lib/lexicon.mjs`。
- 加一种生物：复制一个现有文件改。数据卡写在 `stats` 里，没有可靠数据就写 `stats: []` 并用 `source` 注明它出自哪本书，页面会显示「暂无数据卡」。介绍里需要更多插图，写在 `gallery` 里。
- 一种生物在几本书、几个版本里都有数据时，`stats` 里一份来源写一项，每项用 `source` 写书名、`edition` 写版本，挑战等级和条目不一样时加 `cr`。第一项是默认显示的，其余的在页面上点来源切换。领主的 `stats` 同样处理。
- 只收简介的条目：不配数据卡，写 `stats: []`、`source` 写书名，另加 `facts`（`type` 类型、`alignment` 阵营、`habitat` 出没地、`page` 书里的页码；一条里有几档挑战等级时加 `crText`）。正文用自己的话写两三句。`portrait` 可以不写，页面只显示占位画。名字是常用词的（狼、马、精灵、鬼魂）加 `link: false`，正文里就不会自动链过去。《怪物图鉴》的条目都照这个做，《邪魔宝典》和两本《魔族法典》补进来的一百三十种也是。
- 《传奇等级手册》的怪物带数据卡：五十四种新条目，另给半巫妖补了一张，来源写「《传奇等级手册》」。典范生物是模板，只收简介。数值照 3.5 版 SRD 的传奇怪物一章（开放内容，是这本书的修订版），页码照 2002 年的印本；白、黑两种史拉蟾 SRD 没有收，照印本录，卡上标 3.0 版。接触和措手不及原文没有印，是按防御等级的各项加值推算的，卡片底部有说明。能力说明是照着重写的短句，技能和专长表没有收。
- 来源写「Notion 资料库」的卡，录自站长自己在 Notion 里整理的生物库（工作区「D&D Database」）。数值照 Notion 抄，介绍和特殊能力的说明是照着重写的短句。`edition` 写它用的是哪一版规则（3 版、3.5 版、Pathfinder），认不出来的不写。Notion 里记漏、记串的地方，卡片底部的 `note` 有说明。
- 数据卡另有三个可以不写的字段：`skills` 技能、`feats` 专长、`ecology` 环境、组织和宝物，各占一行，照来源抄。
- `npm run names:check` 列出正文里用了别名的地方，方便统一改成标准名；两个条目抢同一个名字时会报错。

## 费伦，神明和传奇

站里不设单独的「百科」。Notion 资料库里生物以外的内容，按题材分到两处。

费伦是地理志主物质界一部里的一卷，页面在 `/gazetteer/faerun/`。主物质界一部的定义是 `src/lib/cosmos.ts` 的 `MATERIAL`，页面是 `src/pages/gazetteer/material.astro`；费伦诸界不在主物质界里，是费伦自己的宇宙，跟着这一卷走：

- 四栏：费伦诸界、费伦大陆、费伦的势力、风土。栏在 `src/lib/faerun.ts` 登记。
- 一条一个文件，放在 `src/content/faerun/<栏>/<slug>.md`。`order` 定次序，`facts` 是页面上方的几项基本信息，`groups` 是正文下面的分组小卡片（每张卡 `name`、`en`、`realm`、`body`），正文用 Markdown 写。
- 加一栏：在 `FAERUN_SHELVES` 里加一项，再建同名目录。

神明和传奇，页面在 `/legends/`，导航里有一项：

- 首页按神系排，点一个神系进去是里面的神，一位一个图位，再点进去是这位神的一页（`/legends/pantheons/<神系>/<神>/`）。神系在 `src/lib/legends.ts` 的 `PANTHEONS` 里登记。
- 图位是一个 3:4 的长方形画框：里面是头像，圣徽做成圆章压在画框下沿（`src/components/legends/GodFrame.astro`）。图的路径记在 `src/content/legends/gods.yaml`，一位神一条，`id` 是「神系/锚点」；费伦的神圣徽的文字也写在那里。地理志里有专页的神用专页的图。新加一位神要在这里加一条，并在 `art/tasks.json` 里加两条任务。
- 神不单写文件，`getGods()` 从三处汇出来：`gods.yaml` 里带 `god` 的条目（3 版《神祇与半神》等书里的神，神力、掌管、阵营、圣徽写成一句 `text`）、费伦诸界各条里题目叫「神祇领域」的分组、各卷领主里 `race` 写「神祇」的。费伦诸界或领主专页里已经有的神，那一句补在 `gods.yaml` 同一条的 `text` 里。
- 神的数据卡写在 `gods.yaml` 那一条的 `stats` 里，写法和生物库一样，详情页有卡就显示。现在有七十张，都照 3 版《神祇与半神》的数据块。地理志里有专页的神用专页的卡。
- 数据卡里神器一级的装备写在 `relics`（名字、英文名、图标的 R2 路径、介绍），页面上排成图标加介绍（`src/components/abyss/RelicList.astro`）；寻常装备仍写在 `gear`。每件神器在 `art/tasks.json` 里有一条图标任务。
- 费伦的神按它住的那一界归神系，对照表是 `FR_REALM`，个别不随住处的写在 `FR_GOD`。
- 人物、器物是条目，放在 `src/content/legends/figures/`、`relics/`，写法和费伦的条目一样；人物可以带 `stats` 数据卡，写法和生物库一样。`notes/` 里是附在首页底下的说明。

两处的条目都不进名词链接的词表，条目之间要互相指，用 Markdown 链接写。内容录自站长的 Notion 资料库（工作区「D&D Database」），照着重写成短句，没有照搬。

## 边栏和原书插图

位面专题的首页、层面页，地理志三部的页面，侧栏里可以挂「边栏」：一篇篇较长的杂记，页面上只列题目和一句话，点开从右边拉出全文。网址带 `#sb-<文件名>` 时，打开页面就拉出那一篇。

- 一篇一个文件，放在 `src/content/sidebars/`。`on` 写挂在哪里：卷名（`baator`），层面（`baator/nessus`，斜杠后面是层的 slug），地理志三部（`gz/outer`、`gz/inner`、`gz/transitive`）。一篇可以挂几处。`group` 是分组，`order` 定次序，`source` 写原文出处。
- 正文用 Markdown，小标题用 `###`。插图写完整网址：`![替代文字](https://chronicles-assets.robertji.com/sidebars/xxx.webp "图注")`，单独成段，页面上可以点开看大图；图没传上 R2 时整块不显示。
- 内容照原文重写，不照搬。第一批取自「最深的地下城」（Undertopia）的多元宇宙研究一栏。组件在 `src/components/sidebar/`。

原书的地图和插图写在各卷 `hub.yaml`、层面文件的 `figures` 里（`image`、`alt`、`caption`、`source`），排在侧栏的边栏下面，点开看大图。这些图在 `art/tasks.json` 里的状态是 `upload`：已经裁好放在本机 `art-output/`，运行 `npm run art:upload` 传上 R2。

## 纯美苹果园资料包

2026-12-08 从纯美苹果园（goddessfantasy.net）三版两个板块的抓取包里补进来的内容。包里 592 帖多半是问答，对得上站里各区的不多。

补的原则：讲谁的事，就写在谁的页上。大公的教团是各位大公页上的边栏，魔鬼共有的脾性挂在魔鬼的生物页上，神的事写进神的长文，地方的事写进那一层的 `sites`。不往位面首页上堆。

- 生物页可以挂边栏了。`on` 写 `bestiary/<生物的 slug>` 挂在一种生物上；写 `bestiary/family/<族类>` 挂在一族上，这一族每种生物的页上都列出，生物库首页那一族下面也列一次。
- 神：侏儒神系加四位（《石之族裔》新添的）。
- 巴哈姆特多了一张《位面志》的数据卡，和《神祇与半神》那张并列。
- 论坛转述的生物查不到页码的，`facts` 里不写 `page`，页面上出处后面就不带页码。
- 来源行写发帖人和年份，再写它转述的是哪本书。帖子是同好的翻译和整理，照着重写，没有照搬。第三方的书在出处里写明不是官方设定。

## 只收 3 版和 3.5 版

2026-12-08 起，站里只留 3 版和 3.5 版的内容。出处是 1 版、2 版、4 版的条目都删了：各卷的「1 版《神祇与半神》里的神」和 2 版异域三本位面书的小节，2 版异域的边栏，2 版的人物、器物、神和生物，浩劫残阳整卷。

- 新加内容先看出处的版本，不是 3 版或 3.5 版的不收。出处里混着旧版的，只取 3 版有依据的部分。
- 同好写的文章不算旧版出处，留着，来源行里写明是同好的写法。
- 希腊、北欧、埃及三个神系只留 3 版《神祇与半神》里有数据卡或长文的神，神力和阵营照数据卡。

## 人物志与首页扉页

人物志按来源分为两卷，均可按中英文名或称号检索。

- [自创人物](/characters/#originals) 读取 `src/content/characters/`，按 `order` 从小到大排列，同序按中文名排序。一位时显示传略和各章入口，两位起自动排成肖像名录，首页下方选录前四位。编年史里的 `characters` 决定人物卡上关联的篇章。
- [知名人物](/characters/#figures) 直接读取 `src/content/legends/figures/`，与神明和传奇共用条目、画像和网址。群像算一条记录。这里的别名也可以检索。
- 首页扉页使用 `src/site.ts` 里的 `SITE.opening.chapter` 和 `lines` 选定首章与引文。立绘跟随该章的第一位关联人物，增添自创人物或调整名录顺序不会更换首章。

## 新增一个自创人物

1. 在 `art/tasks.json` 里为这个人物的每张图加一条任务，交给美术 agent 生成并上传到 R2。
2. 新建 `src/content/characters/<人物名>.md`，可以复制 `aurelia.md` 改，图片字段填任务里的 key。
3. 文件名就是网址：`aurelia.md` 对应 `/characters/aurelia/`。

字段说明见 `src/content.config.ts`。常用的几个：

- `portrait`：立绘的 R2 路径，如 `aurelia/portrait.webp`。不填就显示首字纹章。
- `portraitPrompt`：画像提示词，页面上可展开复制，方便重新生图。
- `classes`：职业与等级，总等级会自动算。
- `abilities`：六项属性，调整值自动算。
- `divine`：神祇才需要填，包括神格、神职、领域。
- `phases`：人物变迁，按时间顺序写，每个阶段可以配一张图。
- `draft: true`：草稿，只在本地 `npm run dev` 时显示。

正文写人物传记或设定，支持 Markdown 标题、引用、列表和插图。

## 新增一章编年史

新建 `src/content/chronicles/<文件名>.md`：

```yaml
---
title: 林梢之女
series: 星穹之矢传        # 同一部传记的章节会归在一起
chapter: 第一章
summary: 一句话简介
period: 1212 DR · 坠星谷   # 世界内时间
order: 1                  # 越小越靠前，决定上一章 / 下一章
cover: aurelia/phase-1.webp      # R2 路径
coverShape: portrait          # 竖图 portrait 或横图 wide
coverCaption: 插图说明
characters: [aurelia]     # 关联人物，填人物文件名
---
```

## 部署

推送到 GitHub 的 `main` 分支后，`.github/workflows/deploy.yml` 会自动构建，并通过 `wrangler.jsonc` 发布到 Cloudflare。

第一次需要准备：

1. 在 Cloudflare 后台「管理账户 → 账户 API 令牌」创建令牌，模板选「编辑 Cloudflare Workers」。
2. 在 Cloudflare 后台首页右侧复制「账户 ID」。
3. 在 GitHub 仓库「Settings → Secrets and variables → Actions」添加两个密钥：`CLOUDFLARE_API_TOKEN` 和 `CLOUDFLARE_ACCOUNT_ID`。

之后每次 `git push` 都会自动更新网站，也可以在 GitHub 的 Actions 页面手动运行。

网站地址是 `https://chronicles.robertji.com`，在 `wrangler.jsonc` 的 `routes` 里配置，部署时 Cloudflare 会自动创建 DNS 记录和 HTTPS 证书。要换域名，同时改 `wrangler.jsonc` 和 `astro.config.mjs` 里的 `site`。

## 字体

字体随站点一起打包（思源宋体与 IM Fell English），不依赖 Google Fonts，在国内也能正常加载。

## 检查图片

```bash
npm run art:check          # 对比页面引用的图片和任务清单
npm run art:check:remote   # 另外检查每张图在 R2 上能否访问
```
