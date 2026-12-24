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
  tagline: 'Art as intentional disruption.',
  description:
    'An independent arts grant supporting emerging artists in New Brunswick whose work challenges established perceptions.',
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
 * Approved by the founder on 2026-12-24 (forwards to the founder).
 * While null, no mailto link is rendered anywhere on the site.
 */
export const contact: { email: string | null } = {
  email: 'hello@interference-arts.org',
};

/**
 * Whether the site mentions Brain Static as the initiative's inspiration.
 * Confirmed by the founder on 2026-12-24.
 */
export const inspirationConsent = true;

/**
 * The current grant cycle. Update once a year (see README, "Annual update").
 *
 * status:
 *   'planned'    the award is intended but no recipient is announced
 *   'announced'  a recipient has accepted and consented to publication
 *   'paused'     no award this cycle (e.g. no available private funding)
 */
export const grant = {
  /** Year Interference was established. */
  established: 2026,
  year: 2026,
  amountCAD: 400,
  recipients: 1,
  status: 'announced' as 'planned' | 'announced' | 'paused',
  acceptingApplications: false,
};

/** The concept section ("Art as intervention."). */
export const concept = {
  heading: 'Art as intervention.',
  paragraphs: [
    'Art is not merely a reflection of society, but an active intervention within it. It can challenge established perceptions, interrupt dominant narratives and introduce alternative ways of understanding the world.',

    'Drawing inspiration from signal and culture jamming, Interference recognizes intentional disruption as a constructive force in artistic practice.',
  ],
};

export const mission = [
  'Established in 2026, Interference is an independent, privately funded arts grant supporting emerging artists in New Brunswick, with a particular interest in artistic practices that engage with mental health, identity and the complexities of human experience.',
];

/**
 * Spanish copy (served under /es/). Mirrors `site`, `concept` and `mission`
 * above: when you edit the English, update the Spanish here too.
 */
export const es = {
  descriptor: 'Beca independiente para las artes',
  tagline: 'El arte como disrupción intencionada.',
  description:
    'Una beca independiente para las artes que apoya a artistas emergentes de Nuevo Brunswick cuya obra desafía las percepciones establecidas.',
  concept: {
    heading: 'El arte como intervención.',
    paragraphs: [
      'El arte no es solo un reflejo de la sociedad, sino una intervención activa en ella. Puede desafiar percepciones establecidas, interrumpir narrativas dominantes e introducir otras formas de entender el mundo.',

      'Inspirada en el bloqueo de señales y en el culture jamming, Interference reconoce la disrupción intencionada como una fuerza constructiva en la práctica artística.',
    ],
  },
  mission: [
    'Fundada en 2026, Interference es una beca independiente para las artes, de financiación privada, que apoya a artistas emergentes de Nuevo Brunswick, con especial interés en las prácticas artísticas que abordan la salud mental, la identidad y la complejidad de la experiencia humana.',
  ],
};

/** Editorial copy for one language. */
export function copy(lang: 'en' | 'es') {
  return lang === 'es'
    ? { descriptor: es.descriptor, tagline: es.tagline, description: es.description, concept: es.concept, mission: es.mission }
    : { descriptor: site.descriptor, tagline: site.tagline, description: site.description, concept, mission };
}

export const formatCAD = (amount: number) =>
  new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0,
  }).format(amount);
