import { INK } from '../ink/harbour-ink-palette.js';
import { lamp } from '../ink/draw-a-glowing-lamp.js';
import { project } from './project-table-to-screen.js';
function ellipse(g, x, y, rx, ry, fill, stroke) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 3; g.stroke(); }
}
export function drawCircles(g, circles, flash) {
  for (const c of circles) {
    const p = project(c.x, c.y);
    const r = c.r * p.s * 1.28;
    if (c.kind === 'bumper') {
      const hot = (flash && flash[c.id]) || 0;
      const cap = c.id === 'bumperB' ? INK.tide : INK.ember;
      lamp(g, p.x, p.y, r * 0.7, cap, 0.45);
      ellipse(g, p.x + 6, p.y + r * 0.72, r * 1.3, r * 0.42, 'rgba(0,0,10,0.5)');
      const body = g.createLinearGradient(p.x - r, 0, p.x + r, 0);
      body.addColorStop(0, '#160b38'); body.addColorStop(0.35, cap);
      body.addColorStop(0.62, '#ffe9b0'); body.addColorStop(1, '#2a0a6e');
      g.beginPath();
      g.moveTo(p.x - r * 1.08, p.y - r * 0.28);
      g.lineTo(p.x - r * 1.18, p.y + r * 0.42);
      g.ellipse(p.x, p.y + r * 0.42, r * 1.18, r * 0.5, 0, Math.PI, 0, true);
      g.lineTo(p.x + r * 1.08, p.y - r * 0.28);
      g.closePath();
      g.fillStyle = body;
      g.fill();
      ellipse(g, p.x, p.y + r * 0.42, r * 1.18, r * 0.5, null, INK.gold);
      ellipse(g, p.x, p.y - r * 0.3, r * 1.08, r * 0.58,
        hot > 0.2 ? '#ffffff' : cap, INK.cream);
      ellipse(g, p.x, p.y - r * 0.52, r * 0.66, r * 0.38, '#ffe9b0');
      lamp(g, p.x, p.y - r * 0.58, r * 0.18, cap, 0.9);
    } else if (c.kind === 'target') {
      g.fillStyle = 'rgba(0,0,10,0.45)';
      g.beginPath();
      g.roundRect(p.x - r * 0.72, p.y - r * 1.34, r * 1.6, r * 2.1, 4);
      g.fill();
      g.fillStyle = c.id === 'targetA' ? INK.bad : INK.tide;
      g.beginPath();
      g.roundRect(p.x - r * 0.8, p.y - r * 1.62, r * 1.6, r * 2.1, 4);
      g.fill();
      g.strokeStyle = INK.cream;
      g.lineWidth = 2;
      g.stroke();
    } else {
      ellipse(g, p.x + 3, p.y + r * 0.55, r * 1.25, r * 0.5, 'rgba(0,0,10,0.45)');
      ellipse(g, p.x, p.y, r * 1.3, r * 0.85, '#c9962e', INK.cream);
      ellipse(g, p.x, p.y - r * 0.28, r * 0.82, r * 0.48, '#ffe9b0');
      lamp(g, p.x, p.y - r * 0.34, r * 0.42, INK.gold, 0.6);
    }
  }
}
