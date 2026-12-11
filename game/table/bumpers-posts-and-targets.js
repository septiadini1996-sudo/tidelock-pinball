// Circular solids: three buoy bumpers, guide posts, the beacon
// hub and the two wharf targets.
export function tableCircles() {
  return [
    { id: 'bumperA', x: 216, y: 630, r: 27, rest: 0.9, kind: 'bumper' },
    { id: 'bumperB', x: 362, y: 586, r: 27, rest: 0.9, kind: 'bumper' },
    { id: 'bumperC', x: 298, y: 756, r: 27, rest: 0.9, kind: 'bumper' },
    { id: 'postLane', x: 650, y: 444, r: 7, rest: 0.4, kind: 'post' },
    { id: 'postScoop', x: 148, y: 764, r: 8, rest: 0.4, kind: 'post' },
    { id: 'postLock', x: 178, y: 830, r: 7, rest: 0.4, kind: 'post' },
    { id: 'bridgeA1', x: 461, y: 540, r: 7, rest: 0.4, kind: 'post' },
    { id: 'bridgeA2', x: 547, y: 540, r: 7, rest: 0.4, kind: 'post' },
    { id: 'bridgeB1', x: 461, y: 742, r: 7, rest: 0.4, kind: 'post' },
    { id: 'bridgeB2', x: 547, y: 742, r: 7, rest: 0.4, kind: 'post' },
    { id: 'beaconHub', x: 152, y: 618, r: 9, rest: 0.4, kind: 'post' },
    { id: 'targetA', x: 572, y: 648, r: 10, rest: 0.55, kind: 'target' },
    { id: 'targetB', x: 572, y: 724, r: 10, rest: 0.55, kind: 'target' },
  ];
}
