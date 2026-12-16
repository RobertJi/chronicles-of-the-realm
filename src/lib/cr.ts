/** 挑战等级的写法：0.5 写成 1/2 */
export const crText = (c: number | null | undefined) =>
  c == null ? '—' : c === 0.5 ? '1/2' : c === 0.25 ? '1/4' : c === 0.125 ? '1/8' : String(c);

export const crBands = [
  { id: 'low', label: 'CR 1 及以下', min: 0, max: 1 },
  { id: '2', label: 'CR 2–5', min: 2, max: 5 },
  { id: '6', label: 'CR 6–10', min: 6, max: 10 },
  { id: '11', label: 'CR 11–15', min: 11, max: 15 },
  { id: '16', label: 'CR 16–20', min: 16, max: 20 },
  { id: '21', label: 'CR 21 以上', min: 21, max: Infinity },
];

/** 按名录显示的等级分档。连续区间命中所有相交的档，离散等级不补中间档。 */
export function bandsForCreature(cr: number | null, text?: string): string[] {
  const raw = text ?? String(cr ?? '');
  if (!/^\d/.test(raw)) return ['variable'];
  // “1/2，等级调整 +1”里的调整值不是挑战等级。
  const levels = [...raw.matchAll(/(\d+(?:\.\d+)?)(?:\/(\d+))?/g)]
    .filter(match => raw[match.index! - 1] !== '+')
    .map(([, n, d]) => Number(n) / Number(d ?? 1));
  return crBands.filter(({ min, max }) => raw.includes('到')
    ? levels[0] <= max && levels[1] >= min
    : levels.some(level => level >= min && level <= max)
  ).map(b => b.id);
}
