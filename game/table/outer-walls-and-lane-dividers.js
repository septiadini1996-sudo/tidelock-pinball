// Outer walls, plunge lane and the four T-I-D-E lane dividers
// at the top of the table.
import { wall } from './table-dimensions-and-gravity.js';

export function outerWalls() {
  return [
    wall(34, 330, 34, 1014),
    wall(694, 330, 694, 1158),
    wall(650, 452, 650, 1128),
    wall(650, 1128, 694, 1158, 0.1),
    wall(34, 1014, 242, 1092),
    wall(650, 1014, 478, 1092),
  ];
}

export function laneDividers() {
  return [
    wall(140, 424, 140, 520),
    wall(232, 416, 232, 520),
    wall(324, 416, 324, 520),
    wall(416, 424, 416, 520),
    wall(452, 424, 452, 762),
    wall(556, 458, 556, 830),
    wall(556, 830, 470, 1046, 0.25),
    wall(106, 492, 106, 682),
  ];
}
