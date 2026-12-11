import { gateIsOpen, tideMult } from '../tide.js';
import { POINTS, fmtPoints } from './points-table-for-every-shot.js';
import { award, addPassengers } from './award-points-into-the-hold.js';
import { raiseTide } from './raise-the-ember-tide.js';
import { showBanner } from './create-the-rules-state.js';
export function applyGoldLane(rules) {
  if (!gateIsOpen(rules)) {
    award(rules, 'GOLD LANE', POINTS.goldLane);
    raiseTide(rules, 4);
    return;
  }
  const paid = POINTS.jackpot * tideMult(rules) * rules.quay.jackpotX;
  award(rules, 'FURNACE JACKPOT', paid);
  rules.missions.jackpots += 1;
  addPassengers(rules, 15);
  rules.gateTimer = 0;
  rules.tide = 35;
  showBanner(rules, 'FURNACE JACKPOT!',
    `+${fmtPoints(paid)} INTO THE HOLD · JACKPOT x${rules.quay.jackpotX}`, 3.2);
}
