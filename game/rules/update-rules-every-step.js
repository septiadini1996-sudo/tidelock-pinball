import { ferryObserve, updateLastFerry } from '../ferry.js';
import { fmtPoints } from './points-table-for-every-shot.js';
import { showBanner } from './create-the-rules-state.js';
import { addPassengers } from './award-points-into-the-hold.js';
import { updateQuayToys } from './reacting-quay-toys.js';
function ferryEvents(r, dt) {
  const f = r.lastFerry;
  if (ferryObserve(f, { night: r.meta.night, tide: r.tide, ordersDone: r.ordersDone, hold: r.hold })) {
    showBanner(r, 'THE LAST FERRY!', 'THE TIDE RUNS MOLTEN — BOARD HER SOULS', 3);
  }
  const phase = updateLastFerry(f, dt);
  if (phase === 'boarding') showBanner(r, 'BOARD THE LAST FERRY', 'EVERY NAMED SHOT PUTS A SOUL ABOARD', 2.6);
  else if (phase === 'result' && !f.settled) {
    f.settled = true; r.score += f.result.bonus; addPassengers(r, f.result.aboard);
    showBanner(r, 'THE LAST FERRY SAILED',
      `${f.result.aboard} OF 12 ABOARD · FERRY BONUS +${fmtPoints(f.result.bonus)}`, 3.4);
  }
}
export function updateRules(r, dt) {
  r.now += dt; updateQuayToys(r, dt); ferryEvents(r, dt);
  if (r.gateTimer > 0) {
    r.gateTimer -= dt;
    if (r.gateTimer <= 0) { r.gateTimer = 0; r.tide = 55; }
  } else if (r.tide > 0) {
    r.ebbAcc += dt;
    while (r.ebbAcc >= 3) { r.ebbAcc -= 3; r.tide = Math.max(0, r.tide - 1); }
  }
  if (r.banner && r.now > r.banner.until) r.banner = null;
}
