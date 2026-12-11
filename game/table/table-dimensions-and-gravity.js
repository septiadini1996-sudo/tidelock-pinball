// Table dimensions in playfield units: 720 wide, drain at the
// bottom, gravity tuned for a heavy harbour ball.
export const TABLE = {
  width: 720,
  height: 1174,
  ballRadius: 11,
  gravity: 1500,
  drainY: 1166,
};

export function wall(x1, y1, x2, y2, rest = 0.32, kind = 'wall') {
  return { x1, y1, x2, y2, rest, kind };
}
