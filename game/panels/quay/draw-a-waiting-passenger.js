// Drawing one waiting passenger on the quay: coat, arms, the
// cargo icon they carry, face and hat, lit by a warm halo.
import { cargoIcon } from '../cargo-manifest.js';
import { INK } from '../../render/palette/harbour-ink-colours.js';

function passengerHat(ctx, soul, x, y) {
  ctx.fillStyle = '#33240f';
  if (soul.hat === 'cap') {
    ctx.beginPath();
    ctx.arc(x, y - 70, 10, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x + 2, y - 71.5, 12, 2.6);
  } else if (soul.hat === 'bonnet') {
    ctx.beginPath();
    ctx.arc(x, y - 68, 11.5, 0.95 * Math.PI, 2.05 * Math.PI);
    ctx.lineTo(x + 10, y - 58);
    ctx.lineTo(x - 10, y - 58);
    ctx.closePath();
    ctx.fill();
  } else if (soul.hat === 'hood') {
    ctx.strokeStyle = soul.coat;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, y - 66, 12, 0.85 * Math.PI, 2.15 * Math.PI);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(x, y - 69, 9.5, 1.05 * Math.PI, 1.95 * Math.PI);
    ctx.lineTo(x + 9, y - 68);
    ctx.lineTo(x - 9, y - 68);
    ctx.closePath();
    ctx.fill();
  }
}

export function passenger(ctx, soul, category, x, y, scale = 1.14) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.translate(-x, -y);
  const halo = ctx.createRadialGradient(x, y - 38, 4, x, y - 38, 52);
  halo.addColorStop(0, 'rgba(255,190,90,0.44)');
  halo.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x - 54, y - 92, 108, 100);
  ctx.fillStyle = '#2a1c10';
  ctx.fillRect(x - 9, y - 24, 7, 22);
  ctx.fillRect(x + 2, y - 24, 7, 22);
  ctx.fillRect(x - 11, y - 3, 10, 3);
  ctx.fillRect(x + 1, y - 3, 10, 3);
  ctx.fillStyle = soul.coat;
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 22);
  ctx.lineTo(x - 10, y - 56);
  ctx.quadraticCurveTo(x, y - 62, x + 10, y - 56);
  ctx.lineTo(x + 13, y - 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,214,140,0.35)';
  ctx.fillRect(x + 8, y - 54, 3, 30);
  ctx.fillStyle = 'rgba(20,12,4,0.55)';
  ctx.fillRect(x - 11, y - 36, 22, 3.5);
  ctx.strokeStyle = soul.coat;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 52);
  ctx.lineTo(x - 16, y - 34);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 10, y - 52);
  ctx.lineTo(x + 19, y - 42);
  ctx.stroke();
  ctx.save();
  ctx.translate(x + 24, y - 44);
  ctx.scale(1.9, 1.9);
  cargoIcon(ctx, category, 0, 0, INK.gold);
  ctx.restore();
  ctx.fillStyle = soul.skin;
  ctx.beginPath();
  ctx.arc(x, y - 66, 9.5, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = '#241505';
  ctx.beginPath();
  ctx.arc(x - 3.2, y - 67, 1.3, 0, 2 * Math.PI);
  ctx.arc(x + 3.2, y - 67, 1.3, 0, 2 * Math.PI);
  ctx.fill();
  ctx.strokeStyle = 'rgba(36,21,5,0.7)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(x, y - 62.5, 3, 0.25, Math.PI - 0.25);
  ctx.stroke();
  passengerHat(ctx, soul, x, y);
  ctx.restore();
}
