// The harbour beacon rotates steadily, sweeping its bar across
// the left lanes and knocking balls toward the bumpers.
import { BEACON } from '../table.js';

export function updateBeacon(beacon, dt) {
  beacon.angle += BEACON.omega * dt;
  const dx = BEACON.length * Math.cos(beacon.angle);
  const dy = BEACON.length * Math.sin(beacon.angle);
  beacon.segment = {
    x1: BEACON.x - dx, y1: BEACON.y - dy,
    x2: BEACON.x + dx, y2: BEACON.y + dy,
    rest: 0.35, thick: 5, kind: 'beacon',
  };
  beacon.vxAt = (x, y) => -BEACON.omega * (y - BEACON.y);
  beacon.vyAt = (x) => BEACON.omega * (x - BEACON.x);
}
