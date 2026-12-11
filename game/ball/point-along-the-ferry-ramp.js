import { RAMP_PATH } from '../table.js';
const spanOf = (i) => Math.hypot(RAMP_PATH[i + 1].x - RAMP_PATH[i].x,
  RAMP_PATH[i + 1].y - RAMP_PATH[i].y);
export function rampLength() {
  let total = 0;
  for (let i = 0; i < RAMP_PATH.length - 1; i += 1) total += spanOf(i);
  return total;
}
export function rampPointAt(distance) {
  let walked = 0;
  for (let i = 0; i < RAMP_PATH.length - 1; i += 1) {
    const span = spanOf(i); const a = RAMP_PATH[i]; const b = RAMP_PATH[i + 1];
    if (distance <= walked + span || i === RAMP_PATH.length - 2) {
      const t = span ? Math.max(0, Math.min(1, (distance - walked) / span)) : 0;
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t,
        done: distance >= walked + span, dx: (b.x - a.x) / span, dy: (b.y - a.y) / span };
    }
    walked += span;
  }
  const last = RAMP_PATH[RAMP_PATH.length - 1];
  return { x: last.x, y: last.y, done: true, dx: 0, dy: 1 };
}
