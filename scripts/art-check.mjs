// 检查页面引用的图片与美术任务清单是否一致。
//   npm run art:check          只对比内容文件与 art/tasks.json
//   npm run art:check:remote   另外检查每张图在 R2 上是否能访问
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ASSETS_BASE } from '../assets.config.mjs';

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
for (const file of walk(join(root, 'src/content'))) {
  for (const m of readFileSync(file, 'utf8').matchAll(KEY)) {
    if (/^https?:/.test(m[1])) continue;
    used.set(m[1], [...(used.get(m[1]) ?? []), file.slice(root.length)]);
  }
}

const manifest = JSON.parse(readFileSync(join(root, 'art/tasks.json'), 'utf8'));
const tasks = new Map(manifest.tasks.map((t) => [t.key, t]));

let problems = 0;
const missingTask = [...used.keys()].filter((k) => !tasks.has(k));
const unused = [...tasks.keys()].filter((k) => !used.has(k));
const open = manifest.tasks.filter((t) => t.status !== 'done');

console.log(`页面引用 ${used.size} 张图，任务清单 ${tasks.size} 条，其中未完成 ${open.length} 条。`);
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
  const keys = [...new Set([...used.keys(), ...tasks.keys()])];
  const results = await Promise.all(
    keys.map(async (k) => {
      try {
        const res = await fetch(`${ASSETS_BASE}/${k}`, { method: 'HEAD' });
        return [k, res.status];
      } catch (e) {
        return [k, String(e.cause?.code ?? e.message)];
      }
    }),
  );
  const bad = results.filter(([, s]) => s !== 200);
  problems += bad.length;
  if (bad.length) bad.forEach(([k, s]) => console.log(`  缺失 ${k}（${s}）`));
  else console.log(`  ${keys.length} 张图都能访问。`);
}

console.log(problems ? `\n发现 ${problems} 个问题。` : '\n没有问题。');
process.exit(problems ? 1 : 0);
