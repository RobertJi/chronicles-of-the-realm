/**
 * 地理志里按「位面」写的专题：一卷一个条目。
 * 各卷共用同一套页面（首页、层面页、领主页），内容各自放在 src/content/<id>/ 下。
 */
export interface Plane {
  id: 'abyss' | 'baator';
  /** 路径前缀，如 /abyss */
  base: string;
  name: string;
  /** 加在页面外层的 class，用来换强调色；见 src/styles/abyss.css */
  theme: string;
  /** 首页主图的占位示意画 */
  heroPalette: [string, string];
  heroMotif: string;
}

export const PLANES: Record<Plane['id'], Plane> = {
  abyss: { id: 'abyss', base: '/abyss', name: '无底深渊', theme: '', heroPalette: ['#7a2630', '#c9682e'], heroMotif: 'pits' },
  baator: { id: 'baator', base: '/baator', name: '巴托九狱', theme: 'baator', heroPalette: ['#4a1f24', '#cf3f4f'], heroMotif: 'towers' },
};
