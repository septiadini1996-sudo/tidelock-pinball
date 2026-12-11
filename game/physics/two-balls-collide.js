// Two live balls in multiball: separate the overlap and swap
// the normal component of velocity, equal masses.
import { TABLE } from '../table.js';

export function collideBalls(a, b) {
  let nx = b.x - a.x;
  let ny = b.y - a.y;
  const distance = Math.hypot(nx, ny);
  const diameter = 2 * TABLE.ballRadius;
  if (distance >= diameter || distance === 0) return;
  nx /= distance;
  ny /= distance;
  const push = (diameter - distance) / 2;
  a.x -= nx * push;
  a.y -= ny * push;
  b.x += nx * push;
  b.y += ny * push;
  const aNormal = a.vx * nx + a.vy * ny;
  const bNormal = b.vx * nx + b.vy * ny;
  if (aNormal - bNormal > 0) {
    const delta = bNormal - aNormal;
    a.vx += delta * nx;
    a.vy += delta * ny;
    b.vx -= delta * nx;
    b.vy -= delta * ny;
  }
}
