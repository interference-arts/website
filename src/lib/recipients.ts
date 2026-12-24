import { getCollection, type CollectionEntry } from 'astro:content';

export type Recipient = CollectionEntry<'recipients'>;

/** Route segment for a recipient: /recipients/<year>-<slug>/ */
export const recipientRouteId = (recipient: Recipient) =>
  `${recipient.data.year}-${recipient.data.slug}`;

export const awardName = (recipient: Recipient) =>
  recipient.data.awardName ?? `Interference Arts Grant ${recipient.data.year}`;

/** True when the Markdown body (the biography) has real content. */
export const hasBiography = (recipient: Recipient) =>
  (recipient.body ?? '').replace(/<!--[\s\S]*?-->/g, '').trim().length > 0;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "2026-12" → "December 2026"; "2026-12-15" → "December 15, 2026". */
export function formatAwardDate(value: string): string {
  const [y, m, d] = value.split('-').map(Number);
  const month = MONTHS[(m ?? 1) - 1];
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
