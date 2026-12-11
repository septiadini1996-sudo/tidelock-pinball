import { INK } from '../ink/harbour-ink-palette.js';
import { project } from './project-table-to-screen.js';
function bat(g, pivot, tip, width, colour, dy) {
  g.strokeStyle = colour;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(pivot.x, pivot.y + dy);
  g.lineTo(tip.x, tip.y + dy);
  g.stroke();
}
function flipper(g, f) {
  const pivot = project(f.pivot.x, f.pivot.y);
  const tip = project(f.segment.x2, f.segment.y2);
  bat(g, pivot, tip, 36, 'rgba(0,0,10,0.55)', 13);
  bat(g, pivot, tip, 31, '#5a1400', 7);
  bat(g, pivot, tip, 25, INK.ember, 0);
  bat(g, pivot, tip, 9, '#ffb347', -6);
  bat(g, pivot, tip, 3.5, '#fff3cf', -9);
  g.fillStyle = '#7a4a1e';
  g.beginPath(); g.arc(pivot.x, pivot.y + 3, 13, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff3cf';
  g.beginPath(); g.arc(pivot.x, pivot.y - 3, 10, 0, Math.PI * 2); g.fill();
}
export function drawFlippers(g, flippers, plunger) {
  flipper(g, flippers.left);
  flipper(g, flippers.right);
  const lane = project(672, 1108);
  const charge = plunger && plunger.charging ? plunger.charge : 0;
  g.fillStyle = 'rgba(0,0,10,0.5)';
  g.beginPath();
  g.roundRect(lane.x - 9, lane.y - 38 + charge * 18, 26, 58, 8);
  g.fill();
  g.fillStyle = '#123524';
  g.beginPath();
  g.roundRect(lane.x - 13, lane.y - 46 + charge * 18, 26, 58, 8);
  g.fill();
  g.strokeStyle = INK.gold;
  g.lineWidth = 3;
  g.stroke();
  g.fillStyle = INK.ember;
  g.beginPath();
  g.arc(lane.x, lane.y - 54 + charge * 18, 12, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#ffe9b0';
  g.beginPath();
  g.arc(lane.x - 3, lane.y - 58 + charge * 18, 4, 0, Math.PI * 2);
  g.fill();
}
