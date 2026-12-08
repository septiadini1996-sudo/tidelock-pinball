// The two flippers: paddles on pivots that snap up while their key is held and
// fall back when released. A flipper exposes its live segment plus the surface
// velocity at any point, which physics.js uses to launch the ball.

export const FLIPPER = {
  length: 66,
  thick: 9,
  restAngle: 0.55, // radians below horizontal, pointing at the drain
  activeAngle: -0.52,
  upSpeed: 26, // rad/s: the snap
  downSpeed: 11,
};

function makeFlipper(pivotX, side) {
  // side: -1 left (points right), +1 right (points left, angles mirrored).
  const rest = side < 0 ? FLIPPER.restAngle : Math.PI - FLIPPER.restAngle;
  return {
    side,
    pivot: { x: pivotX, y: 1096 },
    angle: rest,
    rest,
    active: side < 0 ? FLIPPER.activeAngle : Math.PI - FLIPPER.activeAngle,
    omega: 0,
    pressed: false,
  };
}

/** Time for a flipper to travel rest -> active, quantised to whole 1/60 s
 * steps exactly as the simulation moves it; the selftest re-measures it by
 * simulation and the two must agree to the millisecond. */
export function flipperStrokeMs() {
  const step = 1 / 60;
  const travel = Math.abs(FLIPPER.restAngle - FLIPPER.activeAngle);
  return Math.ceil(travel / (FLIPPER.upSpeed * step)) * step * 1000;
}

export function createFlippers() {
  const pair = { left: makeFlipper(272, -1), right: makeFlipper(448, 1) };
  updateFlipper(pair.left, 0); // build segments so frame 1 can draw them
  updateFlipper(pair.right, 0);
  return pair;
}

export function updateFlipper(f, dt) {
  const target = f.pressed ? f.active : f.rest;
  const dir = Math.sign(target - f.angle);
  const speed = f.pressed ? FLIPPER.upSpeed : FLIPPER.downSpeed;
  const move = dir * speed * dt;
  const before = f.angle;
  if (Math.abs(target - f.angle) <= Math.abs(move)) f.angle = target;
  else f.angle += move;
  f.omega = dt > 0 ? (f.angle - before) / dt : 0;
  const tipX = f.pivot.x + FLIPPER.length * Math.cos(f.angle);
  const tipY = f.pivot.y + FLIPPER.length * Math.sin(f.angle);
  f.segment = {
    x1: f.pivot.x, y1: f.pivot.y, x2: tipX, y2: tipY,
    rest: 0.25, thick: FLIPPER.thick, kind: 'flipper',
  };
  f.vxAt = (x, y) => -f.omega * (y - f.pivot.y);
  f.vyAt = (x, y) => f.omega * (x - f.pivot.x);
  return f;
}
