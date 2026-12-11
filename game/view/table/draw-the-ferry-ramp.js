import { INK } from '../ink/harbour-ink-palette.js';
import { project } from './project-table-to-screen.js';
import { RAMP_PATH } from '../../table.js';
export function drawRamp(g, active) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const pts = RAMP_PATH.map((pt, i) => {
    const p = project(pt.x, pt.y);
    const lift = Math.sin((i / (RAMP_PATH.length - 1)) * Math.PI) * 52;
    return { x: p.x, y: p.y - lift, base: p.y, lift };
  });
  const trace = (dy, dx = 0) => {
    g.beginPath();
    pts.forEach((p, i) => {
      if (i === 0) g.moveTo(p.x + dx, p.y + dy);
      else g.lineTo(p.x + dx, p.y + dy);
    });
    g.stroke();
  };
  g.strokeStyle = 'rgba(0,0,10,0.55)';
  g.lineWidth = 30;
  g.beginPath();
  pts.forEach((p, i) => {
    if (i === 0) g.moveTo(p.x + 14, p.base + 16);
    else g.lineTo(p.x + 14, p.base + 16);
  });
  g.stroke();
  for (let i = 1; i < pts.length - 1; i += 2) {
    const p = pts[i];
    g.strokeStyle = '#2a1408';
    g.lineWidth = 7;
    g.beginPath(); g.moveTo(p.x, p.y + 8); g.lineTo(p.x, p.base + 6); g.stroke();
    g.strokeStyle = INK.gold;
    g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(p.x - 3, p.y + 8); g.lineTo(p.x - 3, p.base + 6); g.stroke();
    g.fillStyle = '#160b04';
    g.beginPath(); g.ellipse(p.x, p.base + 7, 10, 4, 0, 0, Math.PI * 2); g.fill();
  }
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y + 13) : g.moveTo(p.x, p.y + 13)));
  [...pts].reverse().forEach((p) => g.lineTo(p.x, p.y - 2));
  g.closePath();
  g.fillStyle = '#6b2400';
  g.fill();
  for (const [width, colour] of [[25, '#8a3c00'], [17, active ? '#ffb347' : INK.ember],
    [7, '#ffe9b0']]) {
    g.strokeStyle = colour;
    g.lineWidth = width;
    trace(0);
  }
  g.strokeStyle = 'rgba(255,243,207,0.9)';
  g.lineWidth = 2.6;
  trace(-12);
  trace(12);
  pts.forEach((p, i) => {
    if (i % 2) return;
    g.fillStyle = i % 4 ? INK.gold : INK.tide;
    g.beginPath();
    g.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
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
