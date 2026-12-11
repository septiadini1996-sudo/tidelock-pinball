// Attract mode behind the cover: tide breathing, letters cycling.
import { GATE } from '../table.js';
import { createBall, stepBalls } from '../ball.js';
import { updateFlipper } from '../flippers.js';
import { updateDevices } from '../devices.js';
export function attract(world, dt) {
  const rules = world.rules;
  rules.now += dt;
  rules.tide = 52 + 18 * Math.sin(0.5 * rules.now);
  const lit = Math.floor(1.6 * rules.now) % 4;
  rules.letters = { T: lit === 0, I: lit === 1, D: lit === 2, E: lit === 3 };
  world.devices.gate.target = GATE.closedAngle;
  updateDevices(world.devices, dt);
  updateFlipper(world.flippers.left, dt);
  updateFlipper(world.flippers.right, dt);
  world.spinnerAngle += 1.5 * dt;
  const events = [];
  stepBalls(world.balls, {
    segments: world.table.segments,
    circles: world.table.circles,
    flippers: [world.flippers.left, world.flippers.right],
    gate: world.devices.gate,
    beacon: world.devices.beacon,
  }, [], dt, events);
  for (const event of events) {
    if (event.type === 'drain') {
      world.balls = world.balls.filter((b) => b !== event.ball);
      world.balls.push(createBall());
    }
  }
}
