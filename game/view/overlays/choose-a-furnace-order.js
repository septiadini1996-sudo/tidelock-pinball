// Three furnace orders between balls: pick one, it changes the ball.
import { INK } from '../ink/harbour-ink-palette.js';
import { roundBox } from '../ink/draw-a-filled-box.js';
import { text } from '../ink/write-one-line-of-text.js';
export const ORDERS = [
  ['LOAD THE BELLS', 'Cargo armed: ramp banks hold x1.5, tide starts at 25'],
  ['STOKE THE FURNACE', 'Ball save 14s and two kickbacks armed'],
  ['RIDE THE EMBERS', 'Storm ride: locked ball returns, nudge limit 2'],
];
export const ORDERS_ROWS = ORDERS.map((_, i) => ({ n: i + 1, y0: 250 + i * 96, y1: 338 + i * 96 }));
export function ordersOverlay(ballNumber) {
  return (g) => {
    const w = g.canvas.width;
    roundBox(g, w / 2 - 380, 140, 760, 430, 16, 'rgba(4,28,46,0.96)', INK.panelEdge, 3);
    text(g, `BALL ${ballNumber} — CHOOSE A FURNACE ORDER`, w / 2, 196, 30, INK.gold, 'center');
    ORDERS.forEach(([title, note], i) => {
      const y = ORDERS_ROWS[i].y0;
      roundBox(g, w / 2 - 340, y, 680, 88, 10, i === 0 ? '#a01808' : '#06283d', INK.panelEdge, 2);
      text(g, `${i + 1}  ${title}`, w / 2 - 310, y + 30, 26, '#ffffff', 'left');
      text(g, note, w / 2 - 310, y + 62, 17, INK.cream, 'left');
    });
  };
}
