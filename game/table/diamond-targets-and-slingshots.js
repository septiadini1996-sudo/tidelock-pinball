import { wall } from './table-dimensions-and-gravity.js';
export function diamondBanks() {
  return [[603, 596, 647, 686], [647, 686, 603, 776], [603, 776, 559, 686],
    [559, 686, 603, 596], [75, 778, 97, 800], [97, 800, 75, 822],
    [75, 822, 53, 800], [53, 800, 75, 778]]
    .map(([x1, y1, x2, y2]) => wall(x1, y1, x2, y2, 0.35));
}
export function slingshotsAndGuides() {
  return [
    wall(190, 962, 190, 1032), wall(190, 1032, 264, 1058, 0.2, 'slingL'),
    wall(264, 1058, 190, 962, 0.2), wall(530, 962, 530, 1032),
    wall(530, 1032, 456, 1058, 0.2, 'slingR'), wall(456, 1058, 530, 962, 0.2),
    wall(126, 940, 126, 1054), wall(588, 940, 588, 1054),
    wall(136, 850, 168, 898, 0.1), wall(220, 850, 188, 898, 0.1),
  ];
}
