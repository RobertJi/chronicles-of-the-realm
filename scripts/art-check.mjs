// 检查页面引用的图片与美术任务清单是否一致。
//   npm run art:check          只对比内容文件与 art/tasks.json
//   npm run art:check:remote   另外检查每张图在 R2 上是否能访问
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { ASSETS_BASE } from '../assets.config.mjs';
import { SETTINGS } from '../src/lib/settings.ts';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const remote = process.argv.includes('--remote');

/** 递归列出 src/content 下的 Markdown 与 YAML 文件 */
function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : /\.(md|mdx|ya?ml)$/.test(name) ? [p] : [];
  });
}

const escaped = ASSETS_BASE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// 字段里的 key（portrait / image / cover / emblem），以及正文里以 ASSETS_BASE 开头的完整网址
const KEY = new RegExp(
  String.raw`(?:^\s*(?:-\s+)?(?:portrait|image|cover|emblem):\s*|\]\(${escaped}/)([\w./-]+\.(?:webp|jpg|jpeg|png|avif))`,
  'gm',
);
const used = new Map(); // key -> 引用它的文件
const creaturePages = [];
for (const file of walk(join(root, 'src/content'))) {
  const content = readFileSync(file, 'utf8');
  if (file.startsWith(join(root, 'src/content/creatures') + sep)) {
    const frontmatter = content.split(/^---\s*$/m)[1] ?? '';
    const slug = frontmatter.match(/^slug:\s*([\w-]+)\s*$/m)?.[1];
    if (slug) creaturePages.push({ slug, file, hasPortrait: /^portrait:\s*\S+/m.test(frontmatter) });
  }
  for (const m of content.matchAll(KEY)) {
    if (/^https?:/.test(m[1])) continue;
    used.set(m[1], [...(used.get(m[1]) ?? []), file.slice(root.length)]);
  }
}

// 世界志封面随全站世界目录登记，独立于地理卷条目。
for (const { cover, card } of Object.values(SETTINGS)) {
  for (const key of [cover, card]) {
    used.set(key, [...(used.get(key) ?? []), 'src/lib/settings.ts']);
  }
}

const manifest = JSON.parse(readFileSync(join(root, 'art/tasks.json'), 'utf8'));
const tasks = new Map(manifest.tasks.map((t) => [t.key, t]));

let problems = 0;
const missingTask = [...used.keys()].filter((k) => !tasks.has(k));
const planned = manifest.tasks.filter((t) => !used.has(t.key) && t.contentFile && t.status !== 'done');
const plannedKeys = new Set(planned.map((t) => t.key));
const unused = [...tasks.keys()].filter((k) => !used.has(k) && !plannedKeys.has(k));
const open = manifest.tasks.filter((t) => t.status !== 'done');

console.log(`页面引用 ${used.size} 张图，任务清单 ${tasks.size} 条，其中未完成 ${open.length} 条。`);
if (tasks.size !== manifest.tasks.length) {
  problems++;
  console.log('任务清单存在重复 key。');
}
for (const page of creaturePages.filter((p) => !p.hasPortrait)) {
  const task = tasks.get(`bestiary/${page.slug}.webp`);
  if (!task || task.status === 'done') {
    problems++;
    console.log(`生物缺图且没有有效待办：${page.file.slice(root.length)}`);
  }
}
console.log(`生物条目 ${creaturePages.length} 个，其中 ${creaturePages.filter((p) => !p.hasPortrait).length} 个尚待配图。`);
for (const task of manifest.tasks.filter((t) => t.contentFile)) {
  const file = resolve(root, task.contentFile);
  const contentRoot = resolve(root, 'src/content') + sep;
  if (!file.startsWith(contentRoot)) {
    problems++;
    console.log(`任务内容路径越界：${task.key}`);
    continue;
  }
  try {
    const content = readFileSync(file, 'utf8');
    const slug = content.match(/^slug:\s*([\w-]+)\s*$/m)?.[1];
    if (task.kind === 'creature' && task.key !== `bestiary/${slug}.webp`) throw new Error('slug 与 key 不匹配');
    if (task.status === 'done' && !used.get(task.key)?.some((p) => resolve(root, p.replace(/^[/\\]+/, '')) === file)) throw new Error('已完成但对应页面未引用');
  } catch (error) {
    problems++;
    console.log(`任务内容无效：${task.key}（${error.message}）`);
  }
}
if (planned.length) console.log(`另有 ${planned.length} 张已登记待制作，完成上传后接入页面。`);
if (missingTask.length) {
  problems += missingTask.length;
  console.log('\n页面用到、但任务清单里没有：');
  missingTask.forEach((k) => console.log(`  ${k}  ← ${used.get(k).join(', ')}`));
}
if (unused.length) {
  console.log('\n任务清单里有、但页面没用到：');
  unused.forEach((k) => console.log(`  ${k}`));
}
if (open.length) {
  console.log('\n未完成的任务：');
  open.forEach((t) => console.log(`  [${t.status}] ${t.key}  ${t.usedBy}`));
}

if (remote) {
  console.log(`\n检查 R2：${ASSETS_BASE}`);
  // 尚未制作、也未接入页面的任务不应被报告为线上缺图。
  const keys = [...new Set([...used.keys(), ...manifest.tasks.filter((t) => t.status === 'done').map((t) => t.key)])];
  const results = new Array(keys.length);
  let next = 0;
  // 限制并发并重试短暂断连，避免大量 HEAD 请求把网络错误误报成缺图。
  await Promise.all(Array.from({ length: Math.min(8, keys.length) }, async () => {
    while (next < keys.length) {
      const index = next++;
      const k = keys[index];
      let status;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const res = await fetch(`${ASSETS_BASE}/${k}`, { method: 'HEAD', signal: AbortSignal.timeout(15000) });
          status = res.status;
          if (status < 500 && status !== 429) break;
        } catch (error) {
          status = String(error.cause?.code ?? error.message);
        }
        if (attempt < 2) await new Promise((done) => setTimeout(done, 300 * (attempt + 1)));
      }
      results[index] = [k, status];
    }
  }));
  const bad = results.filter(([, s]) => s !== 200);
  problems += bad.length;
  if (bad.length) bad.forEach(([k, s]) => console.log(`  ${typeof s === 'number' ? '不可访问' : '请求失败'} ${k}（${s}）`));
  else console.log(`  ${keys.length} 张图都能访问。`);
}

console.log(problems ? `\n发现 ${problems} 个问题。` : '\n没有问题。');
process.exit(problems ? 1 : 0);
