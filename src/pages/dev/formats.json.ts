/** The format library as data (src/lib/format.ts): every format, its picks, and the page that uses it. Dev only; /dev/ is kept out of the sitemap. */
import { catalog, CORE, FAMILIES, total } from '@/lib/format';
import { planFor } from '@/data/plan';
export const GET = () => new Response(JSON.stringify({
  total: total(),
  families: Object.fromEntries(Object.entries(FAMILIES).map(([k, v]) => [k, { code: v.code, size: v.size, axes: v.axes }])),
  formats: catalog().map((f) => ({ ...f, h1: f.url ? planFor(f.url)?.h1 ?? null : null })),
  core: CORE,
}, null, 1), { headers: { 'content-type': 'application/json' } });
