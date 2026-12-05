import { getCollection } from 'astro:content';

const visible = (e: { data: { draft: boolean } }) => import.meta.env.DEV || !e.data.draft;

export async function getCharacters() {
  const list = await getCollection('characters', visible);
  return list.sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name, 'zh'));
}

export async function getChronicles() {
  const list = await getCollection('chronicles', visible);
  return list.sort((a, b) => a.data.order - b.data.order);
}

/* ───────── 地理志 ───────── */

export async function getGazetteer() {
  return (await getCollection('gazetteer')).sort((a, b) => a.data.order - b.data.order);
}

/* ───────── 位面专题 ───────── */

/** 一卷位面专题的全部内容：首页、层面、领主 */
export async function getPlane(id: 'abyss' | 'baator' | 'celestia' | 'elysium' | 'arborea' | 'ysgard' | 'arcadia' | 'bytopia' | 'beastlands' | 'air' | 'earth' | 'fire' | 'water' | 'negative' | 'positive' | 'astral' | 'ethereal' | 'shadow' | 'outlands' | 'limbo' | 'mechanus' | 'pandemonium' | 'carceri' | 'hades' | 'gehenna' | 'acheron') {
  const [hub] = await getCollection(id);
  const layers = (await getCollection(`${id}Layers`)).sort((a, b) => a.data.order - b.data.order);
  const lords = (await getCollection(`${id}Lords`)).sort((a, b) => a.data.order - b.data.order);
  return { hub: hub.data, layers, lords };
}

/* ───────── 生物库 ───────── */

/** 按挑战等级从低到高；没有数据的排在同级之后 */
export async function getCreatures() {
  return (await getCollection('creatures')).sort(
    (a, b) => (a.data.cr ?? 99) - (b.data.cr ?? 99) || a.data.name.localeCompare(b.data.name, 'zh'),
  );
}

/* ───────── 百科 ───────── */

/** 一个专区的全部条目，按 order，再按名字 */
export async function getCodex(section?: string) {
  return (await getCollection('codex', (e) => !section || e.data.section === section)).sort(
    (a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name, 'zh'),
  );
}
