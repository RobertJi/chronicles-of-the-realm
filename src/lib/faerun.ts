/**
 * 地理志主物质界一部里的费伦一卷：主物质界上的地方、在那里活动的势力、风土，再加托瑞尔自己的诸界。
 * 诸界不在主物质界里，是费伦自己的一套宇宙；3 版里这套宇宙只属于费伦，所以跟着这一卷走。
 * 一栏一个目录，在 src/content/faerun/<栏>/ 下，一条一个 .md 文件。
 * 再加一栏：在这里登记一项，建目录，写文件，别处不用改。
 */
export interface Shelf {
  id: string;
  name: string;
  en: string;
  lede: string;
  noun: string; // 量词，目录上写「共 N 界」「共 N 处」
  palette: [string, string];
}

export const FAERUN = {
  name: '费伦',
  en: 'Faerûn',
  href: '/gazetteer/faerun/',
  lede: '主物质界上的一个世界：托瑞尔，和它最大的一块大陆费伦。这里的神不住在大轮上，另有一套自己的诸界。',
};

export const FAERUN_SHELVES: Shelf[] = [
  {
    id: 'lands',
    name: '费伦大陆',
    en: 'Lands of Faerûn',
    lede: '主物质界上的地方：费伦的国家、城市，还有地表底下的幽暗地域。',
    noun: '处',
    palette: ['#2a3a2c', '#c9b07a'],
  },
  {
    id: 'orgs',
    name: '费伦的势力',
    en: 'Powers of Faerûn',
    lede: '费伦的教会、公会、密社和几个自成一派的种族。多半不是善类。',
    noun: '个',
    palette: ['#3a2426', '#c99a6a'],
  },
  {
    id: 'notes',
    name: '风土',
    en: 'Customs',
    lede: '费伦人怎么记日子，死后去哪里。',
    noun: '条',
    palette: ['#2c2f36', '#c0b090'],
  },
  {
    id: 'realms',
    name: '费伦诸界',
    en: 'Planes of Toril',
    lede: '费伦的宇宙。这些界不在主物质界里：二十几个位面挂在世界树上，或者泡在血之河里，每一个是一群神的家。和大轮是两种说法，3 版里只有费伦用这一套。',
    noun: '界',
    palette: ['#24304a', '#c9b98a'],
  },
];

export const faerunShelf = (id: string) => FAERUN_SHELVES.find((s) => s.id === id)!;
export const faerunHref = (section: string, slug?: string) => `/gazetteer/faerun/${section}/${slug ? `${slug}/` : ''}`;
