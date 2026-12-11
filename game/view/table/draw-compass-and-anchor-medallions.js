import { INK } from '../ink/harbour-ink-palette.js';
import { project } from './project-table-to-screen.js';
export function drawMedallions(g) {
  const c = project(360, 905), r = 92 * c.s;
  g.fillStyle = '#123524'; g.beginPath();
  g.ellipse(c.x, c.y, r, r * .58, 0, 0, 7); g.fill();
  g.strokeStyle = INK.gold; g.lineWidth = 4; g.stroke();
  for (let i = 0; i < 8; i += 1) {
    const a = i / 8 * 7;
    g.fillStyle = i % 2 ? '#c9962e' : '#2e6b4f'; g.beginPath();
    g.moveTo(c.x, c.y);
    g.lineTo(c.x + Math.cos(a - .2) * r * .92, c.y + Math.sin(a - .2) * r * .54);
    g.lineTo(c.x + Math.cos(a + .2) * r * .92, c.y + Math.sin(a + .2) * r * .54);
    g.closePath(); g.fill();
  }
  const a = project(520, 905);
  g.strokeStyle = INK.gold; g.beginPath();
  g.ellipse(a.x, a.y, 34 * a.s, 20 * a.s, 0, 0, 7); g.stroke();
}
