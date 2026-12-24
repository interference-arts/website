// @ts-check
import { defineConfig } from 'astro/config';

/**
 * Deployment URLs are supplied by the environment, never hard-coded:
 *
 *   SITE_URL   Public origin, e.g. https://interference-arts.github.io
 *              or a verified custom domain. Optional. When it is missing,
 *              canonical URLs, absolute Open Graph URLs and sitemap entries
 *              are left out rather than invented.
 *   BASE_PATH  Path the site is served from: "/website/" for a GitHub
 *              project page, "/" for a custom domain. Defaults to "/".
 *
 * The GitHub Pages workflow fills both from actions/configure-pages, so the
 * same code serves the project URL and a custom domain.
 */
const site = process.env.SITE_URL?.trim() || undefined;
const base = process.env.BASE_PATH?.trim() || '/';

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  devToolbar: { enabled: false },
});
