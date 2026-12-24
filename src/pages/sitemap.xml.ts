import type { APIRoute } from 'astro';
import { getPublishedRecipients, recipientRouteId } from '../lib/recipients';
import { url } from '../lib/url';

/**
 * Sitemap of public pages. Entries need absolute URLs, so they are only
 * listed when SITE_URL is known; otherwise an empty, valid sitemap is
 * written rather than one pointing at an invented domain.
 */
export const GET: APIRoute = async ({ site }) => {
  const recipients = await getPublishedRecipients();
  const base = ['/', '/privacy/', ...recipients.map((r) => `/recipients/${recipientRouteId(r)}/`)];
  // Every page exists in English (root) and Spanish (/es/).
  const paths = [...base, ...base.map((p) => `/es${p}`)];

  const entries = site
    ? paths.map((path) => `  <url><loc>${new URL(url(path), site).href}</loc></url>`).join('\n')
    : '';

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
