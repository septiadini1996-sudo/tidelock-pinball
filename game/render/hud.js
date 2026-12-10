// Screen-space heads-up display: score strip, NOW line, footer,
// formula chip, action callout, proof panels and the big banner.
// Every number printed here reads live rules state at paint time.

import { POINTS, formulaLine, statusLine, tideMult, tideTier } from '../rules.js';
import { NAMED_SHOTS, footerStrip } from '../table.js';
import { manifestProgress, nightTarget } from '../meta.js';
import { FONT, INK, SCREEN, STAGE, VIEW, fmt } from './palette.js';

// Centre of the table's screen area: frame centre in portrait, the
// centre viewport's middle on the landscape stage.
const tableCx = () => (STAGE.landscape ? STAGE.tableX + STAGE.tableW / 2 : VIEW.width / 2);

export const createHud = (S) => {
  const c = S.ctx;
  const stripPaint = () => (STAGE.hud === 'G' ? '#0d2233' : INK.panel);

  function band(y, h, paint) {
    c.fillStyle = paint;
    c.fillRect(0, y, VIEW.width, h);
  }
  function goldRule(y, h = 2) {
    band(y, h, INK.gold);
  }
  function panelBox(x, y, w, h, paint, width = 1.5) {
    c.fillStyle = paint;
    c.fillRect(x, y, w, h);
    c.strokeStyle = INK.gold;
    c.lineWidth = width;
    c.strokeRect(x, y, w, h);
  }

  function drawHud(r) {
    band(0, VIEW.hud, stripPaint());
    goldRule(VIEW.hud - 2);
    const y = VIEW.hud / 2;
    const tier = tideTier(r);
    const holdPaint = r.hold > 0 ? INK.amber : INK.muted;
    const facts = STAGE.landscape
      ? [
        ['EMBERTIDE', 12, 19, INK.gold, 'left', 800],
        [`BALL ${Math.min(r.ballNumber, 3)} OF 3`, 176, 13, INK.cream, undefined, undefined],
        [`SCORE ${fmt(r.score)}`, 330, STAGE.hud ? 17 : 14, INK.cream, 'left', 700],
        [tier.label, 578, STAGE.hud ? 12.5 : 11, tier.color, 'left', 700],
        [`HOLD ${fmt(r.hold)}`, 726, 14, holdPaint, 'left', 700],
        [`TIER x${tideMult(r)}`, 916, 13, INK.cream, 'left', 700],
        [`HI ${fmt(Math.max(r.best, r.score))}`, 1268, STAGE.hud ? 12.5 : 11, INK.muted, 'right', undefined],
      ]
      : [
        ['EMBERTIDE', 12, 19, INK.gold, 'left', 800],
        [`BALL ${Math.min(r.ballNumber, 3)} OF 3`, 116, 12.5, INK.cream, undefined, undefined],
        [`SCORE ${fmt(r.score)}`, 200, 14, INK.cream, 'left', 700],
        [tier.label, 364, 11, tier.color, 'left', 700],
        [`HOLD ${fmt(r.hold)}`, 470, 13.5, holdPaint, 'left', 700],
        [`TIER x${tideMult(r)}`, 576, 12.5, INK.cream, 'left', 700],
        [`HI ${fmt(Math.max(r.best, r.score))}`, 708, 11, INK.muted, 'right', undefined],
      ];
    const dotX = STAGE.landscape ? 566 : 352;
    for (const [text, x, size, paint, align, weight] of facts) {
      if (text === tier.label) {
        c.beginPath();
        c.arc(dotX, y, 6, 0, Math.PI * 2);
        c.fillStyle = tier.color;
        c.fill();
      }
      S.text(text, x, y, size, paint, align, weight);
    }
  }

  function drawNowLine(r) {
    band(VIEW.hud, 26, STAGE.hud === 'G' ? 'rgba(13,34,51,0.92)' : 'rgba(36,21,5,0.88)');
    const nowLine = `NOW: ${statusLine(r)}`;
    S.text(nowLine, 12, VIEW.hud + 13, 13, INK.cyan, 'left', 700);
  }

  function drawFooter(screen) {
    const y0 = VIEW.height - VIEW.footer;
    band(y0, VIEW.footer, stripPaint());
    goldRule(y0);
    S.text(footerStrip(), 12, y0 + 25, STAGE.hud ? 12.5 : 11, INK.gold, 'left', 700);
    if (screen === SCREEN.PLAY) {
      S.text('FLIP · PLUNGE · NUDGE', VIEW.width - 12, y0 + 25,
        STAGE.hud ? 12.5 : 10.5, INK.muted, 'right');
    }
  }

  function drawChip(r) {
    const line = formulaLine(r);
    c.font = `700 13px ${FONT}`;
    const w = c.measureText(line).width + 28;
    const cx = tableCx();
    const y = VIEW.height - VIEW.footer - 46;
    panelBox(cx - w / 2, y, w, 30, 'rgba(36,21,5,0.90)');
    S.text(line, cx, y + 15, 13, INK.cream, 'center', 700);
  }

  /** Two harbour panels over the table's top corners printing real
   * campaign counts: cargo manifest tally, tonight's ferry load. */
  function drawCallouts(r) {
    const prog = manifestProgress(r.meta.career);
    const callout = (x, heading, detail) => {
      panelBox(x, 168, 252, 58, 'rgba(36,21,5,0.90)');
      S.text(heading, x + 10, 185, 12.5, INK.gold, 'left', 800);
      S.text(detail, x + 10, 208, 11.5, INK.cream, 'left', 600);
    };
    callout(10, 'CARGO MANIFEST',
      `${prog.piecesGot}/${prog.piecesTotal} PIECES · ${prog.marksGot}/${prog.marksTotal} MARKS LOADED`);
    callout(458, `NIGHT ${r.meta.night} OF 5 · TARGET ${fmt(nightTarget(r.meta.night))}`,
      `FERRY PASSENGERS TONIGHT ${r.meta.passengersTonight}`);
  }

  /** Legend keying the fourteen numbered shot badges to their names,
   * two lines under the NOW strip. */
  function drawShotIndex() {
    band(VIEW.hud + 26, 42, 'rgba(36,21,5,0.88)');
    goldRule(VIEW.hud + 68, 1);
    const label = (from, to) => NAMED_SHOTS.slice(from, to)
      .map((n, i) => `${from + i + 1} ${n}`).join(' · ');
    S.text(label(0, 7), VIEW.width / 2, VIEW.hud + 37, 10, INK.cream, 'center', 600);
    S.text(label(7, 14), VIEW.width / 2, VIEW.hud + 57, 10, INK.cream, 'center', 600);
  }

  /** Wide panel naming the shot that matters now and its arithmetic,
   * read live: gold lane payout, ferry ramp bank, or raising the
   * tide. Hidden while a banner owns the frame. */
  function drawActionCallout(r) {
    if (r.banner) return;
    let title;
    let sub;
    if (r.gateTimer > 0) {
      title = `GOLD LANE LIT — PAYS ${fmt(POINTS.jackpot * tideMult(r))}`;
      const gateLeft = Math.ceil(r.gateTimer);
      sub = `FURNACE GATE OPEN ${gateLeft}s — THROUGH THE GATE, INTO THE HOLD`;
    } else if (r.hold > 0) {
      title = `FERRY RAMP — BANKS ${fmt(r.hold)}`;
      sub = `AT FULL TIDE: GOLD LANE ${fmt(POINTS.jackpot)} x3 = ${fmt(POINTS.jackpot * 3)} INTO THE HOLD`;
    } else {
      title = ['RAISE', 'THE', 'EMBER', 'TIDE'].join(' ');
      sub = 'BUOY BUMPERS +6 TIDE · T-I-D-E LANES +8 · FULL TIDE OPENS THE FURNACE GATE';
    }
    const w = 500;
    const x = STAGE.landscape ? STAGE.tableX + 60 : 110;
    const y = STAGE.landscape ? 556 : 970;
    panelBox(x, y, w, 68, 'rgba(36,21,5,0.93)', 2);
    S.text(title, x + w / 2, y + 24, 19, INK.gold, 'center', 800);
    S.text(sub, x + w / 2, y + 51, 11.5, INK.cream, 'center', 600);
  }

  /** Quantified state panels flanking the jackpot celebration: the
   * tide/gate fact and the hold at stake with its multiplier. */
  function drawProofPanels(r) {
    const jackpotUp = r.banner && r.banner.text === 'FURNACE JACKPOT!';
    if (!jackpotUp) return;
    const proof = (x, y, w, title, line) => {
      panelBox(x, y, w, 62, 'rgba(36,21,5,0.92)');
      S.text(title, x + 12, y + 19, 13, INK.gold, 'left', 800);
      S.text(line, x + 12, y + 42, 11.5, INK.cream, 'left', 600);
    };
    const tideTitle = `TIDE ${Math.round(r.tide)}% — ${tideTier(r).label}`;
    const holdTitle = `HOLD ${fmt(r.hold)} AT STAKE`;
    const holdLine = `GOLD LANE PAYS x${tideMult(r)} — INTO THE HOLD`;
    if (STAGE.landscape) {
      proof(10, 470, 310, tideTitle, 'FURNACE GATE OPEN · GOLD LANE LIT');
      proof(10, 544, 310, holdTitle, holdLine);
    } else {
      proof(10, 660, 250, tideTitle, 'FURNACE GATE OPEN · GOLD LANE LIT');
      proof(460, 660, 250, holdTitle, holdLine);
    }
  }

  function drawBanner(r) {
    if (!r.banner) return;
    const b = r.banner;
    const bad = b.text.includes('TILT');
    const cx = tableCx();
    const by = STAGE.landscape ? 300 : 526;
    c.fillStyle = 'rgba(36,21,5,0.92)';
    c.fillRect(cx - 270, by, 540, 104);
    c.strokeStyle = bad ? INK.red : INK.gold;
    c.lineWidth = 2.5;
    c.strokeRect(cx - 270, by, 540, 104);
    S.text(b.text, cx, by + 38, 34, bad ? INK.red : INK.gold, 'center', 800);
    S.text(b.sub, cx, by + 78, 14, INK.cream, 'center', 600);
  }

  const api = {
    drawHud, drawNowLine, drawFooter, drawChip, drawBanner,
    drawCallouts, drawShotIndex, drawActionCallout, drawProofPanels,
  };
  return api;
};
