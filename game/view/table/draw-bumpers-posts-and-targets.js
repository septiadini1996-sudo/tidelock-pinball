import { INK } from '../ink/harbour-ink-palette.js';
import { lamp } from '../ink/draw-a-glowing-lamp.js';
import { project } from './project-table-to-screen.js';
export function drawCircles(g, circles, flash) {
  for (const c of circles) {
    const p = project(c.x, c.y);
    const r = c.r * p.s * 1.28;
    if (c.kind === 'bumper') {
      const hot = (flash && flash[c.id]) || 0;
      const cap = c.id === 'bumperB' ? INK.tide : INK.ember;
      lamp(g, p.x, p.y, r * 0.55, cap, 0.4);
      g.fillStyle = '#2a0a6e';
      g.beginPath();
      g.ellipse(p.x, p.y + r * 0.38, r * 1.22, r * 0.56, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = INK.gold;
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(p.x, p.y + r * 0.3, r * 1.14, r * 0.52, 0, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = hot > 0.2 ? '#ffffff' : cap;
      g.beginPath();
      g.ellipse(p.x, p.y, r, r * 0.62, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffe9b0';
      g.beginPath();
      g.ellipse(p.x, p.y - r * 0.24, r * 0.62, r * 0.36, 0, 0, Math.PI * 2);
      g.fill();
      lamp(g, p.x, p.y - r * 0.3, r * 0.16, cap, 0.8);
    } else if (c.kind === 'target') {
      g.fillStyle = c.id === 'targetA' ? INK.bad : INK.tide;
      g.beginPath();
      g.roundRect(p.x - r * 0.8, p.y - r * 1.5, r * 1.6, r * 2.1, 4);
      g.fill();
      g.strokeStyle = INK.cream;
      g.lineWidth = 2;
      g.stroke();
    } else {
      g.fillStyle = '#c9962e';
      g.beginPath();
      g.ellipse(p.x, p.y, r * 1.3, r * 0.85, 0, 0, Math.PI * 2);
      g.fill();
      lamp(g, p.x, p.y - 2, r * 0.42, INK.gold, 0.55);
    }
  }
}
