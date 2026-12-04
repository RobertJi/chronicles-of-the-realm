/**
 * 名词库：全站统一的生物与领主称谓。
 *
 * 标准名和别名都写在各自内容文件的 frontmatter 里（name / aliases）。
 * 这里把它们读出来，提供三样东西：
 *   createLinker()  把正文里出现的名字变成指向介绍页的链接（每页每个名字只链第一次）
 *   findMentions()  反查某个条目在哪些页面被提到
 *   loadLexicon()   原始词表，供 scripts/names-check.mjs 检查别名用
 *
 * 只用 Node 自带的模块，页面构建和命令行脚本都能直接引用。
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const CONTENT = join(process.cwd(), 'src/content');

function readFront(file) {
  const text = readFileSync(file, 'utf8');
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const head = m ? m[1] : '';
  const get = (key) => {
    const r = head.match(new RegExp(`^${key}:\\s*(.*)$`, 'm'));
    return r ? r[1].trim().replace(/^["']|["']$/g, '') : '';
  };
  const list = (key) =>
    get(key)
      .replace(/^\[|\]$/g, '')
      .split(/[,，]/)
      .map((s) => s.trim().replace(/^["']|["']$/g, ''))
      .filter(Boolean);
  return { text, head, body: m ? m[2] : text, get, list };
}

function files(dir, ext = /\.(md|mdx)$/) {
  const p = join(CONTENT, dir);
  return existsSync(p) ? readdirSync(p).filter((f) => ext.test(f)).map((f) => join(p, f)) : [];
}

/** 读出全部条目：生物、领主 */
export function loadLexicon() {
  const entries = [];
  for (const f of files('creatures')) {
    const d = readFront(f);
    if (d.get('link') === 'false') continue; // 常用词不进名词库
    entries.push({ kind: 'creature', slug: d.get('slug'), name: d.get('name'), aliases: d.list('aliases'), href: `/bestiary/${d.get('slug')}/`, file: f });
  }
  for (const plane of ['abyss', 'baator', 'celestia', 'elysium', 'arborea', 'ysgard', 'arcadia', 'bytopia', 'beastlands', 'air', 'earth', 'fire', 'water', 'negative', 'positive', 'astral', 'ethereal', 'shadow', 'outlands', 'limbo', 'mechanus', 'pandemonium', 'carceri', 'hades', 'gehenna', 'acheron'])
  for (const f of files(`${plane}/lords`)) {
    const d = readFront(f);
    entries.push({ kind: 'lord', slug: d.get('slug'), name: d.get('name'), aliases: d.list('aliases'), href: `/${plane}/lords/${d.get('slug')}/`, file: f });
  }
  const terms = new Map();
  for (const e of entries) for (const t of [e.name, ...e.aliases]) if (t) terms.set(t, e);
  // 长的名字优先，避免「巨牛魔」被当成「牛魔」
  const sorted = [...terms.keys()].sort((a, b) => b.length - a.length);
  // 名字后面紧跟「法」「像」时不算：「寒冰魔法」里没有冰魔，「骨魔像」里没有骨魔。「判魂魔法官」是例外
  const re = sorted.length ? new RegExp(`(?:${sorted.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?!法(?!官)|像)`, 'g') : null;
  return { entries, terms, re };
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const SKIP = /^(a|h[1-6]|code|pre|figcaption|script|style)$/i;

/**
 * 生成一个链接器。self 是当前页面的地址，指向自己的名字不加链接。
 * 同一个链接器里，每个条目只在第一次出现时加链接。
 */
export function createLinker({ self = '' } = {}) {
  const { terms, re } = loadLexicon();
  const seen = new Set();
  // lead 为真时，开头第一个字就是名字的那一处不加链接：正文首字要做成花体首字母，套上链接不好看
  const swap = (chunk, lead = false) =>
    re
      ? chunk.replace(re, (t, offset) => {
          const e = terms.get(t);
          if (!e || e.href === self || seen.has(e.href)) return t;
          if (lead && offset === 0) return t;
          seen.add(e.href);
          return `<a class="lex" href="${e.href}">${t}</a>`;
        })
      : chunk;
  return {
    /** 纯文本 → 带链接的 HTML */
    text: (s) => swap(esc(s ?? '')),
    /** 已经是 HTML 的正文 → 只在文字部分加链接，跳过标题、已有链接和代码 */
    html: (s) => {
      let skip = 0;
      let first = true;
      return String(s ?? '')
        .split(/(<[^>]+>)/)
        .map((part) => {
          if (part.startsWith('<')) {
            const m = part.match(/^<(\/?)([a-zA-Z0-9]+)/);
            if (m && SKIP.test(m[2]) && !part.endsWith('/>')) skip += m[1] ? -1 : 1;
            return part;
          }
          if (skip > 0 || !part.trim()) return part;
          const out = swap(part, first);
          first = false;
          return out;
        })
        .join('');
    },
    /** 换一段新的范围：同一页里分节的长页面，每节重新计数 */
    reset: () => seen.clear(),
  };
}

/** 反查：哪些页面提到了这个条目 */
export function findMentions(href) {
  const { entries } = loadLexicon();
  const me = entries.find((e) => e.href === href);
  if (!me) return [];
  const words = [me.name, ...me.aliases];
  const out = [];
  const scan = (dir, make) => {
    for (const f of files(dir)) {
      const d = readFront(f);
      const target = make(d);
      if (target.href === href) continue;
      // 只看正文和文字字段，不看 slug、图片路径这类字段
      const hay = d.text.replace(/^(slug|portrait|emblem|cover|image|palette):.*$/gm, '');
      if (words.some((w) => hay.includes(w))) out.push(target);
    }
  };
  [['abyss', '深渊', '领主'], ['baator', '九狱', '领主'], ['celestia', '天堂山', '圣贤'], ['elysium', '极乐境', '圣贤'], ['arborea', '奔放之野', '圣贤'], ['ysgard', '约瑟园', '领主'], ['arcadia', '世外桃源', '领主'], ['bytopia', '双生天堂', '领主'], ['beastlands', '兽野', '领主'], ['air', '气元素位面', '领主'], ['earth', '土元素位面', '领主'], ['fire', '火元素位面', '领主'], ['water', '水元素位面', '领主'], ['negative', '负能量位面', '领主'], ['positive', '正能量位面', '领主'], ['astral', '星界', '领主'], ['ethereal', '以太位面', '领主'], ['shadow', '阴影位面', '领主'], ['outlands', '外域', '领主'], ['limbo', '混沌海', '领主'], ['mechanus', '机械境', '领主'], ['pandemonium', '喧癫空隧', '领主'], ['carceri', '卡瑟利', '领主'], ['hades', '灰色荒野', '领主'], ['gehenna', '焦热地狱', '领主'], ['acheron', '阿刻戎', '领主']].forEach(([plane, zh, lordWord], i) => {
    scan(`${plane}/layers`, (d) => ({ kind: '层面', href: `/${plane}/layers/${d.get('slug')}/`, label: `${zh}第 ${d.get('number')} 层 · ${d.get('name')}`, order: i * 1000 + Number(d.get('order')) }));
    scan(`${plane}/lords`, (d) => ({ kind: lordWord, href: `/${plane}/lords/${d.get('slug')}/`, label: d.get('name'), order: 5000 + i * 100 + Number(d.get('order')) }));
  });
  scan('creatures', (d) => ({ kind: '生物', href: `/bestiary/${d.get('slug')}/`, label: d.get('name'), order: 6000 + (Number(d.get('cr')) || 0) }));
  for (const f of files('chronicles')) {
    const d = readFront(f);
    const id = f.split(/[\\/]/).pop().replace(/\.(md|mdx)$/, '');
    if (words.some((w) => d.text.includes(w))) out.push({ kind: '编年史', href: `/chronicles/${id}/`, label: d.get('title'), order: 7000 + Number(d.get('order')) });
  }
  return out.sort((a, b) => a.order - b.order);
}
