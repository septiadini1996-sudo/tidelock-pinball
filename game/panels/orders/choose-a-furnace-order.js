// Choosing a furnace order at serve: three bargains on one
// board, picked by key or tap before the ball launches.
import { INK, STAGE } from '../../render/palette.js';
import { BOARD, SHADE, box } from '../cover/panel-ink-and-box.js';
import { FURNACE_ORDERS, ORDERS_INTRO } from '../cover/three-furnace-orders.js';

export const ORDERS_ROWS = [
  { n: 1, y0: 490, y1: 586 },
  { n: 2, y0: 598, y1: 694 },
  { n: 3, y0: 706, y1: 802 },
];

function orderCard(ctx, text, order, x, y, width, height) {
  ctx.fillStyle = STAGE.hud === 'G' ? '#16344a' : BOARD;
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = INK.gold;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, width, height);
  text(order[0], x + 36, y + height / 2, 28, INK.gold, 'center', 800);
  text(order[1], x + 72, y + 30, 17, INK.gold, 'left', 800);
  text(order[2], x + 72, y + 58, 12.5, INK.cream, 'left', 700);
  text(order[3], x + 72, y + 80, 12.5, INK.muted, 'left', 600);
}

export function ordersOverlay(ballNumber) {
  return (ctx, text) => {
    if (STAGE.landscape) {
      ctx.fillStyle = SHADE;
      ctx.fillRect(0, 56, 1280, 614);
      box(ctx, 350, 104, 580, 512);
      text(`FURNACE ORDERS — BALL ${ballNumber}`, 640, 142, 21, INK.gold, 'center', 800);
      text(ORDERS_INTRO, 640, 168, 11.5, INK.muted, 'center', 700);
      FURNACE_ORDERS.forEach((order, i) => {
        orderCard(ctx, text, order, 374, 196 + 116 * i, 532, 100);
      });
      text('PRESS 1 · 2 · 3 OR TAP YOUR ORDER', 640, 584, 14, INK.cyan, 'center', 800);
      return;
    }
    ctx.fillStyle = SHADE;
    ctx.fillRect(0, 56, 720, 1174);
    box(ctx, 80, 400, 560, 460);
    text(`FURNACE ORDERS — BALL ${ballNumber}`, 360, 446, 22, INK.gold, 'center', 800);
    text(ORDERS_INTRO, 360, 472, 12, INK.muted, 'center', 700);
    FURNACE_ORDERS.forEach((order, i) => {
      const row = ORDERS_ROWS[i];
      orderCard(ctx, text, order, 104, row.y0, 512, row.y1 - row.y0);
    });
    text('PRESS 1 · 2 · 3 OR TAP YOUR ORDER', 360, 834, 15, INK.cyan, 'center', 800);
  };
}
