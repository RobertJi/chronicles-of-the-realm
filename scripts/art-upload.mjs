// 上传已经备好的图：art/tasks.json 里 status 为 upload 的任务，图在 art-output/<key>。
// 在仓库主人的电脑上运行（用本机已登录的 wrangler），传完把任务标成 done。
//   npm run art:upload          上传并改状态
//   npm run art:upload -- --dry 只列出要传的
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const dry = process.argv.includes('--dry');
const file = join(root, 'art/tasks.json');
const text = readFileSync(file, 'utf8');
const manifest = JSON.parse(text);
const todo = manifest.tasks.filter((t) => t.status === 'upload');
if (!todo.length) {
  console.log('没有待上传的图。');
  process.exit(0);
}
const TYPE = { webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png' };
let out = text;
let n = 0;
for (const t of todo) {
  const local = join(root, 'art-output', t.key);
  if (!existsSync(local)) {
    console.log(`缺文件，跳过：art-output/${t.key}`);
    continue;
  }
  const type = TYPE[t.key.split('.').pop()] ?? 'application/octet-stream';
  console.log(`${dry ? '[试运行] ' : ''}上传 ${t.key}`);
  if (dry) continue;
  execSync(`npx wrangler r2 object put "${manifest.bucket}/${t.key}" --file "${local}" --content-type ${type} --remote`, { stdio: 'inherit', cwd: root });
  // 只改这一条的 status，不重排整个文件
  const at = out.indexOf(`"key": ${JSON.stringify(t.key)}`);
  const s = out.indexOf('"status": "upload"', at);
  out = out.slice(0, s) + '"status": "done"' + out.slice(s + '"status": "upload"'.length);
  n++;
}
if (n) {
  JSON.parse(out);
  writeFileSync(file, out);
  console.log(`传了 ${n} 张，已在 art/tasks.json 里标成 done。记得提交。`);
}
