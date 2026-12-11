// Cargo icons, last four: anchor chain, signal flag, dried
// fish and mail sack.
export function iconChainFlagsFishMail(ctx, name) {
  switch (name) {
    case 'ANCHOR CHAIN':
      ctx.moveTo(0, -4); ctx.lineTo(0, 6);
      ctx.moveTo(-4, -1.5); ctx.lineTo(4, -1.5);
      ctx.moveTo(-6, 1);
      ctx.quadraticCurveTo(-6, 7, 0, 7);
      ctx.quadraticCurveTo(6, 7, 6, 1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -5.5, 1.8, 0, 2 * Math.PI);
      ctx.stroke();
      return true;
    case 'SIGNAL FLAGS':
      ctx.moveTo(-5, -7); ctx.lineTo(-5, 7);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-5, -7); ctx.lineTo(6, -4.5); ctx.lineTo(-5, -2);
      ctx.closePath(); ctx.fill();
      return true;
    case 'DRIED FISH':
      ctx.moveTo(-7, 0);
      ctx.quadraticCurveTo(-2, -5, 3, 0);
      ctx.quadraticCurveTo(-2, 5, -7, 0);
      ctx.moveTo(3, 0); ctx.lineTo(7, -4); ctx.lineTo(7, 4);
      ctx.closePath(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(-3.5, -0.5, 1, 0, 2 * Math.PI);
      ctx.fill();
      return true;
    case 'MAIL SACKS':
      ctx.moveTo(-4, -3);
      ctx.quadraticCurveTo(-5.5, 6, 0, 6);
      ctx.quadraticCurveTo(5.5, 6, 4, -3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-4, -3); ctx.lineTo(-5, -6.5);
      ctx.moveTo(4, -3); ctx.lineTo(5, -6.5);
      ctx.moveTo(-4.5, -3); ctx.lineTo(4.5, -3);
      ctx.stroke();
      return true;
    default:
      return false;
  }
}
