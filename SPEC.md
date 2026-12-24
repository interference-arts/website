# Interference — website implementation specification

Version 1.0 · Proposed launch 2027 · Canada

## 1. Brief
Build a production-ready, responsive static website for Interference, an independent, privately funded annual arts grant founded by Marta Padilla Ruiz. Initial funding: CAD $200 for one artist. The initiative may grow, but must not imply guaranteed future funding, competitive selection, charitable status or institutional endorsement. The proposed inaugural recipient is Lesley (Brain Static), subject to acceptance and publication consent.

## 2. Editorial direction
Name: Interference. Descriptor: Independent Arts Grant. Tagline: Interference by design.

Mission copy:
> Interference is an independent arts grant inspired by signal jamming and culture jamming. In telecommunications, jamming deliberately introduces interference to disrupt communication. In cultural practice, creative interventions can interrupt dominant messages and challenge established perceptions. Interference supports artists whose work questions social conventions and introduces alternative perspectives on mental health, identity and human experience. It recognizes art as an active intervention in society.

Culture jamming is inspiration, not an eligibility requirement. Avoid suggesting all disruptive art is culture jamming. Avoid romanticizing mental illness or implying art is treatment. Tone: precise, understated, editorial, non-corporate. No motivational slogans, charity imagery or exaggerated claims. Suggested further reading: Marilyn DeLaure and Moritz Fink (eds.), *Culture Jamming: Activism and the Art of Cultural Resistance* (2017); verify references before publication.

## 3. Information architecture and copy
### Home (/)
Header: wordmark; About, Grant, Recipients, Contact anchor links. Hero: INTERFERENCE / Independent Arts Grant / Interference by design. Intro: “Supporting artistic practices that challenge established narratives.” Original abstract signal graphic; no stock photos.

About: mission above; explain deliberate disruption, signal jamming and culture jamming. Mention the initiative's inspiration in Brain Static only with Lesley's consent.

Grant: 2027 planned award, CAD $200, one recipient, direct selection by founder, non-repayable, no commissioned deliverable, no reporting requirement, artist retains intellectual property. Funds support independent artistic practice. No open applications at present. Future awards subject to available private funding. Selection copy: “Recipients are selected directly by the founder based on alignment with the initiative’s mission. Interference does not currently accept applications.” Do not claim a jury or competition. No application button.

Recipients: reverse chronological archive, one card per confirmed award. Card: year, artist name, practice, optional authorized artwork, link to detail page. Before announcement show “The inaugural recipient will be announced in 2027.” Never expose draft recipient data in a public repo or build.

Founder: “Interference is an independent initiative founded by Marta Padilla Ruiz to support artistic practices that challenge conventional perspectives.” Confirm permission to publish name. Contact: approved public email via mailto; omit link until provided. Footer: “Privately funded independent arts initiative. Not a registered charity. Interference does not currently solicit public donations.” Include copyright year and privacy link.

### Recipient detail (/recipients/<year>-<slug>/)
Year, award name, artist name, approved biography, artist statement (optional), founder's selection rationale, approved artwork with captions, credits and alt text, external portfolio link. Proposed portfolio: https://brainstatic.art.blog/. Do not scrape or reuse art or biography without permission. Do not invent surname, pronouns, diagnoses, quotes, or award dates. Only show award as received after confirmation. Keep personal relationship transparent where relevant; do not imply independent adjudication.

### Privacy (/privacy/)
Explain no site-operated analytics, cookies, forms or tracking; GitHub hosting may process visitor information per its privacy statement. Email correspondence is handled by the founder. No collection of health information. Link to GitHub privacy statement. Review actual implementation before publishing.

## 4. Visual system
Contemporary independent gallery / experimental editorial journal. Off-white #F5F4EF, near-black #181818, muted grey #5E5E5E, optional restrained accent #B63A2B (verify contrast). Large bold sans-serif wordmark, readable body, monospaced metadata. System fonts or locally hosted properly licensed fonts. Grid: max width 1120px, 12 columns desktop, 4 mobile; generous whitespace; no excessive cards, rounded pills, gradients or shadows. Hero uses original SVG showing two signals and their combined waveform; label if presented as scientific illustration. Optional subtle animation only with reduced-motion fallback and pause if continuous. Artwork supplies colour. Mobile navigation accessible and simple. Use consistent spacing, visible focus, strong contrast and semantic hierarchy.

## 5. Technical architecture
Use Astro static output, TypeScript, plain CSS, minimal client JS. No React unless justified. No backend, database, auth, payments, CMS, analytics, external runtime fonts or third-party embeds. Node LTS; pin dependencies and commit lockfile. Configure Astro site/base through environment or explicit deployment config to support both /interference/ project URL and root custom domain; use base-aware internal links/assets. No invented production domain. Static pages must work without JS.

Suggested tree:
```
src/pages/index.astro
src/pages/privacy.astro
src/pages/recipients/[slug].astro
src/layouts/Base.astro
src/components/{Header,Footer,SignalGraphic,GrantDetails,RecipientCard}.astro
src/content/recipients/  # published, consented entries only
src/content.config.ts
src/styles/global.css
public/favicon.svg
public/images/
.github/workflows/deploy.yml
astro.config.mjs
README.md
SPEC.md
```
Recipient schema: slug, year, name, practice, bio, rationale, portfolio URL, awardAmountCAD, awardDate (optional), artworks (path, alt, title, credit), optional statement. Validate unique slugs and year, positive amount and safe URLs. Keep unpublished data outside the public repository. Generate static routes from published entries. Empty archive must render gracefully. Store grant amount and status centrally; preserve historical award amounts.

## 6. Accessibility, SEO and performance
WCAG 2.2 AA target; keyboard navigation, skip link, landmarks, one H1, meaningful link text, focus states, reduced motion, responsive 320px–1440px+, no horizontal overflow. Optimize images, specify dimensions, lazy-load below fold. Metadata: title, description, canonical URL only when known, Open Graph, favicon, sitemap and robots.txt. Do not misrepresent charity status in structured data. No secrets or personal contact details in source unless explicitly approved. No external links opening new tabs unnecessarily.

## 7. Deployment
GitHub Pages free tier requires public repository. Use official Pages Actions workflow pattern: checkout, setup Node, npm ci, npm run build, configure-pages, upload dist artifact, deploy-pages. Set permissions contents: read, pages: write, id-token: write; environment github-pages; concurrency; deploy on main and manual dispatch. CI on pull requests runs npm ci, type check and build without deploying. README documents local dev, content updates, deployment and domain changes. Do not deploy or purchase anything until owner approves. Use GitHub Pages settings to select GitHub Actions. Configure custom domain only after purchase and ownership verification; custom workflow does not require CNAME file. See https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site

## 8. Acceptance criteria
- npm ci, npm run check, npm run build pass; local preview works.
- Home, privacy and approved recipient routes render at both project and custom-domain base paths.
- Mobile and desktop layouts tested; keyboard, reduced motion and contrast checked; no broken links or console errors.
- No invented artist details, unlicensed art, private draft content, misleading claims, donation or application forms.
- Empty and populated recipient archive tested with fictional fixtures excluded from production.
- README includes exact commands, annual award update process and DNS/HTTPS instructions.
- Report files created, tests run, any failures and remaining owner decisions. Do not publish until approved.

## 9. Owner decisions before launch
Confirm name availability and Québec registration/language obligations as applicable; final domain; contact email; recipient acceptance, public credit and artwork permissions; award date; final copy and optional French version. No legal or tax conclusion is implied by this specification. Initial amount and year are proposed based on discussion. No recurring legal obligation should be implied without explicit agreement.
