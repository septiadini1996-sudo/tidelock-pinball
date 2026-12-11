import { drawBackdrop } from './table/draw-the-harbour-backdrop.js';
import { drawFloor } from './table/draw-the-indigo-table-floor.js';
import { drawWalls } from './table/draw-table-walls-and-rails.js';
import { drawCircles } from './table/draw-bumpers-posts-and-targets.js';
import { drawRamp } from './table/draw-the-ferry-ramp.js';
import { drawMedallions } from './table/draw-compass-and-anchor-medallions.js';
import { drawLaneLamps } from './table/draw-lane-lamps-and-letters.js';
import { drawGate } from './table/draw-the-furnace-gate.js';
import { drawFlippers } from './table/draw-flippers-and-plunger.js';
import { drawBalls } from './table/draw-every-live-ball.js';
import { drawCrew } from './hud/draw-the-quay-crew.js';
import { drawSensorLamps } from './table/draw-sensor-lamps-on-table.js';
import { drawBeacon, drawSpinner } from './table/draw-spinner-and-beacon.js';
import { drawAim } from './aim/aim-line-from-ball-to-the-lit-target.js';
import { drawQuayToys } from './table/draw-reacting-quay-toys.js';
import { drawWarmLight } from './depth/warm-lantern-light-and-vignette.js';
import { drawGoldTrim } from './depth/gold-trim-and-lantern-reflections.js';
import { drawCabinet, drawCabinetFront, drawSpotlights }
  from './depth/draw-the-cabinet-in-deep-3d.js';
export function drawTable(g, world, w, h) {
  const rules = world.rules;
  drawBackdrop(g, w, h);
  drawCabinet(g);
  drawFloor(g, rules.tide);
  drawMedallions(g);
  drawRamp(g, world.rampActive);
  drawWalls(g, world.table.segments);
  drawLaneLamps(g, rules.letters);
  drawSensorLamps(g, world.table.sensors);
  drawSpinner(g, world.spinnerAngle);
  drawBeacon(g, world.devices.beacon);
  drawCircles(g, world.table.circles, world.devices.bumperFlash);
  drawGate(g, world.devices.gate, rules.tide >= 100);
  drawQuayToys(g, rules);
  drawFlippers(g, world.flippers, world.devices.plunger);
  if (w >= 1280) { drawWarmLight(g, w, h); drawGoldTrim(g, w, h); }
  drawSpotlights(g, w);
  drawAim(g, world);
  drawBalls(g, world.balls);
  drawCabinetFront(g);
  if (w >= 1280 && world.screen === 'play') {
    drawCrew(g, rules.lastFerry.phase === 'boarding');
  }
}
