// Per-step rules update: ferry phases, gate clock, tide ebb
// and banner expiry, all on the simulation clock.
import {
  ferryObserve, updateLastFerry,
} from '../ferry.js';
import { fmtPoints } from './points-table-for-every-shot.js';
import { showBanner } from './create-the-rules-state.js';
import { addPassengers } from './award-points-into-the-hold.js';

function ferryEvents(rules, dt) {
  const ferry = rules.lastFerry;
  const primed = ferryObserve(ferry, {
    night: rules.meta.night,
    tide: rules.tide,
    ordersDone: rules.ordersDone,
    hold: rules.hold,
  });
  if (primed) {
    showBanner(rules, 'THE LAST FERRY!', 'THE TIDE RUNS MOLTEN — BOARD HER SOULS', 3);
  }
  const phase = updateLastFerry(ferry, dt);
  if (phase === 'boarding') {
    showBanner(
      rules, 'BOARD THE LAST FERRY',
      'EVERY NAMED SHOT PUTS A SOUL ABOARD', 2.6,
    );
  } else if (phase === 'result' && !ferry.settled) {
    ferry.settled = true;
    rules.score += ferry.result.bonus;
    addPassengers(rules, ferry.result.aboard);
    showBanner(
      rules, 'THE LAST FERRY SAILED',
      `${ferry.result.aboard} OF 12 ABOARD · FERRY BONUS +${fmtPoints(ferry.result.bonus)}`,
      3.4,
    );
  }
}

export function updateRules(rules, dt) {
  rules.now += dt;
  ferryEvents(rules, dt);
  if (rules.gateTimer > 0) {
    rules.gateTimer -= dt;
    if (rules.gateTimer <= 0) {
      rules.gateTimer = 0;
      rules.tide = 55;
    }
  } else if (rules.tide > 0) {
    rules.ebbAcc += dt;
    while (rules.ebbAcc >= 3) {
      rules.ebbAcc -= 3;
      rules.tide = Math.max(0, rules.tide - 1);
    }
  }
  if (rules.banner && rules.now > rules.banner.until) rules.banner = null;
}
