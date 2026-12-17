import { getCollection } from 'astro:content';
import { getCharacters, getChronicles, getCreatures, getFaerun, getLegends, getPlane, getWorldEntries, getWorlds } from './content';
import { FAERUN_SHELVES } from './faerun';
import { getGods, getPantheons, legendHref } from './legends';
import { PLANES } from './planes';
import { godWorlds, isWorld, wheelWorlds, type World } from './settings';
import { worldHref } from './worlds';

export type IndexLink = { name: string; href: string };
export type IndexGroup = { title: string; href?: string; list: IndexLink[] };

export async function geography(world: World): Promise<IndexGroup[]> {
  const worlds = await getWorlds();
  const volume = worlds.find(w => w.id === world);
  const shelves = world === 'faerun' ? FAERUN_SHELVES : volume?.data.shelves ?? [];
  const entries = world === 'faerun' ? await getFaerun() : await getWorldEntries(world);
  const plates = (href: string, figures: { alt: string }[]) =>
    figures.map((f, i) => ({ name: f.alt, href: href + '#plate-' + (i + 1) }));
  const maps = [
    ...plates(worldHref(world), volume?.data.figures ?? []),
    ...entries.flatMap(({data: d}) => plates(worldHref(world, d.section, d.slug), d.figures)),
  ];
  const related = (await worldSidebars()).filter(s => s.world === world && s.subject !== '信仰');
  const groups: IndexGroup[] = shelves.map(s => ({
    title: s.name,
    href: worldHref(world, s.id),
    list: entries.filter(e => e.data.section === s.id).map(({ data: d }) => ({ name: d.name, href: worldHref(world, s.id, d.slug) })),
  }));
  groups.push({ title: '地图与原书插图', list: maps }, { title: '历史与杂记', list: related });
  return groups.filter(s => s.list.length);
}

/** 同一篇边栏可能挂在多处，同一世界只保留一次，优先打开地理卷首的版本。 */
export async function worldSidebars() {
  const sidebars = await getCollection('sidebars');
  return sidebars.sort((a, b) => a.data.order - b.data.order).flatMap(({ id, data }) => {
    const targets = new Map<World, string>();
    for (const at of data.on) {
      const [world] = at.split('/');
      if (isWorld(world) && (!targets.has(world) || at === world)) targets.set(world, at);
    }
    return Array.from(targets, ([world, at]) => ({
      world, name: data.title, subject: data.group, href: `/gazetteer/${at}/#sb-${id}`,
    }));
  });
}

// 神祇的地理志专页与神系页共用世界归属。单独写明的位面史实也保留。
export async function lordWorlds(href: string, ids: World[]) {
  const gods = await getGods();
  return [...new Set([...ids, ...gods.filter(g => g.lord === href).flatMap(godWorlds)])];
}

export async function planeLinks() {
  const links: (IndexLink & { worlds: World[]; hub?: boolean })[] = [];
  for (const p of Object.values(PLANES)) {
    const { hub, layers, lords } = await getPlane(p.id);
    links.push({ name: p.name, href: p.base + '/', worlds: wheelWorlds(hub.worlds), hub: true });
    for (const layer of layers) {
      if (layer.data.worlds.length) links.push({ name: layer.data.name, href: `${p.base}/layers/${layer.id}/`, worlds: layer.data.worlds });
    }
    for (const lord of lords) {
      const href = `${p.base}/lords/${lord.id}/`;
      const worlds = await lordWorlds(href, lord.data.worlds);
      if (worlds.length) links.push({ name: lord.data.name, href, worlds });
    }
  }
  return links;
}

export async function worldIndex(world: World, planes: Awaited<ReturnType<typeof planeLinks>>) {
  const [lands, characters, chapters, legends, pantheons, creatures] = await Promise.all([
    geography(world), getCharacters(), getChronicles(), getLegends(), getPantheons(), getCreatures(),
  ]);
  const belongs = (entry: { data: { worlds: World[] } }) => entry.data.worlds.includes(world);
  const named = (section: string) => legends.filter(belongs).filter(e => e.data.section === section)
    .map(({ data: d }) => ({ name: d.name, href: legendHref(section, d.slug), image: d.image, role: d.role, kind: '知名人物' }));
  const original = characters.filter(belongs).map(({ id, data: c }) => ({
    name: c.name, href: `/characters/${id}/`, image: c.portrait, role: c.epithet, kind: '自创人物',
  }));
  const figures = named('figures');
  const faiths = (await worldSidebars()).filter(s => s.world === world && s.subject === '信仰');
  const beliefs = pantheons.map(p => ({
    title: p.name, href: `/legends/pantheons/${p.id}/`,
    list: p.gods.filter(g => godWorlds(g).includes(world)).map(g => ({ name: g.name, href: g.href })),
  }));
  const sections: { id: string; name: string; href: string; groups: IndexGroup[] }[] = [
    { id: 'people', name: '人物志', href: '/characters/', groups: [
      { title: '自创人物', href: '/characters/#originals', list: original },
      { title: '知名人物', href: '/characters/#figures', list: figures },
    ] },
    { id: 'geography', name: '地理志', href: worldHref(world), groups: [
      ...lands,
      { title: world === 'greyhawk' ? '大轮诸界' : '相关位面', list: planes.filter(p => p.hub && p.worlds.includes(world)) },
      { title: '层面与领主', list: planes.filter(p => !p.hub && p.worlds.includes(world)) },
    ] },
    { id: 'beliefs', name: '神明与信仰', href: '/legends/', groups: [
      ...beliefs, { title: '信仰杂记', list: [...named('notes'), ...faiths] },
    ] },
    { id: 'relics', name: '传奇器物', href: '/legends/#relics', groups: [
      { title: '神器与魔法', list: named('relics') },
    ] },
    { id: 'stories', name: '编年史', href: '/chronicles/', groups:
      [...new Set(chapters.filter(belongs).map(c => c.data.series ?? '散篇'))].map(title => ({
        title, list: chapters.filter(belongs).filter(c => (c.data.series ?? '散篇') === title)
          .map(c => ({ name: c.data.title, href: `/chronicles/${c.id}/` })),
      })),
    },
    { id: 'beasts', name: '生物库', href: '/bestiary/', groups: [
      { title: '本卷记载', list: creatures.filter(belongs).map(c => ({ name: c.data.name, href: `/bestiary/${c.id}/` })) },
    ] },
  ];
  return {
    people: [...original, ...figures],
    sections: sections.map(s => ({ ...s, groups: s.groups.filter(g => g.list.length), count: s.groups.reduce((n, g) => n + g.list.length, 0) }))
      .filter(s => s.count > 0),
  };
}

export async function checkWorlds() {
  for (const w of await getWorlds()) {
    if (!isWorld(w.id)) throw new Error(`请在 src/lib/settings.ts 登记世界 ${w.id}`);
  }
}
