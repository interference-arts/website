#!/usr/bin/env node
/**
 * Static checks on a finished build. No browser required.
 *
 *   npm run validate                      checks ./dist with BASE_PATH (default "/")
 *   node scripts/validate-build.mjs <dir> checks another output directory
 *
 * Set ALLOW_FIXTURES=1 when validating a fixture build.
 */
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve(process.argv[2] ?? 'dist');
const base = (process.env.BASE_PATH?.trim() || '/').replace(/\/?$/, '/');
const allowFixtures = process.env.ALLOW_FIXTURES === '1';

if (!fs.existsSync(dist)) {
  console.error(`No build found at ${dist}. Run "npm run build" first.`);
  process.exit(1);
}

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const full = path.join(dir, d.name);
    return d.isDirectory() ? walk(full) : [full];
  });

const files = walk(dist);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const errors = [];
const fail = (file, msg) => errors.push(`${path.relative(dist, file)}: ${msg}`);

/** Map a site URL path to a file in dist, or null. */
function resolveInternal(urlPath) {
  if (!urlPath.startsWith(base)) return null;
  let rel = decodeURIComponent(urlPath.slice(base.length));
  let file = path.join(dist, rel);
  if (rel === '' || rel.endsWith('/')) file = path.join(file, 'index.html');
  return fs.existsSync(file) ? file : null;
}

const idsByFile = new Map();
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  idsByFile.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
}

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');

  const h1s = html.match(/<h1[\s>]/g) ?? [];
  if (h1s.length !== 1) fail(file, `expected exactly one <h1>, found ${h1s.length}`);
  if (!/<html[^>]+lang="[^"]+"/.test(html)) fail(file, 'missing <html lang>');
  if (!/<title>[^<]+<\/title>/.test(html)) fail(file, 'missing <title>');
  if (!/<meta name="description" content="[^"]+"/.test(html)) fail(file, 'missing meta description');
  if (!/<main[\s>]/.test(html)) fail(file, 'missing <main> landmark');
  if (!/class="skip-link"/.test(html)) fail(file, 'missing skip link');

  if (/target="_blank"/.test(html)) fail(file, 'link opens a new tab');
  if (/<form[\s>]|<input[\s>]|<textarea[\s>]/.test(html)) fail(file, 'contains a form control');
  if (/<script[^>]+src="https?:/.test(html)) fail(file, 'loads an external script');
  if (/<link[^>]+href="https?:\/\/(?!docs\.github\.com)[^"]*"[^>]*rel="(stylesheet|preconnect)"/.test(html) ||
      /<link[^>]+rel="(stylesheet|preconnect)"[^>]+href="https?:/.test(html)) {
    fail(file, 'loads an external stylesheet or font');
  }
  if (/fonts\.googleapis|fonts\.gstatic|google-analytics|googletagmanager|plausible|gtag\(/.test(html)) {
    fail(file, 'references a third-party font or analytics service');
  }
  if (/donat(e|ion)s?\s*(now|here)|apply now/i.test(html)) fail(file, 'contains a donation or application call to action');

  for (const [, tag] of html.matchAll(/(<img\b[^>]*>)/g)) {
    if (!/\salt="[^"]*"/.test(tag)) fail(file, `image without alt: ${tag.slice(0, 80)}`);
    if (!/\swidth="\d+"/.test(tag) || !/\sheight="\d+"/.test(tag)) fail(file, `image without dimensions: ${tag.slice(0, 80)}`);
  }

  for (const [, attr, value] of html.matchAll(/\s(href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|data:)/.test(value)) {
      if (value.startsWith('http:')) fail(file, `insecure URL ${value}`);
      continue;
    }
    if (value.startsWith('#')) {
      if (value.length > 1 && !idsByFile.get(file).has(value.slice(1))) fail(file, `missing anchor ${value}`);
      continue;
    }
    if (!value.startsWith('/')) {
      fail(file, `relative ${attr} "${value}" (use base-aware absolute paths)`);
      continue;
    }
    const [urlPath, hash] = value.split('#');
    const target = resolveInternal(urlPath);
    if (!target) {
      fail(file, `broken internal ${attr} ${value}`);
    } else if (hash && target.endsWith('.html') && !idsByFile.get(target)?.has(hash)) {
      fail(file, `missing anchor ${value}`);
    }
  }

  if (!allowFixtures && /Fixture Artist|Second Fixture|FICTIONAL TEST FIXTURE|example\.org/.test(html)) {
    fail(file, 'fictional fixture content in a production build');
  }
}

for (const required of ['index.html', 'privacy/index.html', 'es/index.html', 'es/privacy/index.html', '404.html', 'robots.txt', 'sitemap.xml', 'favicon.svg', 'og.png', 'og-es.png']) {
  if (!fs.existsSync(path.join(dist, required))) errors.push(`missing ${required}`);
}

if (errors.length) {
  console.error(`Validation failed (${errors.length}):\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log(`Validation passed: ${htmlFiles.length} pages in ${path.relative(process.cwd(), dist) || '.'} (base ${base}).`);
