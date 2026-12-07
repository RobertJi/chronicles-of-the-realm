# 美术协作说明

网站的图片放在 Cloudflare R2，不进 git 仓库。页面只引用图片的 key，网址由 `assets.config.mjs` 里的 `ASSETS_BASE` 拼出：`ASSETS_BASE/key`。

## 任务清单

`art/tasks.json` 是唯一的任务来源，每张图一条：

- `key`：R2 对象路径，也是页面引用的路径，例如 `aurelia/events/2-2.webp`。
- `status`：`todo` 待画，`redo` 已有图但要重画，`upload` 图已备好、只差上传（见下面「上传方法」），`done` 已完成。
- `size`、`aspect`、`format`：交付尺寸、比例、格式。
- `usedBy`：图片用在网站哪里。
- `brief`：画面要点。`prompt`：生成提示词，只有 `todo` 和 `redo` 才有。
- `reference`：参考图的 key。`source`：生成来源，例如 `chatcut:23af6deca4`。
- `notes`：重画原因或特别要求。
- `contentFile`：待制作插画对应的内容文件；`family`：生物分类；`priority`：制作顺序，1 优先、2 后续。

生物缺图也须登记在任务清单中，不能仅统计已经引用图片的页面。本批「无死生物」优先级为 1，其余生物为 2。待制作任务保留 `todo`，图片完成检查并上传后，才给对应内容文件添加 `portrait` 并标为 `done`。未接入页面的计划任务不会被远程检查当作线上缺图；已引用或已完成的图片仍必须能访问。

## 交付流程

1. 读 `tasks.json`，挑出 `todo` 和 `redo` 的任务。
2. 按 `prompt` 生成，用 `reference` 里的图做人物与画风参考。
3. 导出为 WebP，质量 82，尺寸与 `size` 一致。
4. 上传到 R2 桶 `chronicles-assets`，对象 key 与任务的 `key` 完全一致。同名覆盖即可。
5. 把任务的 `status` 改成 `done`，`source` 改成新的生成来源，提交 `tasks.json`。
6. 运行 `npm run art:check:remote`，确认没有缺图。

不要把图片提交进仓库。仓库的 `.gitignore` 已经忽略常见图片格式和 `art-output/` 文件夹。

## 画风

### 生物插画：物种差异优先

按用户最新要求，生物插画分别设计配色、材质、背景、光线、笔触与姿态。禁止把固定蓝绿金配色、深蓝底、金圆或金属描边套在所有生物上。同族近亲也须体现毛色、体态、生态和性格差异。毛皮、羽毛、甲壳、宝石、岩石、虚体应采用各自适合的表现方式。统一插画质量、主体可读性和 3:4 交付规格；每张图的独立方案记录在任务的 `visualPlan` 中。

下面的 A 风格是其他专题的既有基准，生物插画不再强制套用这套固定色板和海报构图。

统一用 A 风格：新艺术海报（Art Nouveau）。提示词开头写：

> Match the reference's art style: clean Art Nouveau illustration, smooth confident outlines, flat colors with subtle gradients, minimal texture, limited palette of deep lapis, muted gold, copper, sage green and ivory, simple decorative background with clean empty space.

结尾写：`No text, no border frame, no watermark.`

装备图用深蓝底（#1b2a5a）加一个淡金色大圆，不要纯黑底。参考图是 `aurelia/portrait.webp`。

## 人物外形

- 艾瑞莉娅：森林精灵女性，铜红色长辫，翠绿眼，暖褐肤色，银羽耳饰。头发里的银丝随阶段增多：阶段 I、II 没有，阶段 III 两缕，阶段 IV 很多，阶段 V 满是星光。
- 菲妮亚（母亲）：铜棕发，阶段 III 起有一缕白发，阶段 V 已年迈，大片白发。
- 凯林（兄长）：男性森林精灵，短铜褐发，绿斗篷。阶段 V 是半透明的灵体。
- 托伦：半精灵。1241 DR 是小男孩，1260 年代是少年，1369 DR 起满头白发的游侠队长。
- 伊萨尼尔：年迈的月精灵，白色长发，灰袍，淡蓝长弓。
- 赫伦：月精灵老兵，灰发，脸上有疤，圆盾。
- 伊尔丝瑞：卓尔女祭司，深色皮肤，银色长发，黑袍，蛇首鞭。
- 卡斯托：猎犬执政官，獒犬头，古铜色铠甲，巨剑。

模型容易把配角也画成铜红头发。配角提示词里写明发色，并加上 `do not copy the woman`。

## 无底深渊专题

专题的 59 张图另有一份说明，见 `art/ABYSS.md`：先画哪张、配色、规格、容易画错的地方。

## 神明和传奇

神的头像和圣徽 604 张另有一份说明，见 `art/GODS.md`：规格、先画哪些、容易画错的地方。

## 上传方法

在仓库主人的电脑上运行，用本机已登录的 wrangler 上传，不需要另配密钥。如果提示未登录，请仓库主人运行一次 `npx wrangler login`。

上传或覆盖一张图（在项目根目录运行）：

```bash
npx wrangler r2 object put chronicles-assets/aurelia/lore/holy-symbol.webp \
  --file art-output/aurelia/lore/holy-symbol.webp --content-type image/webp --remote
```

先把新图按 key 保存到 `art-output/` 下的同名路径，再上传，这样本地留有一份与 R2 一致的副本。

同名覆盖后，网站不用重新部署。浏览器和 Cloudflare 可能缓存旧图一段时间，确认时在网址后加 `?v=2` 之类的参数。

## 现有图片

已完成的图放在仓库根目录的 `art-output/` 里，文件路径与 key 一致，这个文件夹不进 git。已于首次部署前全部上传到 R2。

### 已备好的图：status 为 upload

有些图不用画：原书的地图和插图，已经裁好、放大、转成 WebP，放在本机 `art-output/<key>`。这些任务的 `status` 是 `upload`，`kind` 是 `scan`。在项目根目录运行一次：

```bash
npm run art:upload
```

它把每张传到 R2，再把任务标成 `done`，然后提交 `tasks.json`。只想看要传哪些，加 `-- --dry`。不要重画这些图。
