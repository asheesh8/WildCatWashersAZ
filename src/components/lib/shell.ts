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

/** Review service labels (Doc 4) grouped into the six services, in site order. */
export const serviceGroups: { slug: string; name: string; tags: string[] }[] = [
  { slug: 'window-cleaning', name: 'Window cleaning', tags: ['Window Washing', 'Window Cleaning', 'Windows', 'Track Cleaning', 'Windows (other wording)', 'Skylights', 'Screen Cleaning', 'Screens', 'Screen Washing'] },
  { slug: 'solar-panel-cleaning', name: 'Solar panel cleaning', tags: ['Solar Panel Cleaning', 'Solar Panels', 'Solar Panel Washing'] },
  { slug: 'solar-screens', name: 'Solar screens', tags: ['Solar Screens', 'Sun Screens'] },
  { slug: 'screen-repair', name: 'Screen repair', tags: ['Screen Replacement', 'Screen Repair'] },
  { slug: 'pressure-washing', name: 'Pressure washing', tags: ['Pressure Washing', 'Power Washing', 'Pressure/Power Washing', 'Arizona Room', 'Screened Porch', 'Patio Cleaning & Sealing'] },
  { slug: 'solar-panel-pigeon-proofing', name: 'Pigeon proofing', tags: ['Pigeon Proofing', 'Bird Nest Removal'] },
];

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
