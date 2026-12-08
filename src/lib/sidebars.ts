import { getCollection, type CollectionEntry } from 'astro:content';
import { asset } from './assets';

export type Sidebar = CollectionEntry<'sidebars'>;

/** 挂在某一处的边栏，按 order 排。at 的写法见 content.config.ts 的 sidebars */
export async function getSidebars(at: string | string[]): Promise<Sidebar[]> {
  const ats = Array.isArray(at) ? at : [at];
  const all = await getCollection('sidebars', (e) => e.data.on.some((o) => ats.includes(o)));
  return all.sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title, 'zh'));
}

/** 按 group 分组，组的次序照第一次出现的次序 */
export function grouped(list: Sidebar[]): [string, Sidebar[]][] {
  const m = new Map<string, Sidebar[]>();
  for (const s of list) {
    const g = s.data.group;
    if (!m.has(g)) m.set(g, []);
    m.get(g)!.push(s);
  }
  return [...m];
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/**
 * 正文里单独成段的插图改成可以点开看大图的图位。
 * Markdown 写 ![替代文字](R2 路径或网址 "图注")。图还没传上 R2 时整个图位不显示。
 */
export function figureize(html: string): string {
  return html.replace(/<p>\s*<img\s+([^>]*?)\/?>\s*<\/p>/g, (_, attrs: string) => {
    const get = (k: string) => attrs.match(new RegExp(`${k}="([^"]*)"`))?.[1] ?? '';
    const src = asset(get('src').replace(/&amp;/g, '&')) ?? '';
    const alt = get('alt');
    const cap = get('title');
    return (
      `<figure class="zfig" data-zfig>` +
      `<button type="button" class="zfig-btn" data-zoom="${esc(src)}" data-zoom-cap="${esc(cap || alt)}" aria-label="看大图：${esc(alt)}">` +
      `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" onerror="this.closest('[data-zfig]').remove()"></button>` +
      (cap ? `<figcaption>${cap}</figcaption>` : '') +
      `</figure>`
    );
  });
}
