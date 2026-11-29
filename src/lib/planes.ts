/**
 * 地理志里按「位面」写的专题：一卷一个条目。
 * 各卷共用同一套页面（首页、层面页、领主页），内容各自放在 src/content/<id>/ 下。
 */
export interface Plane {
  id: 'abyss' | 'baator' | 'celestia' | 'elysium' | 'arborea' | 'ysgard' | 'arcadia' | 'bytopia' | 'beastlands' | 'air' | 'earth' | 'fire' | 'water' | 'negative' | 'positive' | 'astral' | 'ethereal' | 'shadow' | 'outlands' | 'limbo' | 'mechanus' | 'pandemonium' | 'carceri' | 'hades' | 'gehenna' | 'acheron';
  /** 路径前缀，如 /abyss */
  base: string;
  name: string;
  /** 加在页面外层的 class，用来换强调色；见 src/styles/abyss.css */
  theme: string;
  /** 首页主图的占位示意画 */
  heroPalette: [string, string];
  heroMotif: string;
  /** 这一卷怎么称呼它的统治者：领主 / 圣贤 */
  lordWord: string;
  /** 统治者的标志叫什么：邪徽 / 圣徽 */
  symbolWord: string;
  /** 层面页翻页时，去上一层、下一层的说法。深渊和九狱越往后越深，天堂山越往后越高 */
  toPrev: string;
  toNext: string;
  /** 没有挑战等级时显示什么 */
  noCr: string;
  /** 没有数据卡时的说明 */
  noCard: string;
  /** 面包屑里的类别，不写则为「外层位面」 */
  kind?: string;
}

export const PLANES: Record<Plane['id'], Plane> = {
  abyss: {
    id: 'abyss', base: '/abyss', name: '无底深渊', theme: '', heroPalette: ['#7a2630', '#c9682e'], heroMotif: 'pits',
    lordWord: '领主', symbolWord: '邪徽', toPrev: '往上', toNext: '往下', noCr: '没有挑战等级', noCard: '她是神祇，不按恶魔领主的数值衡量。',
  },
  baator: {
    id: 'baator', base: '/baator', name: '巴托九狱', theme: 'baator', heroPalette: ['#4a1f24', '#cf3f4f'], heroMotif: 'towers',
    lordWord: '领主', symbolWord: '邪徽', toPrev: '往上', toNext: '往下', noCr: '—', noCard: '手头的资料没有这位大公的数值。',
  },
  celestia: {
    id: 'celestia', base: '/celestia', name: '七重天堂山', theme: 'celestia', heroPalette: ['#26335a', '#a9c7e8'], heroMotif: 'clouds',
    lordWord: '圣贤', symbolWord: '圣徽', toPrev: '往下', toNext: '往上', noCr: '天界圣贤',
    noCard: '手头的资料没有这位圣贤的数值。',
  },
  elysium: {
    id: 'elysium', base: '/elysium', name: '极乐境', theme: 'elysium', heroPalette: ['#2f4a2c', '#b7d67a'], heroMotif: 'clouds',
    lordWord: '圣贤', symbolWord: '兽形', toPrev: '往下游', toNext: '往上游', noCr: '圣贤', noCard: '手头的资料没有这位圣贤的数值。',
  },
  arborea: {
    id: 'arborea', base: '/arborea', name: '奔放之野', theme: 'arborea', heroPalette: ['#2a2445', '#c7a6f0'], heroMotif: 'clouds',
    lordWord: '圣贤', symbolWord: '标记', toPrev: '往上', toNext: '往下', noCr: '圣贤', noCard: '手头的资料没有这位圣贤的数值。',
  },
  ysgard: {
    id: 'ysgard', base: '/ysgard', name: '约瑟园', theme: 'ysgard', heroPalette: ['#1f3a44', '#5fb8c8'], heroMotif: 'clouds',
    lordWord: '神祇', symbolWord: '圣徽', toPrev: '往上', toNext: '往下', noCr: '没有挑战等级', noCard: '手头的资料没有这位神的数值。',
  },
  arcadia: {
    id: 'arcadia', base: '/arcadia', name: '世外桃源', theme: 'arcadia', heroPalette: ['#3a2a1f', '#d9a070'], heroMotif: 'clouds',
    lordWord: '神祇', symbolWord: '圣徽', toPrev: '往上', toNext: '往下', noCr: '没有挑战等级', noCard: '手头的资料没有这位神的数值。',
  },
  bytopia: {
    id: 'bytopia', base: '/bytopia', name: '双生天堂', theme: 'bytopia', heroPalette: ['#3a3418', '#ecd06a'], heroMotif: 'clouds',
    lordWord: '神祇', symbolWord: '圣徽', toPrev: '去对面', toNext: '去对面', noCr: '没有挑战等级', noCard: '手头的资料没有这位神的数值。',
  },
  beastlands: {
    id: 'beastlands', base: '/beastlands', name: '兽野', theme: 'beastlands', heroPalette: ['#1f3a24', '#6fc08a'], heroMotif: 'clouds',
    lordWord: '神祇', symbolWord: '圣徽', toPrev: '往亮处', toNext: '往暗处', noCr: '没有挑战等级', noCard: '手头的资料没有这位神的数值。',
  },
  air: {
    id: 'air', kind: '内层位面', base: '/air', name: '气元素位面', theme: 'air', heroPalette: ['#24405a', '#a8d8f0'], heroMotif: 'clouds',
    lordWord: '领主', symbolWord: '徽记', toPrev: '往上', toNext: '往下', noCr: '—', noCard: '手头的资料没有数值。',
  },
  earth: {
    id: 'earth', kind: '内层位面', base: '/earth', name: '土元素位面', theme: 'earth', heroPalette: ['#2e2820', '#b9a070'], heroMotif: 'clouds',
    lordWord: '领主', symbolWord: '徽记', toPrev: '往上', toNext: '往下', noCr: '—', noCard: '手头的资料没有数值。',
  },
  fire: {
    id: 'fire', kind: '内层位面', base: '/fire', name: '火元素位面', theme: 'fire', heroPalette: ['#3a1410', '#ff7a3a'], heroMotif: 'clouds',
    lordWord: '领主', symbolWord: '徽记', toPrev: '往上', toNext: '往下', noCr: '—', noCard: '手头的资料没有数值。',
  },
  water: {
    id: 'water', kind: '内层位面', base: '/water', name: '水元素位面', theme: 'water', heroPalette: ['#102a44', '#3aa0d9'], heroMotif: 'clouds',
    lordWord: '领主', symbolWord: '徽记', toPrev: '往上', toNext: '往下', noCr: '—', noCard: '手头的资料没有数值。',
  },
  negative: {
    id: 'negative', kind: '内层位面', base: '/negative', name: '负能量位面', theme: 'negative', heroPalette: ['#0c0c14', '#8a7ab0'], heroMotif: 'clouds',
    lordWord: '领主', symbolWord: '徽记', toPrev: '往上', toNext: '往下', noCr: '—', noCard: '手头的资料没有数值。',
  },
  positive: {
    id: 'positive', kind: '内层位面', base: '/positive', name: '正能量位面', theme: 'positive', heroPalette: ['#3a3420', '#fff0b0'], heroMotif: 'clouds',
    lordWord: '领主', symbolWord: '徽记', toPrev: '往上', toNext: '往下', noCr: '—', noCard: '手头的资料没有数值。',
  },
  astral: {
    id: 'astral', kind: '过渡位面', base: '/astral', name: '星界', theme: 'astral', heroPalette: ['#2a2c3a', '#c8ccdc'], heroMotif: 'clouds',
    lordWord: '领主', symbolWord: '徽记', toPrev: '往上', toNext: '往下', noCr: '—', noCard: '手头的资料没有数值。',
  },
  ethereal: {
    id: 'ethereal', kind: '过渡位面', base: '/ethereal', name: '以太位面', theme: 'ethereal', heroPalette: ['#283438', '#a8d0c8'], heroMotif: 'clouds',
    lordWord: '领主', symbolWord: '徽记', toPrev: '往上', toNext: '往下', noCr: '—', noCard: '手头的资料没有数值。',
  },
  shadow: {
    id: 'shadow', kind: '过渡位面', base: '/shadow', name: '阴影位面', theme: 'shadow', heroPalette: ['#16161a', '#9a9aa8'], heroMotif: 'clouds',
    lordWord: '领主', symbolWord: '徽记', toPrev: '往上', toNext: '往下', noCr: '—', noCard: '手头的资料没有数值。',
  },
  outlands: {
    id: 'outlands', base: '/outlands', name: '外域', theme: 'outlands', heroPalette: ['#33302a', '#c9b98a'], heroMotif: 'clouds',
    lordWord: '领主', symbolWord: '徽记', toPrev: '往上', toNext: '往下', noCr: '—', noCard: '手头的资料没有数值。',
  },
  limbo: {
    id: 'limbo', base: '/limbo', name: '混沌海', theme: 'limbo', heroPalette: ['#2a1c34', '#d07ac0'], heroMotif: 'clouds',
    lordWord: '领主', symbolWord: '徽记', toPrev: '往上', toNext: '往下', noCr: '—', noCard: '手头的资料没有数值。',
  },
  mechanus: {
    id: 'mechanus', base: '/mechanus', name: '机械境', theme: 'mechanus', heroPalette: ['#22282e', '#c8d2dc'], heroMotif: 'clouds',
    lordWord: '领主', symbolWord: '徽记', toPrev: '往上', toNext: '往下', noCr: '—', noCard: '手头的资料没有数值。',
  },
  pandemonium: {
    id: 'pandemonium', base: '/pandemonium', name: '喧癫空隧', theme: 'pandemonium', heroPalette: ['#1a1d24', '#8fa3b8'], heroMotif: 'clouds',
    lordWord: '领主', symbolWord: '徽记', toPrev: '往上', toNext: '往下', noCr: '—', noCard: '手头的资料没有数值。',
  },
  carceri: {
    id: 'carceri', base: '/carceri', name: '卡瑟利', theme: 'carceri', heroPalette: ['#2b1414', '#c8553a'], heroMotif: 'clouds',
    lordWord: '领主', symbolWord: '徽记', toPrev: '往上', toNext: '往下', noCr: '—', noCard: '手头的资料没有数值。',
  },
  hades: {
    id: 'hades', base: '/hades', name: '灰色荒野', theme: 'hades', heroPalette: ['#232427', '#a9abae'], heroMotif: 'clouds',
    lordWord: '领主', symbolWord: '徽记', toPrev: '往上', toNext: '往下', noCr: '—', noCard: '手头的资料没有数值。',
  },
  gehenna: {
    id: 'gehenna', base: '/gehenna', name: '焦热地狱', theme: 'gehenna', heroPalette: ['#2a1510', '#e0602a'], heroMotif: 'clouds',
    lordWord: '领主', symbolWord: '徽记', toPrev: '往上', toNext: '往下', noCr: '—', noCard: '手头的资料没有数值。',
  },
  acheron: {
    id: 'acheron', base: '/acheron', name: '阿刻戎', theme: 'acheron', heroPalette: ['#2a201a', '#b87a4a'], heroMotif: 'clouds',
    lordWord: '领主', symbolWord: '徽记', toPrev: '往上', toNext: '往下', noCr: '—', noCard: '手头的资料没有数值。',
  },
};
