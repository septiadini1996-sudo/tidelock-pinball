import { FERRY, ferryWager } from '../ferry.js';
import { DRAIN_KEEP } from '../hold.js';
import { tideMult, tideTier } from '../tide.js';
import { POINTS, fmtPoints } from './points-table-for-every-shot.js';
export function formulaLine(r) {
  const f = r.lastFerry;
  if (f.phase === FERRY.BOARDING || f.phase === FERRY.DEPARTING) {
    const w = ferryWager(f);
    return `${w.aboard} PASSENGERS × HOLD ${fmtPoints(w.hold)} = ${fmtPoints(w.bonus)} · ${fmtPoints(w.atRisk)} LEFT BEHIND`;
  }
  if (r.gateTimer > 0) {
    const paid = POINTS.jackpot * tideMult(r) * r.quay.jackpotX;
    return `GOLD LANE ${fmtPoints(POINTS.jackpot)} × TIDE FULL x${tideMult(r)} × JACKPOT x${r.quay.jackpotX} = ${fmtPoints(paid)} · INTO THE HOLD`;
  }
  if (r.hold > 0) return `FERRY RAMP BANKS ${fmtPoints(r.hold)} → SCORE · A DRAIN KEEPS ONLY ${fmtPoints(r.hold * DRAIN_KEEP)}`;
  const tier = tideTier(r);
  return `SHOTS PAY BASE × TIDE TIER — NOW ${tier.label} x${tier.mult} · BUOY ${fmtPoints(POINTS.bumper * tier.mult)}`;
}
