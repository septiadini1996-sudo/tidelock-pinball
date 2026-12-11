import { tideMult } from '../tide.js';
export const DRAIN_KEEP = .1;
export function settleDrain(r, where) {
  const kept = Math.round(DRAIN_KEEP * r.hold);
  const row = { ball: r.ballNumber, where, banked: r.ballBanked, hold: r.hold, kept,
    drifted: r.hold - kept, wordBonus: r.wordBonus,
    tier: ['SLACK', 'RISING', 'FULL'][r.ballTierPeak], order: r.order ?? '—' };
  r.score += kept + r.wordBonus; r.drainLog.unshift(row);
  r.hold = 0; r.ballBanked = 0; r.wordBonus = 0; r.multiball = false;
  r.tide = Math.max(0, r.tide - 25); r.ballTierPeak = tideMult(r) - 1;
  r.cargoArmed = false; r.ballSaveOverride = null; r.nudgeLimit = 3;
  r.stormRide = false; r.order = null;
  return row;
}
