// Drawing one quay crew member: lantern halo, coat, arms,
// face, hat and name plate. Arms rise when celebrating.
import { FONT, INK } from '../../palette.js';

export function crew(ctx, text, x, y, name, coat, hat, celebrating) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.15, 1.15);
  const halo = ctx.createRadialGradient(0, -52, 4, 0, -52, 58);
  halo.addColorStop(0, celebrating
    ? 'rgba(255,210,87,0.55)' : 'rgba(255,180,64,0.30)');
  halo.addColorStop(1, 'rgba(255,180,64,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -52, 58, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-17, 0);
  ctx.lineTo(-13, -58);
  ctx.lineTo(13, -58);
  ctx.lineTo(17, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,10,2,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#241505';
  ctx.fillRect(-14, -26, 28, 6);
  ctx.fillStyle = INK.gold;
  for (const buttonY of [-48, -38]) {
    ctx.beginPath();
    ctx.arc(0, buttonY, 2.2, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = coat;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (celebrating) {
    ctx.moveTo(-12, -52);
    ctx.lineTo(-30, -82);
    ctx.moveTo(12, -52);
    ctx.lineTo(30, -82);
  } else {
    ctx.moveTo(-12, -52);
    ctx.lineTo(-24, -30);
    ctx.moveTo(12, -52);
    ctx.lineTo(28, -44);
  }
  ctx.stroke();
  ctx.fillStyle = '#e8b98a';
  const hands = celebrating ? [[-30, -82], [30, -82]] : [[-24, -30], [28, -44]];
  for (const [hx, hy] of hands) {
    ctx.beginPath();
    ctx.arc(hx, hy, 5, 0, 2 * Math.PI);
    ctx.fill();
  }
  const [lampX, lampY] = celebrating ? [30, -70] : [28, -32];
  ctx.fillStyle = '#241505';
  ctx.fillRect(lampX - 6, lampY, 12, 15);
  ctx.fillStyle = celebrating ? '#fff3c4' : INK.gold;
  ctx.fillRect(lampX - 4, lampY + 3, 8, 9);
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -74, 17, 0, 2 * Math.PI);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,10,2,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#241505';
  for (const eyeX of [-6, 6]) {
    ctx.beginPath();
    ctx.arc(eyeX, -76, 2.1, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = '#7a4a20';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (celebrating) ctx.arc(0, -68, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  else ctx.arc(0, -66, 5, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = hat;
  ctx.fillRect(-19, -92, 38, 6);
  ctx.beginPath();
  ctx.arc(0, -92, 12, Math.PI, 0);
  ctx.fill();
  ctx.restore();
  ctx.font = `700 12px ${FONT}`;
  const plateWidth = ctx.measureText(name).width + 14;
  ctx.fillStyle = 'rgba(16,11,6,0.88)';
  ctx.beginPath();
  ctx.roundRect(x - plateWidth / 2, y + 4, plateWidth, 20, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,87,0.6)';
  ctx.lineWidth = 1;
  ctx.stroke();
  text(name, x, y + 14, 12, INK.cream, 'center', 700);
}
