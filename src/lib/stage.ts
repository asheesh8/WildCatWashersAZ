/**
 * Hero staging for place pages (towns, communities, service-in-town pages).
 * The format engine picks a hero look per page; staging sits on top of it so that pages
 * of one family do not open the same way at any width. Each page takes its own mix of
 * background, title mark and button colour from its position in the family, and the
 * hero plan (src/data/hero-plan.json, keyed by URL) names the opening itself: which
 * look, whether the photo or the title comes first on phones, and the ground it sits on.
 * The plan is worked out against the look-alike check so no two sibling pages share an
 * arrangement at desktop, laptop or phone width.
 */
import plan from '@/data/hero-plan.json';
export type StageLook = 'cover' | 'ring' | 'full' | 'type' | 'strip' | 'tall' | 'duo' | 'sky' | 'ticket' | 'voice' | 'band' | 'pane' | 'own';
export type Stage = {
  look?: Exclude<StageLook, 'own'>;
  /** The family's own hero component (place, postcard, field) stays. */
  own?: boolean;
  /** The hero plan (or a measuring build) named this page's opening. */
  planned?: boolean;
  bg: 'own' | 'white' | 'flat' | 'range' | 'split' | 'sky';
  mark: 'hl' | 'none' | 'under' | 'tab';
  btn: 'navy' | 'blue';
  lead: boolean;
  /** Answer pages: 1 sets the answer under the headline and photo (a thumbnail beside the headline on phones); 2 runs the photo as a strip across (above the headline on wide screens, under it on phones). */
  v?: number;
};
type Plan = { look?: StageLook; lead?: boolean; g?: 'light' | 'half' | 'sky'; v?: number };
const BG = ['own', 'white', 'flat', 'range'] as const;
const MARK = ['hl', 'none', 'under', 'tab'] as const;
/* Measuring builds: HERO_FORCE="look:lead" gives every place page the same opening. */
const force = (import.meta.env.HERO_FORCE ?? process.env.HERO_FORCE ?? '') as string;
export function stageFor(kind: 'town' | 'community' | 'service-town' | 'landing' | 'core' | 'hub' | 'guide', i: number, url?: string): Stage {
  const k = kind === 'town' ? 0 : kind === 'community' ? 2 : kind === 'landing' ? 1 : kind === 'core' ? 3 : kind === 'hub' ? 5 : 4;
  let p: Plan = (url && (plan as Record<string, Plan>)[url]) || {};
  if (force && (kind !== 'core' || force.split(':')[2] === 'core')) { const [l, ld] = force.split(':'); p = { look: l as StageLook, lead: ld === '1', g: (force.split(':')[4] || 'light') as Plan['g'], v: Number(force.split(':')[3] || 0) }; }
  const bg = p.g === 'sky' ? 'sky' : p.g === 'half' ? 'split' : BG[(i * 2 + k) % BG.length];
  return {
    look: p.look && p.look !== 'own' ? p.look : undefined,
    own: p.look === 'own',
    planned: Boolean(p.look),
    bg,
    mark: MARK[(i + k) % MARK.length],
    btn: i % 3 === 1 ? 'blue' : 'navy',
    lead: p.lead ?? i % 3 === 2,
    v: p.v ?? 0,
  };
}
