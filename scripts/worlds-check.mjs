// npm run build 后运行。逐卷检查目录、地图和边栏锚点，并核对详情页标注的所属世界。
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WORLD_IDS, overview } from '../src/lib/settings.ts';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const pages = new Map();
for (const path of readdirSync(root, { recursive: true })) {
  if (!path.endsWith('.html')) continue;
  const file = join(root, path);
  const route = '/' + relative(root, file).split(sep).join('/').replace(/index\.html$/, '');
  const html = readFileSync(file, 'utf8');
  const badge = html.match(/<div\b[^>]*\bclass="[^"]*\baffiliation\b[^"]*"[^>]*>(.*?)<\/div>/s)?.[1] ?? '';
  pages.set(route, {
    ids: new Set(Array.from(html.matchAll(/\sid="([^"]+)"/g), m => m[1])),
    worlds: Array.from(badge.matchAll(/href="\/worlds\/([^/]+)\/"/g), m => m[1]),
    index: route.startsWith('/worlds/') ? html : '',
  });
}

let links = 0;
let anchors = 0;
const errors = [];
for (const world of [null, ...WORLD_IDS]) {
  const path = world ? overview(world) : '/worlds/';
  const page = pages.get(path);
  if (!page) {
    errors.push('缺少卷首 ' + path);
    continue;
  }
  const indexed = new Set();
  for (const [, href] of page.index.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)) {
    const url = new URL(href.replaceAll('&amp;', '&'), 'https://site.invalid' + path);
    if (url.origin !== 'https://site.invalid') continue;
    links++;
    const to = pages.get(url.pathname);
    const label = path + ' → ' + href;
    if (!to) {
      errors.push('目标不存在 ' + label);
      continue;
    }
    if (url.hash) {
      anchors++;
      if (!to.ids.has(decodeURIComponent(url.hash.slice(1)))) errors.push('锚点不存在 ' + label);
    }
    if (!url.searchParams.has('world')) continue;
    indexed.add(url.pathname);
    if (url.searchParams.get('world') !== world) errors.push('筛选世界不一致 ' + label);
    if (to.worlds.length && !to.worlds.includes(world)) errors.push('详情页归属不一致 ' + label);
  }
  if (!world) continue;
  for (const [route, detail] of pages) {
    // 地理卷的首页、分栏和三部仪器是目录页，条目才参与反查。
    if (route.startsWith('/gazetteer/') && route.split('/').length < 6) continue;
    if (detail.worlds.includes(world) && !indexed.has(route)) errors.push('卷中缺少条目 ' + path + ' ← ' + route);
  }
}
console.log('检查 %d 卷、%d 个站内链接、%d 个锚点，%d 处问题。', WORLD_IDS.length, links, anchors, errors.length);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
}
