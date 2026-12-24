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

To preview the site as it will appear on the GitHub project URL:

```sh
# macOS / Linux / Git Bash
BASE_PATH=/website/ npm run build && BASE_PATH=/website/ npm run preview
```

```powershell
# Windows PowerShell
$env:BASE_PATH = '/website/'; npm run build; npm run preview
Remove-Item Env:BASE_PATH
```

Then open http://localhost:4321/website/.

## Project structure

```
src/
  data/site.ts              ← central settings: grant year, amount, status, copy, contact, founder
  content.config.ts         ← recipient schema and validation
  content/recipients/       ← published, consented recipient entries ONLY (empty for now)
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
| `grant.year`, `grant.amountCAD`, `grant.recipients` | The current cycle shown in “02 / The grant” |
| `grant.status` | `planned`, `announced` or `paused` |
| `mission` | The mission statement paragraphs |
| `founder.publishName` | Whether the founder’s name appears |
| `contact.email` | Public address. While `null`, no email link is shown anywhere |
| `inspirationConsent` | Whether Brain Static is mentioned as the inspiration (keep `false` until consent) |
| `furtherReading` | Reading list (verify references before publishing) |

Past awards keep their own `awardAmountCAD` in their recipient file, so changing the current
grant never alters the archive.

## Annual award update

Do this once a recipient has **accepted** and given **written consent** to publication, and
has approved every piece of text and artwork that will appear.

1. **Gather approved material**, outside this repository: name as it should be credited,
   practice line, biography, optional statement, portfolio URL, artwork files with title,
   credit and the artist's permission. Never commit drafts. The repository is public.
2. **Add artwork images** (optional) to `src/content/recipients/images/`. Use JPEG or PNG at
   least 1600px wide. Astro generates optimised WebP sizes with width and height at build time.
3. **Create the entry** `src/content/recipients/<year>-<slug>.yaml`:

   ```yaml
   publicationConsent: true          # required; the build refuses entries without it
   slug: artist-name                 # lowercase, hyphens; page becomes /recipients/<year>-<slug>/
   year: 2027
   name: Artist Name                 # exactly as approved, with no invented surname
   practice: Painting and installation
   bio: |
     Approved biography. Leave a blank line between paragraphs.

     Second paragraph.
   statement: |                      # optional, in the artist's approved words
     ...
   rationale: |
     The founder's reason for the selection.
   relationshipNote: ...             # optional; disclose any personal relationship
   portfolioUrl: https://example.com/  # must be https
   awardAmountCAD: 200
   awardDate: 2027-06-01             # optional; only once the award has actually been given
   artworkPermission: true           # required if any artworks are listed
   artworks:
     - path: ./images/artist-work-1.jpg
       alt: Describe what the image shows for someone who cannot see it.
       title: Work Title
       year: 2026
       medium: Acrylic on canvas
       credit: © Artist Name. Reproduced with permission.
   ```

4. **Update `src/data/site.ts`**: set `grant.status` to `'announced'`. For the following
   cycle, change `grant.year` (and `grant.amountCAD` if it changes) and set the status back to
   `'planned'`, or to `'paused'` if no funding is available.
5. **Check locally**: `npm run check && npm run build && npm run validate && npm run preview`.
   The build fails with a clear message if a required field is missing, a URL is unsafe, a
   slug or year is duplicated, or an artwork lacks permission.
6. **Commit and push to `main`** (after owner approval). The site redeploys automatically.

The archive allows one award per year. If the grant ever funds several artists in one year,
relax the year check in `src/lib/recipients.ts`.

### Test fixtures

`fixtures/recipients/` contains clearly fictional entries used only by `npm run test:archive`
(or `INTERFERENCE_FIXTURES=1 npm run dev`). They are never read by a normal build, and the
deploy workflow sets `INTERFERENCE_DEPLOY=1`, which makes any build with fixtures enabled fail.

## Deployment (GitHub Pages)

Nothing deploys until the owner completes these steps.

1. The repository must be **public** to use GitHub Pages on the free plan. Check that no
   private material is committed first.
2. In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push to `main`, or run **Actions → Deploy to GitHub Pages → Run workflow**.

`.github/workflows/deploy.yml` follows the official Pages pattern: checkout → setup Node →
`npm ci` → configure-pages → check → build → validate → upload artifact → deploy-pages, with
`contents: read`, `pages: write` and `id-token: write`, the `github-pages` environment and a
concurrency group. `actions/configure-pages` supplies the site origin and base path, so the
build works at `https://<owner>.github.io/website/` and at a custom domain with no code changes.

`.github/workflows/ci.yml` runs on pull requests: install, type check, build, validate and the
archive tests, with no deployment.

### Configuration reference

| Variable | Purpose | Default |
| --- | --- | --- |
| `SITE_URL` | Public origin. Enables canonical URLs, absolute Open Graph URLs and sitemap entries | unset (left out) |
| `BASE_PATH` | Path prefix, e.g. `/website/` for a project page, `/` for a custom domain | `/` |
| `INTERFERENCE_FIXTURES` | `1` loads fictional fixtures (testing only) | unset |
| `INTERFERENCE_DEPLOY` | `1` in deploy builds; refuses fixtures | unset |

## Custom domain, DNS and HTTPS

Only after the domain is purchased and the owner approves. Full reference:
<https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site>

1. **Verify the domain** on GitHub first (account or organisation **Settings → Pages → Add a
   domain**). This adds a TXT record and prevents takeover.
2. **DNS at your registrar:**
   - Apex domain (`example.ca`): `A` records to `185.199.108.153`, `185.199.109.153`,
     `185.199.110.153`, `185.199.111.153`; optionally `AAAA` records to `2606:50c0:8000::153`,
     `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`.
   - `www` subdomain: `CNAME` to `<owner>.github.io` (for this repository,
     `interference-arts.github.io`).
   - Do not use wildcard DNS records.
3. **Repository Settings → Pages → Custom domain**: enter the domain and save. Because the site
   deploys with a custom Actions workflow, **no `CNAME` file is needed**.
4. Wait for the DNS check to pass, then tick **Enforce HTTPS**. Certificate provisioning can take
   up to an hour or so.
5. **Re-run the deploy workflow.** `configure-pages` now reports the custom domain and a root base
   path, so canonical URLs, Open Graph URLs, the sitemap and `robots.txt` update automatically.

Note: crawlers only read `robots.txt` at a domain root, so it takes effect once a custom domain
is in use.

## Accessibility and quality notes

- WCAG 2.2 AA target: skip link, landmarks, one `<h1>` per page, visible focus outlines,
  meaningful link text, colour contrast of at least 4.5:1 for text (grey `#5E5E5E` on paper is
  5.9:1; accent `#B63A2B` is 5.3:1 on paper and is used only decoratively on the dark panel).
- The hero waveform is generated at build time (`src/lib/signal.ts`) as inline SVG. Its
  2.4-second reveal is CSS only and is switched off under `prefers-reduced-motion`.
- After changing the generator, regenerate the social preview image with
  `node scripts/make-og-image.mjs`.
- Mobile navigation is a plain wrapping list: no menu button and no JavaScript.
