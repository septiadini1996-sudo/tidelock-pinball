// Ball modes: plunging up the lane, live on the table, riding
// the ferry ramp, locked for multiball, or gone down the drain.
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
