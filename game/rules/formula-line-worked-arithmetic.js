// The formula line: worked arithmetic for the current bargain,
// so the player sees the multiplication, not just the answer.
import { FERRY, ferryWager } from '../ferry.js';
import { DRAIN_KEEP } from '../hold.js';
import { tideMult, tideTier } from '../tide.js';
import { POINTS, fmtPoints } from './points-table-for-every-shot.js';

export function formulaLine(rules) {
  const ferry = rules.lastFerry;
  if (ferry.phase === FERRY.BOARDING || ferry.phase === FERRY.DEPARTING) {
    const wager = ferryWager(ferry);
    return `${wager.aboard} PASSENGERS × HOLD ${fmtPoints(wager.hold)}`
      + ` = ${fmtPoints(wager.bonus)} · ${fmtPoints(wager.atRisk)} LEFT BEHIND`;
  }
  if (rules.gateTimer > 0) {
    const paid = POINTS.jackpot * tideMult(rules);
    return `GOLD LANE ${fmtPoints(POINTS.jackpot)} × TIDE FULL x${tideMult(rules)}`
      + ` = ${fmtPoints(paid)} · INTO THE HOLD`;
  }
  if (rules.hold > 0) {
    return `FERRY RAMP BANKS ${fmtPoints(rules.hold)} → SCORE`
      + ` · A DRAIN KEEPS ONLY ${fmtPoints(rules.hold * DRAIN_KEEP)}`;
  }
  const tier = tideTier(rules);
  return `SHOTS PAY BASE × TIDE TIER — NOW ${tier.label} x${tier.mult}`
    + ` · BUOY ${fmtPoints(POINTS.bumper * tier.mult)}`;
}
