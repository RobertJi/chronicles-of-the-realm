/**
 * 搜索结果和分享卡片里用的文字和配图。
 * 各页把几项事实和那一句话交给 describe()，拼成一段描述；标题用 named() 带上英文名。
 */
import { asset } from './assets';
import raw from '../../art/tasks.json';

/** 描述的长度上限。搜索结果里中文大约显示七八十字，分享卡片能多放一点 */
const MAX = 120;

/** 「巴洛炎魔 Balor」：标题里中文名后面带英文名，搜英文名的人也找得到 */
export const named = (name: string, en?: string | null) => (en && en !== name ? `${name} ${en}` : name);

/** 「巴洛炎魔（Balor）」：描述开头的写法 */
export const titled = (name: string, en?: string | null) => (en && en !== name ? `${name}（${en}）` : name);

/**
 * 把几项拼成一段。每项补上句号，一句一句往上加，加到放不下为止。
 * 头一句自己就超长时截断，末尾加省略号。
 */
export function describe(...parts: (string | false | null | undefined)[]): string {
  const sentences = parts
    .filter((p): p is string => Boolean(p))
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .map((p) => (/[。！？…]$/.test(p) ? p : `${p}。`))
    .flatMap((p) => p.match(/[^。！？]+[。！？…]*/g) ?? [p]);
  let out = '';
  for (const s of sentences) {
    if (out && out.length + s.length > MAX) break;
    out += s;
  }
  return out.length > MAX ? `${out.slice(0, MAX - 1).replace(/[，、；：]$/, '')}…` : out;
}

const list = (Array.isArray(raw) ? raw : ((raw as { tasks?: unknown }).tasks ?? [])) as { key?: string; status?: string }[];
/** 配图任务清单里还没传上 R2 的图 */
const pending = new Set(list.filter((t) => t.status && t.status !== 'done').map((t) => t.key));

/** 分享卡片的配图：R2 路径转成完整网址；图还没传上去的不给，免得卡片上是一张坏图 */
export const shareImage = (key?: string | null) => (key && !pending.has(key) ? asset(key) : undefined);
