import { INK } from '../ink/harbour-ink-palette.js';
import { project } from './project-table-to-screen.js';
export function drawWalls(g, segments) {
  g.lineCap = 'round';
  for (const s of segments) {
    const a = project(s.x1, s.y1);
    const b = project(s.x2, s.y2);
    const sling = s.kind === 'slingL' || s.kind === 'slingR';
    const lift = 7 + 7 * a.s;
    const passes = [
      [13 * a.s + 4, 'rgba(0,0,10,0.5)', 9],
      [10 * a.s + 3, sling ? '#7a1e00' : '#5a3a10', lift * 0.45],
      [7 * a.s + 2, sling ? INK.ember : '#c9962e', 0],
      [2.6 * a.s + 1, sling ? '#ffd9a0' : '#fff3cf', -lift * 0.32],
    ];
    for (const [width, colour, dy] of passes) {
      g.strokeStyle = colour;
      g.lineWidth = width;
      g.beginPath();
      g.moveTo(a.x, a.y + dy);
      g.lineTo(b.x, b.y + dy);
      g.stroke();
    }
    for (const p of [a, b]) {
      g.fillStyle = INK.gold;
      g.beginPath();
      g.arc(p.x, p.y - lift * 0.32, 2.6 * a.s + 1.4, 0, Math.PI * 2);
      g.fill();
    }
  }
}
