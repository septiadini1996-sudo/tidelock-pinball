import { GATE } from '../table.js';
import { createBall, stepBalls } from '../ball.js';
import { updateFlipper } from '../flippers.js';
import { updateDevices } from '../devices.js';
export function attract(w, dt) {
  const r = w.rules;
  r.now += dt; r.tide = 52 + 18 * Math.sin(.5 * r.now);
  const lit = Math.floor(1.6 * r.now) % 4;
  r.letters = { T: lit === 0, I: lit === 1, D: lit === 2, E: lit === 3 };
  w.devices.gate.target = GATE.closedAngle; updateDevices(w.devices, dt);
  updateFlipper(w.flippers.left, dt); updateFlipper(w.flippers.right, dt);
  w.spinnerAngle += 1.5 * dt;
  const events = [];
  stepBalls(w.balls, { segments: w.table.segments, circles: w.table.circles,
    flippers: [w.flippers.left, w.flippers.right], gate: w.devices.gate,
    beacon: w.devices.beacon }, [], dt, events);
  for (const e of events) if (e.type === 'drain') {
    w.balls = w.balls.filter((b) => b !== e.ball); w.balls.push(createBall());
  }
}
