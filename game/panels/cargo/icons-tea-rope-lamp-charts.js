// Cargo icons, first four: tea crate, rope coil, lamp oil
// can and chart tube, drawn in one ink at manifest size.
export function iconTeaRopeLampCharts(ctx, name) {
  switch (name) {
    case 'TEA CRATES':
      ctx.strokeRect(-6, -5, 12, 10);
      ctx.moveTo(-6, -5); ctx.lineTo(6, 5);
      ctx.moveTo(6, -5); ctx.lineTo(-6, 5);
      ctx.stroke();
      return true;
    case 'ROPE COILS':
      ctx.arc(0, 0, 6, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, 2 * Math.PI);
      ctx.stroke();
      return true;
    case 'LAMP OIL':
      ctx.moveTo(-3, -7); ctx.lineTo(3, -7);
      ctx.lineTo(5, 2); ctx.lineTo(-5, 2);
      ctx.closePath(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-5, 5.5); ctx.lineTo(5, 5.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -1, 1.4, 0, 2 * Math.PI);
      ctx.fill();
      return true;
    case 'CHART TUBES':
      ctx.strokeRect(-8, -3, 11, 6);
      ctx.beginPath();
      ctx.arc(4.5, 0, 3, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(4.5, 0, 1, 0, 2 * Math.PI);
      ctx.fill();
      return true;
    default:
      return false;
  }
}
