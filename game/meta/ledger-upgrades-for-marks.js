import { marksBalance } from '../manifest.js';
export const UPGRADES = [
  { id: 'lamplight', name: 'LONGER LAMPLIGHT', cost: 30, desc: 'BALL SAVE 8s → 11s, EVERY BALL' },
  { id: 'kickback', name: 'TWIN KICKBACK', cost: 40, desc: 'HARBOUR WALL RE-ARMS WITH 2 SAVES' },
  { id: 'gilded', name: 'GILDED LANES', cost: 50, desc: 'NEW T-I-D-E LETTERS PAY 400, NOT 250' },
];
export function buyUpgrade(w, id) {
  const upgrade = UPGRADES.find((entry) => entry.id === id);
  if (!upgrade || w.meta.upgrades[id] || marksBalance(w) < upgrade.cost) return false;
  w.meta.marksSpent += upgrade.cost; w.meta.upgrades[id] = true;
  return true;
}
