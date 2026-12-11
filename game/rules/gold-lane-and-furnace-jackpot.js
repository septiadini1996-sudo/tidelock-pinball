// The gold lane: a modest shot while the gate is shut, the
// furnace jackpot poured into the hold while it stands open.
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
  const paid = POINTS.jackpot * tideMult(rules);
  award(rules, 'FURNACE JACKPOT', paid);
  rules.missions.jackpots += 1;
  addPassengers(rules, 15);
  rules.gateTimer = 0;
  rules.tide = 35;
  showBanner(rules, 'FURNACE JACKPOT!', `+${fmtPoints(paid)} INTO THE HOLD`, 3.2);
}
