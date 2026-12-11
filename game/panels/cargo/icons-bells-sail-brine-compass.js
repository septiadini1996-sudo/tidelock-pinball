// Cargo icons, next four: ferry bell, sailcloth, brine
// barrel and compass parts.
export function iconBellsSailBrineCompass(ctx, name) {
  switch (name) {
    case 'FERRY BELLS':
      ctx.moveTo(-5, 4);
      ctx.quadraticCurveTo(-5, -4, 0, -5.5);
      ctx.quadraticCurveTo(5, -4, 5, 4);
      ctx.lineTo(6.5, 6); ctx.lineTo(-6.5, 6);
      ctx.closePath(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 6, 1.3, 0, 2 * Math.PI);
      ctx.fill();
      return true;
    case 'SAILCLOTH':
      ctx.moveTo(0, -7); ctx.lineTo(6, 5); ctx.lineTo(0, 5);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-1.5, 5); ctx.lineTo(-6, 5); ctx.lineTo(-1.5, -3);
      ctx.stroke();
      return true;
    case 'BRINE BARRELS':
      ctx.moveTo(-5, -6); ctx.lineTo(5, -6);
      ctx.quadraticCurveTo(8, 0, 5, 6);
      ctx.lineTo(-5, 6);
      ctx.quadraticCurveTo(-8, 0, -5, -6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-6.8, -2); ctx.lineTo(6.8, -2);
      ctx.moveTo(-6.8, 2); ctx.lineTo(6.8, 2);
      ctx.stroke();
      return true;
    case 'COMPASS PARTS':
      ctx.arc(0, 0, 6.5, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -4.5); ctx.lineTo(2, 0);
      ctx.lineTo(0, 4.5); ctx.lineTo(-2, 0);
      ctx.closePath(); ctx.fill();
      return true;
    default:
      return false;
  }
}
