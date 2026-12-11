// Shot sensors: crossing one fires the named shot. Lanes,
// spinner, ramp entry, gold lane, lock, kickback and inlanes.
export function tableSensors() {
  return [
    { id: 'laneT', x: 84, y: 478, r: 24 },
    { id: 'laneI', x: 186, y: 472, r: 24 },
    { id: 'laneD', x: 278, y: 472, r: 24 },
    { id: 'laneE', x: 370, y: 478, r: 24 },
    { id: 'spinner', x: 74, y: 512, r: 26 },
    { id: 'rampEntry', x: 120, y: 722, r: 30 },
    { id: 'goldLane', x: 502, y: 600, r: 26 },
    { id: 'lock', x: 178, y: 876, r: 20 },
    { id: 'kickback', x: 76, y: 1000, r: 24 },
    { id: 'inlaneL', x: 166, y: 1000, r: 22 },
    { id: 'inlaneR', x: 614, y: 1000, r: 22 },
  ];
}
