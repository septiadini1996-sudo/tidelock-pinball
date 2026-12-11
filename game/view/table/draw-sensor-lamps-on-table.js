import { INK } from '../ink/harbour-ink-palette.js';
import { lamp } from '../ink/draw-a-glowing-lamp.js';
import { project } from './project-table-to-screen.js';
const COLOURS = {
  spinner: INK.gold, rampEntry: INK.ember, goldLane: INK.gold,
  lock: INK.tide, kickback: INK.good, inlaneL: INK.tide, inlaneR: INK.tide,
};
export function drawSensorLamps(g, sensors) {
  for (const sensor of sensors) {
    const colour = COLOURS[sensor.id];
    if (!colour) continue;
    const p = project(sensor.x, sensor.y);
    g.strokeStyle = colour;
    g.lineWidth = 2.4;
    g.beginPath();
    g.ellipse(p.x, p.y, 15 * p.s + 4, 9 * p.s + 3, 0, 0, Math.PI * 2);
    g.stroke();
    lamp(g, p.x, p.y, 7 * p.s + 2.5, colour, 0.9);
  }
}
