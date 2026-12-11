import { INK } from '../ink/harbour-ink-palette.js';
import { project } from './project-table-to-screen.js';
function bat(g, pivot, tip, width, colour, dy) {
  g.strokeStyle = colour; g.lineWidth = width; g.lineCap = 'round'; g.beginPath();
  g.moveTo(pivot.x, pivot.y + dy); g.lineTo(tip.x, tip.y + dy); g.stroke();
}
function flipper(g, f) {
  const pivot = project(f.pivot.x, f.pivot.y);
  const tip = project(f.segment.x2, f.segment.y2);
  for (const [width, colour, dy] of [[40, 'rgba(0,0,10,.6)', 17], [34, '#3a0d00', 10],
    [28, '#8a2c00', 4], [24, INK.ember, -2], [10, '#ffb347', -8], [3.5, '#fff3cf', -11]]) {
    bat(g, pivot, tip, width, colour, dy);
  }
  for (const [dy, r, colour] of [[5, 14, '#5a3410'], [0, 12, '#7a4a1e'], [-4, 10, '#fff3cf']]) {
    g.fillStyle = colour; g.beginPath(); g.arc(pivot.x, pivot.y + dy, r, 0, Math.PI * 2); g.fill();
  }
}
export function drawFlippers(g, flippers, plunger) {
  flipper(g, flippers.left); flipper(g, flippers.right);
  const lane = project(672, 1108);
  const charge = plunger && plunger.charging ? plunger.charge : 0;
  for (const [dx, dy, fill] of [[-9, -38, 'rgba(0,0,10,.55)'], [-13, -46, '#123524']]) {
    g.fillStyle = fill; g.beginPath();
    g.roundRect(lane.x + dx, lane.y + dy + charge * 18, 26, 58, 8); g.fill();
  }
  g.strokeStyle = INK.gold; g.lineWidth = 3; g.stroke();
  g.fillStyle = INK.ember; g.beginPath();
  g.arc(lane.x, lane.y - 54 + charge * 18, 12, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffe9b0'; g.beginPath();
  g.arc(lane.x - 3, lane.y - 58 + charge * 18, 4, 0, Math.PI * 2); g.fill();
}
