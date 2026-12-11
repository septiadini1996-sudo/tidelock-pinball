// Numbered shot badges on the table: lit shots glow teal or
// ember, unlit shots keep a small numbered marker.
import { NAMED_SHOTS } from '../../table.js';
import { FONT, INK, STAGE, VIEW } from '../palette.js';
import { litShotNames } from '../hudvariant.js';

const ALWAYS_BADGED = new Set([
  'T-LANE', 'I-LANE', 'D-LANE', 'E-LANE', 'FERRY RAMP', 'GOLD LANE', 'BALL LOCK',
]);

export function drawShotBadges(ctx, text, world) {
  if (!world.__badges) return;
  if (STAGE.hud) {
    const lit = litShotNames(world.rules);
    for (const badge of world.__badges) {
      const name = NAMED_SHOTS[badge.n - 1];
      if (!lit.has(name) || ALWAYS_BADGED.has(name)) continue;
      const ember = ['F', 'G'].includes(STAGE.hud) && badge.n % 2 === 0;
      ctx.beginPath();
      ctx.arc(badge.x, badge.y, 26, 0, 2 * Math.PI);
      ctx.fillStyle = ember ? 'rgba(255,122,46,0.30)' : 'rgba(46,230,200,0.28)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(badge.x, badge.y, 17, 0, 2 * Math.PI);
      ctx.strokeStyle = ember ? '#ff7a2e' : '#2ee6c8';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(badge.x, badge.y, 6, 0, 2 * Math.PI);
      ctx.fillStyle = '#fff3c4';
      ctx.fill();
    }
    return;
  }
  for (const badge of world.__badges) {
    ctx.beginPath();
    ctx.arc(badge.x, badge.y, 17.5, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgba(255,210,87,0.22)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(badge.x, badge.y, 14, 0, 2 * Math.PI);
    ctx.fillStyle = '#241505';
    ctx.fill();
    ctx.strokeStyle = INK.gold;
    ctx.lineWidth = 3.2;
    ctx.stroke();
    text(`${badge.n}`, badge.x, badge.y + 0.5, 13, INK.gold, 'center', 800);
  }
}

export function drawCrewLabels(ctx, text, world) {
  if (!world.__crewLabels || STAGE.hud) return;
  for (const label of world.__crewLabels) {
    ctx.font = `700 11px ${FONT}`;
    const width = ctx.measureText(label.name).width + 12;
    const x = Math.min(
      Math.max(label.x, width / 2 + 4),
      VIEW.width - width / 2 - 4,
    );
    ctx.fillStyle = 'rgba(16,11,6,0.82)';
    ctx.fillRect(x - width / 2, label.y - 10, width, 20);
    text(label.name, x, label.y, 11, INK.cream, 'center', 700);
  }
}
