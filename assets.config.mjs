// 图片托管在 Cloudflare R2，网页里的图片地址 = ASSETS_BASE + "/" + 文件路径（key）。
// 可用环境变量 PUBLIC_ASSETS_BASE 覆盖，比如本地调试时指向别的桶。
export const ASSETS_BASE = (process.env.PUBLIC_ASSETS_BASE || 'https://chronicles-assets.robertji.com').replace(/\/+$/, '');
