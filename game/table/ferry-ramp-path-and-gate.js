// The ferry ramp path the ball rides when banking, the furnace
// gate pivot and swing, and the rotating harbour beacon.
export const RAMP_PATH = [
  { x: 120, y: 722 },
  { x: 72, y: 548 },
  { x: 86, y: 436 },
  { x: 174, y: 364 },
  { x: 334, y: 330 },
  { x: 512, y: 336 },
  { x: 592, y: 388 },
  { x: 604, y: 492 },
];

export const GATE = {
  pivot: { x: 458, y: 428 },
  length: 56,
  radius: 7,
  closedAngle: 0.96,
  openAngle: -1.15,
  swingSpeed: 6.5,
};

export const BEACON = { x: 152, y: 618, length: 34, omega: 1.05 };
