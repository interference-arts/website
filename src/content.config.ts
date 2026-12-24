import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Recipients archive: one Markdown file per award in src/content/recipients/.
 * Front matter holds the award details; the Markdown body is the artist's
 * approved biography (it may be left empty).
 *
 * Only confirmed, consented awards belong there. Drafts must stay outside
 * this repository.
 *
 * Testing: INTERFERENCE_FIXTURES=1 loads the fictional entries in
 * fixtures/recipients/, INTERFERENCE_FIXTURES=empty loads an empty archive.
 * The deploy workflow sets INTERFERENCE_DEPLOY=1, and any fixture setting in
 * a deploy build aborts it.
 */
const fixtures = process.env.INTERFERENCE_FIXTURES?.trim();

if (fixtures && process.env.INTERFERENCE_DEPLOY === '1') {
  throw new Error('Refusing to build: recipient fixtures are enabled in a deploy build.');
}

const base =
  fixtures === 'empty'
    ? './fixtures/empty'
    : fixtures
      ? './fixtures/recipients'
      : './src/content/recipients';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const safeUrl = z
  .string()
  .trim()
  .refine(
    (value) => {
      try {
        const url = new URL(value);
        return url.protocol === 'https:' && !url.username && !url.password;
      } catch {
        return false;
      }
    },
    { message: 'Must be an absolute https:// URL without credentials.' },
  );

const recipients = defineCollection({
  loader: glob({ pattern: '*.md', base }),
  schema: ({ image }) =>
    z
      .object({
        /** Must be true. Confirms the artist accepted and consented to publication. */
        publicationConsent: z.literal(true, {
          message:
            'publicationConsent must be true: only publish recipients who have accepted and consented.',
        }),
        slug: z
          .string()
          .regex(SLUG, 'Use lowercase letters, numbers and single hyphens only.'),
        year: z.number().int().min(2026).max(2100),
        awardName: z.string().trim().min(1).optional(),
        name: z.string().trim().min(1),
        /** Optional studio or artist name, e.g. "Brain Static Art". */
        alias: z.string().trim().min(1).optional(),
        practice: z.string().trim().min(1),
        /** Optional artist statement, in the artist's approved words. */
        statement: z.string().trim().min(1).optional(),
        /** The founder's selection rationale. */
        rationale: z.string().trim().min(1),
        /** Transparent note about any personal relationship with the founder. */
        relationshipNote: z.string().trim().min(1).optional(),
        portfolioUrl: safeUrl,
        /** Further approved links, e.g. a Facebook page. */
        links: z
          .array(z.object({ label: z.string().trim().min(1), url: safeUrl }))
          .default([]),
        awardAmountCAD: z.number().positive(),
        /** Only once the award has been given: "2026-12" or "2026-12-15". */
        awardDate: z
          .preprocess(
            // YAML reads a full date (2026-12-15) as a Date; keep it as text.
            (value) => (value instanceof Date ? value.toISOString().slice(0, 10) : value),
            z
              .string()
              .regex(/^\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/, 'Use YYYY-MM or YYYY-MM-DD.'),
          )
          .optional(),
        /** Must be true whenever a portrait is published. */
        portraitPermission: z.boolean().default(false),
        portrait: z
          .object({
            path: image(),
            alt: z.string().trim().min(1),
            credit: z.string().trim().min(1).optional(),
            /** Optional square crop of the same photo for the archive card. */
            cardCrop: image().optional(),
            /** CSS object-position for square crops, e.g. "25% 20%". */
            focus: z
              .string()
              .regex(/^\d{1,3}% \d{1,3}%$/, 'Use two percentages, e.g. "25% 20%".')
              .default('50% 50%'),
          })
          .optional(),
        /**
         * Optional Spanish translations for the /es/ pages. Anything left out
         * falls back to the English; an untranslated biography is shown in
         * English and marked as such for screen readers.
         */
        es: z
          .object({
            practice: z.string().trim().min(1),
            rationale: z.string().trim().min(1),
            statement: z.string().trim().min(1),
            relationshipNote: z.string().trim().min(1),
            /** Approved biography in Spanish; blank lines separate paragraphs. */
            bio: z.string().trim().min(1),
            portraitAlt: z.string().trim().min(1),
            /** Spanish labels for `links`, in the same order. */
            links: z.array(z.string().trim().min(1)),
            /** Spanish alt text for `artworks`, in the same order. */
            artworkAlts: z.array(z.string().trim().min(1)),
          })
          .partial()
          .default({}),
        /** Must be true whenever artworks are listed. */
        artworkPermission: z.boolean().default(false),
        artworks: z
          .array(
            z.object({
              path: image(),
              alt: z.string().trim().min(1),
              title: z.string().trim().min(1),
              year: z.number().int().optional(),
              medium: z.string().trim().min(1).optional(),
              credit: z.string().trim().min(1),
            }),
          )
          .default([]),
      })
      .refine((entry) => entry.artworks.length === 0 || entry.artworkPermission, {
        message: 'artworkPermission must be true before any artwork is published.',
        path: ['artworkPermission'],
      })
      .refine((entry) => !entry.portrait || entry.portraitPermission, {
        message: 'portraitPermission must be true before a portrait is published.',
        path: ['portraitPermission'],
      })
      .refine((entry) => !entry.awardDate || entry.awardDate.startsWith(String(entry.year)), {
        message: 'awardDate must fall within the award year.',
        path: ['awardDate'],
      }),
});

export const collections = { recipients };
