// Painted medallions on the floor: compass rose and anchor.
import { INK } from '../ink/harbour-ink-palette.js';
import { project } from './project-table-to-screen.js';
export function drawMedallions(g) {
  const c = project(360, 905);
  const r = 92 * c.s;
  g.fillStyle = '#123524';
  g.beginPath();
  g.ellipse(c.x, c.y, r, r * 0.58, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = INK.gold;
  g.lineWidth = 4;
  g.stroke();
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    g.fillStyle = i % 2 ? '#c9962e' : '#2e6b4f';
    g.beginPath();
    g.moveTo(c.x, c.y);
    g.lineTo(c.x + Math.cos(a - 0.2) * r * 0.92, c.y + Math.sin(a - 0.2) * r * 0.54);
    g.lineTo(c.x + Math.cos(a + 0.2) * r * 0.92, c.y + Math.sin(a + 0.2) * r * 0.54);
    g.closePath();
    g.fill();
  }
  const a2 = project(520, 905);
  g.strokeStyle = INK.gold;
  g.lineWidth = 4;
  g.beginPath();
  g.ellipse(a2.x, a2.y, 34 * a2.s, 20 * a2.s, 0, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = INK.gold;
  g.font = `700 ${Math.round(30 * a2.s)}px Arial`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('⚓', a2.x, a2.y + 1);
}
