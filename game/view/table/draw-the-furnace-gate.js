// The furnace gate swings open at full tide to pour the gold.
import { INK } from '../ink/harbour-ink-palette.js';
import { lamp } from '../ink/draw-a-glowing-lamp.js';
import { project } from './project-table-to-screen.js';
import { GATE } from '../../table.js';
export function drawGate(g, gate, open) {
  const pivot = project(GATE.pivot.x, GATE.pivot.y);
  const tip = project(
    GATE.pivot.x + Math.cos(gate.angle) * GATE.length,
    GATE.pivot.y + Math.sin(gate.angle) * GATE.length,
  );
  g.strokeStyle = open ? INK.emberHot : '#c9962e';
  g.lineWidth = 13;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(pivot.x, pivot.y - 14);
  g.lineTo(tip.x, tip.y - 14);
  g.stroke();
  g.strokeStyle = '#ffe9b0';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(pivot.x, pivot.y - 18);
  g.lineTo(tip.x, tip.y - 18);
  g.stroke();
  lamp(g, pivot.x, pivot.y - 16, 7, open ? INK.emberHot : INK.gold, 0.9);
  if (open) lamp(g, tip.x, tip.y - 16, 9, INK.ember, 1);
}
