const SENSOR = (id, x, y, r) => ({ id, x, y, r });
export function tableSensors() {
  return [SENSOR('laneT', 84, 478, 24), SENSOR('laneI', 186, 472, 24),
    SENSOR('laneD', 278, 472, 24), SENSOR('laneE', 370, 478, 24),
    SENSOR('spinner', 74, 512, 26), SENSOR('rampEntry', 120, 722, 30),
    SENSOR('goldLane', 502, 600, 26), SENSOR('lock', 178, 876, 20),
    SENSOR('kickback', 76, 1000, 24), SENSOR('inlaneL', 166, 1000, 22),
    SENSOR('inlaneR', 614, 1000, 22)];
}
