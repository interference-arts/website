import type { APIRoute } from 'astro';
import { url } from '../lib/url';

/**
 * Note: crawlers only read robots.txt at the domain root. On a GitHub
 * project URL (/website/) this file is informational; it takes effect once
 * the site is served from a custom domain.
 */
export const GET: APIRoute = ({ site }) => {
  const lines = ['User-agent: *', 'Allow: /'];
  if (site) lines.push('', `Sitemap: ${new URL(url('/sitemap.xml'), site).href}`);
  return new Response(`${lines.join('\n')}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
