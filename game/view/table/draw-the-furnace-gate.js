import { INK } from '../ink/harbour-ink-palette.js';
import { lamp } from '../ink/draw-a-glowing-lamp.js';
import { project } from './project-table-to-screen.js';
import { GATE } from '../../table.js';
export function drawGate(g, gate, open) {
  const pivot = project(GATE.pivot.x, GATE.pivot.y);
  const tip = project(GATE.pivot.x + Math.cos(gate.angle) * GATE.length,
    GATE.pivot.y + Math.sin(gate.angle) * GATE.length);
  const bar = (colour, width, dy) => {
    g.strokeStyle = colour; g.lineWidth = width; g.lineCap = 'round';
    g.beginPath(); g.moveTo(pivot.x, pivot.y + dy);
    g.lineTo(tip.x, tip.y + dy); g.stroke();
  };
  bar(open ? INK.emberHot : '#c9962e', 13, -14);
  bar('#ffe9b0', 4, -18);
  lamp(g, pivot.x, pivot.y - 16, 7, open ? INK.emberHot : INK.gold, 0.9);
  if (open) lamp(g, tip.x, tip.y - 16, 9, INK.ember, 1);
}
