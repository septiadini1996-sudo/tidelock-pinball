// Ball lock: a slow ball settles in the lock, the second lock
// starts storm multiball with two balls live.
import { POINTS } from './points-table-for-every-shot.js';
import { award } from './award-points-into-the-hold.js';
import { showBanner } from './create-the-rules-state.js';

export function applyLock(rules, event, actions) {
  const speed = Math.hypot(event.ball.vx, event.ball.vy);
  if (rules.multiball || speed >= 320) return;
  award(rules, 'BALL LOCK', POINTS.lock);
  rules.missions.locks += 1;
  if (rules.lockCount === 0) {
    rules.lockCount = 1;
    actions.push({ action: 'holdBall', ball: event.ball }, { action: 'serve' });
    showBanner(rules, 'BALL LOCKED', 'ONE MORE LOCK STARTS STORM MULTIBALL', 2);
  } else {
    rules.lockCount = 0;
    rules.multiball = true;
    rules.missions.multiballs += 1;
    actions.push({ action: 'startMultiball', ball: event.ball });
    showBanner(rules, 'STORM MULTIBALL!', 'TWO BALLS ON THE TABLE', 2.4);
  }
}
