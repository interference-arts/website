/**
 * Languages and interface strings.
 *
 * English is served at the site root, Spanish under /es/. Every page exists in
 * both languages with the same path after the prefix, so the language switch
 * always links a page to its counterpart.
 *
 * Editorial copy (tagline, concept, mission) lives in src/data/site.ts.
 * Recipient translations live in each recipient's Markdown file (`es:`).
 */
import { founder } from '../data/site';

export type Lang = 'en' | 'es';
export const LANGS: Lang[] = ['en', 'es'];

export const htmlLang: Record<Lang, string> = { en: 'en-CA', es: 'es' };
export const ogLocale: Record<Lang, string> = { en: 'en_CA', es: 'es_ES' };
export const langName: Record<Lang, string> = { en: 'English', es: 'Español' };

/** Adds the language prefix to an unprefixed site path such as "/privacy/". */
export function localePath(lang: Lang, path: string): string {
  return lang === 'en' ? path : `/es${path}`;
}

const named = founder.publishName ? founder.name : undefined;

export const ui = {
  en: {
    skip: 'Skip to content',
    home: 'home',
    navLabel: 'Main',
    langLabel: 'Language',
    nav: { about: 'About', grant: 'Grant', recipients: 'Recipients', contact: 'Contact' },
    footerNote: 'Privately funded independent arts initiative.',
    privacy: 'Privacy',
    signalTitle:
      'Abstract illustration: a steady signal meets a burst of interference, and the combined waveforms tangle at the centre before settling again.',
    ogAlt: 'Interference: layered waveforms disrupted by a burst of interference.',

    labels: {
      concept: 'Concept',
      grant: 'The grant',
      recipients: 'Recipients',
      contact: 'Founder & contact',
    },
    contactHeading: 'An independent initiative.',
    founderSentence: named
      ? `Interference is an independent initiative founded by ${named} to support artistic practices that challenge conventional perspectives.`
      : 'Interference is an independent initiative created to support artistic practices that challenge conventional perspectives.',
    inspiration: 'The initiative was inspired in part by the work of',
    correspondence: 'Correspondence:',
    contactPending: 'A public contact address will be published here.',
    emptyMeta: 'Inaugural recipient',
    emptyTitle: 'To be announced.',
    emptyText: (year: number) => `The inaugural recipient will be announced in ${year}.`,

    grant: {
      amountCaption: 'Award amount · CAD',
      status: {
        planned: (inaugural: boolean) => (inaugural ? 'Inaugural award · planned' : 'Award year · planned'),
        announced: (inaugural: boolean) => (inaugural ? 'Inaugural award · awarded' : 'Award year · awarded'),
        paused: () => 'No award this cycle',
      },
      terms: (g: { established: number; year: number; recipients: number; acceptingApplications: boolean }) => [
        { term: 'Established', detail: String(g.established) },
        {
          term: 'Recipients',
          detail: `${g.recipients === 1 ? 'One recipient' : `${g.recipients} recipients`} in ${g.year}.`,
        },
        { term: 'Selection', detail: 'Direct selection by the founder.' },
        { term: 'Repayment', detail: 'Non-repayable.' },
        { term: 'Deliverables', detail: 'No commissioned work is required.' },
        { term: 'Reporting', detail: 'No reporting requirement.' },
        { term: 'Intellectual property', detail: 'The artist retains all rights to their work.' },
        { term: 'Use of funds', detail: 'Supports independent artistic practice in New Brunswick.' },
        {
          term: 'Applications',
          detail: g.acceptingApplications
            ? 'See the announcement for details.'
            : 'Interference does not currently accept applications.',
        },
        { term: 'Future awards', detail: 'Subject to available private funding.' },
      ],
      selectionNote:
        'Recipients are selected directly by the founder based on alignment with the initiative’s mission. Interference does not currently accept applications.',
    },

    recipient: {
      inaugural: 'Inaugural recipient',
      awardName: (year: number) => `Interference Arts Grant ${year}`,
      details: 'Award details',
      award: 'Award',
      amount: 'Amount',
      awarded: 'Awarded',
      awardYear: 'Award year',
      portfolio: 'Portfolio',
      elsewhere: 'Elsewhere',
      biography: 'Biography',
      statement: 'Artist statement',
      selection: 'Selection',
      selectionTitle: 'Selection rationale',
      selectedWork: 'Selected work',
      back: 'All recipients',
      disclosure: 'Recipients are selected directly by the founder.',
      cardLink: (name: string, year: number) => `${name}: ${year} award`,
      description: (name: string, award: string, practice: string) => `${name}, recipient of the ${award}. ${practice}.`,
    },

    notFound: {
      title: 'Page not found',
      label: '404 / No signal',
      heading: 'This page could not be found.',
      sub: 'The address may have changed, or the page was never published.',
      back: 'Return to the home page',
    },
  },

  es: {
    skip: 'Saltar al contenido',
    home: 'inicio',
    navLabel: 'Principal',
    langLabel: 'Idioma',
    nav: { about: 'Concepto', grant: 'Beca', recipients: 'Artistas', contact: 'Contacto' },
    footerNote: 'Iniciativa artística independiente de financiación privada.',
    privacy: 'Privacidad',
    signalTitle:
      'Ilustración abstracta: una señal constante se encuentra con una ráfaga de interferencia; las ondas combinadas se enredan en el centro antes de volver a calmarse.',
    ogAlt: 'Interference: ondas superpuestas alteradas por una ráfaga de interferencia.',

    labels: {
      concept: 'Concepto',
      grant: 'La beca',
      recipients: 'Artistas',
      contact: 'Origen y contacto',
    },
    contactHeading: 'Una iniciativa independiente.',
    founderSentence: named
      ? `Interference es una iniciativa independiente creada por ${named} para apoyar prácticas artísticas que desafían las perspectivas convencionales.`
      : 'Interference es una iniciativa independiente creada para apoyar prácticas artísticas que desafían las perspectivas convencionales.',
    inspiration: 'La iniciativa se inspiró en parte en el trabajo de',
    correspondence: 'Correspondencia:',
    contactPending: 'Aquí se publicará una dirección de contacto.',
    emptyMeta: 'Edición inaugural',
    emptyTitle: 'Por anunciar.',
    emptyText: (year: number) => `La primera persona beneficiaria se anunciará en ${year}.`,

    grant: {
      amountCaption: 'Importe de la beca · CAD',
      status: {
        planned: (inaugural: boolean) => (inaugural ? 'Edición inaugural · prevista' : 'Año de la beca · prevista'),
        announced: (inaugural: boolean) => (inaugural ? 'Edición inaugural · concedida' : 'Año de la beca · concedida'),
        paused: () => 'Sin beca en este ciclo',
      },
      terms: (g: { established: number; year: number; recipients: number; acceptingApplications: boolean }) => [
        { term: 'Fundada', detail: String(g.established) },
        {
          term: 'Artistas',
          detail: `${g.recipients === 1 ? 'Una persona beneficiaria' : `${g.recipients} personas beneficiarias`} en ${g.year}.`,
        },
        { term: 'Selección', detail: 'Selección directa por la fundadora.' },
        { term: 'Reembolso', detail: 'No reembolsable.' },
        { term: 'Entregables', detail: 'No se exige ninguna obra por encargo.' },
        { term: 'Informes', detail: 'No se requiere ningún informe.' },
        { term: 'Propiedad intelectual', detail: 'Quien crea la obra conserva todos sus derechos.' },
        { term: 'Uso de los fondos', detail: 'Apoya la práctica artística independiente en Nuevo Brunswick.' },
        {
          term: 'Solicitudes',
          detail: g.acceptingApplications
            ? 'Consulta el anuncio para más detalles.'
            : 'Interference no acepta solicitudes actualmente.',
        },
        { term: 'Futuras becas', detail: 'Sujetas a la financiación privada disponible.' },
      ],
      selectionNote:
        'La fundadora selecciona directamente a las personas beneficiarias según su afinidad con la misión de la iniciativa. Interference no acepta solicitudes actualmente.',
    },

    recipient: {
      inaugural: 'Edición inaugural',
      awardName: (year: number) => `Beca Interference ${year}`,
      details: 'Detalles de la beca',
      award: 'Beca',
      amount: 'Importe',
      awarded: 'Concedida',
      awardYear: 'Año de la beca',
      portfolio: 'Portafolio',
      elsewhere: 'En otros sitios',
      biography: 'Biografía',
      statement: 'Declaración artística',
      selection: 'Selección',
      selectionTitle: 'Motivo de la selección',
      selectedWork: 'Obra seleccionada',
      back: 'Volver a Artistas',
      disclosure: 'La selección la realiza directamente la fundadora.',
      cardLink: (name: string, year: number) => `${name}: beca ${year}`,
      description: (name: string, award: string, practice: string) => `${name}, ${award}. ${practice}.`,
    },

    notFound: {
      title: 'Página no encontrada',
      label: '404 / Sin señal',
      heading: 'No se ha encontrado esta página.',
      sub: 'Puede que la dirección haya cambiado o que la página nunca se publicara.',
      back: 'Volver a la página de inicio',
    },
  },
} satisfies Record<Lang, unknown>;

export type UI = (typeof ui)['en'];
export const t = (lang: Lang): UI => ui[lang] as UI;
