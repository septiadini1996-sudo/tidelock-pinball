// Drain settlement: ten percent of the hold is kept, the rest
// drifts away. The ledger row returned here is what the result
// screen prints, so every drain is accounted in the open.
import { tideMult } from '../tide.js';

export const DRAIN_KEEP = 0.1;

export function settleDrain(rules, where) {
  const kept = Math.round(DRAIN_KEEP * rules.hold);
  const drifted = rules.hold - kept;
  rules.score += kept + rules.wordBonus;
  const row = {
    ball: rules.ballNumber,
    where,
    banked: rules.ballBanked,
    hold: rules.hold,
    kept,
    drifted,
    wordBonus: rules.wordBonus,
    tier: ['SLACK', 'RISING', 'FULL'][rules.ballTierPeak],
    order: rules.order ?? '—',
  };
  rules.drainLog.unshift(row);
  rules.hold = 0;
  rules.ballBanked = 0;
  rules.wordBonus = 0;
  rules.multiball = false;
  rules.tide = Math.max(0, rules.tide - 25);
  rules.ballTierPeak = tideMult(rules) - 1;
  rules.cargoArmed = false;
  rules.ballSaveOverride = null;
  rules.nudgeLimit = 3;
  rules.stormRide = false;
  rules.order = null;
  return row;
}
