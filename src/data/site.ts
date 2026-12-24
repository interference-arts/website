/**
 * Central settings for the Interference website.
 *
 * Everything that changes from year to year, or that is waiting on an owner
 * decision, lives here. Historical award amounts are NOT stored here: each
 * published recipient entry keeps its own `awardAmountCAD`, so changing the
 * current grant never rewrites the archive.
 */

export const site = {
  name: 'Interference',
  descriptor: 'Independent Arts Grant',
  tagline: 'Interference by design.',
  intro: 'Supporting artistic practices that challenge established narratives.',
  description:
    'Interference is an independent, privately funded arts grant supporting artistic practices that challenge established narratives.',
  /** Shown in the hero eyebrow. */
  established: 2027,
  /** Keywords line under the hero graphic. */
  keywords: ['Art', 'Perception', 'Disruption'],
  locale: 'en_CA',
  lang: 'en-CA',
} as const;

/**
 * Founder credit.
 * OWNER DECISION: confirm permission to publish the founder's name.
 * Set `publishName` to false to fall back to an unnamed founder statement.
 */
export const founder = {
  name: 'Marta Padilla Ruiz',
  publishName: true,
};

/**
 * Public contact address.
 * OWNER DECISION: leave as null until an approved public address exists.
 * While null, no mailto link is rendered anywhere on the site.
 */
export const contact: { email: string | null } = {
  email: null,
};

/**
 * Whether Lesley has consented to the site mentioning Brain Static as the
 * initiative's inspiration. Keep false until written consent is received.
 */
export const inspirationConsent = false;

/**
 * The current grant cycle. Update once a year (see README, "Annual update").
 *
 * status:
 *   'planned'    the award is intended but no recipient is announced
 *   'announced'  a recipient has accepted and consented to publication
 *   'paused'     no award this cycle (e.g. no available private funding)
 */
export const grant = {
  year: 2027,
  amountCAD: 200,
  recipients: 1,
  status: 'planned' as 'planned' | 'announced' | 'paused',
  acceptingApplications: false,
};

/** Mission statement, split into paragraphs for layout. */
export const mission = [
  'Interference is an independent arts grant inspired by signal jamming and culture jamming. In telecommunications, jamming deliberately introduces interference to disrupt communication. In cultural practice, creative interventions can interrupt dominant messages and challenge established perceptions.',
  'Interference supports emerging artists in New Brunswick whose work questions social conventions and introduces alternative perspectives on mental health, identity and human experience. It recognizes art as an active intervention in society.',
];

/**
 * Suggested further reading.
 * OWNER DECISION: verify every reference before publication.
 */
export const furtherReading = [
  {
    authors: 'Marilyn DeLaure and Moritz Fink (eds.)',
    title: 'Culture Jamming: Activism and the Art of Cultural Resistance',
    year: 2017,
    publisher: 'New York University Press',
  },
];

export const formatCAD = (amount: number) =>
  new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0,
  }).format(amount);
