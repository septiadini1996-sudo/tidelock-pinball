// Every physics wall drawn as a brass rail on the table.
import { INK } from '../ink/harbour-ink-palette.js';
import { project } from './project-table-to-screen.js';
export function drawWalls(g, segments) {
  for (const s of segments) {
    const a = project(s.x1, s.y1);
    const b = project(s.x2, s.y2);
    const sling = s.kind === 'slingL' || s.kind === 'slingR';
    g.strokeStyle = 'rgba(0,0,0,0.45)';
    g.lineWidth = 11 * a.s + 3;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(a.x, a.y + 5);
    g.lineTo(b.x, b.y + 5);
    g.stroke();
    g.strokeStyle = sling ? INK.ember : '#c9962e';
    g.lineWidth = 7 * a.s + 2;
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
    g.strokeStyle = sling ? '#ffd9a0' : '#ffe9b0';
    g.lineWidth = 2.4 * a.s + 1;
    g.beginPath();
    g.moveTo(a.x, a.y - 2);
    g.lineTo(b.x, b.y - 2);
    g.stroke();
  }
}
