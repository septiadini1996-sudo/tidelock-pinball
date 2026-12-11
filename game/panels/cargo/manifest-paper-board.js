// The cargo manifest paper board: cream sheet, brass corners,
// twelve categories with pieces, marks and hits needed.
import { INK, STAGE, fmt } from '../../render/palette.js';
import { manifestProgress } from '../../meta.js';
import { SHADE_SOFT } from '../cover/panel-ink-and-box.js';
import { cargoIcon } from './cargo-icon-dispatch.js';

const INK_DARK = '#3a2812';
const INK_SOFT = '#6b5b3e';
const INK_FAINT = '#a08c5f';
const INK_BRASS = '#7d5f1e';

function paperSheet(ctx, x, y, width, height) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 12, y + 16, width, height);
  ctx.fillStyle = INK.cream;
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = '#b98a2e';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x, y, width, height);
  ctx.strokeStyle = 'rgba(125,95,30,0.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 8, y + 8, width - 16, height - 16);
  ctx.strokeStyle = '#b98a2e';
  ctx.lineWidth = 4;
  const corners = [
    [x + 5, y + 5, 1, 1],
    [x + width - 5, y + 5, -1, 1],
    [x + 5, y + height - 5, 1, -1],
    [x + width - 5, y + height - 5, -1, -1],
  ];
  for (const [cx, cy, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx + 26 * sx, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + 26 * sy);
    ctx.stroke();
  }
}

function categoryBlock(ctx, text, category, x, y, width, big) {
  cargoIcon(ctx, category.name, x + 8, y - 5);
  text(category.name, x + 22, y, big ? 13 : 12.5, INK_DARK, 'left', 800);
  text(`${category.got}/4`, x + width, y, big ? 13 : 12.5, INK_BRASS, 'right', 800);
  text(
    `VIA ${category.sources.join(' + ')} · ${category.hits} HITS`,
    x, y + (big ? 19 : 18), big ? 9 : 8.5, INK_SOFT, 'left', 600,
  );
  ctx.fillStyle = '#ddcda6';
  ctx.fillRect(x, y + (big ? 27 : 26), width, big ? 10 : 9);
  ctx.fillStyle = category.got === 4 ? '#b98a2e' : '#a79a85';
  ctx.fillRect(x, y + (big ? 27 : 26), width * (category.got / 4), big ? 10 : 9);
  category.pieces.forEach((piece, i) => {
    const rowY = y + (big ? 56 : 52) + (big ? 23 : 21) * i;
    text(
      `${piece.got ? '■' : '□'} ${piece.name}`,
      x, rowY, big ? 11.5 : 11, piece.got ? '#2a2118' : INK_FAINT, 'left', 600,
    );
    text(
      piece.got ? `${piece.marks} MK` : `NEEDS ${piece.need}`,
      x + width, rowY, big ? 10 : 9.5, piece.got ? INK_BRASS : INK_FAINT, 'right', 600,
    );
  });
}

function manifestHeader(ctx, text, meta, manifest, cx, y, big) {
  text('CARGO MANIFEST', cx, y, big ? 30 : 28, INK_DARK, 'center', 800);
  text(
    'EVERY PIECE IS LOADED BY A NAMED SHOT — THE HARBOUR KEEPS THE COUNT',
    cx, y + (big ? 26 : 24), 10.5, INK_SOFT, 'center', 700,
  );
  text(
    `PIECES ${manifest.piecesGot}/${manifest.piecesTotal}`
      + ` · MARKS ${manifest.marksGot}/${manifest.marksTotal}`
      + ` · FERRY PASSENGERS ${fmt(meta.passengersTotal)}`
      + ` · NIGHT ${meta.night} OF 5`,
    cx, y + (big ? 52 : 50), big ? 13.5 : 13, INK_BRASS, 'center', 800,
  );
}

export function manifestOverlay() {
  return (ctx, text, world) => {
    const meta = world.rules.meta;
    const manifest = manifestProgress(meta.career);
    if (STAGE.landscape) {
      ctx.fillStyle = SHADE_SOFT;
      ctx.fillRect(0, 56, 1280, 614);
      paperSheet(ctx, 64, 84, 1152, 572);
      manifestHeader(ctx, text, meta, manifest, 640, 124, false);
      manifest.categories.forEach((category, i) => {
        const x = 94 + (i % 4) * 278;
        const y = 206 + 146 * Math.floor(i / 4);
        categoryBlock(ctx, text, category, x, y, 258, false);
      });
      return;
    }
    ctx.fillStyle = SHADE_SOFT;
    ctx.fillRect(0, 56, 720, 1174);
    paperSheet(ctx, 79, 104, 562, 1074);
    manifestHeader(ctx, text, meta, manifest, 360, 146, true);
    manifest.categories.forEach((category, i) => {
      const x = [101, 381][i % 2];
      const y = 232 + 156 * Math.floor(i / 2);
      categoryBlock(ctx, text, category, x, y, 258, true);
    });
  };
}
