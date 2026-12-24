#!/usr/bin/env node
/**
 * Builds the site in several configurations and checks the recipients
 * archive in each. Uses the fictional fixtures in fixtures/recipients/,
 * which never enter the production build. Output goes to .test-builds/.
 *
 *   npm run test:archive
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const out = path.resolve('.test-builds');
const astroCli = path.resolve('node_modules/astro/bin/astro.mjs');
fs.rmSync(out, { recursive: true, force: true });

const results = [];
const check = (name, condition, detail = '') => {
  results.push({ name, ok: Boolean(condition), detail });
};

function build(name, env) {
  const outDir = path.join(out, name);
  const res = spawnSync(process.execPath, [astroCli, 'build', '--outDir', outDir], {
    env: { ...process.env, SITE_URL: '', BASE_PATH: '', INTERFERENCE_FIXTURES: '', INTERFERENCE_DEPLOY: '', ...env },
    encoding: 'utf8',
  });
  return { outDir, status: res.status, log: `${res.stdout}\n${res.stderr}` };
}

function validate(outDir, env) {
  const res = spawnSync(process.execPath, ['scripts/validate-build.mjs', outDir], {
    env: { ...process.env, ...env },
    encoding: 'utf8',
  });
  return { ok: res.status === 0, log: `${res.stdout}${res.stderr}`.trim() };
}

const read = (dir, file) => fs.readFileSync(path.join(dir, file), 'utf8');

// 1. Empty archive (no recipients at all), root base path.
{
  const b = build('empty', { INTERFERENCE_FIXTURES: 'empty' });
  check('empty: build succeeds', b.status === 0, b.log.slice(-400));
  if (b.status === 0) {
    const home = read(b.outDir, 'index.html');
    check('empty: placeholder message shown', /The inaugural recipient will be announced in \d{4}\./.test(home));
    check('empty: no recipient pages generated', !fs.existsSync(path.join(b.outDir, 'recipients')));
    check('empty: no canonical without SITE_URL', !home.includes('rel="canonical"'));
    const v = validate(b.outDir, {});
    check('empty: validation', v.ok, v.log);
  }
}

// 1b. Real published content, as deployed.
{
  const b = build('production', { SITE_URL: 'https://interference-arts.org', BASE_PATH: '/', INTERFERENCE_DEPLOY: '1' });
  check('production: build succeeds', b.status === 0, b.log.slice(-400));
  if (b.status === 0) {
    const home = read(b.outDir, 'index.html');
    const pageFile = 'recipients/2026-brain-static/index.html';
    check('production: recipient page generated', fs.existsSync(path.join(b.outDir, pageFile)));
    check('production: home lists the published recipient', home.includes('href="/recipients/2026-brain-static/"'));
    check('production: placeholder hidden', !home.includes('will be announced in'));
    if (fs.existsSync(path.join(b.outDir, pageFile))) {
      const page = read(b.outDir, pageFile);
      check('production: award amount and date', page.includes('$400 CAD') && page.includes('December 2026'));
      check('production: portrait optimised', /<img[^>]+\.webp[^>]+alt="[^"]+"/.test(page) || /<img[^>]+alt="[^"]+"[^>]+\.webp/.test(page));
      check('production: approved links only', page.includes('https://brainstatic.art.blog/') && page.includes('https://www.facebook.com/BrainStaticArt/'));
      check('production: no biography section while body is empty', !page.includes('id="bio-title"'));
    }
    check('production: canonical on custom domain', home.includes('<link rel="canonical" href="https://interference-arts.org/">'));
    const esFile = 'es/recipients/2026-brain-static/index.html';
    const esHome = read(b.outDir, 'es/index.html');
    check('spanish: home in Spanish with lang="es"', esHome.includes('<html lang="es"') && esHome.includes('El arte como disrupción intencionada.'));
    check('spanish: switch links to the counterpart page',
      esHome.includes('href="/" hreflang="en-CA"') && home.includes('href="/es/" hreflang="es"'));
    check('spanish: hreflang alternates', home.includes('hreflang="es" href="https://interference-arts.org/es/"'));
    check('spanish: recipient page localised', fs.existsSync(path.join(b.outDir, esFile)) &&
      read(b.outDir, esFile).includes('diciembre de 2026') && read(b.outDir, esFile).includes('Artista y activista por la salud mental'));
    check('spanish: sitemap lists Spanish pages', read(b.outDir, 'sitemap.xml').includes('https://interference-arts.org/es/recipients/2026-brain-static/'));
    const v = validate(b.outDir, { BASE_PATH: '/' });
    check('production: validation', v.ok, v.log);
  }
}

// 2. Fixtures at a GitHub project path with a known site URL.
{
  const env = { INTERFERENCE_FIXTURES: '1', SITE_URL: 'https://example.github.io', BASE_PATH: '/website/' };
  const b = build('fixtures-project', env);
  check('fixtures: build succeeds', b.status === 0, b.log.slice(-400));
  if (b.status === 0) {
    const home = read(b.outDir, 'index.html');
    const i2028 = home.indexOf('Second Fixture');
    const i2027 = home.indexOf('Fixture Artist');
    check('fixtures: reverse chronological order', i2028 > -1 && i2027 > -1 && i2028 < i2027);
    check('fixtures: placeholder hidden when populated', !home.includes('will be announced in'));
    check('fixtures: earliest award labelled inaugural', /2027 \/ Inaugural recipient/.test(home));
    check('fixtures: detail pages generated',
      fs.existsSync(path.join(b.outDir, 'recipients/2027-fixture-artist/index.html')) &&
      fs.existsSync(path.join(b.outDir, 'recipients/2028-second-fixture/index.html')));
    const detail = read(b.outDir, 'recipients/2027-fixture-artist/index.html');
    check('fixtures: historical amount preserved', detail.includes('$200 CAD') &&
      read(b.outDir, 'recipients/2028-second-fixture/index.html').includes('$250 CAD'));
    check('fixtures: base-aware links', home.includes('href="/website/recipients/2027-fixture-artist/"') && home.includes('href="/website/privacy/"'));
    check('fixtures: canonical uses project URL', home.includes('<link rel="canonical" href="https://example.github.io/website/">'));
    check('fixtures: artwork optimised to webp', /\.webp/.test(detail));
    check('fixtures: sitemap lists recipients', read(b.outDir, 'sitemap.xml').includes('https://example.github.io/website/recipients/2028-second-fixture/'));
    const v = validate(b.outDir, { BASE_PATH: '/website/', ALLOW_FIXTURES: '1' });
    check('fixtures: validation', v.ok, v.log);
  }
}

// 3. Fixtures at a custom-domain root.
{
  const env = { INTERFERENCE_FIXTURES: '1', SITE_URL: 'https://custom-domain.example', BASE_PATH: '/' };
  const b = build('fixtures-root', env);
  check('root: build succeeds', b.status === 0, b.log.slice(-400));
  if (b.status === 0) {
    const home = read(b.outDir, 'index.html');
    check('root: links at domain root', home.includes('href="/recipients/2027-fixture-artist/"'));
    check('root: robots points to sitemap', read(b.outDir, 'robots.txt').includes('Sitemap: https://custom-domain.example/sitemap.xml'));
    const v = validate(b.outDir, { BASE_PATH: '/', ALLOW_FIXTURES: '1' });
    check('root: validation', v.ok, v.log);
  }
}

// 4. Safety: fixtures must never build in a deploy.
{
  const b = build('guard', { INTERFERENCE_FIXTURES: '1', INTERFERENCE_DEPLOY: '1' });
  check('guard: deploy build with fixtures is refused', b.status !== 0 && b.log.includes('Refusing to build'));
}

fs.rmSync(out, { recursive: true, force: true });

for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${!r.ok && r.detail ? `\n      ${r.detail.replace(/\n/g, '\n      ')}` : ''}`);
}
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed.`);
process.exit(failed ? 1 : 0);
