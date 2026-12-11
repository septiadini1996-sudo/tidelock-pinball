// Flipper geometry: one bat shape for both sides, mirrored.
// Stroke timing is derived from the same numbers the physics
// uses, so the dossier claim and the table agree.
export const FLIPPER = {
  length: 66,
  thick: 9,
  restAngle: 0.55,
  activeAngle: -0.52,
  upSpeed: 26,
  downSpeed: 11,
};

export function flipperStrokeMs() {
  const step = 1 / 60;
  const swing = Math.abs(FLIPPER.restAngle - FLIPPER.activeAngle);
  return Math.ceil(swing / (FLIPPER.upSpeed * step)) * step * 1000;
}

export function makeFlipper(pivotX, side) {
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
