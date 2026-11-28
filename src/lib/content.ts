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

/* ───────── 无底深渊专题 ───────── */

export async function getAbyssHub() {
  const [hub] = await getCollection('abyss');
  return hub.data;
}

export async function getAbyssLayers() {
  return (await getCollection('abyssLayers')).sort((a, b) => a.data.order - b.data.order);
}

export async function getAbyssLords() {
  return (await getCollection('abyssLords')).sort((a, b) => a.data.order - b.data.order);
}

/* ───────── 生物库 ───────── */

/** 按挑战等级从低到高；没有数据的排在同级之后 */
export async function getCreatures() {
  return (await getCollection('creatures')).sort(
    (a, b) => (a.data.cr ?? 99) - (b.data.cr ?? 99) || a.data.name.localeCompare(b.data.name, 'zh'),
  );
}
