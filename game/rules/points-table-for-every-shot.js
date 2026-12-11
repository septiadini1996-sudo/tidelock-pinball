// Base points for every shot, before the tide tier multiplier.
// The furnace jackpot is fifty thousand into the hold.
export const POINTS = {
  bumper: 100,
  sling: 50,
  laneNew: 250,
  laneLit: 100,
  tideWord: 2500,
  spinnerPass: 60,
  ramp: 1000,
  lock: 500,
  goldLane: 300,
  jackpot: 50000,
  inlane: 150,
  skillShot: 5000,
  target: 200,
  beacon: 40,
};

export const BALL_SAVE = 8;

export function fmtPoints(value) {
  return Math.round(value).toLocaleString('en-US');
}
