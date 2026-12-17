/** 战役设定是跨栏目的索引。地理志里的世界沿用原有目录名。 */
export const WORLD_IDS = ['faerun', 'dragonlance', 'greyhawk', 'eberron', 'ravenloft', 'athas'] as const;
export type World = typeof WORLD_IDS[number];

export const SETTINGS: Record<World, { name: string; en: string; setting: string; place: string; cover: string; card: string; coverAlt: string; intro: string }> = {
  faerun: {
    name: '费伦', en: 'Faerûn', setting: '被遗忘的国度', place: '托瑞尔 · 费伦大陆',
    cover: 'worlds/covers/faerun.webp', card: 'worlds/covers/faerun-card.webp',
    coverAlt: '蓝披风的狮鹫骑士掠过深水城，剑湾的白帆与远山在晨光里展开。',
    intro: '从剑湾的深水城到塞尔的高原，从幽暗地域到世界树上诸神的国度。',
  },
  dragonlance: {
    name: '龙枪', en: 'Dragonlance', setting: '克莱恩', place: '三轮月亮下的安塞隆大陆',
    cover: 'worlds/covers/dragonlance.webp', card: 'worlds/covers/dragonlance-card.webp',
    coverAlt: '银月、红月和黑月高悬，持龙枪的骑士驾驭银龙迎向远方的红龙。',
    intro: '大灾变改变了安塞隆的海岸线。诸神离去，又在长枪战争中回到凡人身边。',
  },
  greyhawk: {
    name: '灰鹰', en: 'Greyhawk', setting: '奥斯', place: '奥瑞克大陆 · 法兰尼斯',
    cover: 'worlds/covers/greyhawk.webp', card: 'worlds/covers/greyhawk-card.webp',
    coverAlt: '三名冒险者沿着荒原小径走向灰鹰城堡的三座残塔，鹰在高空盘旋。',
    intro: '自由都市灰鹰坐落在塞林坦河畔，八杰议会的法师们注视着战后的法兰尼斯。',
  },
  eberron: {
    name: '艾伯伦', en: 'Eberron', setting: '五国与龙纹家族', place: '终末战争后的科瓦雷大陆',
    cover: 'worlds/covers/eberron.webp', card: 'worlds/covers/eberron-card.webp',
    coverAlt: '一艘带着火元素环的飞空船穿过萨恩的高塔和云桥。',
    intro: '百年战火刚刚熄灭，闪电列车和飞空船穿行于五国的废墟与新兴都市之间。',
  },
  ravenloft: {
    name: '魔域传奇', en: 'Ravenloft', setting: '恐惧国度', place: '以太迷雾里的半位面',
    cover: 'worlds/covers/ravenloft.webp', card: 'worlds/covers/ravenloft-card.webp',
    coverAlt: '渡鸦飞过巴罗维亚的林海，闪电照亮断崖上的魔域古堡。',
    intro: '迷雾从诸界卷来土地与囚徒。在巴罗维亚，黑暗领主仍在古堡中等待。',
  },
  athas: {
    name: '浩劫残阳', en: 'Dark Sun', setting: '阿塔斯', place: '高山与荒漠',
    cover: 'worlds/covers/athas.webp', card: 'worlds/covers/athas-card.webp',
    coverAlt: '一艘骨架帆船穿过阿塔斯的粉砂海，天边悬着暗红的太阳。',
    intro: '在阿塔斯的高山上，阿拉柯剌人张开双翼，乘着热风飞过岩壁。',
  },
};
export function isWorld(id: string | null | undefined): id is World {
  return WORLD_IDS.some(w => w === id);
}
export const overview = (id: World) => `/worlds/${id}/`;

export function scopeFrom(url: URL) {
  const [, section, slug] = url.pathname.split('/');
  const id = section === 'worlds' && slug ? slug : url.searchParams.get('world');
  const world = isWorld(id) ? id : null;
  return { world, shared: !!world && url.searchParams.get('shared') === '1' };
}

/** 只处理本站绝对路径。世界卷首自身的路径即归属，选中范围无需再写一遍。 */
export function scoped(path: string, world: World | null, shared = false) {
  if (!path.startsWith('/') || path.startsWith('//') || path === '/') return path;
  const url = new URL(path, 'https://site.invalid');
  const [, section, id] = url.pathname.split('/');
  if (isWorld(id) && (section === 'gazetteer' || section === 'worlds') && id !== world) return path;
  if (url.pathname === '/worlds/' && world) url.pathname = overview(world);
  if (world && section !== 'worlds') url.searchParams.set('world', world);
  else url.searchParams.delete('world');
  if (world && shared) url.searchParams.set('shared', '1');
  else url.searchParams.delete('shared');
  return url.pathname + url.search + url.hash;
}

/** 空数组为通用。归属是站内的收录依据，不代表只能出现在该世界。 */
export function matchesWorld(ids: readonly string[], world: World | null, shared: boolean, common = false) {
  return !world || ids.includes(world) || (shared && (common || ids.length === 0));
}

/** 大轮是核心规则和灰鹰共用的宇宙观。其他设定按各卷明确记载补入。 */
export function wheelWorlds(ids: readonly World[] = []): World[] {
  return [...new Set<World>(['greyhawk', ...ids])];
}

export function godWorlds(g: { pantheon: string; homes: { frame: string }[] }): World[] {
  const worlds: World[] = [];
  if (['faerunian', 'mulhorandi'].includes(g.pantheon) || g.homes.some(h => h.frame === '费伦')) worlds.push('faerun');
  if (g.pantheon === 'krynn') worlds.push('dragonlance');
  if (g.pantheon === 'greyhawk') worlds.push('greyhawk');
  return worlds;
}
