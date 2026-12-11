import { POINTS } from '../../rules/points-table-for-every-shot.js';
export function fourthChoice(rules) {
  const lit = Object.values(rules.letters).filter(Boolean).length;
  return {
    n: 4,
    title: 'SPELL TIDE',
    value: POINTS.tideWord + 5000,
    note: `${lit}/4 LIT · +25 TIDE · BONUS 5,000`,
    hot: lit >= 3,
  };
}
