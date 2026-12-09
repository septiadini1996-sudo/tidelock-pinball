// Table devices with moving parts: the ferry gate (a paddle that physically
// swings at the gold lane's mouth), the plunger, bumper lamp flashes, and the
// HARBOUR WALL kickback in the left outlane. Rules live in rules.js; this file
// only moves the hardware.

import { BEACON, GATE } from './table.js';

export function createDevices() {
  const devices = {
    gate: {
      angle: GATE.closedAngle,
      target: GATE.closedAngle,
      omega: 0,
      segment: null,
      open: false,
    },
    // The harbour beacon: a boom rotating at constant speed on its hub
    // post, sweeping the fall zone left of the buoy cluster.
    beacon: { angle: 0.8, segment: null },
    plunger: { charge: 0, charging: false },
    bumperFlash: { bumperA: 0, bumperB: 0, bumperC: 0 },
    targetFlash: { targetA: 0, targetB: 0 },
    kickbackArmed: true,
    kickbackUses: 1, // LIGHT THE LAMP grants a second save this ball
    shake: 0, // nudge/tilt table shake, decays; renderer offsets by it
  };
  updateGate(devices.gate, 0); // build the segment so frame 1 can draw it
  updateBeacon(devices.beacon, 0);
  return devices;
}

function updateBeacon(beacon, dt) {
  beacon.angle += BEACON.omega * dt;
  const dx = BEACON.length * Math.cos(beacon.angle);
  const dy = BEACON.length * Math.sin(beacon.angle);
  beacon.segment = {
    x1: BEACON.x - dx, y1: BEACON.y - dy,
    x2: BEACON.x + dx, y2: BEACON.y + dy,
    rest: 0.35, thick: 5, kind: 'beacon',
  };
  beacon.vxAt = (x, y) => -BEACON.omega * (y - BEACON.y);
  beacon.vyAt = (x, y) => BEACON.omega * (x - BEACON.x);
}

function updateGate(gate, dt) {
  const dir = Math.sign(gate.target - gate.angle);
  const move = dir * GATE.swingSpeed * dt;
  const before = gate.angle;
  if (Math.abs(gate.target - gate.angle) <= Math.abs(move)) gate.angle = gate.target;
  else gate.angle += move;
  gate.omega = dt > 0 ? (gate.angle - before) / dt : 0;
  gate.open = Math.abs(gate.angle - GATE.openAngle) < 0.05;
  const tipX = GATE.pivot.x + GATE.length * Math.cos(gate.angle);
  const tipY = GATE.pivot.y + GATE.length * Math.sin(gate.angle);
  gate.segment = {
    x1: GATE.pivot.x, y1: GATE.pivot.y, x2: tipX, y2: tipY,
    rest: 0.3, thick: GATE.radius, kind: 'gate',
  };
  gate.vxAt = (x, y) => -gate.omega * (y - GATE.pivot.y);
  gate.vyAt = (x, y) => gate.omega * (x - GATE.pivot.x);
}

export function updateDevices(devices, dt) {
  updateGate(devices.gate, dt);
  updateBeacon(devices.beacon, dt);
  for (const id of Object.keys(devices.bumperFlash)) {
    devices.bumperFlash[id] = Math.max(0, devices.bumperFlash[id] - dt * 3.2);
  }
  for (const id of Object.keys(devices.targetFlash)) {
    devices.targetFlash[id] = Math.max(0, devices.targetFlash[id] - dt * 3.2);
  }
  if (devices.plunger.charging) {
    devices.plunger.charge = Math.min(1, devices.plunger.charge + dt * 0.85);
  }
  devices.shake = Math.max(0, devices.shake - dt * 26);
}

/** Launch the plunged ball: full charge sends it around the arch. */
export function plungerPower(charge) {
  return 1180 + charge * 780;
}
