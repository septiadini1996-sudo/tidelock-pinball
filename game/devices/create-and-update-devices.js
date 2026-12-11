// Device assembly and per-step update: gate, beacon, bumper
// and target flashes, plunger charge and table shake decay.
import { GATE } from '../table.js';
import { updateGate } from './furnace-gate-swing.js';
import { updateBeacon } from './harbour-beacon-rotation.js';
import { chargePlunger } from './plunger-charge-and-power.js';

export function createDevices() {
  const devices = {
    gate: {
      angle: GATE.closedAngle, target: GATE.closedAngle,
      omega: 0, segment: null, open: false,
    },
    beacon: { angle: 0.8, segment: null },
    plunger: { charge: 0, charging: false },
    bumperFlash: { bumperA: 0, bumperB: 0, bumperC: 0 },
    targetFlash: { targetA: 0, targetB: 0 },
    kickbackArmed: true,
    kickbackUses: 1,
    shake: 0,
  };
  updateGate(devices.gate, 0);
  updateBeacon(devices.beacon, 0);
  return devices;
}

function decayFlashes(flashes, dt) {
  for (const key of Object.keys(flashes)) {
    flashes[key] = Math.max(0, flashes[key] - 3.2 * dt);
  }
}

export function updateDevices(devices, dt) {
  updateGate(devices.gate, dt);
  updateBeacon(devices.beacon, dt);
  decayFlashes(devices.bumperFlash, dt);
  decayFlashes(devices.targetFlash, dt);
  chargePlunger(devices.plunger, dt);
  devices.shake = Math.max(0, devices.shake - 26 * dt);
}
