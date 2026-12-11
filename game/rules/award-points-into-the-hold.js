import { floodBonus, isFlooded, tideMult } from '../tide.js';
import { ferryShot } from '../ferry.js';
export function award(r, shotName, basePoints, ballY = null) {
  let paid = basePoints * tideMult(r);
  if (isFlooded(r, ballY)) {
    const bonus = Math.round(paid * floodBonus(r));
    paid += bonus; r.floodShots += 1; r.floodPaid += bonus;
  }
  r.hold += paid;
  r.shotPoints[shotName] = (r.shotPoints[shotName] || 0) + paid;
  r.shotCounts[shotName] = (r.shotCounts[shotName] || 0) + 1;
  r.meta.career[shotName] = (r.meta.career[shotName] || 0) + 1;
  ferryShot(r.lastFerry, shotName, r.gateTimer > 0 || (shotName.endsWith('-LANE') && r.letters[shotName[0]]));
}
export function addPassengers(r, count) {
  r.meta.passengersTonight += count; r.meta.passengersTotal += count;
}
