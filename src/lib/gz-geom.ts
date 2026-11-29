/** 地理志几张图共用的几何小工具 */
import { polar, fx } from './cosmos';

/** 圆环扇区：r1 内径，r2 外径，a0→a1 为角度（从正上方起顺时针） */
export function annulus(r1: number, r2: number, a0: number, a1: number): string {
  const large = a1 - a0 > 180 ? 1 : 0;
  const [x0, y0] = polar(r2, a0);
  const [x1, y1] = polar(r2, a1);
  const [x2, y2] = polar(r1, a1);
  const [x3, y3] = polar(r1, a0);
  return `M${fx(x0)} ${fx(y0)}A${r2} ${r2} 0 ${large} 1 ${fx(x1)} ${fx(y1)}L${fx(x2)} ${fx(y2)}A${r1} ${r1} 0 ${large} 0 ${fx(x3)} ${fx(y3)}Z`;
}

/** 一段圆弧，用来排沿圆弧的文字。reverse 时逆时针走，文字在下半圈也能正着读 */
export function arc(r: number, a0: number, a1: number, reverse = false): string {
  const [s, e] = reverse ? [a1, a0] : [a0, a1];
  const [x0, y0] = polar(r, s);
  const [x1, y1] = polar(r, e);
  return `M${fx(x0)} ${fx(y0)}A${r} ${r} 0 0 ${reverse ? 0 : 1} ${fx(x1)} ${fx(y1)}`;
}

/**
 * 罗盘格子里的名字，字保持正立：
 * 偏左右的格子排成一行横字，偏上下的格子排成一列竖字。
 */
export function sectorLabel(text: string, deg: number, mid: number, step: number) {
  const [cx, cy] = polar(mid, deg);
  const [ux] = polar(1, deg);
  if (Math.abs(ux) >= 0.7) return [{ ch: text, x: fx(cx), y: fx(cy) }];
  const chars = [...text];
  const n = chars.length;
  return chars.map((ch, i) => ({ ch, x: fx(cx), y: fx(cy + (i - (n - 1) / 2) * step) }));
}
