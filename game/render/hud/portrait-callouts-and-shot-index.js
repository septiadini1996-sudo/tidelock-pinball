// Portrait callouts and the numbered shot index: cargo
// manifest progress, night target and all fourteen shots.
import { manifestProgress, nightTarget } from '../../meta.js';
import { NAMED_SHOTS } from '../../table.js';
import { INK, VIEW, fmt } from '../palette.js';
import { fillBand, goldRule } from './top-strip-and-now-line.js';

function calloutBox(ctx, text, x, heading, body) {
  ctx.fillStyle = 'rgba(36,21,5,0.90)';
  ctx.fillRect(x, 168, 252, 58);
  ctx.strokeStyle = INK.gold;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, 168, 252, 58);
  text(heading, x + 10, 185, 12.5, INK.gold, 'left', 800);
  text(body, x + 10, 208, 11.5, INK.cream, 'left', 600);
}

export function drawCallouts(ctx, text, rules) {
  const manifest = manifestProgress(rules.meta.career);
  calloutBox(
    ctx, text, 10, 'CARGO MANIFEST',
    `${manifest.piecesGot}/${manifest.piecesTotal} PIECES`
      + ` · ${manifest.marksGot}/${manifest.marksTotal} MARKS LOADED`,
  );
  calloutBox(
    ctx, text, 458,
    `NIGHT ${rules.meta.night} OF 5 · TARGET ${fmt(nightTarget(rules.meta.night))}`,
    `FERRY PASSENGERS TONIGHT ${rules.meta.passengersTonight}`,
  );
}

export function drawShotIndex(ctx, text) {
  fillBand(ctx, VIEW.hud + 26, 42, 'rgba(36,21,5,0.88)');
  goldRule(ctx, VIEW.hud + 68);
  const row = (from, to) => NAMED_SHOTS
    .slice(from, to)
    .map((name, i) => `${from + i + 1} ${name}`)
    .join(' · ');
  text(row(0, 7), VIEW.width / 2, VIEW.hud + 37, 10, INK.cream, 'center', 600);
  text(row(7, 14), VIEW.width / 2, VIEW.hud + 57, 10, INK.cream, 'center', 600);
}
