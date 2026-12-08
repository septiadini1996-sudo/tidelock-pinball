// Balls: spawning in the plunger lane, free flight (delegated to physics.js),
// riding the ferry ramp along its rail, resting in the lock saucer, and drain
// detection. A ball is a plain object so rules.js and the selftest can drive it.

import { RAMP_PATH, TABLE } from './table.js';
import { collideBalls, stepBall } from './physics.js';

export const BALL_MODE = { PLUNGE: 'plunge', PLAY: 'play', RAMP: 'ramp', LOCKED: 'locked', GONE: 'gone' };

export function createBall() {
  return {
    x: 672, y: 1108, vx: 0, vy: 0,
    mode: BALL_MODE.PLUNGE,
    rampT: 0, // distance travelled along the ramp rail
    trail: [], // recent positions, for the renderer's motion streak
  };
}

/** Total length of the ramp polyline and the point at distance t along it. */
function rampPoint(t) {
  let acc = 0;
  for (let i = 0; i < RAMP_PATH.length - 1; i += 1) {
    const a = RAMP_PATH[i];
    const b = RAMP_PATH[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (t <= acc + len || i === RAMP_PATH.length - 2) {
      const k = len === 0 ? 0 : Math.max(0, Math.min(1, (t - acc) / len));
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, done: t >= acc + len, dx: (b.x - a.x) / len, dy: (b.y - a.y) / len };
    }
    acc += len;
  }
  const last = RAMP_PATH[RAMP_PATH.length - 1];
  return { x: last.x, y: last.y, done: true, dx: 0, dy: 1 };
}

export function rampLength() {
  let total = 0;
  for (let i = 0; i < RAMP_PATH.length - 1; i += 1) {
    total += Math.hypot(RAMP_PATH[i + 1].x - RAMP_PATH[i].x, RAMP_PATH[i + 1].y - RAMP_PATH[i].y);
  }
  return total;
}

const RAMP_SPEED = 460; // px/s along the rail

/**
 * Advance every ball one frame step. Sensor crossings and collisions are
 * appended to `events`; rules.js turns them into score and mode changes.
 */
export function stepBalls(balls, solids, sensors, dt, events) {
  for (const ball of balls) {
    if (ball.mode === BALL_MODE.GONE || ball.mode === BALL_MODE.LOCKED) continue;
    if (ball.mode === BALL_MODE.RAMP) {
      ball.rampT += RAMP_SPEED * dt;
      const p = rampPoint(ball.rampT);
      ball.x = p.x;
      ball.y = p.y;
      if (p.done) {
        ball.mode = BALL_MODE.PLAY;
        ball.vx = p.dx * 120;
        ball.vy = 240;
        events.push({ type: 'rampDone', ball });
      }
    } else {
      stepBall(ball, solids, dt, events);
      if (ball.mode === BALL_MODE.PLUNGE && ball.y < 1040) ball.mode = BALL_MODE.PLAY;
      // Sensors fire once per pass: remember which ones the ball is inside.
      for (const s of sensors) {
        const inside = Math.hypot(ball.x - s.x, ball.y - s.y) < s.r;
        const key = `in_${s.id}`;
        if (inside && !ball[key]) events.push({ type: 'sensor', id: s.id, ball });
        ball[key] = inside;
      }
      if (ball.y > TABLE.drainY) {
        ball.mode = BALL_MODE.GONE;
        events.push({ type: 'drain', ball });
      }
    }
    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 9) ball.trail.shift();
  }
  const live = balls.filter((b) => b.mode === BALL_MODE.PLAY || b.mode === BALL_MODE.PLUNGE);
  for (let i = 0; i < live.length; i += 1) {
    for (let j = i + 1; j < live.length; j += 1) collideBalls(live[i], live[j]);
  }
}
