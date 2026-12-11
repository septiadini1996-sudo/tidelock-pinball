// The glowing score plaque behind the lamp digits, and the
// text fitter that shrinks a line until it fits its board.
import { FONT } from '../../render/palette/harbour-ink-colours.js';

export function plaque(ctx, x, y, width, height) {
  const glow = ctx.createRadialGradient(
    x + width / 2, y + height / 2, 0.3 * height,
    x + width / 2, y + height / 2, 0.62 * width,
  );
  glow.addColorStop(0, 'rgba(255,150,40,0.34)');
  glow.addColorStop(0.55, 'rgba(255,130,30,0.14)');
  glow.addColorStop(1, 'rgba(255,120,20,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 34, y - 26, width + 68, height + 52);
  const board = ctx.createLinearGradient(0, y, 0, y + height);
  board.addColorStop(0, '#1c1106');
  board.addColorStop(0.5, '#120a04');
  board.addColorStop(1, '#0c0603');
  ctx.save();
  ctx.shadowColor = 'rgba(255,150,40,0.75)';
  ctx.shadowBlur = 20;
  ctx.fillStyle = board;
  ctx.fillRect(x, y, width, height);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,170,60,0.15)';
  ctx.beginPath();
  for (let ly = y + 4; ly < y + height - 2; ly += 2.33) {
    for (let lx = x + 4; lx < x + width - 2; lx += 2.33) {
      ctx.moveTo(lx + 0.85, ly);
      ctx.arc(lx, ly, 0.85, 0, 2 * Math.PI);
    }
  }
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,90,0.85)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x, y, width, height);
  ctx.strokeStyle = 'rgba(255,170,60,0.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 3, y + 3, width - 6, height - 6);
  ctx.fillStyle = '#d9ab5e';
  for (const [rx, ry] of [
    [x + 7, y + 7], [x + width - 7, y + 7],
    [x + 7, y + height - 7], [x + width - 7, y + height - 7],
  ]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 2.4, 0, 2 * Math.PI);
    ctx.fill();
  }
}

export function fitSize(ctx, text, size, weight, maxWidth) {
  let fitted = size;
  ctx.font = `${weight} ${fitted}px ${FONT}`;
  while (ctx.measureText(text).width > maxWidth && fitted > 8) {
    fitted -= 0.5;
    ctx.font = `${weight} ${fitted}px ${FONT}`;
  }
  return fitted;
}
