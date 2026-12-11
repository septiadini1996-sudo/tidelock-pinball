// Stepping every live ball: ramp travel, physics, sensor
// crossings, the drain, trails and ball-on-ball collisions.
import { TABLE } from '../table.js';
import { collideBalls, stepBall } from '../physics.js';
import { BALL_MODE } from './ball-modes-and-serve.js';
import { rampPointAt } from './point-along-the-ferry-ramp.js';

function stepRampBall(ball, dt, events) {
  ball.rampT += 460 * dt;
  const point = rampPointAt(ball.rampT);
  ball.x = point.x;
  ball.y = point.y;
  if (point.done) {
    ball.mode = BALL_MODE.PLAY;
    ball.vx = 120 * point.dx;
    ball.vy = 240;
    events.push({ type: 'rampDone', ball });
  }
}

function stepFreeBall(ball, solids, sensors, dt, events) {
  stepBall(ball, solids, dt, events);
  if (ball.mode === BALL_MODE.PLUNGE && ball.y < 1040) ball.mode = BALL_MODE.PLAY;
  for (const sensor of sensors) {
    const inside = Math.hypot(ball.x - sensor.x, ball.y - sensor.y) < sensor.r;
    const flag = `in_${sensor.id}`;
    if (inside && !ball[flag]) events.push({ type: 'sensor', id: sensor.id, ball });
    ball[flag] = inside;
  }
  if (ball.y > TABLE.drainY) {
    ball.mode = BALL_MODE.GONE;
    events.push({ type: 'drain', ball });
  }
}

export function stepBalls(balls, solids, sensors, dt, events) {
  for (const ball of balls) {
    if (ball.mode === BALL_MODE.GONE || ball.mode === BALL_MODE.LOCKED) continue;
    if (ball.mode === BALL_MODE.RAMP) stepRampBall(ball, dt, events);
    else stepFreeBall(ball, solids, sensors, dt, events);
    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 9) ball.trail.shift();
  }
  const live = balls.filter(
    (ball) => ball.mode === BALL_MODE.PLAY || ball.mode === BALL_MODE.PLUNGE,
  );
  for (let i = 0; i < live.length; i += 1) {
    for (let j = i + 1; j < live.length; j += 1) collideBalls(live[i], live[j]);
  }
}
