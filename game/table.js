// EMBERTIDE table: walls, arch, circles, sensors, named shots.
import { archSegments } from './table/top-arch-wall-segments.js';
import {
  laneDividers, outerWalls,
} from './table/outer-walls-and-lane-dividers.js';
import {
  diamondBanks, slingshotsAndGuides,
} from './table/diamond-targets-and-slingshots.js';
import { tableCircles } from './table/bumpers-posts-and-targets.js';
import { tableSensors } from './table/shot-sensors-on-the-table.js';

export { TABLE } from './table/table-dimensions-and-gravity.js';
export { BEACON, GATE, RAMP_PATH } from './table/ferry-ramp-path-and-gate.js';
export { LAMP_COUNT, NAMED_SHOTS, footerStrip } from './table/fourteen-named-shots.js';

export function buildTable() {
  return {
    segments: [
      ...outerWalls(),
      ...laneDividers(),
      ...diamondBanks(),
      ...slingshotsAndGuides(),
      ...archSegments(),
    ],
    circles: tableCircles(),
    sensors: tableSensors(),
  };
}
