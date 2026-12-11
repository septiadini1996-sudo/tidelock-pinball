// Ember flippers at the drain and the plunger in its lane.
import { INK } from '../ink/harbour-ink-palette.js';
import { project } from './project-table-to-screen.js';
function flipper(g, f) {
  const pivot = project(f.pivot.x, f.pivot.y);
  const tip = project(f.segment.x2, f.segment.y2);
  g.strokeStyle = '#7a1e00';
  g.lineWidth = 30;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(pivot.x, pivot.y + 5);
  g.lineTo(tip.x, tip.y + 5);
  g.stroke();
  g.strokeStyle = INK.ember;
  g.lineWidth = 24;
  g.beginPath();
  g.moveTo(pivot.x, pivot.y);
  g.lineTo(tip.x, tip.y);
  g.stroke();
  g.strokeStyle = '#ffe9b0';
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(pivot.x, pivot.y - 4);
  g.lineTo(tip.x, tip.y - 4);
  g.stroke();
  g.fillStyle = '#fff3cf';
  g.beginPath();
  g.arc(pivot.x, pivot.y, 10, 0, Math.PI * 2);
  g.fill();
}
export function drawFlippers(g, flippers, plunger) {
  flipper(g, flippers.left);
  flipper(g, flippers.right);
  const lane = project(672, 1108);
  const charge = plunger && plunger.charging ? plunger.charge : 0;
  g.fillStyle = '#123524';
  g.beginPath();
  g.roundRect(lane.x - 13, lane.y - 46 + charge * 18, 26, 58, 8);
  g.fill();
  g.strokeStyle = INK.gold;
  g.lineWidth = 3;
  g.stroke();
  g.fillStyle = INK.ember;
  g.beginPath();
  g.arc(lane.x, lane.y - 52 + charge * 18, 11, 0, Math.PI * 2);
  g.fill();
}
