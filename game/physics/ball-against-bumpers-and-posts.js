// Ball against circular solids: bumpers kick to a floor speed,
// wharf targets answer firmly, posts just bounce.
import { TABLE } from '../table.js';

export function collideCircle(ball, circle, events) {
  let nx = ball.x - circle.x;
  let ny = ball.y - circle.y;
  const distance = Math.hypot(nx, ny);
  const radius = TABLE.ballRadius + circle.r;
  if (distance >= radius || distance === 0) return;
  nx /= distance;
  ny /= distance;
  ball.x = circle.x + nx * radius;
  ball.y = circle.y + ny * radius;
  const approach = ball.vx * nx + ball.vy * ny;
  if (approach >= 0) return;
  const rest = circle.rest ?? 0.4;
  ball.vx -= (1 + rest) * approach * nx;
  ball.vy -= (1 + rest) * approach * ny;
  if (circle.kind === 'bumper' && events) {
    const speed = Math.max(Math.hypot(ball.vx, ball.vy), 540);
    ball.vx = nx * speed;
    ball.vy = ny * speed;
    events.push({ type: 'bumper', id: circle.id });
  }
  if (circle.kind === 'target' && events) {
    const speed = Math.max(Math.hypot(ball.vx, ball.vy), 400);
    ball.vx = nx * speed;
    ball.vy = ny * speed;
    events.push({ type: 'target', id: circle.id });
  }
}
