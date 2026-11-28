/**
 * 地理志里按「位面」写的专题：一卷一个条目。
 * 各卷共用同一套页面（首页、层面页、领主页），内容各自放在 src/content/<id>/ 下。
 */
export interface Plane {
  id: 'abyss' | 'baator' | 'celestia' | 'elysium' | 'arborea' | 'ysgard' | 'arcadia' | 'bytopia' | 'beastlands';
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
}

export const PLANES: Record<Plane['id'], Plane> = {
  abyss: {
    id: 'abyss', base: '/abyss', name: '无底深渊', theme: '', heroPalette: ['#7a2630', '#c9682e'], heroMotif: 'pits',
    lordWord: '领主', symbolWord: '邪徽', toPrev: '往上', toNext: '往下', noCr: '神祇', noCard: '她是神祇，不按恶魔领主的数值衡量。',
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
    id: 'arborea', base: '/arborea', name: '阿伯里亚', theme: 'arborea', heroPalette: ['#2a2445', '#c7a6f0'], heroMotif: 'clouds',
    lordWord: '圣贤', symbolWord: '标记', toPrev: '往上', toNext: '往下', noCr: '圣贤', noCard: '手头的资料没有这位圣贤的数值。',
  },
  ysgard: {
    id: 'ysgard', base: '/ysgard', name: '约瑟园', theme: 'ysgard', heroPalette: ['#1f3a44', '#5fb8c8'], heroMotif: 'clouds',
    lordWord: '神祇', symbolWord: '圣徽', toPrev: '往上', toNext: '往下', noCr: '神祇，没有挑战等级', noCard: '手头的资料没有这位神的数值。',
  },
  arcadia: {
    id: 'arcadia', base: '/arcadia', name: '世外桃源', theme: 'arcadia', heroPalette: ['#3a2a1f', '#d9a070'], heroMotif: 'clouds',
    lordWord: '神祇', symbolWord: '圣徽', toPrev: '往上', toNext: '往下', noCr: '神祇，没有挑战等级', noCard: '手头的资料没有这位神的数值。',
  },
  bytopia: {
    id: 'bytopia', base: '/bytopia', name: '双生天堂', theme: 'bytopia', heroPalette: ['#3a3418', '#ecd06a'], heroMotif: 'clouds',
    lordWord: '神祇', symbolWord: '圣徽', toPrev: '去对面', toNext: '去对面', noCr: '神祇，没有挑战等级', noCard: '手头的资料没有这位神的数值。',
  },
  beastlands: {
    id: 'beastlands', base: '/beastlands', name: '兽野', theme: 'beastlands', heroPalette: ['#1f3a24', '#6fc08a'], heroMotif: 'clouds',
    lordWord: '神祇', symbolWord: '圣徽', toPrev: '往亮处', toNext: '往暗处', noCr: '神祇，没有挑战等级', noCard: '手头的资料没有这位神的数值。',
  },
};
