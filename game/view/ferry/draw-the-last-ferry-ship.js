// The last ferry at the quay: hull, lit cabins, funnel, lamps.
import { INK } from '../ink/harbour-ink-palette.js';
import { box } from '../ink/draw-a-filled-box.js';
import { lamp } from '../ink/draw-a-glowing-lamp.js';
import { figure } from '../ink/draw-a-quay-figure.js';
export function drawFerryShip(g, cx, cy, s = 1) {
  g.fillStyle = '#0d1b2a';
  g.beginPath();
  g.moveTo(cx - 230 * s, cy);
  g.lineTo(cx + 230 * s, cy);
  g.lineTo(cx + 185 * s, cy + 44 * s);
  g.lineTo(cx - 185 * s, cy + 44 * s);
  g.closePath();
  g.fill();
  box(g, cx - 230 * s, cy - 6 * s, 460 * s, 8 * s, INK.panelEdge);
  box(g, cx - 195 * s, cy - 58 * s, 390 * s, 52 * s, '#3a2410', INK.panelEdge, 2);
  for (let i = 0; i < 9; i += 1) {
    box(g, cx - 168 * s + i * 40 * s, cy - 46 * s, 24 * s, 30 * s,
      i % 3 === 1 ? '#2a1a08' : '#ffd98a');
  }
  box(g, cx + 92 * s, cy - 96 * s, 34 * s, 40 * s, '#1b2a3a', INK.ember, 2);
  g.fillStyle = 'rgba(220,225,235,0.5)';
  for (let i = 0; i < 3; i += 1) {
    g.beginPath();
    g.arc(cx + 122 * s + i * 26 * s, cy - 108 * s - i * 12 * s, (13 + i * 6) * s, 0, Math.PI * 2);
    g.fill();
  }
  figure(g, cx - 120 * s, cy - 52 * s, 0.62 * s, '#7a4a1e');
  for (let i = 0; i < 11; i += 1) {
    lamp(g, cx - 200 * s + i * 40 * s, cy + 16 * s, 3.4 * s, INK.gold, 0.7);
  }
}
