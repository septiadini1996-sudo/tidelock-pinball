// Side panel frame and title: deep harbour blue board with a
// brass rule, the left panels' shared shell.
import { INK } from '../../palette.js';

export const TEAL_LAMP = '#2ee6c8';
export const RIGHT_PANEL_X = 1122;

export function frame(ctx, x, y, height) {
  const grad = ctx.createLinearGradient(0, y, 0, y + height);
  grad.addColorStop(0, '#16344a');
  grad.addColorStop(0.12, '#122a3e');
  grad.addColorStop(1, '#0d2233');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x, y, 150, height, 8);
  ctx.fill();
  ctx.strokeStyle = '#B8893A';
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

export function title(text, x, y, label) {
  text(label, x + 75, y + 18, 12.5, INK.gold, 'center', 800);
}
