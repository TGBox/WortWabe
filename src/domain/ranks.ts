/** Rank names by share of the maximum score (like the Buchstabiene levels). */
const RANKS: readonly { readonly minShare: number; readonly name: string }[] = [
  { minShare: 0, name: 'Larve' },
  { minShare: 0.05, name: 'Summerin' },
  { minShare: 0.15, name: 'Sammlerin' },
  { minShare: 0.3, name: 'Wabenbauerin' },
  { minShare: 0.5, name: 'Honigmeisterin' },
  { minShare: 0.7, name: 'Bienenkönigin' },
  { minShare: 1, name: 'Wabenwunder' },
];

export function getRank(score: number, maxScore: number): string {
  const share = maxScore > 0 ? score / maxScore : 0;
  let name = RANKS[0].name;
  for (const rank of RANKS) {
    if (share >= rank.minShare) {
      name = rank.name;
    }
  }
  return name;
}
