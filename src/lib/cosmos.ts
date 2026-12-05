/**
 * 地理志的宇宙图：把各卷按 3 版的宇宙观分成四部，并给前三部的图一个位置。
 *
 * - 外层位面：十六个位面按阵营围成一圈（诸界罗盘），外域在正中。
 * - 内层位面：四元素在赤道上，正负能量在两极（元素浑天仪）。
 * - 过渡位面：星界、以太、阴影，画在主物质界周围（诸界总图）。
 * - 主物质界：凡人住的世界，一个世界一卷。没有仪器，卷不在 gazetteer 集合里，见 MATERIAL。
 *
 * 一卷属于哪一部，看 src/content/gazetteer/ 里的 kind 字段。
 */

export type SectionId = 'outer' | 'inner' | 'transitive';

export interface Section {
  id: SectionId;
  kind: string; // 对应 gazetteer 的 kind
  name: string;
  en: string;
  href: string;
  lede: string;
  instrument: string; // 这一部的图叫什么
  hint: string; // 图下面的操作提示
}

export const SECTIONS: Section[] = [
  {
    id: 'outer',
    kind: '外层位面',
    name: '外层位面',
    en: 'The Outer Planes',
    href: '/gazetteer/outer/',
    lede: '信念和德行凝成的地方，凡人死后的灵魂去这里。十六个位面按阵营围成一个轮，外域在正中。',
    instrument: '诸界罗盘',
    hint: '指针指向哪个位面，中间的镜子就照出哪里。点下去翻开这一卷。',
  },
  {
    id: 'inner',
    kind: '内层位面',
    name: '内层位面',
    en: 'The Inner Planes',
    href: '/gazetteer/inner/',
    lede: '构成万物的材料。四种元素在中间一圈，生与死的能量在两极。',
    instrument: '元素浑天仪',
    hint: '暗点是副元素和类元素位面，还没有成卷。',
  },
  {
    id: 'transitive',
    kind: '过渡位面',
    name: '过渡位面',
    en: 'The Transitive Planes',
    href: '/gazetteer/transitive/',
    lede: '位面之间的路。以太通往内层，星界通往外层，阴影贴着主物质界的背面。',
    instrument: '三重帷幕',
    hint: '指向一层帷幕看它的介绍，点下去翻开这一卷。',
  },
];

export const sectionOfKind = (kind: string) => SECTIONS.find((s) => s.kind === kind);

/** 第四部：主物质界。里面的卷是一个个世界，现在只有费伦（src/lib/faerun.ts） */
export const MATERIAL = {
  id: 'material' as const,
  name: '主物质界',
  en: 'The Material Plane',
  href: '/gazetteer/material/',
  lede: '凡人住的地方：有日月星辰，有山海城邦，别的位面都绕着它说话。一个世界一卷。',
};

/** 四部，页尾互相指路用 */
export const PARTS: { id: SectionId | 'material'; name: string; en: string; href: string }[] = [...SECTIONS, MATERIAL];

/* ───────── 诸界罗盘 ───────── */

/** 外环的十六个位面，从正上方（中立善良）起，顺时针。善在上，恶在下，守序在左，混乱在右 */
export const WHEEL: { slug: string; latin: string }[] = [
  { slug: 'elysium', latin: 'Elysium' },
  { slug: 'beastlands', latin: 'Beastlands' },
  { slug: 'arborea', latin: 'Arborea' },
  { slug: 'ysgard', latin: 'Ysgard' },
  { slug: 'limbo', latin: 'Limbo' },
  { slug: 'pandemonium', latin: 'Pandemonium' },
  { slug: 'abyss', latin: 'The Abyss' },
  { slug: 'carceri', latin: 'Carceri' },
  { slug: 'hades', latin: 'Hades' },
  { slug: 'gehenna', latin: 'Gehenna' },
  { slug: 'baator', latin: 'Baator' },
  { slug: 'acheron', latin: 'Acheron' },
  { slug: 'mechanus', latin: 'Mechanus' },
  { slug: 'arcadia', latin: 'Arcadia' },
  { slug: 'celestia', latin: 'Mount Celestia' },
  { slug: 'bytopia', latin: 'Bytopia' },
];

/** 罗盘正中的位面 */
export const HUB = 'outlands';

/** 阵营环上的八个阵营名，角度同罗盘（0 = 正上方，顺时针） */
export const ALIGN_MARKS: { deg: number; text: string }[] = [
  { deg: 0, text: '中立善良' },
  { deg: 45, text: '混乱善良' },
  { deg: 90, text: '混乱中立' },
  { deg: 135, text: '混乱邪恶' },
  { deg: 180, text: '中立邪恶' },
  { deg: 225, text: '守序邪恶' },
  { deg: 270, text: '守序中立' },
  { deg: 315, text: '守序善良' },
];

/** 阵营的四种颜色：善金、恶血、守序银蓝、混乱紫 */
const AXIS = {
  good: [226, 196, 106],
  evil: [176, 57, 58],
  law: [157, 180, 208],
  chaos: [166, 120, 200],
};

/** 罗盘上某个角度的阵营色 */
export function alignColor(deg: number): string {
  const t = (deg * Math.PI) / 180;
  const w = {
    good: Math.max(0, Math.cos(t)),
    evil: Math.max(0, -Math.cos(t)),
    chaos: Math.max(0, Math.sin(t)),
    law: Math.max(0, -Math.sin(t)),
  };
  const sum = w.good + w.evil + w.chaos + w.law;
  const c = [0, 1, 2].map((i) =>
    Math.round((w.good * AXIS.good[i] + w.evil * AXIS.evil[i] + w.chaos * AXIS.chaos[i] + w.law * AXIS.law[i]) / sum),
  );
  return `rgb(${c.join(',')})`;
}

/** 一个位面在罗盘上的角度；外域和不在轮上的返回 undefined */
export function wheelDeg(slug: string): number | undefined {
  const i = WHEEL.findIndex((w) => w.slug === slug);
  return i < 0 ? undefined : i * 22.5;
}

/** 外层位面的目录：按善、中立之轴、恶分三组，组内从守序到混乱 */
export const OUTER_GROUPS: { name: string; en: string; slugs: string[] }[] = [
  { name: '上层诸界', en: 'The Upper Planes', slugs: ['arcadia', 'celestia', 'bytopia', 'elysium', 'beastlands', 'arborea', 'ysgard'] },
  { name: '中立之轴', en: 'The Axis of Balance', slugs: ['mechanus', 'outlands', 'limbo'] },
  { name: '下层诸界', en: 'The Lower Planes', slugs: ['acheron', 'baator', 'gehenna', 'hades', 'carceri', 'abyss', 'pandemonium'] },
];

/* ───────── 元素浑天仪 ───────── */

/** 炼金符号（SVG path，画在 -10..10 的方框里） */
export const GLYPH: Record<string, string> = {
  fire: 'M0-8.5L8 6.5H-8Z',
  water: 'M0 8.5L8-6.5H-8Z',
  air: 'M0-8.5L8 6.5H-8ZM-8.5 1.5H8.5',
  earth: 'M0 8.5L8-6.5H-8ZM-8.5-1.5H8.5',
  positive: 'M0-4.5A4.5 4.5 0 1 1 0 4.5A4.5 4.5 0 1 1 0-4.5M0-9V-6.5M0 9V6.5M-9 0H-6.5M9 0H6.5M-6.4-6.4L-4.6-4.6M6.4 6.4L4.6 4.6M-6.4 6.4L-4.6 4.6M6.4-6.4L4.6-4.6',
  negative: 'M0-7A7 7 0 1 1 0 7A7 7 0 1 1 0-7M-4.5 0H4.5',
  astral: 'M0-9L2 -2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z',
  ethereal: 'M-9-3.5Q-4.5-7 0-3.5T9-3.5M-9 3.5Q-4.5 0 0 3.5T9 3.5',
  shadow: 'M0-7A7 7 0 1 1 0 7A7 7 0 1 1 0-7M3-6.3A7 7 0 0 1 3 6.3',
};

/** 浑天仪上的位置：赤道是一个椭圆，两极在上下 */
export const ARMILLARY = {
  rx: 360,
  ry: 112,
  pole: 380,
  /** 四元素在赤道上的参数角（0 = 右，顺时针，90 = 前） */
  elements: { fire: 0, earth: 90, water: 180, air: 270 } as Record<string, number>,
  /** 副元素：两种元素之间 */
  para: [
    { t: 45, name: '岩浆' },
    { t: 135, name: '软泥' },
    { t: 225, name: '冰' },
    { t: 315, name: '烟' },
  ],
  /** 类元素：元素和能量之间 */
  quasi: [
    { el: 'fire', pos: '光辉', neg: '灰烬' },
    { el: 'earth', pos: '矿石', neg: '尘埃' },
    { el: 'water', pos: '蒸汽', neg: '盐' },
    { el: 'air', pos: '闪电', neg: '真空' },
  ],
  /** 单字标记 */
  mark: { fire: '火', earth: '土', water: '水', air: '气', positive: '生', negative: '死' } as Record<string, string>,
  order: ['positive', 'air', 'fire', 'water', 'earth', 'negative'],
};

export const INNER_GROUPS: { name: string; en: string; slugs: string[] }[] = [
  { name: '四元素', en: 'The Elemental Planes', slugs: ['air', 'fire', 'water', 'earth'] },
  { name: '两极', en: 'The Energy Planes', slugs: ['positive', 'negative'] },
];

/** 极坐标转直角坐标：deg 从正上方起顺时针 */
export function polar(r: number, deg: number): [number, number] {
  const t = (deg * Math.PI) / 180;
  return [r * Math.sin(t), -r * Math.cos(t)];
}

export const fx = (n: number) => Math.round(n * 100) / 100;
