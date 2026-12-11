import { INK } from '../ink/harbour-ink-palette.js';
import { project } from './project-table-to-screen.js';
export function drawWalls(g, segments) {
  g.lineCap = 'round';
  for (const s of segments) {
    const a = project(s.x1, s.y1); const b = project(s.x2, s.y2);
    const sling = s.kind === 'slingL' || s.kind === 'slingR';
    const lift = 11 + 11 * a.s;
    const passes = [
      [16 * a.s + 5, 'rgba(0,0,10,0.58)', 15],
      [13 * a.s + 4, 'rgba(0,0,10,0.35)', 9],
      [11 * a.s + 3, sling ? '#5a1400' : '#3d2608', lift * 0.55],
      [8 * a.s + 2, sling ? '#7a1e00' : '#7a5214', lift * 0.22],
      [6.4 * a.s + 2, sling ? INK.ember : '#c9962e', -lift * 0.18],
      [2.6 * a.s + 1, sling ? '#ffd9a0' : '#fff3cf', -lift * 0.48],
    ];
    for (const [width, colour, dy] of passes) {
      g.strokeStyle = colour; g.lineWidth = width;
      g.beginPath(); g.moveTo(a.x, a.y + dy); g.lineTo(b.x, b.y + dy); g.stroke();
    }
    for (const p of [a, b]) {
      g.fillStyle = 'rgba(0,0,10,0.55)';
      g.beginPath(); g.arc(p.x + 2, p.y - lift * 0.3, 3.4 * a.s + 1.8, 0, Math.PI * 2); g.fill();
      g.fillStyle = INK.gold;
      g.beginPath(); g.arc(p.x, p.y - lift * 0.48, 3.2 * a.s + 1.6, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff3cf';
      g.beginPath(); g.arc(p.x - 1, p.y - lift * 0.48 - 1, 1.2 * a.s + 0.6, 0, Math.PI * 2); g.fill();
    }
  }
}
