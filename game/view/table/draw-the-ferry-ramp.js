import { INK } from '../ink/harbour-ink-palette.js';
import { project } from './project-table-to-screen.js';
import { RAMP_PATH } from '../../table.js';
export function drawRamp(g, active) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const pts = RAMP_PATH.map((pt, i) => {
    const p = project(pt.x, pt.y);
    const lift = Math.sin((i / (RAMP_PATH.length - 1)) * Math.PI) * 34;
    return { x: p.x, y: p.y - lift, base: p.y };
  });
  const trace = (dy) => {
    g.beginPath();
    pts.forEach((p, i) => {
      if (i === 0) g.moveTo(p.x, p.y + dy);
      else g.lineTo(p.x, p.y + dy);
    });
    g.stroke();
  };
  g.strokeStyle = 'rgba(0,0,10,0.45)';
  g.lineWidth = 24;
  g.beginPath();
  pts.forEach((p, i) => {
    if (i === 0) g.moveTo(p.x + 6, p.base + 10);
    else g.lineTo(p.x + 6, p.base + 10);
  });
  g.stroke();
  for (const [width, colour] of [[23, '#8a3c00'], [16, active ? '#ffb347' : INK.ember], [6, '#ffe9b0']]) {
    g.strokeStyle = colour;
    g.lineWidth = width;
    trace(0);
  }
  g.strokeStyle = 'rgba(255,243,207,0.85)';
  g.lineWidth = 2.4;
  trace(-11);
  trace(11);
  pts.forEach((p, i) => {
    if (i % 2) return;
    g.fillStyle = i % 4 ? INK.gold : INK.tide;
    g.beginPath();
    g.arc(p.x, p.y, 3.4, 0, Math.PI * 2);
    g.fill();
  });
}
export function rampPoint(t) {
  const n = RAMP_PATH.length - 1;
  const i = Math.min(n - 1, Math.floor(t * n));
  const f = t * n - i;
  const a = RAMP_PATH[i];
  const b = RAMP_PATH[i + 1];
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}
