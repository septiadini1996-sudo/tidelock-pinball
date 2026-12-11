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
import { drawCabinet, drawCabinetFront, drawSpotlights } from './depth/draw-the-cabinet-in-deep-3d.js';
import { drawFloodline } from './table/draw-the-ember-floodline.js';
export function drawTable(g, w, width, h) {
  const r = w.rules;
  drawBackdrop(g, width, h); drawCabinet(g); drawFloor(g, r.tide); drawMedallions(g);
  drawRamp(g, w.rampActive); drawWalls(g, w.table.segments); drawLaneLamps(g, r.letters);
  drawSensorLamps(g, w.table.sensors); drawSpinner(g, w.spinnerAngle);
  drawBeacon(g, w.devices.beacon); drawCircles(g, w.table.circles, w.devices.bumperFlash);
  drawGate(g, w.devices.gate, r.tide >= 100); drawQuayToys(g, r);
  drawFloodline(g, r, w.balls);
  drawFlippers(g, w.flippers, w.devices.plunger);
  if (width >= 1280) { drawWarmLight(g, width, h); drawGoldTrim(g, width, h); }
  drawSpotlights(g, width); drawAim(g, w); drawBalls(g, w.balls); drawCabinetFront(g);
  if (width >= 1280 && w.screen === 'play') drawCrew(g, r.lastFerry.phase === 'boarding');
}
