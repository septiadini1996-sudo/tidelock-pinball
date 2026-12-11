// A fresh world: table, devices, flippers, rules and no balls yet.
import { buildTable } from '../table.js';
import { createFlippers } from '../flippers.js';
import { createDevices } from '../devices.js';
import { createRules, onServe } from '../rules.js';
import { createBall } from '../ball.js';
import { SCREEN } from '../render.js';
import { loadMeta } from './remember-best-board-and-meta.js';
export function makeWorld(best, meta = loadMeta()) {
  return {
    rules: createRules(best, meta),
    table: buildTable(),
    devices: createDevices(),
    flippers: createFlippers(),
    balls: [],
    screen: SCREEN.COVER,
    manifestOpen: false,
    spinnerAngle: 0,
    rampActive: false,
    overlay: null,
    overlayUntil: -1,
    pendingServe: false,
    pendingOrders: false,
    ordersPending: false,
    paused: false,
  };
}
export function serveBall(world) {
  world.balls = world.balls.filter((ball) => ball.mode === 'locked');
  world.balls.push(createBall());
  onServe(world.rules);
  world.pendingServe = false;
}
