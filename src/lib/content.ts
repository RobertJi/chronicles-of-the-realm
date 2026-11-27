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
