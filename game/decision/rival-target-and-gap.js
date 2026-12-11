// EMBERTIDE rival target: Captain Aurelia Voss holds the harbour
// board at 212,400. The panel always prices the chase in points,
// so the score is a race, not a number floating alone.
export const RIVAL_NAME = 'CAPT. AURELIA VOSS';
export const RIVAL_SCORE = 212400;

export function rivalGap(rules) {
  return RIVAL_SCORE - rules.score;
}

export function rivalGapLine(rules, fmt) {
  const gap = rivalGap(rules);
  if (gap > 0) return `${fmt(gap)} BEHIND VOSS`;
  if (gap < 0) return `${fmt(-gap)} AHEAD OF VOSS`;
  return 'LEVEL WITH VOSS';
}
