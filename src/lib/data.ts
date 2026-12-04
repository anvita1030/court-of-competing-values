import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import { opinionSections, paragraphs, type Section } from './md';

export const ORDER = ['anaja', 'kodakandla', 'sudarsanam', 'bentham-mill', 'macintyre-hobbes'] as const;
export type Slug = (typeof ORDER)[number];

const justiceImages = import.meta.glob<{ default: ImageMetadata }>('../assets/justices/*.png', { eager: true });
const policyImages = import.meta.glob<{ default: ImageMetadata }>('../assets/policy/*.png', { eager: true });
const comicImages = import.meta.glob<{ default: ImageMetadata }>('../assets/comic/panel-*.png', { eager: true });

const img = (name: string) => {
  const hit = justiceImages[`../assets/justices/${name}.png`];
  if (!hit) throw new Error(`Missing justice image ${name}`);
  return hit.default;
};

/**
 * Head-crop framing for the round spectrum markers, measured on each -figure.png:
 * cx/cy = centre of the face as a fraction of the image, w = photo width as a fraction.
 */
const HEADS: Record<Slug, { cx: number; cy: number; w: number; pill?: boolean }> = {
  anaja: { cx: 0.465, cy: 0.27, w: 0.19 },
  kodakandla: { cx: 0.525, cy: 0.22, w: 0.175 },
  sudarsanam: { cx: 0.5, cy: 0.2, w: 0.14 },
  'bentham-mill': { cx: 0.485, cy: 0.255, w: 0.8, pill: true },
  'macintyre-hobbes': { cx: 0.485, cy: 0.27, w: 0.74, pill: true },
};

/** Inline style that frames a head crop inside a box of the given aspect (w/h). */
export function headStyle(slug: Slug, figure: ImageMetadata) {
  const h = HEADS[slug];
  const boxAspect = h.pill ? 2 : 1;
  const ar = figure.height / figure.width;
  const z = (1.15 / h.w) * (h.pill ? 0.84 : 1); // image width relative to box width
  const left = 50 - h.cx * z * 100;
  // top is relative to the box height = boxWidth / boxAspect
  const top = 50 - h.cy * z * ar * boxAspect * 100;
  return `width:${(z * 100).toFixed(1)}%;left:${left.toFixed(1)}%;top:${top.toFixed(1)}%`;
}

export interface Opinion {
  slug: Slug;
  data: CollectionEntry<'opinions'>['data'];
  preamble: string[];
  sections: Section[];
  figure: ImageMetadata;
  bench: ImageMetadata;
  full: ImageMetadata;
  head: string;
  pill: boolean;
  /** "Anaja", "Bentham-Mill" … for compact labels */
  short: string;
  /** optimized WebP of the figure for head crops (markers, reader header) */
  figureWebp: string;
  /** The majority's response, for dissents that have one. */
  response?: Response;
}

export interface Response {
  title: string;
  byline: string;
  paragraphs: string[];
}

export async function loadOpinions(): Promise<Opinion[]> {
  const entries = await getCollection('opinions');
  const responses = await getCollection('responses');
  return Promise.all(ORDER.map(async (slug) => {
    const e = entries.find((x) => x.data.slug === slug || x.id === slug);
    if (!e) throw new Error(`Missing opinion ${slug}`);
    const { preamble, sections } = opinionSections(e.body ?? '');
    const figure = img(`${slug}-figure`);
    return {
      slug,
      data: e.data,
      preamble,
      sections,
      figure,
      bench: img(`${slug}-bench`),
      full: img(slug),
      head: headStyle(slug, figure),
      pill: !!HEADS[slug].pill,
      short: e.data.justice.replace(/^Justice\s+/, ''),
      figureWebp: (await getImage({ src: figure, format: 'webp', quality: 82 })).src,
      response: (() => {
        const r = responses.find((x) => (x.data as any).respondsTo === slug);
        if (!r) return undefined;
        const d = r.data as Record<string, string>;
        return { title: d.title, byline: d.byline, paragraphs: paragraphs(r.body ?? '') };
      })(),
    };
  }));
}

export async function page(id: string) {
  const e = await getEntry('pages', id);
  if (!e) throw new Error(`Missing content/${id}.md`);
  return { data: e.data as Record<string, any>, body: e.body ?? '', paragraphs: paragraphs(e.body ?? '') };
}

export interface Policy {
  slug: string;
  number: number;
  title: string;
  short: string;
  alt: string;
  who: string;
  what: string;
  feasible: string;
  image: ImageMetadata;
  paragraphs: string[];
}

/** The recommendations in their final order, each joined with its full text. */
export async function loadPolicies(): Promise<{ intro: string[]; section: string; items: Policy[] }> {
  const summary = await page('policy-recommendations');
  const full = await getCollection('policy');
  const items = ((summary.data.recommendations ?? []) as Record<string, any>[]).map((r) => {
    const doc = full.find((x) => (x.data as any).slug === r.slug);
    if (!doc) throw new Error(`Missing content/policy/*-${r.slug}.md`);
    const image = policyImages[`../assets/policy/${r.image}`]?.default;
    if (!image) throw new Error(`Missing assets/policy/${r.image}`);
    return { ...r, image, paragraphs: paragraphs(doc.body ?? '') } as Policy;
  });
  return { intro: summary.paragraphs, section: summary.data.section ?? 'Policy Recommendations', items };
}

export function comicPanels(): ImageMetadata[] {
  return Array.from({ length: 8 }, (_, i) => {
    const hit = comicImages[`../assets/comic/panel-${i + 1}.png`];
    if (!hit) throw new Error(`Missing panel ${i + 1}`);
    return hit.default;
  });
}

/** Written from each panel's caption and scene — the panels' own lettering is image text. */
export const PANEL_ALT = [
  'Comic panel 1. Michael, in a bright blue jacket, says “what a fun trip! time for me to head back home!” while his tearful grandmother, labelled “Michael’s (very emotional) Grandma,” says “thank you for visiting, we will miss you!” beside an airport. Caption: Michael Flores, a 21-year-old U.S. citizen and college student, traveled to Mexico for spring break to visit family. It’s time for Michael to return home!',
  'Comic panel 2, headed “Customs & Border Protection Checkpoint.” Under security cameras, an officer says “We’d like to search your phone.” Michael, holding his phone, answers “I’d prefer not to provide my password.” Caption: CBP Officers then confiscated his phone and conducted a months-long forensic search, resulting in an 896-page report with extensive personal information.',
  'Comic panel 3. A phone full of text messages, a stack of family and birthday photographs, a password field and a login window. Caption: This included intimate photographs and communications about his family, political beliefs, and religious practices.',
  'Comic panel 4, headed “Two months later…” An arrow runs from Michael’s phone to a sprig of a plant and a “WANTED $$$$$” poster with his face. Caption: During the digital search, officers discovered evidence that Flores was selling “feliz” – a Schedule 1 controlled substance.',
  'Comic panel 5. Outside a red dormitory building, an officer holding handcuffs says “You’re under arrest!!” and a crying Michael shouts “NOOOOO!” Caption: Using this evidence, CBP Officers searched his dormitory and arrested him for drug-related offenses.',
  'Comic panel 6, headed “Court of North Montana.” Two judges sit at a wooden bench, one raising a gavel, while Michael cries. Caption: Flores was then convicted of a federal drug offense, with a mandatory minimum of five years.',
  'Comic panel 7, headed “Court of Appeals.” The same two judges at the bench, one with a gavel, as Michael cries. Caption: Flores challenged the search, arguing that the month-long forensic examination violated his Fourth Amendment rights.',
  'Comic panel 8. A “District Court” scroll with an arrow to “Sided with the government.” An “Appelate Court” scroll with an arrow to “Reversed, holding that forensic search of electronic devices should meet certain requirements.” Bottom band: What will the Supreme Court decide?',
];

/** Paragraph index (0-based) of case-background.md shown alongside each panel. */
export const PANEL_TO_PARAGRAPH = [0, 0, 1, 2, 2, 2, 3, 3];

/** Tiny blurred placeholder (data URI) for progressive panel loading. */
export async function lqip(relPath: string): Promise<string> {
  const sharp = (await import('sharp')).default;
  const { join } = await import('node:path');
  const buf = await sharp(join(process.cwd(), relPath)).resize(28).blur(0.6).webp({ quality: 50 }).toBuffer();
  return `data:image/webp;base64,${buf.toString('base64')}`;
}
