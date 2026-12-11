// Fixed-step integration at 240 Hz: gravity, motion, then
// every solid on the table, four substeps per frame step so a
// fast ball cannot tunnel through a flipper.
import { TABLE } from '../table.js';
import { collideSegment } from './ball-against-a-wall-segment.js';
import { collideCircle } from './ball-against-bumpers-and-posts.js';

export const SUBSTEPS = 4;
export const PHYSICS_HZ = 240;

function clampToTable(ball) {
  if (ball.x < TABLE.ballRadius) {
    ball.x = TABLE.ballRadius;
    ball.vx = 0.4 * Math.abs(ball.vx);
  }
  if (ball.x > TABLE.width - TABLE.ballRadius) {
    ball.x = TABLE.width - TABLE.ballRadius;
    ball.vx = -0.4 * Math.abs(ball.vx);
  }
  if (ball.y < TABLE.ballRadius) {
    ball.y = TABLE.ballRadius;
    ball.vy = 0.4 * Math.abs(ball.vy);
  }
}

export function stepBall(ball, solids, dt, events) {
  const step = dt / SUBSTEPS;
  for (let i = 0; i < SUBSTEPS; i += 1) {
    ball.vy += TABLE.gravity * step;
    ball.x += ball.vx * step;
    ball.y += ball.vy * step;
    for (const segment of solids.segments) {
      if (segment.kind === 'oneway' && ball.vy <= 0) continue;
      collideSegment(ball, segment, events, null);
    }
    for (const circle of solids.circles) collideCircle(ball, circle, events);
    for (const flipper of solids.flippers) {
      collideSegment(ball, flipper.segment, events, flipper);
    }
    if (solids.gate) collideSegment(ball, solids.gate.segment, events, solids.gate);
    if (solids.beacon) {
      collideSegment(ball, solids.beacon.segment, events, solids.beacon);
    }
    clampToTable(ball);
  }
}
