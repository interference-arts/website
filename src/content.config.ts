import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Recipients archive.
 *
 * Only confirmed, consented awards belong in src/content/recipients/.
 * Drafts and unconfirmed details must stay outside this repository.
 *
 * For testing, INTERFERENCE_FIXTURES=1 swaps in the clearly fictional
 * entries in fixtures/recipients/. The deploy workflow sets
 * INTERFERENCE_DEPLOY=1, and the two together abort the build so fixtures
 * can never reach production.
 */
const useFixtures = process.env.INTERFERENCE_FIXTURES === '1';

if (useFixtures && process.env.INTERFERENCE_DEPLOY === '1') {
  throw new Error(
    'Refusing to build: fictional recipient fixtures are enabled in a deploy build.',
  );
}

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
  loader: glob({
    pattern: '*.{yaml,yml}',
    base: useFixtures ? './fixtures/recipients' : './src/content/recipients',
  }),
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
        year: z.number().int().min(2027).max(2100),
        awardName: z.string().trim().min(1).optional(),
        name: z.string().trim().min(1),
        practice: z.string().trim().min(1),
        /** Approved biography. Separate paragraphs with a blank line. */
        bio: z.string().trim().min(1),
        /** Optional artist statement, in the artist's approved words. */
        statement: z.string().trim().min(1).optional(),
        /** The founder's selection rationale. */
        rationale: z.string().trim().min(1),
        /** Transparent note about any personal relationship with the founder. */
        relationshipNote: z.string().trim().min(1).optional(),
        portfolioUrl: safeUrl,
        awardAmountCAD: z.number().positive(),
        /** Only set once the award has actually been given. */
        awardDate: z.coerce.date().optional(),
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
      .refine((entry) => !entry.awardDate || entry.awardDate.getUTCFullYear() === entry.year, {
        message: 'awardDate must fall within the award year.',
        path: ['awardDate'],
      }),
});

export const collections = { recipients };
