// @ts-check
import { defineConfig } from 'astro/config';

// 静态站点：npm run build 后输出到 dist/，由 GitHub Actions 发布到 Cloudflare。
// 图片托管在 Cloudflare R2，网址前缀见 assets.config.mjs。
export default defineConfig({
  site: 'https://chronicles.robertji.com',
  output: 'static',
  trailingSlash: 'ignore',
});
