// @ts-check
import { defineConfig } from 'astro/config';

// 静态站点：npm run build 后输出到 dist/，Vercel 与 Cloudflare Pages 都直接托管该目录。
export default defineConfig({
  // 部署后改成自己的域名，用于生成绝对链接与 sitemap。
  site: 'https://chronicles.robertji.com',
  output: 'static',
  trailingSlash: 'ignore',
});
