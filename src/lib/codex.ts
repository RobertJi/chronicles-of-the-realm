/**
 * 百科：地理志和生物库之外的各个专区。
 * 一个专区一个目录，在 src/content/codex/<专区>/ 下，一条一个 .md 文件。
 * 再加一个专区：在这里登记一项，建目录，写文件，别处不用改。
 */
export interface CodexSection {
  id: string;
  name: string;
  en: string;
  lede: string;
  noun: string; // 量词连名词，目录上写「共 N 处」「共 N 位」
  palette: [string, string];
}

export const CODEX: CodexSection[] = [
  {
    id: 'realms',
    name: '费伦诸界',
    en: 'Planes of Toril',
    lede: '托瑞尔自己的一套宇宙：二十几个位面挂在世界树上，或者泡在血之河里，每一个是一群神的家。和地理志里按大轮排的那一套是两种说法。',
    noun: '界',
    palette: ['#24304a', '#c9b98a'],
  },
  {
    id: 'gods',
    name: '诸神居所',
    en: 'Homes of the Gods',
    lede: '费伦的神各住在哪一界、领地叫什么。这一页是从「费伦诸界」各条里汇出来的，不单写条目。',
    noun: '位',
    palette: ['#3a2f4a', '#e3cf94'],
  },
  {
    id: 'lands',
    name: '费伦地理',
    en: 'Lands of Faerûn',
    lede: '主物质界上的地方：费伦的国家、城市，还有地表底下的幽暗地域。',
    noun: '处',
    palette: ['#2a3a2c', '#c9b07a'],
  },
  {
    id: 'orgs',
    name: '组织',
    en: 'Organizations',
    lede: '费伦的教会、公会、密社和几个自成一派的种族。多半不是善类。',
    noun: '个',
    palette: ['#3a2426', '#c99a6a'],
  },
  {
    id: 'powers',
    name: '强者',
    en: 'The Ultra Strong',
    lede: '有名有姓的大人物，各有一张数据卡。',
    noun: '位',
    palette: ['#2f2440', '#d0a8d8'],
  },
  {
    id: 'artifacts',
    name: '神器',
    en: 'Artifacts',
    lede: '神器，和大到算得上一处地方的魔法结界。',
    noun: '件',
    palette: ['#3a3020', '#e0c070'],
  },
  {
    id: 'races',
    name: '种族',
    en: 'Races',
    lede: '可以当主角的那些种族。',
    noun: '族',
    palette: ['#2a2a3a', '#b8b0d0'],
  },
  {
    id: 'lore',
    name: '杂录',
    en: 'Miscellany',
    lede: '历法、身后事，和几条规则上的札记。',
    noun: '条',
    palette: ['#2c2f36', '#c0b090'],
  },
];

export const codexSection = (id: string) => CODEX.find((s) => s.id === id)!;
