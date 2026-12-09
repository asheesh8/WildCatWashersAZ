/**
 * Page formats (Dec 2026). Every page gets its own layout recipe, a "format": which
 * hero it opens with, how each section is drawn, and the order the middle of the
 * page runs in. A family (towns, communities, guides …) has a set of axes; a format
 * is one option picked on every axis.
 *
 * The library is built once per build, per family, by farthest-point selection: each
 * new format is the candidate that differs on the most axes (weighted, the hero and
 * the section order count most) from every format already in the library. Pages take
 * formats in plan order, so no two pages share one and siblings start far apart.
 * The library holds more formats than there are pages (329 in all), so new pages get
 * a format nobody has used. The catalog is written to /mnt/project-files/formats/.
 *
 * Same plan, same formats, every build: nothing here is random at run time.
 */
import { plan } from '@/data/plan';

export type Axes = Record<string, readonly string[]>;
export type Picks = Record<string, string>;
export type Format = { id: string; family: FamilyKey; n: number; picks: Picks };

/** Axis weights: a different hero or running order changes a page more than a different FAQ layout. */
const WEIGHT: Record<string, number> = { mix: 1.5, differs: 1.5, where: 1.5, hero: 3, ans: 2.5, tint: 2, lead: 1.5, order: 2.5, depth: 2, secs: 2, toc: 1.5, intro: 1.5, steps: 1.5, local: 1.5 };

export const FAMILIES = {
  /** Town pages (/areas/<town>/). */
  town: {
    code: 'TWN', size: 24, plan: ['location'],
    axes: {
      hero: ['place', 'band', 'duo', 'sky', 'voice', 'tall', 'pane'],
      order: ['cond-svc-who', 'svc-cond-who', 'who-svc-cond', 'svc-who-cond', 'cond-who-svc'],
      depth: ['prose', 'cards', 'spot', 'trio', 'rail'],
      cond: ['ruled', 'cards', 'num'],
      svc: ['zigzag', 'cards', 'list'],
      mix: ['bars', 'chips', 'sentence'],
      where: ['directory', 'columns', 'cards', 'ruled'],
      near: ['chips', 'cards', 'list', 'inline'],
      digest: ['bars', 'quotes', 'prose'],
      proof: ['early', 'late'],
      pq: ['banner', 'card', 'side'],
      rev: ['grid', 'wall', 'lead'],
      faq: ['center', 'split', 'cols'],
      trust: ['navy', 'light', 'white'],
    },
  },
  /** Community and HOA pages (/areas/<town>/<community>/). */
  community: {
    code: 'COM', size: 84, plan: ['community', 'hoa'],
    axes: {
      hero: ['postcard', 'pane', 'band', 'tall', 'sky', 'ticket', 'voice', 'duo'],
      order: ['depth-known-film', 'known-depth-film', 'film-depth-known', 'depth-film-known', 'known-film-depth'],
      intro: ['note-right', 'note-left', 'note-below'],
      depth: ['cards', 'prose', 'spot', 'trio', 'rail', 'ledger'],
      known: ['list', 'tiles', 'strip'],
      differs: ['own', 'callout', 'split', 'line'],
      mix: ['bars', 'chips', 'sentence'],
      pq: ['banner', 'card', 'side'],
      rev: ['grid', 'wall', 'lead'],
      faq: ['center', 'split', 'cols'],
      trust: ['navy', 'light', 'white'],
    },
  },
  /** Service in a town (/services/<service>/<town>/). */
  'service-town': {
    code: 'SVT', size: 30, plan: ['service-x-location'],
    axes: {
      hero: ['field', 'pane', 'band', 'ticket', 'voice', 'tall', 'duo'],
      order: ['pq-film-rev', 'film-pq-rev', 'rev-film-pq', 'film-rev-pq'],
      local: ['aside-right', 'aside-left', 'aside-band'],
      depth: ['inline', 'rail', 'pairs'],
      pq: ['banner', 'card', 'side'],
      rev: ['grid', 'wall', 'lead'],
      faq: ['center', 'split', 'cols'],
      trust: ['navy', 'light', 'white'],
    },
  },
  /** Guides and straight answers (/guides/<slug>/). */
  guide: {
    code: 'GDE', size: 126, plan: ['answer', 'guide'],
    axes: {
      hero: ['article', 'pane', 'band', 'tall', 'sky', 'ticket'],
      ans: ['card', 'navy', 'rule', 'plain', 'blue'],
      tint: ['own', 'white', 'deep'],
      lead: ['words', 'photo'],
      secs: ['plain', 'numbered', 'ruled', 'cards'],
      toc: ['left', 'right', 'top', 'none'],
      fig: ['first', 'second', 'last'],
      do: ['box', 'band', 'outline'],
      tail: ['proof-do', 'do-proof'],
      close: ['faq-rel', 'rel-faq'],
      rel: ['rows', 'chips', 'cards'],
      faq: ['center', 'split', 'cols'],
    },
  },
  /** Audience, commercial property and sub-service landing pages. */
  landing: {
    code: 'LND', size: 36, plan: ['audience', 'commercial', 'sub-service'],
    axes: {
      hero: ['own', 'pane', 'band', 'tall', 'duo', 'ticket', 'sky'],
      order: ['steps-rev-detail', 'steps-detail-rev', 'detail-steps-rev', 'rev-steps-detail'],
      steps: ['rail', 'ruled', 'cards', 'num'],
      depth: ['ledger', 'cards', 'prose', 'spot', 'trio', 'rail'],
      rev: ['grid', 'wall', 'lead'],
      faq: ['center', 'split', 'cols'],
      rel: ['chips', 'rows', 'cards'],
      facts: ['none', 'table', 'grid', 'strip'],
      trust: ['navy', 'light', 'white'],
    },
  },
  /** The six service hubs (/services/<service>/). */
  hub: {
    code: 'HUB', size: 10, plan: ['service'],
    axes: {
      hero: ['split', 'band', 'duo', 'tall', 'pane'],
      order: ['why-film-who-glance', 'why-who-glance-film', 'glance-why-film-who', 'why-glance-who-film'],
      why: ['zigzag', 'cards', 'list'],
      season: ['strip', 'list', 'compact'],
      digest: ['bars', 'quotes', 'prose'],
      towns: ['table', 'cards', 'list'],
      pq: ['banner', 'card', 'side'],
      rev: ['grid', 'wall', 'lead'],
      faq: ['center', 'split', 'cols'],
      trust: ['navy', 'light', 'white'],
    },
  },
} as const satisfies Record<string, { code: string; size: number; plan: readonly string[]; axes: Axes }>;
export type FamilyKey = keyof typeof FAMILIES;

/** Hand-built pages: each is its own format, listed here so the catalog counts them. */
export const CORE: { id: string; url: string; name: string }[] = [
  ['/', 'Home'], ['/services/', 'Services index'], ['/areas/', 'Areas index'], ['/guides/', 'Guides index'],
  ['/commercial/', 'Commercial index'], ['/who-we-help/', 'Who we help index'], ['/about/', 'About'],
  ['/how-it-works/', 'How it works'], ['/reviews/', 'Reviews'], ['/guarantee/', 'Guarantee'], ['/awards/', 'Awards'],
  ['/faq/', 'FAQ'], ['/referrals/', 'Referrals'], ['/wash-it-forward/', 'Wash It Forward'], ['/wildcat-club/', 'Wildcat Club'],
  ['/contact/', 'Contact'], ['/quote/', 'Quote'], ['/thank-you/', 'Thank you'], ['/privacy/', 'Privacy'],
].map(([url, name], i) => ({ id: `CORE-${String(i + 1).padStart(2, '0')}`, url, name }));

const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const seedOf = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

function build(family: FamilyKey): Format[] {
  const { code, size, axes } = FAMILIES[family] as { code: string; size: number; axes: Axes };
  const names = Object.keys(axes);
  const r = rng(seedOf(family));
  const cands: number[][] = [];
  const seen = new Set<string>();
  const space = names.reduce((n, a) => n * axes[a].length, 1);
  const want = Math.min(space, 2400);
  while (cands.length < want) {
    const c = names.map((a) => Math.floor(r() * axes[a].length));
    const k = c.join('.');
    if (!seen.has(k)) { seen.add(k); cands.push(c); }
  }
  const w = names.map((a) => WEIGHT[a] ?? 1);
  const dist = (a: number[], b: number[]) => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d += w[i]; return d; };
  /* Use counts keep every option in play: a candidate whose options are already common scores lower. */
  const used = names.map((a) => axes[a].map(() => 0));
  /* What the first screen is made of. Formats spread evenly over these combinations before any repeats,
     so two pages of a family only open the same way once every other opening is in use. */
  const FIRST = ['hero', 'ans', 'tint'];
  const firstIdx = names.map((a, j) => (FIRST.includes(a) ? j : -1)).filter((j) => j >= 0);
  const firstKey = (c: number[]) => firstIdx.map((j) => c[j]).join('.');
  const firstUsed = new Map<string, number>();
  const chosen: number[][] = [];
  const minD = cands.map(() => Infinity);
  for (let n = 0; n < size; n++) {
    let best = -1, bestScore = -Infinity;
    for (let i = 0; i < cands.length; i++) {
      if (minD[i] === -1) continue;
      const c = cands[i];
      let crowd = 0;
      for (let j = 0; j < c.length; j++) crowd += (used[j][c[j]] / (n + 1)) * w[j] * axes[names[j]].length;
      const score = (n === 0 ? 0 : minD[i]) - crowd * 0.6 - (firstUsed.get(firstKey(c)) ?? 0) * 100;
      if (score > bestScore) { bestScore = score; best = i; }
    }
    const c = cands[best];
    chosen.push(c);
    minD[best] = -1;
    c.forEach((v, j) => used[j][v]++);
    firstUsed.set(firstKey(c), (firstUsed.get(firstKey(c)) ?? 0) + 1);
    for (let i = 0; i < cands.length; i++) if (minD[i] !== -1) minD[i] = Math.min(minD[i], dist(cands[i], c));
  }
  return chosen.map((c, i) => ({ id: `${code}-${String(i + 1).padStart(3, '0')}`, family, n: i + 1, picks: Object.fromEntries(names.map((a, j) => [a, axes[a][c[j]]])) }));
}

const libs = new Map<FamilyKey, Format[]>();
export const library = (family: FamilyKey): Format[] => { if (!libs.has(family)) libs.set(family, build(family)); return libs.get(family)!; };

/** Pages of a family, in plan order (the order formats are handed out in). */
const pagesOf = (family: FamilyKey) => plan.filter((p) => (FAMILIES[family].plan as readonly string[]).includes(p.family)).sort((a, b) => a.id - b.id).map((p) => p.url);
const assigned = new Map<string, Format>();
let ready = false;
function assign() {
  for (const f of Object.keys(FAMILIES) as FamilyKey[]) pagesOf(f).forEach((url, i) => assigned.set(url, library(f)[i]));
  ready = true;
}

/** The format for a page. A page outside the plan takes the next unused format of its family. */
export function formatFor(url: string, family: FamilyKey): Format {
  if (!ready) assign();
  const hit = assigned.get(url);
  if (hit && hit.family === family) return hit;
  const lib = library(family);
  const taken = new Set([...assigned.values()].filter((x) => x.family === family).map((x) => x.id));
  const free = lib.filter((x) => !taken.has(x.id));
  const f = free.length ? free[Math.abs(seedOf(url)) % free.length] : lib[Math.abs(seedOf(url)) % lib.length];
  assigned.set(url, f);
  return f;
}

/** Everything, for the catalog and the checks. */
export function catalog() {
  if (!ready) assign();
  const byId = new Map([...assigned.entries()].map(([url, f]) => [f.id, url]));
  return (Object.keys(FAMILIES) as FamilyKey[]).flatMap((f) => library(f).map((x) => ({ ...x, url: byId.get(x.id) ?? null })));
}
export const total = () => (Object.keys(FAMILIES) as FamilyKey[]).reduce((n, f) => n + FAMILIES[f].size, 0) + CORE.length;
