// The top arch: sixteen wall segments around a 330-radius arc
// so the plunge lane curves the ball across the table.
import { wall } from './table-dimensions-and-gravity.js';

export function archSegments() {
  const segments = [];
  const radius = 330;
  for (let i = 0; i < 16; i += 1) {
    const from = Math.PI - (i / 16) * Math.PI;
    const to = Math.PI - ((i + 1) / 16) * Math.PI;
    segments.push(wall(
      364 + radius * Math.cos(from), 330 - radius * Math.sin(from),
      364 + radius * Math.cos(to), 330 - radius * Math.sin(to),
      0.3,
    ));
  }
  return segments;
}
