import { ASSETS_BASE } from '../../assets.config.mjs';

/** 把 R2 路径（如 aurelia/portrait.webp）转成完整网址；已是完整网址的原样返回 */
export function asset(key?: string): string | undefined {
  if (!key) return undefined;
  if (/^https?:\/\//.test(key)) return key;
  return `${ASSETS_BASE}/${key.replace(/^\/+/, '')}`;
}
