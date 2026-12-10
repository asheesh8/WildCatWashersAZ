/**
 * First screen of each guide page. The format engine spreads hero, answer style and tint, but a
 * hero can change once the photo is known (a band needs a landscape photo). This resolves every
 * guide in plan order so no two guides open with the same hero, answer style and tint.
 */
import { guidePages } from '@/data/guides';
import { formatFor } from '@/lib/format';
import { vary } from '@/lib/vary';
import { serviceBySlug } from '@/data/business';
import { hasImg, heroPools, weakHero, ratioOf, photoKind } from '@/data/media';
import { leadUses } from '@/data/placement';
import { stageFor, type Stage } from '@/lib/stage';

const ANS = ['card', 'navy', 'rule', 'plain', 'blue'];
const TINT = ['own', 'white', 'deep'];
export type GuideFirst = { hero: string; ans: string; tint: string; photo?: string; pool: string[]; idx: number; stage?: Stage };

let cache: Map<string, GuideFirst> | undefined;
export function guideFirst(url: string): GuideFirst {
  if (!cache) {
    cache = new Map();
    const used = new Set<string>();
    const guideLeads = new Map<string, number>();
    for (const [gi, p] of guidePages.entries()) {
      /* The hero plan (src/lib/stage.ts) can name this guide's opening; the plan is worked out with the answer style as the format gave it and the look's own ground, so those stay put. */
      const st = stageFor('guide', gi, p.url);
      const planned = Boolean(st.planned && st.look);
      const f = formatFor(p.url, 'guide').picks;
      const s = p.g.service ? serviceBySlug[p.g.service] : undefined;
      /* Pools are wide so lead photos spread: every sound window photo for window guides, solar photos for
         pigeon guides (the birds nest under panels), and the crew for guides about no one service. */
      const ofKind = (...kinds: string[]) => Object.keys(photoKind).filter((k) => kinds.includes(photoKind[k]) && !/^before-after|split$|^award-|^hero-/.test(k));
      const base = !s ? [...heroPools['window-cleaning'], ...ofKind('window-action', 'window-result', 'team')]
        : s.slug === 'window-cleaning' ? [...heroPools['window-cleaning'], ...ofKind('window-action', 'window-result')]
        : s.slug === 'solar-panel-pigeon-proofing' ? [s.image, ...ofKind('solar')]
        : heroPools[s.slug] ?? [s.image];
      const pool = [...new Set(base)].filter((k) => hasImg(k) && !weakHero.has(k));
      /* The lead photo is the pool photo that opens the fewest pages so far (town, community and guide pages together). */
      const led = (k: string) => (leadUses.get(k) ?? 0) + (guideLeads.get(k) ?? 0);
      const least = (ids: number[]) => ids.sort((a, b) => led(pool[a]) - led(pool[b]) || vary(p.url + pool[a], 1000, 'fig') - vary(p.url + pool[b], 1000, 'fig'))[0];
      let idx = pool.length ? least(pool.map((_, i) => i)) : 0;
      let hero = planned ? (st.look as string) : (f.hero as string);
      if (['band', 'cover', 'full'].includes(hero)) {
        const wide = pool.map((k, i) => (ratioOf(k) >= 1.25 ? i : -1)).filter((i) => i >= 0);
        if (wide.length) idx = least(wide);
        else hero = 'tall';
      }
      /* A text-led page (article or ticket hero) goes without a photo when every fitting one already opens three pages. */
      if (pool.length && ['article', 'ticket', 'type'].includes(hero) && led(pool[idx]) >= 3) idx = -1;
      if (pool.length && idx >= 0) guideLeads.set(pool[idx], (guideLeads.get(pool[idx]) ?? 0) + 1);
      const photo = !['article', 'ticket', 'type'].includes(hero) ? pool[idx] : undefined;
      if (!photo && ['pane', 'band', 'tall', 'duo', 'ring', 'cover', 'full'].includes(hero)) hero = 'sky';
      let ans = f.ans as string;
      let tint = planned ? 'own' : (f.tint as string);
      const key = () => `${hero}.${ans}.${tint}`;
      if (used.has(key()) && !planned) {
        const a0 = ANS.indexOf(ans), t0 = TINT.indexOf(tint);
        search: for (let da = 0; da < ANS.length; da++) for (let dt = 0; dt < TINT.length; dt++) {
          const a = ANS[(a0 + da) % ANS.length], t = TINT[(t0 + dt) % TINT.length];
          if (!used.has(`${hero}.${a}.${t}`)) { ans = a; tint = t; break search; }
        }
      }
      if (used.has(key()) && !planned) {
        /* Every style of this hero is taken: move to a hero that still has a free one. */
        const others = (photo ? ['pane', 'tall', 'sky'] : ['article', 'ticket']).filter((h) => h !== hero);
        swap: for (const h of others) for (const a of ANS) for (const t of TINT) {
          if (!used.has(`${h}.${a}.${t}`)) { hero = h; ans = a; tint = t; break swap; }
        }
      }
      used.add(key());
      cache.set(p.url, { hero, ans, tint, photo, pool, idx, stage: planned ? st : undefined });
    }
  }
  return cache.get(url)!;
}
