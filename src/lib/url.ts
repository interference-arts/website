/**
 * Base-aware internal URLs. Works whether the site is served from a GitHub
 * project path (e.g. /website/) or from the root of a custom domain.
 */
const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '');

export function url(path = '/'): string {
  const [pathname, hash] = path.split('#');
  const clean = (pathname ?? '').replace(/^\/+/, '');
  const withSlash = clean === '' || clean.endsWith('/') || /\.[a-z0-9]+$/i.test(clean) ? clean : `${clean}/`;
  return `${BASE}/${withSlash}${hash !== undefined ? `#${hash}` : ''}`;
}

/** Absolute URL, only when the public site URL is known. */
export function absoluteUrl(path: string, site: URL | undefined): string | undefined {
  return site ? new URL(url(path), site).href : undefined;
}

/** Base-aware URL for an unprefixed site path in the given language. */
export function localeUrl(lang: 'en' | 'es', path = '/'): string {
  return url(lang === 'es' ? `/es${path}` : path);
}
