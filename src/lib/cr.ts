/** 挑战等级的写法：0.5 写成 1/2 */
export const crText = (c: number | null | undefined) =>
  c == null ? '—' : c === 0.5 ? '1/2' : c === 0.25 ? '1/4' : c === 0.125 ? '1/8' : String(c);
