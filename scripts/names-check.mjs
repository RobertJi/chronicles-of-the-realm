// 检查内容里的称谓是否用了标准名。
//   npm run names:check
// 标准名和别名写在生物、领主各自文件的 name / aliases 里。
// 正文里出现别名不算错（页面照样会加链接），这里把它们列出来，方便统一改成标准名。
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { loadLexicon } from '../src/lib/lexicon.mjs';

const root = process.cwd();
const walk = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : /\.(md|mdx|ya?ml)$/.test(n) ? [p] : [];
  });

const { entries, terms, re } = loadLexicon();
const names = new Map();
let clash = 0;
for (const e of entries)
  for (const t of [e.name, ...e.aliases]) {
    if (names.has(t) && names.get(t) !== e) {
      clash++;
      console.log(`重名：「${t}」同时属于 ${names.get(t).name} 和 ${e.name}`);
    }
    names.set(t, e);
  }

let hits = 0;
for (const file of walk(join(root, 'src/content'))) {
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, i) => {
    if (/^(aliases|titles|alias):/.test(line.trim())) return; // 别名本来就写在这些字段里
    // 和页面加链接时用同一套匹配：长的名字优先，「巴洛炎魔」不会被当成别名「炎魔」
    for (const [t] of line.matchAll(re)) {
      const e = terms.get(t);
      if (t !== e.name) {
        hits++;
        console.log(`${relative(root, file)}:${i + 1}  「${t}」→ 标准名「${e.name}」`);
      }
    }
  });
}
console.log(`\n词表 ${entries.length} 条（生物 ${entries.filter((e) => e.kind === 'creature').length}，领主 ${entries.filter((e) => e.kind === 'lord').length}）。`);
console.log(hits || clash ? `发现 ${hits} 处别名、${clash} 处重名。` : '正文里用的都是标准名。');
process.exit(clash ? 1 : 0);
