// hold.js — IN THE HOLD: points earned since the last bank, at risk.
// A Ferry Ramp shot banks the hold into the safe score; a drain keeps
// only a tenth and the rest drifts. Pure state edits, no DOM.

import { tideMult } from './tide.js';

export const DRAIN_KEEP = 0.1; // fraction of an unbanked hold kept at a drain

/** Bank the whole hold into the safe score. Returns the banked amount. */
export function bankHold(state) {
  const banked = state.cargoArmed ? Math.round(state.hold * 1.5) : state.hold;
  state.cargoArmed = false; // LOAD CARGO pays on the next bank only
  state.score += banked;
  state.ballBanked += banked;
  state.hold = 0;
  return banked;
}

/** Settle the hold at a drain: the TIDE WORD bonus is paid, 10% of the
 * hold is kept, the rest drifts, and the tide itself costs 25. Logs the ball. */
export function settleDrain(state, where) {
  const kept = Math.round(state.hold * DRAIN_KEEP);
  const drifted = state.hold - kept;
  const wordBonus = state.wordBonus;
  state.score += kept + wordBonus;
  const entry = {
    ball: state.ballNumber, where, banked: state.ballBanked, hold: state.hold,
    kept, drifted, wordBonus,
    tier: ['SLACK', 'RISING', 'FULL'][state.ballTierPeak],
    order: state.order ?? '—',
  };
  state.drainLog.unshift(entry);
  state.hold = 0;
  state.ballBanked = 0;
  state.wordBonus = 0;
  state.multiball = false;
  state.tide = Math.max(0, state.tide - 25);
  state.ballTierPeak = tideMult(state) - 1;
  // Per-ball order effects expire with the ball.
  state.cargoArmed = false;
  state.ballSaveOverride = null;
  state.nudgeLimit = 3;
  state.stormRide = false;
  state.order = null;
  return entry;
}
