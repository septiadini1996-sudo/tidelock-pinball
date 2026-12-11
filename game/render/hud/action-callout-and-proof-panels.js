// Portrait action callout and jackpot proof panels: what to
// shoot next, priced, with the gate clock when it is open.
import { POINTS, tideMult, tideTier } from '../../rules.js';
import { INK, STAGE, fmt } from '../palette.js';

function panel(ctx, x, y, width, height) {
  ctx.fillStyle = 'rgba(36,21,5,0.93)';
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = INK.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, width, height);
}

export function drawActionCallout(ctx, text, rules) {
  if (rules.banner) return;
  let heading;
  let body;
  if (rules.gateTimer > 0) {
    heading = `GOLD LANE LIT — PAYS ${fmt(POINTS.jackpot * tideMult(rules))}`;
    body = `FURNACE GATE OPEN ${Math.ceil(rules.gateTimer)}s`
      + ' — THROUGH THE GATE, INTO THE HOLD';
  } else if (rules.hold > 0) {
    heading = `FERRY RAMP — BANKS ${fmt(rules.hold)}`;
    body = `AT FULL TIDE: GOLD LANE ${fmt(POINTS.jackpot)} x3`
      + ` = ${fmt(3 * POINTS.jackpot)} INTO THE HOLD`;
  } else {
    heading = 'RAISE THE EMBER TIDE';
    body = 'BUOY BUMPERS +6 TIDE · T-I-D-E LANES +8'
      + ' · FULL TIDE OPENS THE FURNACE GATE';
  }
  const x = STAGE.landscape ? STAGE.tableX + 60 : 110;
  const y = STAGE.landscape ? 556 : 970;
  panel(ctx, x, y, 500, 68);
  text(heading, x + 250, y + 24, 19, INK.gold, 'center', 800);
  text(body, x + 250, y + 51, 11.5, INK.cream, 'center', 600);
}

export function drawProofPanels(ctx, text, rules) {
  if (!rules.banner || rules.banner.text !== 'FURNACE JACKPOT!') return;
  const proof = (x, y, width, heading, body) => {
    panel(ctx, x, y, width, 62);
    text(heading, x + 12, y + 19, 13, INK.gold, 'left', 800);
    text(body, x + 12, y + 42, 11.5, INK.cream, 'left', 600);
  };
  const tide = `TIDE ${Math.round(rules.tide)}% — ${tideTier(rules).label}`;
  const hold = `HOLD ${fmt(rules.hold)} AT STAKE`;
  const pays = `GOLD LANE PAYS x${tideMult(rules)} — INTO THE HOLD`;
  if (STAGE.landscape) {
    proof(10, 470, 310, tide, 'FURNACE GATE OPEN · GOLD LANE LIT');
    proof(10, 544, 310, hold, pays);
  } else {
    proof(10, 660, 250, tide, 'FURNACE GATE OPEN · GOLD LANE LIT');
    proof(460, 660, 250, hold, pays);
  }
}
