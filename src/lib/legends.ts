/**
 * 神明和传奇：神系，和另外两栏条目（人物、器物）。
 *
 * 神不单写文件，从站里已有的四处汇出来：
 * - 地理志各卷 hub.yaml 里 id 为 ddg1e 的一节：1 版《神祇与半神》的神，正文第一句写它属于哪个神话。
 * - src/content/legends/gods.yaml 里带 god 的条目：只在 3 版《神祇与半神》里有的神。
 * - 费伦诸界各条里题目叫「神祇领域」的分组：费伦的神，按它住的那一界归神系。
 * - 各卷领主里 race 写「神祇」的：别处没收到的，归灰鹰神系。
 * 要改一位神的文字，回这四处改。
 *
 * 头像和圣徽的图另记在 src/content/legends/gods.yaml：一位神一条，id 是「神系/锚点」。
 * 费伦的神在 Notion 里没有圣徽的说法，圣徽的文字也写在那里。地理志里有专页的神用专页的图。
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { getFaerun, getGazetteer } from './content';
import { faerunHref, type Shelf } from './faerun';

/* ───────── 条目的两栏 ───────── */

export const LEGEND_SHELVES: Shelf[] = [
  {
    id: 'figures',
    name: '人物',
    en: 'Figures',
    lede: '有名有姓的大人物，各有一张数据卡。',
    noun: '位',
    palette: ['#2f2440', '#d0a8d8'],
  },
  {
    id: 'relics',
    name: '器物',
    en: 'Relics',
    lede: '神器，和大到算得上一处地方的魔法结界。',
    noun: '件',
    palette: ['#3a3020', '#e0c070'],
  },
  {
    id: 'notes',
    name: '附',
    en: 'Notes',
    lede: '读神系用得上的说明。',
    noun: '条',
    palette: ['#2c2f36', '#c0b090'],
  },
];
export const legendShelf = (id: string) => LEGEND_SHELVES.find((s) => s.id === id)!;
export const legendHref = (section: string, slug: string) => `/legends/${section}/${slug}/`;

/* ───────── 神系 ───────── */

export interface Pantheon {
  id: string;
  name: string;
  en: string;
  group: string;
  lede: string;
  /** 1 版《神祇与半神》里这个神系的叫法，hub.yaml 的正文第一句 */
  ddg?: string;
}

/** 占位画的配色，按组分：底色、圆盘 */
const GROUP_PALETTE: Record<string, [string, string]> = {
  人间的神话: ['#24304a', '#d8c088'],
  小说里的神: ['#2c2440', '#b8a8d8'],
  各个世界的神: ['#1f3340', '#a8c8c0'],
  各族的神: ['#33291f', '#d0a878'],
};
export const pantheonPalette = (id: string) => GROUP_PALETTE[pantheon(id).group];

export const PANTHEON_GROUPS = ['人间的神话', '小说里的神', '各个世界的神', '各族的神'];

const DDG = '出自 1 版《神祇与半神》，只收书里写明住在外层、内层或过渡位面的神。';

export const PANTHEONS: Pantheon[] = [
  { id: 'greek', name: '希腊神系', en: 'Greek Mythos', group: '人间的神话', ddg: '希腊神话', lede: DDG },
  { id: 'norse', name: '北欧神系', en: 'Norse Mythos', group: '人间的神话', ddg: '北欧神话', lede: DDG },
  { id: 'egyptian', name: '埃及神系', en: 'Egyptian Mythos', group: '人间的神话', ddg: '埃及神话', lede: DDG },
  { id: 'chinese', name: '中国神系', en: 'Chinese Mythos', group: '人间的神话', ddg: '中国神话', lede: DDG },
  { id: 'indian', name: '印度神系', en: 'Indian Mythos', group: '人间的神话', ddg: '印度神话', lede: DDG },
  { id: 'japanese', name: '日本神系', en: 'Japanese Mythos', group: '人间的神话', ddg: '日本神话', lede: DDG },
  { id: 'celtic', name: '凯尔特神系', en: 'Celtic Mythos', group: '人间的神话', ddg: '凯尔特神话', lede: DDG },
  { id: 'finnish', name: '芬兰神系', en: 'Finnish Mythos', group: '人间的神话', ddg: '芬兰神话', lede: DDG },
  { id: 'babylonian', name: '巴比伦神系', en: 'Babylonian Mythos', group: '人间的神话', ddg: '巴比伦神话', lede: DDG },
  { id: 'sumerian', name: '苏美尔神系', en: 'Sumerian Mythos', group: '人间的神话', ddg: '苏美尔神话', lede: DDG },
  { id: 'american-indian', name: '美洲印第安神系', en: 'American Indian Mythos', group: '人间的神话', ddg: '美洲印第安神话', lede: DDG },
  { id: 'nehwon', name: '奈温神系', en: 'Nehwon Mythos', group: '小说里的神', ddg: '奈温神话', lede: DDG },
  { id: 'melnibonean', name: '梅尔尼博内神系', en: 'Melnibonéan Mythos', group: '小说里的神', ddg: '梅尔尼博内神话', lede: DDG },
  { id: 'cthulhu', name: '克苏鲁神话', en: 'Cthulhu Mythos', group: '小说里的神', ddg: '克苏鲁神话', lede: DDG },
  {
    id: 'faerunian',
    name: '费伦神系',
    en: 'The Faerûnian Pantheon',
    group: '各个世界的神',
    lede: '费伦人自己的神。这里记的是他们各住在费伦诸界的哪一界、领地是什么样子。',
  },
  {
    id: 'mulhorandi',
    name: '穆罕瑞德神系',
    en: 'The Mulhorandi Pantheon',
    group: '各个世界的神',
    lede: '穆罕瑞德人的神，都住在太阳之殿。',
  },
  {
    id: 'greyhawk',
    name: '灰鹰神系',
    en: 'Gods of Greyhawk',
    group: '各个世界的神',
    lede: '灰鹰世界的神，3 版核心规则书用的就是这一套。地理志里写了专页的几位在后面，其余的照 3 版《神祇与半神》和《灰鹰活世界地名志》；地名志没写住所，这些神的页上就不列住所。',
  },
  {
    id: 'krynn',
    name: '克莱恩神系',
    en: 'Gods of Krynn',
    group: '各个世界的神',
    lede: '龙枪世界克莱恩的神，分光明、平衡、黑暗三路，加上三位月神。凡人之年代结束时，帕拉丁成了凡人，塔克西斯死了；其余十九位照《龙枪战役设定》。',
  },
  {
    id: 'netherese',
    name: '耐色瑞尔神系',
    en: 'The Netherese Pantheon',
    group: '各个世界的神',
    lede: '耐色瑞尔帝国时代的神，照 2 版《耐色瑞尔：魔法帝国》。帝国覆灭后，他们有的死了，有的沉寂，有的换了名字。耶各、莎尔和苏伦至今还在，写在费伦神系里。',
  },
  { id: 'elven', name: '精灵神系', en: 'The Seldarine', group: '各族的神', lede: '精灵的神。' },
  { id: 'dwarven', name: '矮人神系', en: 'The Morndinsamman', group: '各族的神', lede: '矮人的神，灰矮人的两位也算在这里。' },
  { id: 'gnome', name: '侏儒神系', en: 'Gods of the Gnomes', group: '各族的神', lede: '侏儒的神。' },
  { id: 'halfling', name: '半身人神系', en: 'Gods of the Halflings', group: '各族的神', lede: '半身人的神。' },
  { id: 'drow', name: '卓尔神系', en: 'The Dark Seldarine', group: '各族的神', lede: '卓尔的神。' },
  { id: 'orc', name: '兽人神系', en: 'Gods of the Orcs', group: '各族的神', lede: '兽人的神。' },
  { id: 'giant', name: '巨人神系', en: 'Gods of the Giants', group: '各族的神', lede: '巨人的神。' },
  {
    id: 'monstrous',
    name: '其他种族的神',
    en: 'Gods of Other Races',
    group: '各族的神',
    lede: '地精类、狗头人、龙、鱼人、蜥蜴人这些种族各自的神，和幽暗地域里几个种族的神。',
  },
];
export const pantheon = (id: string) => PANTHEONS.find((p) => p.id === id)!;

/** 费伦的神按住处归神系；个别不随住处的在 FR_GOD 里单写 */
const FR_REALM: Record<string, string> = {
  arvandor: 'elven',
  dwarfhome: 'dwarven',
  'golden-hills': 'gnome',
  'green-fields': 'halfling',
  heliopolis: 'mulhorandi',
  jotunheim: 'giant',
  nishrek: 'orc',
  'demonweb-pits': 'drow',
  hammergrim: 'dwarven',
  'dragon-eyrie': 'monstrous',
  clangor: 'monstrous',
  'deep-caverns': 'monstrous',
  'fated-depths': 'monstrous',
};
const FR_GOD: Record<string, string> = { eilistraee: 'drow', urdlen: 'gnome' };

/* ───────── 神 ───────── */

export interface GodHome {
  frame: string; // 哪一套说法：「1 版」「费伦」「地理志」
  plane: string;
  href: string;
  realm?: string; // 领地的名字
  note?: string; // 领地的样子
}
export interface God {
  key: string; // 英文名压成的锚点
  name: string;
  aka: string[]; // 站里另一处用的译名
  en: string;
  pantheon: string;
  text: string; // 原文：神力、掌管、阵营、圣徽，后面可能还有几句
  rank: number; // 排序用：大神在前
  homes: GodHome[];
  lord?: string; // 地理志里有专页时的网址
  /* 下面几项由 finish() 填 */
  href: string;
  rankName: string; // 大神、中等神、小神、半神、大泰坦
  portfolio: string; // 掌管
  alignment: string;
  symbol: string; // 圣徽的文字
  more: string; // 原文里剩下的话
  portrait?: string; // R2 路径
  emblem?: string; // R2 路径
  cr: number | null;
  stats: StatCard[]; // 数据卡：有专页的神用专页的，别的写在 gods.yaml
  lore: { title: string; body: string }[]; // 长文，写在 gods.yaml
  loreSource?: string;
}
type StatCard = CollectionEntry<'abyssLords'>['data']['stats'][number];
type Draft = Omit<God, 'href' | 'rankName' | 'portfolio' | 'alignment' | 'symbol' | 'more' | 'cr' | 'stats' | 'lore' | 'loreSource'> & { lordSymbol?: string; cr?: number | null; stats?: StatCard[]; plain?: boolean };

const keyOf = (en: string) =>
  en
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/^the\s+/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const rankOf = (text: string) => (/^大神/.test(text) ? 0 : /^大泰坦/.test(text) ? 1 : /^中等神/.test(text) ? 1.5 : /^小神/.test(text) ? 2 : /^半神/.test(text) ? 3 : 4);

let cache: Promise<God[]> | undefined;
export const getGods = () => (cache ??= build());

/** 把「大神，雷神。阵营混乱善良，圣徽是锤子。」拆成几项，一句一句认 */
function parse(text: string) {
  const out = { rankName: '', portfolio: '', alignment: '', symbol: '', more: '' };
  const rest: string[] = [];
  const sentences = text.split('。').map((s) => s.trim()).filter(Boolean);
  sentences.forEach((s, i) => {
    if (i === 0) {
      const m = s.match(/^(大神|中等神|小神|半神|大泰坦)(?:，|$)/);
      if (m) {
        out.rankName = m[1];
        s = s.slice(m[0].length);
        if (!s) return;
      }
    }
    if (s.startsWith('阵营') && !out.alignment) {
      const [a, sym] = s.slice(2).split('，圣徽是');
      out.alignment = a;
      if (sym) out.symbol = sym;
    } else if (s.startsWith('圣徽是') && !out.symbol) out.symbol = s.slice(3);
    else if (i === 0) out.portfolio = s;
    else rest.push(s);
  });
  out.more = rest.length ? `${rest.join('。')}。` : '';
  return out;
}

async function build(): Promise<God[]> {
  const gods = new Map<string, Draft>();
  const planes = await getGazetteer();

  // 一、费伦诸界里的神
  for (const r of await getFaerun('realms')) {
    for (const g of r.data.groups.filter((x) => x.title === '神祇领域')) {
      for (const it of g.items) {
        const names = it.name.split('、');
        const ens = (it.en ?? '').split(' / ');
        const many = names.length === ens.length ? names.map((n, i) => [n, ens[i]]) : [[it.name, it.en ?? '']];
        for (const [name, en] of many) {
          const key = keyOf(en || name);
          const home: GodHome = {
            frame: '费伦',
            plane: r.data.name,
            href: faerunHref('realms', r.data.slug),
            realm: it.realm && it.realm !== '—' ? it.realm : undefined,
            note: it.body,
          };
          const had = gods.get(key);
          if (had) had.homes.push(home);
          else gods.set(key, { key, name, aka: [], en, pantheon: FR_GOD[key] ?? FR_REALM[r.data.slug] ?? 'faerunian', text: '', rank: 4, homes: [home] });
        }
      }
    }
  }

  // 二、1 版《神祇与半神》的神，写在各卷的 hub.yaml 里
  const lords = new Map<string, { href: string; name: string; en: string; tagline: string; plane: string; planeHref: string; race: string; portrait: string; emblem: string; symbol: string; cr: number | null; stats: StatCard[] }>();
  for (const p of planes) {
    const slug = p.data.slug;
    if (!p.data.href) continue;
    const [hub] = await getCollection(slug as 'abyss');
    for (const l of await getCollection(`${slug}Lords` as 'abyssLords')) {
      lords.set(keyOf(l.data.en), { href: `/${slug}/lords/${l.data.slug}/`, name: l.data.name, en: l.data.en, tagline: l.data.tagline, plane: p.data.name, planeHref: p.data.href, race: l.data.race, portrait: l.data.portrait, emblem: l.data.emblem, symbol: l.data.symbol, cr: l.data.cr, stats: l.data.stats });
    }
    const section = hub?.data.extras?.find((x: { id: string }) => x.id === 'ddg1e');
    for (const it of section?.items ?? []) {
      const [label, ...rest] = it.body.split('。');
      const en = (it.en ?? '').split(' · ')[0];
      const key = keyOf(en || it.name);
      const text = rest.join('。').trim();
      const home: GodHome = { frame: '1 版', plane: p.data.name, href: p.data.href };
      const racial = label === '非人种族的神';
      const id = racial ? 'monstrous' : PANTHEONS.find((x) => x.ddg === label)?.id;
      if (!id) throw new Error(`${slug}/hub.yaml：「${it.name}」的神系「${label}」没有在 src/lib/legends.ts 登记`);
      // 各族的神在费伦诸界里也有：并成一条，两处住所都写
      const fr = racial ? gods.get(key) : undefined;
      if (fr) {
        if (fr.name !== it.name) fr.aka.push(fr.name);
        Object.assign(fr, { name: it.name, text, rank: rankOf(text) });
        fr.homes.unshift(home);
        continue;
      }
      const dkey = `${id}:${key}`;
      const had = gods.get(dkey);
      if (had) had.homes.push(home); // 同一位神书里写了两处
      else gods.set(dkey, { key, name: it.name, aka: [], en, pantheon: id, text, rank: rankOf(text), homes: [home] });
    }
  }

  // 三、地理志里写了专页的神：已有的挂上链接，没有的归灰鹰神系
  const byKey = new Map([...gods.values()].map((g) => [g.key, g]));
  for (const [key, l] of lords) {
    const art = { lord: l.href, portrait: l.portrait, emblem: l.emblem, lordSymbol: l.symbol, cr: l.cr, stats: l.stats };
    const g = byKey.get(key);
    if (g) Object.assign(g, art);
    else if (l.race === '神祇')
      gods.set(`greyhawk:${key}`, { key, name: l.name, aka: [], en: l.en, pantheon: 'greyhawk', text: l.tagline, rank: 4, homes: [{ frame: '地理志', plane: l.plane, href: l.planeHref }], plain: true, ...art });
  }

  // 四、头像和圣徽的图；只在 3 版《神祇与半神》里有的神也从这里来
  const arts = await getCollection('godArt');
  const art = new Map(arts.map((a) => [a.id, a.data]));
  const taken = new Set([...gods.values()].map((g) => `${g.pantheon}/${g.key}`));
  for (const a of arts) {
    const n = a.data.god;
    if (!n) continue;
    if (taken.has(a.id)) throw new Error(`gods.yaml：「${a.id}」站里别处已经有了，不要再写 god`);
    const [pantheon, key] = a.id.split('/');
    if (!PANTHEONS.some((x) => x.id === pantheon)) throw new Error(`gods.yaml：「${a.id}」的神系没有在 src/lib/legends.ts 登记`);
    gods.set(`${pantheon}:${key}`, { key, name: n.name, aka: [], en: n.en, pantheon, text: n.text, rank: rankOf(n.text), homes: n.plane ? [{ frame: n.frame, plane: n.plane, href: n.href, note: n.note }] : [] });
  }
  const finish = ({ lordSymbol, plain, ...g }: Draft): God => {
    const a = art.get(`${g.pantheon}/${g.key}`);
    const parts = plain ? { rankName: '', portfolio: '', alignment: '', symbol: '', more: g.text } : parse(g.text);
    return {
      ...g,
      ...parts,
      symbol: parts.symbol || lordSymbol || a?.symbol || '',
      portrait: g.portrait ?? a?.portrait,
      emblem: g.emblem ?? a?.emblem,
      cr: g.cr ?? null,
      stats: g.stats ?? a?.stats ?? [],
      lore: a?.lore ?? [],
      loreSource: a?.loreSource,
      href: `/legends/pantheons/${g.pantheon}/${g.key}/`,
    };
  };

  return [...gods.values()].map(finish).sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name, 'zh'));
}

/** 每个神系的神；没有神的神系不出现 */
export async function getPantheons() {
  const gods = await getGods();
  return PANTHEONS.map((p) => ({ ...p, gods: gods.filter((g) => g.pantheon === p.id) })).filter((p) => p.gods.length > 0);
}
