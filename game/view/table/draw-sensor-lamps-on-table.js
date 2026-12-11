// Sensor lamps: every named shot glows where the ball triggers it.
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
    lamp(g, p.x, p.y, 6 * p.s + 2, colour, 0.75);
  }
}
