import { TABLE } from '../table.js';
import { collideBalls, stepBall } from '../physics.js';
import { BALL_MODE } from './ball-modes-and-serve.js';
import { rampPointAt } from './point-along-the-ferry-ramp.js';
function stepRampBall(ball, dt, events) {
  ball.rampT += 460 * dt;
  const point = rampPointAt(ball.rampT);
  ball.x = point.x; ball.y = point.y;
  if (point.done) {
    ball.mode = BALL_MODE.PLAY; ball.vx = 120 * point.dx; ball.vy = 240;
    events.push({ type: 'rampDone', ball });
  }
}
export const inPlungerLane = (b) => b.x > 655 && b.y > 1060;
export function recoverBall(b, dt, events) {
  if (b.mode !== BALL_MODE.PLAY) return;
  if (inPlungerLane(b)) {
    Object.assign(b, { mode: BALL_MODE.PLUNGE, x: 672, y: 1108, vx: 0, vy: 0, stillT: 0 });
    events.push({ type: 'rePlunge', ball: b }); return;
  }
  b.stillT = Math.hypot(b.vx, b.vy) < 30 ? (b.stillT || 0) + dt : 0;
  if (b.stillT > 2.5) {
    b.stillT = 0; b.vx += b.x < 360 ? 190 : -190; b.vy = -280;
    events.push({ type: 'unstuck', ball: b });
  }
}
function stepFreeBall(ball, solids, sensors, dt, events) {
  stepBall(ball, solids, dt, events);
  if (ball.mode === BALL_MODE.PLUNGE && ball.y < 1040) ball.mode = BALL_MODE.PLAY;
  recoverBall(ball, dt, events);
  for (const sensor of sensors) {
    const inside = Math.hypot(ball.x - sensor.x, ball.y - sensor.y) < sensor.r;
    const flag = `in_${sensor.id}`;
    if (inside && !ball[flag]) events.push({ type: 'sensor', id: sensor.id, ball });
    ball[flag] = inside;
  }
  if (ball.y > TABLE.drainY) { ball.mode = BALL_MODE.GONE; events.push({ type: 'drain', ball }); }
}
export function stepBalls(balls, solids, sensors, dt, events) {
  for (const ball of balls) {
    if (ball.mode === BALL_MODE.GONE || ball.mode === BALL_MODE.LOCKED) continue;
    if (ball.mode === BALL_MODE.RAMP) stepRampBall(ball, dt, events);
    else stepFreeBall(ball, solids, sensors, dt, events);
    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 9) ball.trail.shift();
  }
  const live = balls.filter((b) => b.mode === BALL_MODE.PLAY || b.mode === BALL_MODE.PLUNGE);
  for (let i = 0; i < live.length; i += 1) {
    for (let j = i + 1; j < live.length; j += 1) collideBalls(live[i], live[j]);
  }
}
