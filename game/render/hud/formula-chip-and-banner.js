// Portrait formula chip and centre banner: the worked
// arithmetic and the big event announcement.
import { FONT, INK, STAGE, VIEW } from '../palette.js';
import { formulaLine } from '../../rules.js';

function tableCentreX() {
  return STAGE.landscape ? STAGE.tableX + STAGE.tableW / 2 : VIEW.width / 2;
}

export function drawFormulaChip(ctx, text, rules) {
  const line = formulaLine(rules);
  ctx.font = `700 13px ${FONT}`;
  const width = ctx.measureText(line).width + 28;
  const cx = tableCentreX();
  const y = VIEW.height - VIEW.footer - 46;
  ctx.fillStyle = 'rgba(36,21,5,0.90)';
  ctx.fillRect(cx - width / 2, y, width, 30);
  ctx.strokeStyle = INK.gold;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(cx - width / 2, y, width, 30);
  text(line, cx, y + 15, 13, INK.cream, 'center', 700);
}

export function drawCentreBanner(ctx, text, rules) {
  if (!rules.banner) return;
  const tilted = rules.banner.text.includes('TILT');
  const cx = tableCentreX();
  const y = STAGE.landscape ? 300 : 526;
  ctx.fillStyle = 'rgba(36,21,5,0.92)';
  ctx.fillRect(cx - 270, y, 540, 104);
  ctx.strokeStyle = tilted ? INK.red : INK.gold;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(cx - 270, y, 540, 104);
  text(rules.banner.text, cx, y + 38, 34, tilted ? INK.red : INK.gold, 'center', 800);
  text(rules.banner.sub, cx, y + 78, 14, INK.cream, 'center', 600);
}
