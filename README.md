# Interference — website

Static website for **Interference**, an independent, privately funded arts grant.
Built with [Astro](https://astro.build), TypeScript and plain CSS. No backend, database,
analytics, cookies, forms, external fonts or third-party embeds. Every page works without
JavaScript, and the site ships no client-side JavaScript at all.

`SPEC.md` is the authoritative specification.

---

## Requirements

- Node.js 24 LTS (see `.nvmrc`; Astro needs 22.23.4 or later)
- npm (bundled with Node)

All dependency versions are pinned exactly in `package.json`, and `package-lock.json` is committed.

## Local development

```sh
npm ci              # install the exact locked dependencies
npm run dev         # start the dev server at http://localhost:4321/
```

Before committing, run the same checks CI runs:

```sh
npm run check         # TypeScript and Astro diagnostics
npm run build         # production build into dist/
npm run validate      # static checks on dist/ (links, headings, alt text, no forms, ...)
npm run test:archive  # builds empty, populated, project-path and custom-domain variants
npm run preview       # serve dist/ at http://localhost:4321/
```

The live site is served from the root of **https://interference-arts.org**, so a plain local
build already matches production paths. To also include the production canonical URLs:

```sh
# macOS / Linux / Git Bash
SITE_URL=https://interference-arts.org npm run build && npm run preview
```

```powershell
# Windows PowerShell
$env:SITE_URL = 'https://interference-arts.org'; npm run build; npm run preview
Remove-Item Env:SITE_URL
```

## Project structure

```
src/
  data/site.ts              ← central settings: grant year, amount, status, copy, contact, founder
  content.config.ts         ← recipient schema and validation
  content/recipients/       ← published, consented recipient entries ONLY (one .md per award)
  lib/                      ← recipients helpers, base-aware URLs, signal generator
  components/               ← Header, Footer, SignalGraphic, GrantDetails, RecipientCard, SignalGlyph
  layouts/Base.astro        ← document shell, metadata, skip link, landmarks
  pages/                    ← index, privacy, 404, recipients/[slug], sitemap.xml, robots.txt
  styles/global.css         ← the whole visual system
public/                     ← favicon.svg, og.png (served as-is)
fixtures/recipients/        ← FICTIONAL test entries; never part of a production build
scripts/                    ← validate-build, test-archive, image generators
.github/workflows/          ← deploy.yml (Pages) and ci.yml (pull requests)
```

## Editing content

Most copy and every setting that waits on an owner decision lives in **`src/data/site.ts`**:

| Setting | What it controls |
| --- | --- |
| `grant.established` | Year Interference was established (2026) |
| `grant.year`, `grant.amountCAD`, `grant.recipients` | The current cycle shown in “02 / The grant” |
| `grant.status` | `planned`, `announced` or `paused` |
| `mission` | The mission statement paragraphs |
| `founder.publishName` | Whether the founder’s name appears |
| `contact.email` | Public address. While `null`, no email link is shown anywhere |
| `inspirationConsent` | Whether Brain Static is mentioned as the inspiration (confirmed, on) |
| `furtherReading` | Reading list (verify references before publishing) |

Past awards keep their own `awardAmountCAD` in their recipient file, so changing the current
grant never alters the archive.

## Spanish version

The site is bilingual. English is served at the root and Spanish under `/es/`
(`/es/`, `/es/privacy/`, `/es/recipients/…`). The EN / ES switch in the header
always links to the same page in the other language.

When you change wording, change both languages:

| What | English | Spanish |
| --- | --- | --- |
| Tagline, concept, mission, descriptor | `site`, `concept`, `mission` in `src/data/site.ts` | `es` in the same file |
| Navigation, labels, grant terms, recipient-page labels | `ui.en` in `src/i18n/index.ts` | `ui.es` in the same file |
| Privacy notice | English branch of `src/components/pages/PrivacyPage.astro` | Spanish branch of the same file |
| A recipient | the entry's front matter and Markdown body | the optional `es:` block in the same entry |

A recipient's `es:` block can hold `practice`, `rationale`, `statement`,
`relationshipNote`, `bio`, `portraitAlt`, `links` (labels, same order) and
`artworkAlts` (same order). Anything left out falls back to English; English
text on a Spanish page is marked `lang="en"` for screen readers. Only publish a
Spanish biography or statement the artist has approved.

`npm run test:archive` checks the Spanish pages, the switch links and the
`hreflang` alternates. After changing the tagline, run
`node scripts/make-og-image.mjs` to regenerate `public/og.png` and
`public/og-es.png`.

## Annual award update

Each award is **one Markdown file** in `src/content/recipients/`. No page or component needs
editing. The first entry is `2026-brain-static.md` (Lesley Bartlett, inaugural recipient);
copy it as a starting point.

```
src/content/recipients/
    2026-brain-static.md
    2027-artist-name.md
    images/
```

Do this once a recipient has **accepted** and given **consent** to publication, and has
approved every piece of text, photo and artwork that will appear.

1. **Gather approved material**, outside this repository: name as it should be credited,
   practice line, biography, optional statement, links, photo and artwork files with the
   artist's permission. Never commit drafts. The repository is public.
2. **Add images** (optional) to `src/content/recipients/images/`. Use JPEG or PNG at least
   1200px wide. Astro generates optimised WebP sizes with width and height at build time.
3. **Create the entry** `src/content/recipients/<year>-<slug>.md`. Front matter holds the
   award details; the text below it is the approved **biography** (leave it empty to hide the
   biography section):

   ```markdown
   ---
   publicationConsent: true          # required; the build refuses entries without it
   slug: artist-name                 # lowercase, hyphens; page becomes /recipients/<year>-<slug>/
   year: 2027
   name: Artist Name                 # exactly as approved
   alias: Studio Name                # optional
   practice: Painting and installation
   statement: |                      # optional, in the artist's approved words
     ...
   rationale: |
     The founder's reason for the selection.
   relationshipNote: ...             # optional; disclose any personal relationship
   portfolioUrl: https://example.com/  # must be https
   links:                            # optional further links
     - label: Studio Name on Instagram
       url: https://www.instagram.com/example/
   awardAmountCAD: 400
   awardDate: 2027-12                # optional; "YYYY-MM" or "YYYY-MM-DD", once actually given
   portraitPermission: true          # required if a portrait is listed
   portrait:                         # optional
     path: ./images/artist-name.jpg
     cardCrop: ./images/artist-name-card.jpg   # optional square crop for the archive card
     alt: Describe what the photo shows for someone who cannot see it.
     credit: Photo: Photographer Name   # optional
   artworkPermission: true           # required if any artworks are listed
   artworks:                         # optional
     - path: ./images/artist-work-1.jpg
       alt: Describe what the image shows.
       title: Work Title
       year: 2026
       medium: Acrylic on canvas
       credit: © Artist Name. Reproduced with permission.
   ---

   Approved biography. Leave a blank line between paragraphs.

   Second paragraph.
   ```

4. **Update `src/data/site.ts`**: set `grant.year`, `grant.amountCAD` and `grant.status`
   (`'announced'` once the recipient is published; `'planned'` while the next award is
   pending; `'paused'` if no funding is available). Past awards keep their own amounts.
5. **Check locally**: `npm run check && npm run build && npm run validate && npm run preview`.
   The build fails with a clear message if a required field is missing, a URL is unsafe, a
   slug or year is duplicated, or a photo or artwork lacks permission.
6. **Commit and push to `main`** (after owner approval). The site redeploys automatically.

The archive allows one award per year. If the grant ever funds several artists in one year,
relax the year check in `src/lib/recipients.ts`. The earliest award is labelled
"Inaugural recipient" automatically.

### Test fixtures

`fixtures/recipients/` contains clearly fictional entries used only by `npm run test:archive`
(or `INTERFERENCE_FIXTURES=1 npm run dev`; `INTERFERENCE_FIXTURES=empty` shows an empty
archive). They are never read by a normal build, and the deploy workflow sets
`INTERFERENCE_DEPLOY=1`, which makes any build with fixtures enabled fail.

## Deployment (GitHub Pages)

Nothing deploys until the owner completes these steps.

1. The repository must be **public** to use GitHub Pages on the free plan. Check that no
   private material is committed first.
2. In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push to `main`, or run **Actions → Deploy to GitHub Pages → Run workflow**.

`.github/workflows/deploy.yml` follows the official Pages pattern: checkout → setup Node →
`npm ci` → configure-pages → check → build → validate → upload artifact → deploy-pages, with
`contents: read`, `pages: write` and `id-token: write`, the `github-pages` environment and a
concurrency group. The build is fixed to the custom domain: `SITE_URL=https://interference-arts.org`
and `BASE_PATH=/` are set in the workflow. If the domain changes, update those two values.

`.github/workflows/ci.yml` runs on pull requests: install, type check, build, validate and the
archive tests, with no deployment.

### Configuration reference

| Variable | Purpose | Default |
| --- | --- | --- |
| `SITE_URL` | Public origin. Enables canonical URLs, absolute Open Graph URLs and sitemap entries | unset (left out) |
| `BASE_PATH` | Path prefix: `/` for the custom domain; `/website/` only if served from the GitHub project URL | `/` |
| `INTERFERENCE_FIXTURES` | `1` loads fictional fixtures, `empty` an empty archive (testing only) | unset |
| `INTERFERENCE_DEPLOY` | `1` in deploy builds; refuses fixtures | unset |

## Custom domain, DNS and HTTPS

Current domain: **interference-arts.org**. These steps apply when setting it up, or if it changes.
Full reference:
<https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site>

1. **Verify the domain** on GitHub first (account or organisation **Settings → Pages → Add a
   domain**). This adds a TXT record and prevents takeover.
2. **DNS at your registrar:**
   - Apex domain (`interference-arts.org`): `A` records to `185.199.108.153`, `185.199.109.153`,
     `185.199.110.153`, `185.199.111.153`; optionally `AAAA` records to `2606:50c0:8000::153`,
     `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`.
   - `www` subdomain: `CNAME` to `<owner>.github.io` (for this repository,
     `interference-arts.github.io`).
   - Do not use wildcard DNS records.
3. **Repository Settings → Pages → Custom domain**: enter the domain and save. Because the site
   deploys with a custom Actions workflow, **no `CNAME` file is needed**.
4. Wait for the DNS check to pass, then tick **Enforce HTTPS**. Certificate provisioning can take
   up to an hour or so.
5. **Check `SITE_URL` and `BASE_PATH`** in `.github/workflows/deploy.yml` match the domain
   (`https://interference-arts.org` and `/`), then re-run the deploy workflow. Canonical URLs,
   Open Graph URLs, the sitemap and `robots.txt` follow those values.

If the site loads without styles, the deployed build was made for a different base path (for
example `/website/`). Re-run the deploy workflow after fixing the two values above.

## Accessibility and quality notes

- WCAG 2.2 AA target: skip link, landmarks, one `<h1>` per page, visible focus outlines,
  meaningful link text, colour contrast of at least 4.5:1 for text (grey `#5E5E5E` on paper is
  5.9:1). Signal orange `#F58A2A`, from the print pieces, is 7.2:1 on the dark panel and is
  used for the wordmark and one waveform strand. On the light paper, orange text uses the deeper
  `#B4500C` (4.7:1), because `#F58A2A` is only 2.2:1 there.
- The hero waveform is generated at build time (`src/lib/signal.ts`) as inline SVG. Its
  2.4-second reveal is CSS only and is switched off under `prefers-reduced-motion`.
- After changing the generator, regenerate the social preview image with
  `node scripts/make-og-image.mjs`.
- Mobile navigation is a plain wrapping list: no menu button and no JavaScript.
