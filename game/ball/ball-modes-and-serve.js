// Ball modes: plunge, play, ramp, locked, drained.
export const BALL_MODE = {
  PLUNGE: 'plunge',
  PLAY: 'play',
  RAMP: 'ramp',
  LOCKED: 'locked',
  GONE: 'gone',
};

export function createBall() {
  return { x: 672, y: 1108, vx: 0, vy: 0, mode: BALL_MODE.PLUNGE, rampT: 0, trail: [] };
}
