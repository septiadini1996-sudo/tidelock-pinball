import { POINTS } from './points-table-for-every-shot.js';
import { award } from './award-points-into-the-hold.js';
import { showBanner } from './create-the-rules-state.js';
import { earn } from './reacting-quay-toys.js';
export function applyLock(r, e, actions) {
  if (r.multiball || Math.hypot(e.ball.vx, e.ball.vy) >= 320) return;
  award(r, 'BALL LOCK', POINTS.lock); r.missions.locks += 1;
  if (r.lockCount === 0) {
    r.lockCount = 1; earn(r, 3);
    actions.push({ action: 'holdBall', ball: e.ball }, { action: 'serve' });
    showBanner(r, 'BALL LOCKED', 'ONE MORE LOCK STARTS STORM MULTIBALL', 2);
  } else {
    r.lockCount = 0; r.multiball = true; r.missions.multiballs += 1; earn(r, 4);
    actions.push({ action: 'startMultiball', ball: e.ball });
    showBanner(r, 'STORM MULTIBALL!', 'TWO BALLS ON THE TABLE', 2.4);
  }
}
