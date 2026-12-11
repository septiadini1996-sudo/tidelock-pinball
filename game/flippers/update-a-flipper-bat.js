// Updating one flipper bat: swing toward rest or active angle,
// then publish the collision segment and surface velocity.
import { FLIPPER, makeFlipper } from './flipper-geometry-and-stroke.js';

export function updateFlipper(flipper, dt) {
  const target = flipper.pressed ? flipper.active : flipper.rest;
  const speed = flipper.pressed ? FLIPPER.upSpeed : FLIPPER.downSpeed;
  const move = Math.sign(target - flipper.angle) * speed * dt;
  const before = flipper.angle;
  if (Math.abs(target - flipper.angle) <= Math.abs(move)) flipper.angle = target;
  else flipper.angle += move;
  flipper.omega = dt > 0 ? (flipper.angle - before) / dt : 0;
  const tipX = flipper.pivot.x + FLIPPER.length * Math.cos(flipper.angle);
  const tipY = flipper.pivot.y + FLIPPER.length * Math.sin(flipper.angle);
  flipper.segment = {
    x1: flipper.pivot.x,
    y1: flipper.pivot.y,
    x2: tipX,
    y2: tipY,
    rest: 0.25,
    thick: FLIPPER.thick,
    kind: 'flipper',
  };
  flipper.vxAt = (x, y) => -flipper.omega * (y - flipper.pivot.y);
  flipper.vyAt = (x) => flipper.omega * (x - flipper.pivot.x);
  return flipper;
}

export function createFlippers() {
  const flippers = { left: makeFlipper(272, -1), right: makeFlipper(448, 1) };
  updateFlipper(flippers.left, 0);
  updateFlipper(flippers.right, 0);
  return flippers;
}
