/**
 * First screen of each guide page. The format engine spreads hero, answer style and tint, but a
 * hero can change once the photo is known (a band needs a landscape photo). This resolves every
 * guide in plan order so no two guides open with the same hero, answer style and tint.
 */
import { guidePages } from '@/data/guides';
import { formatFor } from '@/lib/format';
import { vary } from '@/lib/vary';
import { serviceBySlug } from '@/data/business';
import { hasImg, heroPools, weakHero, ratioOf } from '@/data/media';

const ANS = ['card', 'navy', 'rule', 'plain', 'blue'];
const TINT = ['own', 'white', 'deep'];
export type GuideFirst = { hero: string; ans: string; tint: string; photo?: string; pool: string[]; idx: number };

let cache: Map<string, GuideFirst> | undefined;
export function guideFirst(url: string): GuideFirst {
  if (!cache) {
    cache = new Map();
    const used = new Set<string>();
    for (const p of guidePages) {
      const f = formatFor(p.url, 'guide').picks;
      const s = p.g.service ? serviceBySlug[p.g.service] : undefined;
      const pool = (s ? heroPools[s.slug] ?? [s.image] : heroPools['window-cleaning']).filter((k) => hasImg(k) && !weakHero.has(k));
      let idx = pool.length ? vary(p.url, pool.length, 'fig') : 0;
      let hero = f.hero as string;
      if (hero === 'band') {
        const wide = pool.map((k, i) => (ratioOf(k) >= 1.25 ? i : -1)).filter((i) => i >= 0);
        if (wide.length) idx = wide[vary(p.url, wide.length, 'bandfig')];
        else hero = 'tall';
      }
      const photo = hero !== 'article' && hero !== 'ticket' ? pool[idx] : undefined;
      if (!photo && ['pane', 'band', 'tall'].includes(hero)) hero = 'sky';
      let ans = f.ans as string;
      let tint = f.tint as string;
      const key = () => `${hero}.${ans}.${tint}`;
      if (used.has(key())) {
        const a0 = ANS.indexOf(ans), t0 = TINT.indexOf(tint);
        search: for (let da = 0; da < ANS.length; da++) for (let dt = 0; dt < TINT.length; dt++) {
          const a = ANS[(a0 + da) % ANS.length], t = TINT[(t0 + dt) % TINT.length];
          if (!used.has(`${hero}.${a}.${t}`)) { ans = a; tint = t; break search; }
        }
      }
      if (used.has(key())) {
        /* Every style of this hero is taken: move to a hero that still has a free one. */
        const others = (photo ? ['pane', 'tall', 'sky'] : ['article', 'ticket']).filter((h) => h !== hero);
        swap: for (const h of others) for (const a of ANS) for (const t of TINT) {
          if (!used.has(`${h}.${a}.${t}`)) { hero = h; ans = a; tint = t; break swap; }
        }
      }
      used.add(key());
      cache.set(p.url, { hero, ans, tint, photo, pool, idx });
    }
  }
  return cache.get(url)!;
}
