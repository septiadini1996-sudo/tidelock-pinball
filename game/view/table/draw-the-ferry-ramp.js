// The ferry ramp: an ember ribbon climbing the left of the table.
import { INK } from '../ink/harbour-ink-palette.js';
import { project } from './project-table-to-screen.js';
import { RAMP_PATH } from '../../table.js';
export function drawRamp(g, active) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [width, colour] of [[21, '#8a3c00'], [15, active ? '#ffb347' : INK.ember], [5, '#ffe9b0']]) {
    g.strokeStyle = colour;
    g.lineWidth = width;
    g.beginPath();
    RAMP_PATH.forEach((pt, i) => {
      const p = project(pt.x, pt.y);
      const lift = Math.sin((i / (RAMP_PATH.length - 1)) * Math.PI) * 34;
      if (i === 0) g.moveTo(p.x, p.y - lift);
      else g.lineTo(p.x, p.y - lift);
    });
    g.stroke();
  }
}
export function rampPoint(t) {
  const n = RAMP_PATH.length - 1;
  const i = Math.min(n - 1, Math.floor(t * n));
  const f = t * n - i;
  const a = RAMP_PATH[i];
  const b = RAMP_PATH[i + 1];
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}
