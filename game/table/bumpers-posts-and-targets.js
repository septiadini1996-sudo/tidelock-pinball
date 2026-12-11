const post = (id, x, y, r = 7) => ({ id, x, y, r, rest: 0.4, kind: 'post' });
export function tableCircles() {
  return [
    { id: 'bumperA', x: 216, y: 630, r: 27, rest: 0.9, kind: 'bumper' },
    { id: 'bumperB', x: 362, y: 586, r: 27, rest: 0.9, kind: 'bumper' },
    { id: 'bumperC', x: 298, y: 756, r: 27, rest: 0.9, kind: 'bumper' },
    post('postLane', 650, 444), post('postScoop', 148, 764, 8),
    post('postLock', 178, 830), post('bridgeA1', 461, 540),
    post('bridgeA2', 547, 540), post('bridgeB1', 461, 742),
    post('bridgeB2', 547, 742), post('beaconHub', 152, 618, 9),
    { id: 'targetA', x: 572, y: 648, r: 10, rest: 0.55, kind: 'target' },
    { id: 'targetB', x: 572, y: 724, r: 10, rest: 0.55, kind: 'target' },
  ];
}
