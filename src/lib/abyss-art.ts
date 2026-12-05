/**
 * 无底深渊专题的占位示意画。
 * 图还没画出来的时候，图位显示这里生成的 SVG：按层面的配色和主题拼一幅极简的风景，
 * 领主则是一轮圆盘加邪徽的线稿。真图上传到 R2 后会自动盖在上面。
 */

const NIGHT = '#0d0f1a';
type Pal = readonly [string, string] | string[];

/** 两个颜色按比例混合，t=0 取 a，t=1 取 b */
function mix(a: string, b: string, t: number): string {
  const p = (h: string, i: number) => parseInt(h.replace('#', '').slice(i, i + 2), 16);
  return '#' + [0, 2, 4].map((i) => Math.round(p(a, i) * (1 - t) + p(b, i) * t).toString(16).padStart(2, '0')).join('');
}

/** 由字符串得到固定的随机数序列，保证每次构建画面一致 */
function rng(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let counter = 0;
const uid = () => `abyss-g${++counter}`;
const n = (v: number) => v.toFixed(0);

function ridge(r: () => number, w: number, h: number, base: number, amp: number, step: number, col: string, op = 1): string {
  const pts = [`0,${h}`];
  for (let x = 0; x < w + step; x += step) pts.push(`${n(x)},${n(h * (base + amp * (r() * 2 - 1)))}`);
  pts.push(`${w},${h}`);
  return `<polygon points="${pts.join(' ')}" fill="${col}" opacity="${op}"/>`;
}

export type Motif =
  | 'pits' | 'shaft' | 'trees' | 'ice' | 'towers' | 'web' | 'wells' | 'sea' | 'deep' | 'moon' | 'dust' | 'fungi'
  | 'court' | 'table' | 'savanna' | 'clouds' | 'perches' | 'garden' | 'maze' | 'shadow' | 'army' | 'figure';

function motif(kind: Motif, r: () => number, w: number, h: number, c1: string, c2: string): string {
  const o: string[] = [];
  const gs = `stroke="${c2}" fill="none" stroke-linecap="round"`;
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  switch (kind) {
    case 'pits':
      for (let i = 0; i < 6; i++) {
        const x = w * (0.12 + 0.15 * i + 0.04 * r()), y = h * (0.72 + 0.05 * (i % 3)), rr = w * (0.035 + 0.03 * r());
        o.push(`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rr)}" ry="${n(rr * 0.3)}" fill="${NIGHT}" stroke="${c2}" stroke-opacity=".55"/>`);
      }
      o.push(`<path d="M${n(w * 0.6)} ${n(h * 0.66)} v-${n(h * 0.12)} l${n(w * 0.02)} -${n(h * 0.05)} l${n(w * 0.02)} ${n(h * 0.03)} v${n(h * 0.14)}z" fill="${NIGHT}"/>`);
      break;
    case 'shaft':
      o.push(`<polygon points="0,0 ${n(w * 0.3)},0 ${n(w * 0.22)},${h} 0,${h}" fill="${NIGHT}"/><polygon points="${w},0 ${n(w * 0.7)},0 ${n(w * 0.78)},${h} ${w},${h}" fill="${NIGHT}"/>`);
      for (let i = 0; i < 7; i++) {
        const y = h * (0.12 + 0.12 * i);
        const x = i % 2 ? w * (0.25 - 0.01 * i) : w * (0.75 + 0.01 * i);
        o.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(w * 0.014)}" fill="${c2}" opacity="${(0.9 - 0.1 * i).toFixed(2)}"/>`);
      }
      for (const y of [0.3, 0.55, 0.78]) o.push(`<path d="M${n(w * 0.26)} ${n(h * y)} H${n(w * (0.5 + 0.1 * r()))}" ${gs} stroke-width="3" opacity=".5"/>`);
      break;
    case 'trees':
      for (let i = 0; i < 12; i++) {
        const a = Math.PI * (1.05 + (0.9 * i) / 11);
        const x = w * 0.5 + Math.cos(a) * w * 0.36, y = h * 0.86 + Math.sin(a) * h * 0.16;
        const t = h * (0.2 + 0.14 * Math.abs(Math.sin(a)));
        o.push(`<path d="M${n(x)} ${n(y)} v-${n(t)} M${n(x)} ${n(y - t * 0.6)} l-${n(t * 0.2)} -${n(t * 0.25)} M${n(x)} ${n(y - t * 0.75)} l${n(t * 0.18)} -${n(t * 0.22)}" stroke="#d8d2c4" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".85"/>`);
      }
      o.push(`<rect x="${n(w * 0.44)}" y="${n(h * 0.8)}" width="${n(w * 0.12)}" height="${n(h * 0.035)}" fill="${NIGHT}"/>`);
      break;
    case 'ice':
      for (let i = 0; i < 9; i++) {
        const x = w * (0.05 + 0.11 * i + 0.03 * r()), t = h * (0.12 + 0.2 * r());
        o.push(`<polygon points="${n(x)},${n(h * 0.8)} ${n(x + w * 0.03)},${n(h * 0.8 - t)} ${n(x + w * 0.07)},${n(h * 0.8)}" fill="${mix(c2, '#ffffff', 0.3)}" opacity=".5"/>`);
      }
      o.push(`<path d="M${n(w * 0.58)} ${n(h * 0.8)} v-${n(h * 0.2)} a${n(w * 0.06)} ${n(w * 0.06)} 0 0 1 ${n(w * 0.12)} 0 v${n(h * 0.2)}" ${gs} stroke-width="5" opacity=".8"/>`);
      break;
    case 'towers':
      for (let i = 0; i < 9; i++) {
        const x = w * (0.3 + 0.045 * i), t = h * (0.18 + 0.22 * r());
        o.push(`<path d="M${n(x)} ${n(h * 0.74)} v-${n(t)} l${n(w * 0.008)} -${n(h * 0.04)} l${n(w * 0.008)} ${n(h * 0.04)} v${n(t)}z" fill="#e6dfcf" opacity=".85"/>`);
      }
      o.push(`<path d="M${n(w * 0.1)} ${n(h * 0.9)} v-${n(h * 0.14)} a${n(w * 0.04)} ${n(w * 0.04)} 0 0 1 ${n(w * 0.08)} 0 v${n(h * 0.14)}z" fill="${NIGHT}" stroke="#6fae9d" stroke-width="2"/><ellipse cx="${n(w * 0.14)}" cy="${n(h * 0.84)}" rx="${n(w * 0.02)}" ry="${n(h * 0.045)}" fill="#6fae9d"/>`);
      break;
    case 'web': {
      const cx = w * 0.5, cy = h * 0.5;
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12;
        o.push(`<path d="M${n(cx)} ${n(cy)} L${n(cx + Math.cos(a) * w)} ${n(cy + Math.sin(a) * w)}" stroke="#c9c4d6" stroke-width="1.2" opacity=".5"/>`);
      }
      for (const rr of [0.08, 0.16, 0.25, 0.36, 0.5]) {
        const pts = Array.from({ length: 12 }, (_, i) => `${n(cx + Math.cos((Math.PI * 2 * i) / 12) * w * rr)},${n(cy + Math.sin((Math.PI * 2 * i) / 12) * w * rr)}`).join(' ');
        o.push(`<polygon points="${pts}" fill="none" stroke="#c9c4d6" stroke-width="1.2" opacity=".5"/>`);
      }
      o.push(`<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(w * 0.03)}" ry="${n(w * 0.04)}" fill="${NIGHT}"/>`);
      break;
    }
    case 'wells':
      o.push(`<path d="M0 ${n(h * 0.9)} C${n(w * 0.3)} ${n(h * 0.7)} ${n(w * 0.5)} ${n(h * 0.95)} ${w} ${n(h * 0.74)}" stroke="#e6dfcf" stroke-width="4" fill="none" opacity=".7"/>`);
      for (let i = 0; i < 6; i++) {
        const x = w * (0.1 + 0.16 * i), y = h * (0.86 - 0.03 * i + 0.04 * Math.sin(i * 2));
        o.push(`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(w * 0.045)}" ry="${n(h * 0.03)}" fill="#05060b" stroke="${c2}" stroke-opacity=".6"/>`);
      }
      break;
    case 'sea':
    case 'deep':
      for (let i = 0; i < 7; i++) {
        const y = h * (0.62 + 0.055 * i);
        const waves = Array.from({ length: 8 }, (_, j) => `q${n(w / 16)} ${j % 2 ? -8 : 8} ${n(w / 8)} 0`).join(' ');
        o.push(`<path d="M0 ${n(y)} ${waves}" ${gs} stroke-width="1.6" opacity="${(0.6 - 0.06 * i).toFixed(2)}"/>`);
      }
      if (kind === 'sea') {
        for (const x of [0.56, 0.66])
          o.push(`<path d="M${n(w * x)} ${n(h * 0.7)} C${n(w * (x - 0.02))} ${n(h * 0.5)} ${n(w * (x + 0.03))} ${n(h * 0.4)} ${n(w * x)} ${n(h * 0.22)}" stroke="${NIGHT}" stroke-width="${n(w * 0.022)}" fill="none" stroke-linecap="round"/><circle cx="${n(w * x)}" cy="${n(h * 0.2)}" r="${n(w * 0.02)}" fill="${NIGHT}" stroke="#c9682e"/>`);
      } else {
        o.push(`<circle cx="${n(w * 0.46)}" cy="${n(h * 0.8)}" r="4" fill="#cfa94a"/><circle cx="${n(w * 0.54)}" cy="${n(h * 0.8)}" r="4" fill="#cfa94a"/>`);
      }
      break;
    case 'moon':
      o.push(`<rect x="${n(w * 0.3)}" y="${n(h * 0.74)}" width="${n(w * 0.4)}" height="${n(h * 0.03)}" fill="${mix(c2, '#ffffff', 0.2)}" opacity=".35"/>`);
      for (let i = 0; i < 8; i++) {
        const x = w * (0.32 + 0.045 * i), t = h * (0.05 + 0.1 * r());
        o.push(`<path d="M${n(x)} ${n(h * 0.77)} v-${n(t)} l${n(w * 0.01)} -${n(h * 0.03)} l${n(w * 0.01)} ${n(h * 0.03)} v${n(t)}z" fill="${NIGHT}"/>`);
      }
      break;
    case 'dust':
      o.push(`<rect x="0" y="${n(h * 0.72)}" width="${w}" height="${n(h * 0.28)}" fill="#e6dfcf"/>`);
      for (let i = 0; i < 7; i++) {
        const x = w * (0.5 + 0.06 * i), t = h * (0.1 + 0.12 * r());
        o.push(`<polygon points="${n(x)},${n(h * 0.72)} ${n(x + w * 0.025)},${n(h * 0.72 - t)} ${n(x + w * 0.05)},${n(h * 0.72)}" fill="${mix(c1, NIGHT, 0.3)}"/>`);
      }
      break;
    case 'fungi':
      for (let i = 0; i < 8; i++) {
        const x = w * (0.08 + 0.12 * i), t = h * (0.15 + 0.25 * r()), rr = w * (0.03 + 0.035 * r());
        o.push(`<path d="M${n(x)} ${n(h * 0.88)} v-${n(t)}" stroke="${mix(c2, NIGHT, 0.4)}" stroke-width="${n(rr * 0.3)}"/><path d="M${n(x - rr)} ${n(h * 0.88 - t)} a${n(rr)} ${n(rr * 0.7)} 0 0 1 ${n(2 * rr)} 0z" fill="${c2}" opacity=".9"/>`);
      }
      o.push(`<ellipse cx="${n(w * 0.2)}" cy="${n(h * 0.93)}" rx="${n(w * 0.1)}" ry="${n(h * 0.03)}" fill="#8fae4a"/>`);
      break;
    case 'court':
      for (let i = 0; i < 7; i++) o.push(`<rect x="${n(w * (0.12 + 0.125 * i))}" y="${n(h * 0.2)}" width="${n(w * 0.022)}" height="${n(h * 0.6)}" fill="${NIGHT}" opacity=".8"/>`);
      o.push(`<rect x="${n(w * 0.25)}" y="${n(h * 0.52)}" width="${n(w * 0.5)}" height="${n(h * 0.07)}" fill="${c2}" opacity=".8"/>`);
      for (let i = 0; i < 5; i++) o.push(`<circle cx="${n(w * (0.32 + 0.09 * i))}" cy="${n(h * 0.47)}" r="${n(w * 0.022)}" fill="${NIGHT}"/>`);
      break;
    case 'table':
      o.push(`<rect x="${n(w * 0.15)}" y="${n(h * 0.7)}" width="${n(w * 0.7)}" height="${n(h * 0.04)}" fill="#e6dfcf"/>`);
      o.push(`<path d="M${n(w * 0.78)} ${n(h * 0.7)} v-${n(h * 0.2)} h${n(w * 0.05)} v${n(h * 0.2)}" fill="${NIGHT}"/><path d="M${n(w * 0.78)} ${n(h * 0.5)} l${n(w * 0.012)} -${n(h * 0.04)} l${n(w * 0.013)} ${n(h * 0.03)} l${n(w * 0.012)} -${n(h * 0.03)} l${n(w * 0.013)} ${n(h * 0.04)}" fill="#cfa94a"/>`);
      break;
    case 'savanna':
      o.push(`<rect x="${n(w * 0.5)}" y="${n(h * 0.56)}" width="${n(w * 0.24)}" height="${n(h * 0.2)}" fill="${NIGHT}"/><path d="M${n(w * 0.52)} ${n(h * 0.56)} v-${n(h * 0.1)} h${n(w * 0.03)} v${n(h * 0.1)} M${n(w * 0.62)} ${n(h * 0.56)} v-${n(h * 0.16)} h${n(w * 0.03)} v${n(h * 0.16)}" fill="${NIGHT}"/>`);
      for (let i = 0; i < 4; i++) o.push(`<circle cx="${n(w * (0.53 + 0.06 * i))}" cy="${n(h * 0.78)}" r="${n(w * 0.02)}" fill="${mix(c1, NIGHT, 0.5)}" stroke="${c2}" stroke-opacity=".5"/>`);
      o.push(`<path d="M${n(w * 0.5)} ${n(h * 0.7)} L${n(w * 0.14)} ${n(h * 0.82)}" stroke="${c2}" stroke-width="1.5" stroke-dasharray="2 5" opacity=".8"/>`);
      break;
    case 'clouds':
      for (let i = 0; i < 5; i++) {
        const x = w * (0.12 + 0.2 * i), y = h * (0.2 + 0.1 * r()), rr = w * (0.08 + 0.04 * r());
        o.push(`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rr)}" ry="${n(rr * 0.5)}" fill="${c2}" opacity=".75"/>`);
      }
      for (let i = 0; i < 26; i++) o.push(`<circle cx="${n(w * r())}" cy="${n(h * (0.8 + 0.18 * r()))}" r="3" fill="${pick(['#e9c46a', '#e79cb0', '#f1ebd6'])}"/>`);
      break;
    case 'perches':
      for (let i = 0; i < 16; i++) {
        const x1 = w * r(), y1 = h * r(), a = pick([0.12, -0.2, 1.45, 1.7, 0.5]), ln = w * (0.25 + 0.3 * r());
        o.push(`<path d="M${n(x1)} ${n(y1)} l${n(Math.cos(a) * ln)} ${n(Math.sin(a) * ln)}" stroke="${NIGHT}" stroke-width="${(2 + 3 * r()).toFixed(1)}" opacity=".85"/>`);
      }
      break;
    case 'garden':
      o.push(`<rect x="0" y="${n(h * 0.66)}" width="${w}" height="${n(h * 0.34)}" fill="${mix(c1, '#c0445a', 0.5)}"/>`);
      for (let i = 0; i < 5; i++) {
        const x = w * (0.5 + 0.08 * i);
        o.push(`<path d="M${n(x)} ${n(h * 0.66)} v-${n(h * 0.16)} a${n(w * 0.03)} ${n(w * 0.03)} 0 0 1 ${n(w * 0.06)} 0 v${n(h * 0.16)}" fill="none" stroke="#f1ebd6" stroke-width="4"/>`);
      }
      o.push(`<rect x="${n(w * 0.08)}" y="${n(h * 0.84)}" width="${n(w * 0.05)}" height="${n(h * 0.16)}" fill="#05060b"/>`);
      break;
    case 'maze': {
      const s = w / 16;
      for (let i = 0; i < 17; i++)
        for (let j = 0; j <= Math.floor(h / s); j++) {
          if (r() < 0.55) o.push(`<path d="M${n(i * s)} ${n(j * s)} h${n(s)}" stroke="${c2}" stroke-width="2" opacity=".55"/>`);
          if (r() < 0.45) o.push(`<path d="M${n(i * s)} ${n(j * s)} v${n(s)}" stroke="${c2}" stroke-width="2" opacity=".55"/>`);
        }
      o.push(`<rect x="${n(w * 0.44)}" y="${n(h * 0.38)}" width="${n(w * 0.12)}" height="${n(h * 0.24)}" fill="#e6dfcf"/>`);
      break;
    }
    case 'shadow':
      for (let i = 0; i < 6; i++) {
        const x = w * (0.1 + 0.15 * i);
        o.push(`<polygon points="${n(x)},${n(h * 0.62)} ${n(x + w * 0.02)},${n(h * 0.62)} ${n(x + w * 0.2)},${h} ${n(x + w * 0.1)},${h}" fill="#05060b" opacity=".8"/>`);
      }
      break;
    case 'army':
      o.push(`<path d="M${n(w * 0.1)} ${h} L${n(w * 0.9)} 0" stroke="#5b3a6e" stroke-width="${n(w * 0.08)}"/>`);
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 4; j++)
          o.push(`<rect x="${n(w * (0.05 + 0.05 * i))}" y="${n(h * (0.1 + 0.1 * j + 0.04 * i))}" width="${n(w * 0.03)}" height="${n(h * 0.05)}" fill="#8d93b8" opacity=".8"/>`);
      for (let i = 0; i < 60; i++) o.push(`<circle cx="${n(w * (0.55 + 0.45 * r()))}" cy="${n(h * (0.45 + 0.55 * r()))}" r="${n(3 + 5 * r())}" fill="#c9682e" opacity=".75"/>`);
      break;
    case 'figure':
      o.push(`<path d="M${n(w * 0.42)} ${n(h * 0.92)} C${n(w * 0.4)} ${n(h * 0.6)} ${n(w * 0.44)} ${n(h * 0.5)} ${n(w * 0.5)} ${n(h * 0.46)} C${n(w * 0.56)} ${n(h * 0.5)} ${n(w * 0.6)} ${n(h * 0.6)} ${n(w * 0.58)} ${n(h * 0.92)}z" fill="${NIGHT}"/><circle cx="${n(w * 0.5)}" cy="${n(h * 0.4)}" r="${n(w * 0.045)}" fill="${NIGHT}"/>`);
      break;
  }
  return o.join('');
}

const NO_RIDGE: Motif[] = ['web', 'shaft', 'deep', 'perches', 'maze', 'court', 'army'];
const NO_DISC: Motif[] = ['shaft', 'maze', 'web', 'deep', 'dust', 'shadow'];

/** 一幅极简风景：渐变天空、一轮圆盘、几道山脊，加上这一层的标志物 */
export function scene(seed: string, pal: Pal, kind: Motif, w = 800, h = 450): string {
  const [c1, c2] = pal;
  const r = rng(seed);
  const g = uid();
  const o = [
    `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`,
    `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(c1, NIGHT, 0.7)}"/><stop offset="1" stop-color="${mix(c1, c2, 0.18)}"/></linearGradient></defs>`,
    `<rect width="${w}" height="${h}" fill="url(#${g})"/>`,
  ];
  if (!NO_DISC.includes(kind)) {
    const cx = w * (0.22 + 0.56 * r()), cy = h * (0.3 + 0.1 * r()), rr = h * 0.19;
    o.push(`<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(rr + 16)}" fill="none" stroke="${c2}" stroke-opacity=".3"/><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(rr)}" fill="${c2}" opacity=".92"/>`);
  }
  if (!NO_RIDGE.includes(kind)) {
    o.push(ridge(r, w, h, 0.64, 0.06, w / 9, mix(c1, NIGHT, 0.35), 0.9));
    o.push(ridge(r, w, h, 0.76, 0.04, w / 13, mix(c1, NIGHT, 0.6)));
  }
  o.push(motif(kind, r, w, h, c1, c2));
  if (!NO_RIDGE.includes(kind) && kind !== 'dust' && kind !== 'garden') o.push(ridge(r, w, h, 0.93, 0.025, w / 18, NIGHT));
  o.push('</svg>');
  return o.join('');
}

/** 每一层用哪种标志物 */
export const LAYER_MOTIF: Record<string, Motif> = {
  // 七重天堂山
  lunia: 'sea', mercuria: 'savanna', venya: 'garden', solania: 'clouds', mertion: 'army', jovar: 'towers', chronias: 'moon',
  // 巴托九狱
  avernus: 'army', dis: 'towers', minauros: 'deep', phlegethos: 'pits', stygia: 'ice', malbolge: 'maze', maladomini: 'towers', cania: 'ice', nessus: 'shaft',
  pazunia: 'pits', 'grand-abyss': 'shaft', twelvetrees: 'trees', 'iron-wastes': 'ice', azzagrat: 'towers', demonweb: 'web',
  'wells-of-darkness': 'wells', 'gaping-maw': 'sea', shadowsea: 'deep', thanatos: 'moon', 'hollows-heart': 'dust',
  shedaklah: 'fungi', 'woeful-escarand': 'court', 'white-kingdom': 'table', 'yeenoghus-realm': 'savanna',
  androlynne: 'clouds', torremor: 'perches', shendilavri: 'garden', 'endless-maze': 'maze', zionyn: 'shadow',
};

export function layerArt(slug: string, pal: Pal, w = 800, h = 450): string {
  return scene(slug, pal, LAYER_MOTIF[slug] ?? 'pits', w, h);
}

const six = (d: string) => Array.from({ length: 6 }, (_, k) => `<path transform="rotate(${k * 60} 50 50)" d="${d}"/>`).join('');
const legs = '<path d="M42 48C30 40 24 34 16 20M41 55C28 53 20 50 8 46M41 61C28 65 20 69 10 78M43 67C34 77 30 83 24 94"/>';

/** 各位领主邪徽的线稿，画在 100×100 的格子里 */
const GLYPH: Record<string, string> = {
  demogorgon: '<path d="M50 90C50 64 50 54 50 46M50 48C40 38 30 32 24 14M50 48C60 38 70 32 76 14M24 14l-3 11M24 14l10 5M76 14l3 11M76 14l-10 5"/>',
  orcus: '<path d="M50 94V46M43 94h14M43 44h14v7H43z"/><circle cx="50" cy="29" r="16"/><circle cx="44" cy="28" r="3.5" class="f"/><circle cx="56" cy="28" r="3.5" class="f"/>',
  grazzt: '<path d="M31 58q0 28 19 30q19-2 19-30zM34 58V36M40 57V26M47 56V19M54 56V19M61 57V26M67 58V36"/>',
  baphomet: '<circle cx="50" cy="50" r="38" stroke-dasharray="210 28"/><circle cx="50" cy="50" r="28" stroke-dasharray="60 20 80 16"/><circle cx="50" cy="50" r="18" stroke-dasharray="90 23"/><circle cx="50" cy="50" r="8" stroke-dasharray="36 14"/><path d="M50 12v10M78 50H68M50 68v10M32 50h-10"/>',
  dagon: '<circle cx="50" cy="50" r="11"/><path d="M44 50l3 5l3-5l3 5l3-5"/>' + six('M50 38C58 24 74 26 72 40C70 50 60 48 62 41'),
  'fraz-urbluu': '<path d="M50 94V46M50 46C40 42 33 32 35 20M50 46C45 38 42 28 44 16M50 46V12M50 46C55 38 58 28 56 16M50 46C60 42 67 32 65 20"/><circle cx="50" cy="28" r="6" class="f"/>',
  juiblex: '<path d="M16 34C34 20 62 22 76 38C84 50 74 62 62 56C54 52 58 44 64 46"/><path class="f" d="M38 54q-6 10 0 14q6-4 0-14zM50 66q-6 10 0 14q6-4 0-14zM60 80q-5 8 0 12q5-4 0-12z"/>',
  kostchtchie: '<path d="M50 6L88 28V72L50 94L12 72V28Z" stroke-width="1.6"/><path d="M30 26h40v18H30zM50 44v40"/>',
  malcanthet: '<path d="M20 50C34 34 44 40 50 44C56 40 66 34 80 50C64 68 36 68 20 50zM20 50H80M50 12V78"/><path class="f" d="M50 80q-6 9 0 13q6-4 0-13z"/>',
  'obox-ob': '<circle cx="48" cy="32" r="16"/><circle cx="42" cy="31" r="3.5" class="f"/><circle cx="55" cy="31" r="4"/><path d="M55 31C82 38 80 72 58 78C44 82 36 72 42 64M42 64l-9 3M42 64l-3 9"/>',
  'pale-night': '<path d="M32 18Q50 6 68 18M32 18C26 38 40 54 30 86M50 13C44 36 56 58 50 90M68 18C74 38 60 54 70 86"/><path d="M14 30h8M18 26v8M82 40h8M86 36v8M16 70h6M19 67v6M84 76h6M87 73v6" stroke-width="1.6"/>',
  pazuzu: '<path d="M50 8V40M50 40C48 58 40 70 28 86l-2-9M50 40C50 60 50 74 50 92l-5-7M50 40C52 58 60 70 72 86l2-9M50 34C60 28 70 32 74 44l-7-4"/>',
  yeenoghu: '<path d="M18 90L44 54"/><path d="M44 54L30 28M44 54L56 24M44 54L74 40" stroke-dasharray="2 5"/><circle cx="28" cy="22" r="8" class="f"/><circle cx="58" cy="17" r="8" class="f"/><circle cx="80" cy="37" r="8" class="f"/>',
  zuggtmoy: '<circle cx="50" cy="70" r="16"/><circle cx="44" cy="69" r="3.5" class="f"/><circle cx="56" cy="69" r="3.5" class="f"/><path d="M50 54V36M24 36C28 10 72 10 76 36ZM36 36V28M50 36V24M64 36V28"/>',
  lolth: `<ellipse cx="50" cy="58" rx="10" ry="14" class="f"/><circle cx="50" cy="39" r="6" class="f"/><g>${legs}</g><g transform="translate(100 0) scale(-1 1)">${legs}</g>`,
};

/** 费伦各栏、传奇各栏的标记，条目没有图的时候画在圆盘上 */
const ENTRY_MARK: Record<string, string> = {
  realms: '<path d="M50 94V44M50 66C38 60 30 52 28 40M50 56C62 50 70 44 72 32M50 44C47 34 48 26 50 20"/><circle cx="27" cy="33" r="7"/><circle cx="73" cy="25" r="7"/><circle cx="50" cy="13" r="7"/><path d="M34 94h32"/>',
  lands: '<circle cx="50" cy="50" r="36"/><path d="M50 8L57 43L92 50L57 57L50 92L43 57L8 50L43 43Z"/><circle cx="50" cy="50" r="4" class="f"/>',
  orgs: '<path d="M24 14H76V56Q76 78 50 92Q24 78 24 56Z"/><path d="M24 36H76M50 36V88"/>',
  figures: '<path d="M18 74L12 30L34 50L50 20L66 50L88 30L82 74Z"/><path d="M18 84H82"/><circle cx="50" cy="62" r="4" class="f"/>',
  relics: '<path d="M30 16H70L90 40L50 90L10 40Z"/><path d="M10 40H90M30 16L40 40L50 90M70 16L60 40L50 90M40 40L50 16L60 40"/>',
  // 神的头像占位：带光环的半身像；圣徽占位：八芒星
  gods: '<circle cx="50" cy="36" r="24" stroke-width="1.6"/><circle cx="50" cy="38" r="13"/><path d="M20 94C20 70 33 60 50 60C67 60 80 70 80 94"/><path d="M50 4V10M22 14L26 19M78 14L74 19" stroke-width="1.6"/>',
  seal: '<path d="M50 8L59 34L86 28L68 50L86 72L59 66L50 92L41 66L14 72L32 50L14 28L41 34Z"/><circle cx="50" cy="50" r="9"/>',
  notes: '<path d="M50 28C40 18 24 18 12 22V82C24 78 40 78 50 88C60 78 76 78 88 82V22C76 18 60 18 50 28ZM50 28V88"/><path d="M22 36H40M22 48H40M60 36H78M60 48H78" stroke-width="1.6"/>',
};

/** 没有专属线稿时用的通用恶魔头像 */
const GENERIC =
  '<path d="M30 16C24 32 30 44 40 48M70 16C76 32 70 44 60 48"/><path d="M36 46Q50 36 64 46V62Q50 84 36 62Z"/><circle cx="44" cy="56" r="3" class="f"/><circle cx="56" cy="56" r="3" class="f"/>';

function glyph(slug: string, x: number, y: number, size: number, color: string, mark?: string): string {
  const art = (mark && ENTRY_MARK[mark]) ?? GLYPH[slug] ?? GENERIC;
  return `<g transform="translate(${x} ${y}) scale(${size / 100})" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="--f:${color}">${art}</g>`;
}

/** 领主立绘的占位：配色圆盘上的邪徽线稿 */
export function portraitArt(slug: string, pal: Pal, mark?: string): string {
  const [c1, c2] = pal;
  const g = uid();
  const r = rng(slug);
  return (
    `<svg viewBox="0 0 300 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">` +
    `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(c1, NIGHT, 0.55)}"/><stop offset="1" stop-color="${mix(c1, c2, 0.2)}"/></linearGradient></defs>` +
    `<rect width="300" height="420" fill="url(#${g})"/>` +
    `<circle cx="150" cy="190" r="112" fill="none" stroke="${c2}" stroke-opacity=".35"/><circle cx="150" cy="190" r="98" fill="${c2}" opacity=".93"/>` +
    glyph(slug, 84, 124, 132, NIGHT, mark) +
    ridge(r, 300, 420, 0.82, 0.03, 34, mix(c1, NIGHT, 0.5)) +
    ridge(r, 300, 420, 0.93, 0.02, 22, NIGHT) +
    `</svg>`
  );
}

/** 邪徽的占位：深蓝底、淡金圆，与站内圣徽、装备图同一套 */
export function emblemArt(slug: string, mark?: string): string {
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" fill="#1b2a5a"/><circle cx="100" cy="100" r="74" fill="#e3cf94"/>${glyph(slug, 45, 45, 110, '#1b1f33', mark)}</svg>`;
}
