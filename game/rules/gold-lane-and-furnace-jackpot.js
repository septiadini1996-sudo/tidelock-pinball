import { gateIsOpen, tideMult } from '../tide.js';
import { POINTS, fmtPoints } from './points-table-for-every-shot.js';
import { award, addPassengers } from './award-points-into-the-hold.js';
import { raiseTide } from './raise-the-ember-tide.js';
import { showBanner } from './create-the-rules-state.js';
export function applyGoldLane(r) {
  if (!gateIsOpen(r)) { award(r, 'GOLD LANE', POINTS.goldLane); raiseTide(r, 4); return; }
  const paid = POINTS.jackpot * tideMult(r) * r.quay.jackpotX;
  award(r, 'FURNACE JACKPOT', paid); r.missions.jackpots += 1;
  addPassengers(r, 15); r.gateTimer = 0; r.tide = 35;
  showBanner(r, 'FURNACE JACKPOT!', `+${fmtPoints(paid)} INTO THE HOLD · JACKPOT x${r.quay.jackpotX}`, 3.2);
}
