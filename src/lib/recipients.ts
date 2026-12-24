import { getCollection, type CollectionEntry } from 'astro:content';
import { t, type Lang } from '../i18n';

export type Recipient = CollectionEntry<'recipients'>;

/** Route segment for a recipient: /recipients/<year>-<slug>/ */
export const recipientRouteId = (recipient: Recipient) =>
  `${recipient.data.year}-${recipient.data.slug}`;

export const awardName = (recipient: Recipient, lang: Lang = 'en') =>
  (lang === 'en' ? recipient.data.awardName : undefined) ?? t(lang).recipient.awardName(recipient.data.year);

/** Recipient fields in the requested language, falling back to English. */
export function localized(recipient: Recipient, lang: Lang) {
  const d = recipient.data;
  const es = lang === 'es' ? d.es : {};
  return {
    practice: es.practice ?? d.practice,
    rationale: es.rationale ?? d.rationale,
    statement: es.statement ?? d.statement,
    relationshipNote: es.relationshipNote ?? d.relationshipNote,
    /** Spanish biography text, when provided (English comes from the Markdown body). */
    bio: lang === 'es' ? es.bio : undefined,
    portraitAlt: es.portraitAlt ?? d.portrait?.alt,
    links: d.links.map((link, i) => ({ url: link.url, label: es.links?.[i] ?? link.label })),
    artworkAlt: (i: number) => es.artworkAlts?.[i] ?? d.artworks[i]?.alt ?? '',
  };
}

/** True when the Markdown body (the biography) has real content. */
export const hasBiography = (recipient: Recipient) =>
  (recipient.body ?? '').replace(/<!--[\s\S]*?-->/g, '').trim().length > 0;

const MONTHS: Record<Lang, string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
};

/**
 * "2026-12" → "December 2026" / "diciembre de 2026";
 * "2026-12-15" → "December 15, 2026" / "15 de diciembre de 2026".
 */
export function formatAwardDate(value: string, lang: Lang = 'en'): string {
  const [y, m, d] = value.split('-').map(Number);
  const month = MONTHS[lang][(m ?? 1) - 1];
  if (lang === 'es') return d ? `${d} de ${month} de ${y}` : `${month} de ${y}`;
  return d ? `${month} ${d}, ${y}` : `${month} ${y}`;
}

/** Splits a multi-paragraph text field on blank lines. */
export const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

/**
 * All published recipients, newest first. Fails the build on duplicate
 * slugs or duplicate award years, so the archive stays unambiguous.
 */
export async function getPublishedRecipients(): Promise<Recipient[]> {
  const entries = await getCollection('recipients');

  const slugs = new Map<string, string>();
  const years = new Map<number, string>();
  for (const entry of entries) {
    const { slug, year } = entry.data;
    if (slugs.has(slug)) {
      throw new Error(`Duplicate recipient slug "${slug}" in ${slugs.get(slug)} and ${entry.id}.`);
    }
    if (years.has(year)) {
      throw new Error(
        `Two recipients share the year ${year} (${years.get(year)} and ${entry.id}). ` +
          'The archive currently allows one award per year; update src/lib/recipients.ts if that changes.',
      );
    }
    slugs.set(slug, entry.id);
    years.set(year, entry.id);
  }

  return entries.sort((a, b) => b.data.year - a.data.year || a.data.name.localeCompare(b.data.name));
}

/** Static paths for recipient pages (shared by the English and Spanish routes). */
export async function recipientStaticPaths() {
  const recipients = await getPublishedRecipients();
  const firstYear = Math.min(...recipients.map((r) => r.data.year));
  return recipients.map((recipient) => ({
    params: { slug: recipientRouteId(recipient) },
    props: { recipient, inaugural: recipient.data.year === firstYear },
  }));
}
