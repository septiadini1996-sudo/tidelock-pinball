import { GATE } from '../table.js';
import { updateGate } from './furnace-gate-swing.js';
import { updateBeacon } from './harbour-beacon-rotation.js';
import { chargePlunger } from './plunger-charge-and-power.js';
export function createDevices() {
  const devices = {
    gate: { angle: GATE.closedAngle, target: GATE.closedAngle, omega: 0, segment: null, open: false },
    beacon: { angle: .8, segment: null }, plunger: { charge: 0, charging: false },
    bumperFlash: { bumperA: 0, bumperB: 0, bumperC: 0 },
    targetFlash: { targetA: 0, targetB: 0 }, kickbackArmed: true, kickbackUses: 1, shake: 0,
  };
  updateGate(devices.gate, 0); updateBeacon(devices.beacon, 0);
  return devices;
}
function decayFlashes(flashes, dt) {
  for (const key of Object.keys(flashes)) flashes[key] = Math.max(0, flashes[key] - 3.2 * dt);
}
export function updateDevices(d, dt) {
  updateGate(d.gate, dt); updateBeacon(d.beacon, dt);
  decayFlashes(d.bumperFlash, dt); decayFlashes(d.targetFlash, dt);
  chargePlunger(d.plunger, dt); d.shake = Math.max(0, d.shake - 26 * dt);
}
