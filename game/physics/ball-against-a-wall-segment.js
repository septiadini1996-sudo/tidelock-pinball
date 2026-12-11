// Ball against a wall segment, including moving surfaces:
// flippers, gate and beacon pass their surface velocity so the
// bounce carries the bat's energy into the ball.
import { TABLE } from '../table.js';
import { closestPoint } from './closest-point-on-a-segment.js';

export function collideSegment(ball, segment, events, surface) {
  const near = closestPoint(ball.x, ball.y, segment);
  let nx = ball.x - near.x;
  let ny = ball.y - near.y;
  const distance = Math.hypot(nx, ny);
  const radius = TABLE.ballRadius + (segment.thick ?? 0);
  if (distance >= radius || distance === 0) return;
  nx /= distance;
  ny /= distance;
  ball.x = near.x + nx * radius;
  ball.y = near.y + ny * radius;
  const surfaceVx = surface ? surface.vxAt(near.x, near.y) : 0;
  const surfaceVy = surface ? surface.vyAt(near.x, near.y) : 0;
  const approach = (ball.vx - surfaceVx) * nx + (ball.vy - surfaceVy) * ny;
  if (approach < 0) {
    const impulse = -(1 + (segment.rest ?? 0.32)) * approach;
    ball.vx += impulse * nx;
    ball.vy += impulse * ny;
    if (surface) {
      const ballNormal = ball.vx * nx + ball.vy * ny;
      const surfaceNormal = surfaceVx * nx + surfaceVy * ny;
      if (surfaceNormal > ballNormal) {
        ball.vx += (surfaceNormal - ballNormal) * nx;
        ball.vy += (surfaceNormal - ballNormal) * ny;
      }
    }
    if (events && segment.kind && segment.kind !== 'wall') {
      events.push({ type: segment.kind, nx, ny });
    }
  }
}
