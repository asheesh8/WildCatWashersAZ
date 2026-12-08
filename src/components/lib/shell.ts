import { services } from '@/data/business';
import { reviews } from '@/data/reviews';
/** Shared prop shape every lib section accepts and passes to LxSection. */
export type Shell = {
  tone?: 'white' | 'mist' | 'sky' | 'blue' | 'line' | 'navy';
  width?: 'wide' | 'narrow' | 'text';
  pad?: 'normal' | 'tight' | 'flush';
  eyebrow?: string; title?: string; intro?: string;
  align?: 'left' | 'center' | 'split';
  level?: 2 | 3; id?: string; bare?: boolean; class?: string; label?: string;
  /** Phones (<760px): the section folds to its heading via Base.astro's data-mfold script. Needs a title. */
  mfold?: boolean;
};

/**
 * Review service labels grouped into the six services. Tags come from business.ts `reviewTags`,
 * the same source the pages use (reviewsForService), so every count on a page agrees.
 */
export const serviceGroups: { slug: string; name: string; tags: string[] }[] = services.map((x) => ({ slug: x.slug, name: x.name[0] + x.name.slice(1).toLowerCase(), tags: x.reviewTags }));

/** Reviews that name one service, by slug: the one count every block on a page should use. */
export const reviewsFor = (slug: string) => {
  const g = serviceGroups.find((x) => x.slug === slug);
  return g ? reviews.filter((r) => r.services.some((t) => g.tags.includes(t))) : [];
};

/** A count a person would say out loud: numbers under 5 read like a database dump, so they're hidden. */
export const SHOW_MIN = 5;

/** Count how many reviews name each service group in their own words (services[], not the alsoDone record). */
export function mixOf(list: { services: string[] }[]) {
  return serviceGroups
    .map((g) => ({ ...g, count: list.filter((r) => r.services.some((s) => g.tags.includes(s))).length }))
    .filter((g) => g.count > 0)
    .sort((a, b) => b.count - a.count);
}

/** Cut text at a sentence end near max, marked with an ellipsis. Never rewords. */
export function trim(text: string, max = 280) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  return (end > 60 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '')) + ' …';
}

/**
 * Review text the site may quote. Lines about college or students stay off the site (they imply a
 * University of Arizona tie; see depth.ts notes on R064, R073, R075, R082). "Wildcats" quotes are fine.
 */
export const quotable = (text: string) => !/college|universit|\bU of A\b|\bUA\b|student/i.test(text);
