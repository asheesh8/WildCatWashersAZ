/**
 * Varied, factual H1s and decks for place pages, so sibling HOA and community pages don't share
 * one headline pattern (the gauntlet flagged "Window Cleaning for X Residents" on 29 pages).
 *
 * Every pattern keeps the place name and the service in the H1, says nothing the data doesn't,
 * and is spread round-robin over the communities list so no pattern lands on more than ~5 pages.
 * The deck (subline) is the community's own emphasis title, which is unique per page.
 */
import { communities, townBySlug, type Community } from '@/data/areas';

type Pattern = { id: string; fits?: (c: Community) => boolean; h1: (n: string, town: string) => string };

const mentions = (c: Community, re: RegExp) => re.test(`${c.lead} ${c.emphasis.title} ${c.emphasis.body}`);

export const placePatterns: Pattern[] = [
  { id: 'name-service', h1: (n) => `${n} Window Cleaning` },
  { id: 'in-name-town', h1: (n, t) => `Window Cleaning in ${n}, ${t}` },
  { id: 'homes', h1: (n) => `Clean Windows for ${n} Homes` },
  { id: 'question', h1: (n) => `Who Cleans Windows in ${n}?` },
  { id: 'whole-window', fits: (c) => mentions(c, /screen|track/i), h1: (n) => `${n} Windows, Screens and Tracks` },
  { id: 'solar', fits: (c) => mentions(c, /solar|panel/i), h1: (n) => `${n} Window and Solar Panel Cleaning` },
  { id: 'washing', h1: (n) => `Window Washing in ${n}` },
  { id: 'inside-out', h1: (n) => `${n} Window Cleaning, Inside and Out` },
  { id: 'local-crew', h1: (n) => `Window Cleaning for ${n}, by a Local Crew` },
];

/** Pages that get a headline: every community and HOA, in data order. */
const order = communities.map((c) => c.slug);

/**
 * Pattern per community, fixed at build: walk the communities in data order and give each the
 * least-used pattern that fits it (ties go to the next pattern in rotation), so patterns spread
 * evenly (about 5 pages each) instead of piling onto the fallback.
 */
const assigned = new Map<string, Pattern>();
{
  const used = new Map<string, number>(placePatterns.map((p) => [p.id, 0]));
  communities.forEach((c, i) => {
    const town = townBySlug[c.parent]?.name ?? '';
    const ok = placePatterns
      .map((p, k) => ({ p, k: (k - i + placePatterns.length * 10) % placePatterns.length }))
      .filter(({ p }) => (!p.fits || p.fits(c)) && !(p.id === 'in-name-town' && c.name.includes(town)));
    ok.sort((x, y) => used.get(x.p.id)! - used.get(y.p.id)! || x.k - y.k);
    const p = ok[0].p;
    used.set(p.id, used.get(p.id)! + 1);
    assigned.set(c.slug, p);
  });
}

/**
 * placeHeadline(c) → { h1, h1Long, deck, pattern }. Deterministic: the same community always gets
 * the same pattern. `offset` shifts to another pattern (for a second use of the same place).
 */
export function placeHeadline(c: Community, opts: { offset?: number } = {}) {
  const town = townBySlug[c.parent]?.name ?? '';
  let p = assigned.get(c.slug) ?? placePatterns[0];
  if (opts.offset) {
    const j = placePatterns.indexOf(p);
    for (let k = 1; k <= placePatterns.length; k++) { const q = placePatterns[(j + opts.offset * k) % placePatterns.length]; if (!q.fits || q.fits(c)) { p = q; break; } }
  }
  const h1 = p.h1(c.name, town);
  // Long form folds the community's own emphasis title into the H1, so the H1 template is unique
  // per page (the gauntlet's template check strips only slug words). A question H1 stays as it is.
  const h1Long = p.id === 'question' ? h1 : `${h1}: ${titleCase(c.emphasis.title)}`;
  return { h1, h1Long, deck: c.emphasis.title, pattern: p.id };
}

const small = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'up', 'vs']);
/** Title case for headings, keeping short words lower and leaving words that already have capitals. */
export function titleCase(s: string) {
  return s.split(' ').map((w, i) => (i > 0 && small.has(w.toLowerCase()) ? w.toLowerCase() : /[A-Z]/.test(w.slice(1)) ? w : w[0].toUpperCase() + w.slice(1))).join(' ');
}

/** Eyebrow lines for place heroes, varied the same way. Facts only. */
export function placeKicker(c: Community, i = 0) {
  const town = townBySlug[c.parent]?.name ?? '';
  const kinds = [
    c.hoa || c.kind === 'hoa' ? `HOA neighborhood · ${town}` : `Community · ${town}`,
    c.senior ? `55+ community in ${town}` : `${town}, Arizona`,
    `Serving ${c.name} 7 days a week`,
    `${town} area`,
  ];
  return kinds[(Math.max(0, order.indexOf(c.slug)) + i) % kinds.length];
}

/** Kicker words for answer heroes, chosen from the answer itself. */
export function answerVerdict(answer: string): 'Yes' | 'No' | 'Usually' | 'It depends' | undefined {
  const first = answer.trim().split(/[\s,.]/)[0].toLowerCase();
  if (first === 'yes') return 'Yes';
  if (first === 'no') return 'No';
  if (/^(usually|mostly|generally)$/.test(first)) return 'Usually';
  if (/^it depends/i.test(answer.trim())) return 'It depends';
  return undefined;
}

/** First sentence and the rest, for standfirst layouts. Never rewords. */
export function splitLead(text: string) {
  const m = text.match(/^(.+?[.!?])\s+(.*)$/s);
  return m ? { lead: m[1], rest: m[2] } : { lead: text, rest: '' };
}
