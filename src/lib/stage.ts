/**
 * Hero staging for place pages (towns, communities, service-in-town pages).
 * The format engine picks a hero look per page; staging sits on top of it so that pages
 * of one family do not open the same way at any width: some swap to the two full-width
 * looks (cover, ring), and every page takes its own mix of background, title mark,
 * button colour and (on phones and tablets) whether the photo or the title comes first.
 * Driven by the page's position in its family, so neighbours always differ.
 */
export type Stage = {
  look?: 'cover' | 'ring';
  bg: 'own' | 'white' | 'flat' | 'range' | 'split';
  mark: 'hl' | 'none' | 'under' | 'tab';
  btn: 'navy' | 'blue';
  lead: boolean;
};
const BG = ['own', 'white', 'flat', 'range', 'split'] as const;
const MARK = ['hl', 'none', 'under', 'tab'] as const;
const SWAP: Record<string, (i: number) => Stage['look']> = {
  town: (i) => (i % 5 === 1 ? 'cover' : i % 5 === 3 ? 'ring' : undefined),
  community: (i) => (i % 4 === 1 ? 'cover' : i % 4 === 3 ? 'ring' : undefined),
  'service-town': (i) => (i % 4 === 2 ? 'cover' : i % 4 === 0 ? 'ring' : undefined),
};
export function stageFor(kind: 'town' | 'community' | 'service-town', i: number): Stage {
  const k = kind === 'town' ? 0 : kind === 'community' ? 2 : 4;
  return {
    look: SWAP[kind](i),
    bg: BG[(i * 2 + k) % BG.length],
    mark: MARK[(i + k) % MARK.length],
    btn: i % 3 === 1 ? 'blue' : 'navy',
    lead: i % 3 === 2,
  };
}
