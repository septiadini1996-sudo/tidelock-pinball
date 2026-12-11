// Propeller spinner and harbour beacon, turning as the ball passes.
import { INK } from '../ink/harbour-ink-palette.js';
import { lamp } from '../ink/draw-a-glowing-lamp.js';
import { project } from './project-table-to-screen.js';
export function drawSpinner(g, angle) {
  const p = project(74, 512);
  g.strokeStyle = INK.gold;
  g.lineWidth = 5;
  g.lineCap = 'round';
  for (let i = 0; i < 3; i += 1) {
    const a = angle + (i / 3) * Math.PI * 2;
    g.beginPath();
    g.moveTo(p.x, p.y);
    g.lineTo(p.x + Math.cos(a) * 24, p.y + Math.sin(a) * 15);
    g.stroke();
  }
  lamp(g, p.x, p.y, 5, INK.gold, 0.8);
}
export function drawBeacon(g, beacon) {
  const a = project(beacon.segment.x1, beacon.segment.y1);
  const b = project(beacon.segment.x2, beacon.segment.y2);
  g.strokeStyle = '#c9962e';
  g.lineWidth = 9;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(a.x, a.y);
  g.lineTo(b.x, b.y);
  g.stroke();
  lamp(g, (a.x + b.x) / 2, (a.y + b.y) / 2 - 8, 7, INK.tide, 0.95);
}
