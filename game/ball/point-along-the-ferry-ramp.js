// A point at arc distance along the ferry ramp path, with the
// direction of travel for the exit velocity.
import { RAMP_PATH } from '../table.js';

export function rampLength() {
  let total = 0;
  for (let i = 0; i < RAMP_PATH.length - 1; i += 1) {
    total += Math.hypot(
      RAMP_PATH[i + 1].x - RAMP_PATH[i].x,
      RAMP_PATH[i + 1].y - RAMP_PATH[i].y,
    );
  }
  return total;
}

export function rampPointAt(distance) {
  let walked = 0;
  for (let i = 0; i < RAMP_PATH.length - 1; i += 1) {
    const from = RAMP_PATH[i];
    const to = RAMP_PATH[i + 1];
    const span = Math.hypot(to.x - from.x, to.y - from.y);
    if (distance <= walked + span || i === RAMP_PATH.length - 2) {
      const t = span === 0 ? 0 : Math.max(0, Math.min(1, (distance - walked) / span));
      return {
        x: from.x + (to.x - from.x) * t,
        y: from.y + (to.y - from.y) * t,
        done: distance >= walked + span,
        dx: (to.x - from.x) / span,
        dy: (to.y - from.y) / span,
      };
    }
    walked += span;
  }
  const last = RAMP_PATH[RAMP_PATH.length - 1];
  return { x: last.x, y: last.y, done: true, dx: 0, dy: 1 };
}
