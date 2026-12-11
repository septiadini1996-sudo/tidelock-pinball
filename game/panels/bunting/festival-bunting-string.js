// Festival bunting strung over the result boards: a sagging
// cord with amber, cream, red and teal pennants.
const PENNANTS = ['#ffb340', '#f5ead2', '#ffb340', '#c0453e', '#1d6a72', '#ffb340', '#f5ead2'];

export function bunting(ctx, x1, y, x2, sag, scale = 1) {
  ctx.strokeStyle = 'rgba(24,14,6,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.quadraticCurveTo((x1 + x2) / 2, y + 2 * sag, x2, y);
  ctx.stroke();
  const count = Math.max(3, Math.floor((x2 - x1) / (34 * scale)));
  for (let i = 0; i < count; i += 1) {
    const t = (i + 0.5) / count;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + 2 * sag) + t * t * y;
    const half = 9 * scale;
    const drop = 15 * scale;
    ctx.fillStyle = PENNANTS[i % PENNANTS.length];
    ctx.beginPath();
    ctx.moveTo(px - half, py);
    ctx.lineTo(px + half, py);
    ctx.lineTo(px, py + drop);
    ctx.closePath();
    ctx.fill();
  }
}
