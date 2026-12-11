// Awarding a shot: base points times tide tier into the hold,
// counted in the ledger, the career and the ferry boarding.
import { tideMult } from '../tide.js';
import { ferryShot } from '../ferry.js';

export function award(rules, shotName, basePoints) {
  const paid = basePoints * tideMult(rules);
  rules.hold += paid;
  rules.shotPoints[shotName] = (rules.shotPoints[shotName] || 0) + paid;
  rules.shotCounts[shotName] = (rules.shotCounts[shotName] || 0) + 1;
  rules.meta.career[shotName] = (rules.meta.career[shotName] || 0) + 1;
  const lit = rules.gateTimer > 0
    || (shotName.endsWith('-LANE') && rules.letters[shotName[0]]);
  ferryShot(rules.lastFerry, shotName, lit);
}

export function addPassengers(rules, count) {
  rules.meta.passengersTonight += count;
  rules.meta.passengersTotal += count;
}
