import { defineCollection, reference, z } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { GAIN_KINDS } from './lib/dnd';
import { WORLD_IDS } from './lib/settings';

const affiliations = z.array(z.enum(WORLD_IDS)).transform(ids => [...new Set(ids)]).default([]);

/** 3E 六项属性 */
const abilities = z.object({
  str: z.number().int(),
  dex: z.number().int(),
  con: z.number().int(),
  int: z.number().int(),
  wis: z.number().int(),
  cha: z.number().int(),
});

const classes = z.array(z.object({ name: z.string(), level: z.number().int() }));

/** 数据卡字段：人物当前数据和每个阶段的数据共用这一套 */
const statFields = {
  abilities,
  hp: z.number().int().optional(),
  hitDice: z.string().optional(), // 如「8 HD」
  ac: z.number().int().optional(),
  acDetail: z.string().optional(), // 如「接触 27，措手不及 30」
  bab: z.string().optional(), // 如 "+8/+3"
  initiative: z.string().optional(),
  speed: z.string().optional(),
  saves: z.object({ fort: z.number(), ref: z.number(), will: z.number() }).optional(),
  attacks: z.array(z.object({ name: z.string(), bonus: z.string(), damage: z.string() })).default([]),
  skills: z.array(z.object({ name: z.string(), rank: z.string() })).default([]),
  feats: z.array(z.string()).default([]),
  specials: z.array(z.string()).default([]), // 种族 / 职业特性
  equipment: z.array(z.string()).default([]),
  spells: z.array(z.object({ level: z.string(), list: z.array(z.string()) })).default([]),
};


/** 人物变迁：按时间顺序记录每个阶段。人物卡和传奇人物的传记共用 */
const phaseList = z
  .array(
    z.object({
      title: z.string(),
      period: z.string(), // 世界内时间，如「卓尔战争后第三年」
      level: z.string().optional(), // 如「法师 3」
      text: z.string(),
      portrait: z.string().optional(), // R2 路径
      /** 这一阶段结束时的数据卡；页面会自动和上一阶段对比 */
      stats: z.object({ classes: classes.optional(), ...statFields }).optional(),
      /** 年表：这一阶段按时间顺序发生的事 */
      events: z
        .array(
          z.object({
            when: z.string(), // 如「1241 DR 秋」
            title: z.string(),
            text: z.string(),
            image: z.string().optional(), // R2 路径
          }),
        )
        .default([]),
      /** 装备图鉴：这一阶段的主武器与重要装备，每件可配一张图 */
      items: z
        .array(
          z.object({
            name: z.string(),
            nameEn: z.string().optional(),
            kind: z.string(), // 主武器 / 护甲 / 饰品 / 奇物……
            image: z.string().optional(), // R2 路径
            properties: z.array(z.string()).default([]), // 规则数据，一条一行
            price: z.string().optional(), // 市价
            text: z.string(), // 来历与故事
          }),
        )
        .default([]),
      /** 这一阶段具体强化了什么 */
      gains: z
        .array(
          z.object({
            kind: z.enum(GAIN_KINDS),
            title: z.string(),
            detail: z.string().optional(),
          }),
        )
        .default([]),
    }),
  )
  .default([]);

/** 人物卡：一个 Markdown 文件 = 一个人物，正文写人物故事 */
const characters = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/characters' }),
  schema: () =>
    z.object({
      worlds: affiliations,
      name: z.string(),
      nameEn: z.string().optional(),
      epithet: z.string().optional(), // 称号，如「灰烬之手」
      summary: z.string(), // 一句话介绍，用于列表与分享
      portrait: z.string().optional(), // 立绘的 R2 路径，如 aurelia/portrait.webp
      portraitPrompt: z.string().optional(), // 画像提示词，供 AI 绘图使用
      draft: z.boolean().default(false),
      order: z.number().default(100),

      race: z.string(),
      classes,
      alignment: z.string(),
      deity: z.string().optional(),
      gender: z.string().optional(),
      age: z.string().optional(),
      height: z.string().optional(),
      homeland: z.string().optional(),
      status: z.enum(['在世', '已故', '失踪', '未知']).default('在世'),

      /** 神祇专用：神格、神职、领域等 */
      divine: z
        .object({
          rank: z.string(), // 如「0（准神）」
          portfolio: z.string(),
          domains: z.array(z.string()),
          favoredWeapon: z.string().optional(),
          realm: z.string().optional(),
          pantheon: z.string().optional(),
        })
        .optional(),

      ...statFields,
      /** 数据卡底部的规则说明，如自设规则 */
      notes: z.array(z.string()).default([]),

      /** 人物变迁：按时间顺序记录每个阶段 */
      phases: phaseList,
      tags: z.array(z.string()).default([]),
    }),
});

/** 编年史：故事 / 冒险记录，可关联多个人物 */
const chronicles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/chronicles' }),
  schema: () =>
    z.object({
      worlds: affiliations,
      title: z.string(),
      series: z.string().optional(), // 所属传记，如「星穹之矢传」
      chapter: z.string().optional(), // 如「第一章」
      summary: z.string(),
      period: z.string(), // 世界内时间
      coverCaption: z.string().optional(),
      order: z.number(), // 在编年史中的先后，越小越早
      cover: z.string().optional(), // R2 路径
      coverShape: z.enum(['portrait', 'wide']).default('portrait'), // 竖图或横图
      coverPrompt: z.string().optional(),
      characters: z.array(reference('characters')).default([]),
      draft: z.boolean().default(false),
    }),
});

/**
 * 传奇人物的传记：和艾瑞莉娅一样按阶段写，每阶段有年表、装备、成长和数据卡。
 * 文件在 src/content/bios/<栏>/<slug>.md，id 和神明和传奇里的条目一样是「栏/slug」，
 * 条目页见到同 id 的传记就加上「人物变迁」一节。正文是传记后面的补记，可以空着。
 */
const bios = defineCollection({
  loader: glob({ pattern: '*/*.md', base: './src/content/bios', generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
  schema: z.object({
    lede: z.string().optional(), // 「人物变迁」标题下的一段说明
    notes: z.array(z.string()).default([]), // 数据卡怎么推算的
    phases: phaseList,
  }),
});

/* ───────── 地理志 ───────── */

/**
 * 地理志的目录：一个文件 = 一个位面或地区的专题，正文写一两句导语。
 * 专题页面做好之后填 href；没填 href 的在目录里显示为「待写」。
 */
const gazetteer = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/gazetteer' }),
  schema: z.object({
    slug: z.string(),
    order: z.number(),
    name: z.string(),
    en: z.string(),
    kind: z.string(), // 外层位面 / 内层位面 / 主物质界的地区……
    alignment: z.string().optional(),
    tagline: z.string(),
    traits: z.array(z.string()).default([]),
    cover: z.string().optional(), // R2 路径；待写的专题不填
    coverAlt: z.string().optional(),
    palette: z.tuple([z.string(), z.string()]),
    motif: z.string().default('pits'), // 占位示意画的图样，见 src/lib/abyss-art.ts 的 Motif
    href: z.string().optional(), // 专题首页的路径，如 /abyss/
  }),
});

/* ───────── 位面专题（无底深渊、巴托九狱） ───────── */

const pair = z.tuple([z.string(), z.string()]);
const triple = z.tuple([z.string(), z.string(), z.string()]);
const palette = z.tuple([z.string(), z.string()]); // 占位示意画的两个主色

/** 原书的图：地图、场景。图位在侧栏里，点开看大图。source 写出处 */
const figure = z.object({ image: z.string(), alt: z.string(), caption: z.string(), source: z.string().default('') });

/** 层面：一个 Markdown 文件 = 一层，正文写这一层的样子。各卷共用 */
const layerSchema = z.object({
    worlds: affiliations,
    slug: z.string(),
    order: z.number(), // 排序用的层号
    number: z.string(), // 显示用的层号，如「45–47」
    name: z.string(),
    en: z.string(),
    alias: z.string(),
    rulers: z.array(z.string()).default([]), // 领主的 slug
    rulerText: z.string(),
    traits: z.array(z.string()).default([]),
    tagline: z.string(),
    cover: z.string(), // R2 路径
    palette,
    sites: z.array(z.object({ name: z.string(), en: z.string().default(''), text: z.string() })).default([]),
    hooks: z.array(z.string()).default([]),
    figures: z.array(figure).default([]),
});
const layersOf = (plane: string) => defineCollection({ loader: glob({ pattern: '*.md', base: `./src/content/${plane}/layers` }), schema: layerSchema });
const abyssLayers = layersOf('abyss');
const baatorLayers = layersOf('baator');
const celestiaLayers = layersOf('celestia');
const elysiumLayers = layersOf('elysium');
const arboreaLayers = layersOf('arborea');
const ysgardLayers = layersOf('ysgard');
const arcadiaLayers = layersOf('arcadia');
const bytopiaLayers = layersOf('bytopia');
const beastlandsLayers = layersOf('beastlands');
const airLayers = layersOf('air');
const earthLayers = layersOf('earth');
const fireLayers = layersOf('fire');
const waterLayers = layersOf('water');
const negativeLayers = layersOf('negative');
const positiveLayers = layersOf('positive');
const astralLayers = layersOf('astral');
const etherealLayers = layersOf('ethereal');
const shadowLayers = layersOf('shadow');
const outlandsLayers = layersOf('outlands');
const limboLayers = layersOf('limbo');
const mechanusLayers = layersOf('mechanus');
const pandemoniumLayers = layersOf('pandemonium');
const carceriLayers = layersOf('carceri');
const hadesLayers = layersOf('hades');
const gehennaLayers = layersOf('gehenna');
const acheronLayers = layersOf('acheron');

/** 恶魔的数据卡（精简版）的各项数值 */
const demonStat = z.object({
  type: z.string(),
  alignment: z.string().optional(), // 不写则为「混乱邪恶」
  dice: z.string().optional(), // 生命骰算式，如「10d10+80」；不写则显示「N HD」
  cl: z.number().int().optional(), // 类法术能力的施法者等级，不写则为 20
  hd: z.number().int(),
  hp: z.number().int(),
  init: z.string(),
  senses: z.string(),
  speed: z.string(),
  ac: z.number().int(),
  touch: z.number().int().optional(), // 3 版的神祇数据没有这一项
  flat: z.number().int().optional(), // 3 版的神祇数据没有这一项
  acNote: z.string(),
  bab: z.string().optional(), // 3 版的神祇数据没有这一项
  grapple: z.string().optional(), // 3 版的神祇数据没有这一项
  space: z.string(),
  fort: z.string(),
  ref: z.string(),
  will: z.string(),
  abilities: z.array(z.number().int().nullable()).length(6), // 力敏体智感魅；虚体生物的力量为 null
  defenses: z.array(z.string()),
  attacks: z.array(triple), // 攻击、加值、伤害
  sla: z.array(pair), // 频率、法术列表
  specials: z.array(pair), // 名称、说明
  gear: z.string().optional(),
  /** 神器一级的装备：一件一条，页面上排成图标加介绍。寻常装备仍写在 gear 里 */
  relics: z
    .array(
      z.object({
        name: z.string(),
        en: z.string().optional(),
        icon: z.string().optional(), // R2 路径，800×800
        text: z.string(),
      }),
    )
    .default([]),
  skills: z.string().optional(), // 技能一行，照来源抄
  feats: z.string().optional(), // 专长一行
  ecology: z.string().optional(), // 环境、组织、宝物
  note: z.string().optional(),
});

/**
 * 一份数据卡 = 一个来源。同一种生物在不同的书、不同的版本里数值不一样，
 * 所以数据卡是一个列表，第一份是页面默认显示的，其余的在页面上切换。
 */
const statCard = demonStat.extend({
  source: z.string(), // 出自哪本书，如「《怪物图鉴》」
  edition: z.string().optional(), // 版本，如「3.5 版」
  cr: z.number().optional(), // 这份数据的挑战等级；不写则用条目的 cr
});

/** 领主：一个 Markdown 文件 = 一位，正文写来历。各卷共用 */
const lordSchema = z.object({
    worlds: affiliations,
    slug: z.string(),
    aliases: z.array(z.string()).default([]), // 其他译名，正文里出现时同样会链接到这一页
    order: z.number(),
    name: z.string(),
    en: z.string(),
    epithet: z.string(),
    titles: z.string(),
    race: z.string(),
    layers: z.array(z.string()), // 层面的 slug
    realm: z.string(),
    portrait: z.string(), // R2 路径
    emblem: z.string(), // R2 路径
    symbol: z.string(),
    domains: z.string().default(''), // 牧师领域；没有就不写
    palette,
    tagline: z.string(),
    cr: z.number().int().nullable(),
    crNote: z.string().optional(), // 挑战等级的说明，如「化身」
    stats: z.array(statCard).default([]), // 没有数据卡时写 []
    tactics: z.string().default(''),
    relations: z.array(pair).default([]),
    /** 凡间的追随者：一个修会或教团。body 分段写，gifts 是「本事 — 说明」 */
    following: z
      .object({ name: z.string(), en: z.string(), body: z.string(), entry: z.string(), gifts: z.array(pair) })
      .optional(),
});
const lordsOf = (plane: string) => defineCollection({ loader: glob({ pattern: '*.md', base: `./src/content/${plane}/lords` }), schema: lordSchema });
const abyssLords = lordsOf('abyss');
const baatorLords = lordsOf('baator');
const celestiaLords = lordsOf('celestia');
const elysiumLords = lordsOf('elysium');
const arboreaLords = lordsOf('arborea');
const ysgardLords = lordsOf('ysgard');
const arcadiaLords = lordsOf('arcadia');
const bytopiaLords = lordsOf('bytopia');
const beastlandsLords = lordsOf('beastlands');
const airLords = lordsOf('air');
const earthLords = lordsOf('earth');
const fireLords = lordsOf('fire');
const waterLords = lordsOf('water');
const negativeLords = lordsOf('negative');
const positiveLords = lordsOf('positive');
const astralLords = lordsOf('astral');
const etherealLords = lordsOf('ethereal');
const shadowLords = lordsOf('shadow');
const outlandsLords = lordsOf('outlands');
const limboLords = lordsOf('limbo');
const mechanusLords = lordsOf('mechanus');
const pandemoniumLords = lordsOf('pandemonium');
const carceriLords = lordsOf('carceri');
const hadesLords = lordsOf('hades');
const gehennaLords = lordsOf('gehenna');
const acheronLords = lordsOf('acheron');

/* ───────── 生物库 ───────── */

/**
 * 生物：一个 Markdown 文件 = 一种生物，正文写介绍。
 * name 是全站的标准称谓，aliases 是其他译名。正文里提到任何一个，页面都会自动链接到这种生物的介绍页。
 */
const creatures = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/creatures' }),
  schema: z.object({
    worlds: affiliations,
    common: z.boolean().default(false), // 有世界记载的通用物种仍可由「包含通用资料」找到
    slug: z.string(),
    name: z.string(),
    en: z.string(),
    aliases: z.array(z.string()).default([]),
    family: z.string(), // 塔那厘 / 奥比里斯 / 洛玛拉 / 其他恶魔 / 构装
    cr: z.number().nullable(),
    role: z.string(), // 一个词说它是干什么的
    tagline: z.string(),
    portrait: z.string().optional(), // R2 路径；只有简介、还没排画的条目不写
    palette,
    source: z.string().optional(), // 没有数据卡时写它出自哪本书；有数据卡时出处写在卡里
    /** 写 false 就不进名词库：正文里出现这个名字时不自动加链接。狼、马、精灵这类常用词用 */
    link: z.boolean().default(true),
    /** 只收简介的条目：几项基本信息和它在书里的页码，不配数据卡 */
    facts: z
      .object({
        type: z.string(), // 体型和类型
        alignment: z.string(),
        habitat: z.string(), // 出没地
        page: z.number().int().optional(), // 书里的页码；论坛转述、查不到页码的不写
        crText: z.string().optional(), // 一个条目有几档挑战等级时写范围，如「1/2 到 10」
      })
      .optional(),
    stats: z.array(statCard).default([]), // 没有可靠数据时写 []
    /** 介绍里需要的更多插图 */
    gallery: z.array(z.object({ image: z.string(), caption: z.string() })).default([]),
  }),
});

/**
 * 条目：一页几项基本信息、一段正文、几组小卡片，可以带数据卡。两处用它：
 * - 地理志的费伦一部，文件在 src/content/faerun/<栏>/ 下，栏在 src/lib/faerun.ts 登记
 * - 神明和传奇里的人物、器物，文件在 src/content/legends/<栏>/ 下，栏在 src/lib/legends.ts 登记
 */
const entrySchema = z.object({
  worlds: affiliations,
  slug: z.string(),
  section: z.string(), // 栏的 id，和目录名一样
  order: z.number().default(100),
  name: z.string(),
  en: z.string().default(''),
  aliases: z.array(z.string()).default([]),
  role: z.string().default(''), // 名字上面的一行小字
  tagline: z.string(),
  cr: z.number().optional(), // 人物的挑战等级
  facts: z.array(pair).default([]), // 几项基本信息：名目、内容
  /** 正文后面的分组小卡片，如一界里各位神的领地 */
  groups: z
    .array(
      z.object({
        title: z.string(),
        lede: z.string().optional(),
        items: z.array(z.object({ name: z.string(), en: z.string().optional(), realm: z.string().optional(), body: z.string() })),
      }),
    )
    .default([]),
  stats: z.array(statCard).default([]),
  source: z.string().default('Notion 资料库'),
  image: z.string().optional(), // 条目图，R2 路径；没有就画占位
  figures: z.array(figure).default([]), // 原书插图
});
// 条目的 id 用「栏/文件名」，两栏里可以有同名的 slug
const entryLoader = (dir: string) => glob({ pattern: '*/*.md', base: `./src/content/${dir}`, generateId: ({ entry }) => entry.replace(/\.md$/, '') });
const faerun = defineCollection({ loader: entryLoader('faerun'), schema: entrySchema });
const legends = defineCollection({ loader: entryLoader('legends'), schema: entrySchema });
/**
 * 主物质界里费伦以外的世界：一个世界一个目录 src/content/worlds/<世界>/。
 * world.md 是这一卷的首页（概述、栏、原书插图），<栏>/<条>.md 是条目，写法和费伦一样。
 */
const worlds = defineCollection({
  loader: glob({ pattern: '*/world.md', base: './src/content/worlds', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: z.object({
    name: z.string(),
    en: z.string(),
    planet: z.string(), // 星球和大陆，标题下的小字
    order: z.number().default(100),
    lede: z.string(),
    palette: z.tuple([z.string(), z.string()]),
    shelves: z.array(z.object({ id: z.string(), name: z.string(), en: z.string(), lede: z.string(), noun: z.string() })),
    figures: z.array(figure).default([]),
    source: z.string(),
  }),
});
const worldEntries = defineCollection({
  loader: glob({ pattern: '*/*/*.md', base: './src/content/worlds', generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
  schema: entrySchema,
});
/** 神的头像、圣徽和数据卡：一位神一条，id 是「神系/锚点」。神的文字多半不在这里，见 src/lib/legends.ts */
const godArt = defineCollection({
  loader: file('./src/content/legends/gods.yaml'),
  schema: z.object({
    portrait: z.string().optional(), // R2 路径；只补长文、还没排画的神不写
    emblem: z.string().optional(), // R2 路径
    symbol: z.string().optional(), // 圣徽的文字；god.text 或 text 里写了就不重复
    // 费伦诸界或领主专页里已经有的神，神力、掌管、阵营、圣徽那一句写在这里，写法和 god.text 一样
    text: z.string().optional(),
    // 站里别处没写的神：文字就写在这里
    god: z
      .object({
        name: z.string(),
        en: z.string(),
        text: z.string(), // 「中等神，魔法之神。阵营绝对中立，圣徽是五芒星里的眼睛。」
        plane: z.string().default(''), // 书里的住所；书里没写就空着，神页不显示住所
        href: z.string().default(''), // 地理志里有这一卷就写网址
        note: z.string().optional(),
        frame: z.string().default('3 版'), // 住所的出处，见神页的 frames
      })
      .optional(),
    stats: z.array(statCard).default([]), // 数据卡，写法和生物库一样；有专页的神不在这里写
    /** 神的长文：教义、教会、神殿、化身等，一节一条，body 分段写 */
    lore: z.array(z.object({ title: z.string(), body: z.string() })).default([]),
    loreSource: z.string().optional(),
  }),
});

/** 专题首页：综述、历史、血战等，都在 hub.yaml 一个文件里。各卷共用 */
const hubSchema = z.object({
    worlds: affiliations,
    title: z.string(),
    en: z.string(),
    sub: z.string(),
    kicker: z.string(),
    lede: z.string(),
    cover: z.string(),
    coverAlt: z.string(),
    overview: z.array(z.object({ heading: z.string(), body: z.string() })),
    traits: z.array(pair),
    history: z.array(z.object({ era: z.string(), title: z.string(), image: z.string(), alt: z.string(), body: z.string() })),
    bloodwar: z.object({ image: z.string(), alt: z.string(), body: z.string() }),
    denizens: z.array(z.object({ name: z.string(), en: z.string(), image: z.string(), alt: z.string(), body: z.string() })),
    others: z.array(pair),
    ladder: z.object({ intro: z.string(), rungs: z.array(z.tuple([z.number(), z.string()])) }).optional(),
    hazards: z.array(z.object({ name: z.string(), en: z.string(), cr: z.number().optional(), body: z.string() })),
    politics: z.array(z.tuple([z.string(), z.string(), z.string(), z.string()])), // 关系、领主甲、领主乙、缘由
    faerun: z.object({ title: z.string(), body: z.string(), link: z.string().optional(), linkText: z.string().optional() }).optional(),
    minor: z.object({ intro: z.string(), rows: z.array(z.tuple([z.string(), z.string(), z.string(), z.string(), z.string()])) }).optional(),
    /** 页面上的小标题和提示语；不写就用无底深渊那一卷的说法，默认值在 src/components/plane/HubPage.astro */
    labels: z
      .object({
        bloodwar: z.string(),
        denizens: z.string(),
        hazards: z.string(),
        minor: z.string(),
        minorHead: z.array(z.string()).length(4),
        layersLede: z.string(),
        lordsLede: z.string(),
        descentMark: z.string(),
        descentEnd: z.string(),
        ladderTop: z.string(),
        noCr: z.string(),
      })
      .partial()
      .optional(),
    /** 附加的小节，排在来源之前。id 用作锚点，各卷自己定题目 */
    extras: z
      .array(
        z.object({
          id: z.string(),
          title: z.string(),
          lede: z.string().optional(),
          items: z.array(z.object({ name: z.string(), en: z.string().optional(), body: z.string() })),
        }),
      )
      .default([]),
    sources: z.array(z.string()),
    notes: z.array(z.string()),
    figures: z.array(figure).default([]),
});
const hubOf = (plane: string) => defineCollection({ loader: glob({ pattern: 'hub.yaml', base: `./src/content/${plane}` }), schema: hubSchema });
const abyss = hubOf('abyss');
const baator = hubOf('baator');
const celestia = hubOf('celestia');
const elysium = hubOf('elysium');
const arborea = hubOf('arborea');
const ysgard = hubOf('ysgard');
const arcadia = hubOf('arcadia');
const bytopia = hubOf('bytopia');
const beastlands = hubOf('beastlands');
const air = hubOf('air');
const earth = hubOf('earth');
const fire = hubOf('fire');
const water = hubOf('water');
const negative = hubOf('negative');
const positive = hubOf('positive');
const astral = hubOf('astral');
const ethereal = hubOf('ethereal');
const shadow = hubOf('shadow');
const outlands = hubOf('outlands');
const limbo = hubOf('limbo');
const mechanus = hubOf('mechanus');
const pandemonium = hubOf('pandemonium');
const carceri = hubOf('carceri');
const hades = hubOf('hades');
const gehenna = hubOf('gehenna');
const acheron = hubOf('acheron');


/* ───────── 边栏 ───────── */

/**
 * 边栏：一个 Markdown 文件 = 一篇，挂在位面专题的首页、层面页，或地理志的某一部上。
 * 页面上只列题目和一句话，点开从侧面拉出全文。正文是照原文重写的，不照搬。
 * on 写挂在哪里：位面专题写卷名（如 baator），层面写「卷名/层的 slug」（如 baator/nessus），
 * 地理志的三部写 gz/outer、gz/inner、gz/transitive。一篇可以挂几处。
 * 生物页写 bestiary/<生物的 slug>；一族共有的写 bestiary/family/<族类>，这一族每种生物的页上和生物库首页那一族下面都会列出。
 */
const sidebars = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/sidebars' }),
  schema: z.object({
    title: z.string(),
    en: z.string().default(''),
    group: z.string().default(''), // 同一处的边栏按 group 分组排
    summary: z.string(), // 列表上的一句话
    on: z.array(z.string()).min(1),
    order: z.number().default(100),
    source: z.string(), // 原文出处：书、文章、译者
  }),
});

export const collections = { sidebars, worlds, worldEntries, characters, chronicles, bios, gazetteer, abyss, abyssLayers, abyssLords, baator, baatorLayers, baatorLords, celestia, celestiaLayers, celestiaLords, elysium, elysiumLayers, elysiumLords, arborea, arboreaLayers, arboreaLords, ysgard, ysgardLayers, ysgardLords, arcadia, arcadiaLayers, arcadiaLords, bytopia, bytopiaLayers, bytopiaLords, beastlands, beastlandsLayers, beastlandsLords, air, airLayers, airLords, earth, earthLayers, earthLords, fire, fireLayers, fireLords, water, waterLayers, waterLords, negative, negativeLayers, negativeLords, positive, positiveLayers, positiveLords, astral, astralLayers, astralLords, ethereal, etherealLayers, etherealLords, shadow, shadowLayers, shadowLords, outlands, outlandsLayers, outlandsLords, limbo, limboLayers, limboLords, mechanus, mechanusLayers, mechanusLords, pandemonium, pandemoniumLayers, pandemoniumLords, carceri, carceriLayers, carceriLords, hades, hadesLayers, hadesLords, gehenna, gehennaLayers, gehennaLords, acheron, acheronLayers, acheronLords, creatures, faerun, legends, godArt };
