// @ts-check
import { writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';

const SITE = 'https://chronicles.robertji.com';

/**
 * 构建完把所有页面的网址写进 dist/sitemap.xml，给搜索引擎用。
 * 自己写几行，不装插件。404 页不进。public/robots.txt 里指着这个文件。
 * @type {import('astro').AstroIntegration}
 */
const sitemap = {
  name: 'sitemap',
  hooks: {
    'astro:build:done': async ({ dir, pages, logger }) => {
      const urls = pages
        .map((p) => p.pathname)
        .filter((p) => !/^404(\/|\.|$)/.test(p))
        .map((p) => `${SITE}/${p}`.replace(/\/*$/, '/'))
        .sort();
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u.replace(/&/g, '&amp;')}</loc></url>`).join('\n')}\n</urlset>\n`;
      await writeFile(new URL('sitemap.xml', dir), xml);
      logger.info(`sitemap.xml：${urls.length} 个网址`);
    },
  },
};

// 静态站点：npm run build 后输出到 dist/，由 GitHub Actions 发布到 Cloudflare。
// 图片托管在 Cloudflare R2，网址前缀见 assets.config.mjs。
export default defineConfig({
  site: SITE,
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [sitemap],
});
