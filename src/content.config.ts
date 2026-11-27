import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { GAIN_KINDS } from './lib/dnd';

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


/** 人物卡：一个 Markdown 文件 = 一个人物，正文写人物故事 */
const characters = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/characters' }),
  schema: () =>
    z.object({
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
      phases: z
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
        .default([]),
      tags: z.array(z.string()).default([]),
    }),
});

/** 编年史：故事 / 冒险记录，可关联多个人物 */
const chronicles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/chronicles' }),
  schema: () =>
    z.object({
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

export const collections = { characters, chronicles };
