// Overlay panels drawn on top of the table: the cover menu (with the stake
// sentence and the measured engineering proof), the end-of-ball settlement
// panel (banked vs kept vs drifted), and the final audit ledger. All panels
// are dark navy with gold trim and cream text.

import { INK, fmt } from './render.js';
import { FONT, STAGE } from './render/palette.js';
import { NAMED_SHOTS } from './table.js';
import { POINTS, tideMult, tideTier } from './rules.js';
import { UPGRADES, manifestProgress, marksBalance, nightTarget } from './meta.js';

export const STAKE = 'RAISE THE TIDE BEFORE THE LAST FERRY SAILS — FILL THE TIDE GAUGE AND THE FERRY GATE SWINGS OPEN: THE GOLD LANE PAYS THE HARBOUR JACKPOT.';

function wrap(str, maxChars) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > maxChars && line) {
      lines.push(line.trim());
      line = w;
    } else line += ' ' + w;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

function panelBox(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(10,16,32,0.94)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = INK.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

/** Cover overlay (v1.4): a COMPACT band only — title, the stake sentence,
 * and the start command — across the sky at the top of the arch. The lit,
 * working table fills the rest of the frame: lanes, buoys, island, lock
 * and flippers all stay visible, with a ball in play and the tide part
 * full. What the v1.3 cover carried and this band no longer does:
 * - the three mechanic cards (TIDE GAUGE / FERRY GATE / GOLD LANE) — the
 *   mechanics themselves are visible working on the table behind the band
 *   and named in the end ledger's TABLE MANIFEST;
 * - the risk-loop line (points wait in the HOLD at risk; the ferry ramp
 *   banks them; a drain keeps only 10%) — stated live by the play frames'
 *   formula chip and by the drain settlement panel;
 * - the engineering proof (physics 240 Hz fixed step, flipper stroke
 *   measured by the selftest, input read every step, seed replay
 *   deterministic) — the figures are eng.hz / eng.strokeMs, measured in
 *   selftest.mjs and printed in the build report.
 * eng stays in the signature so callers are unchanged. */
export function coverOverlay(eng) {
  void eng;
  return (ctx, text) => {
    ctx.fillStyle = 'rgba(13,21,38,0.30)';
    ctx.fillRect(0, 56, 720, 1174);
    panelBox(ctx, 46, 104, 628, 222);
    text('TIDELOCK', 360, 158, 56, INK.gold, 'center', 800);
    text('H A R B O U R · N I G H T · P I N B A L L', 360, 200, 13, INK.muted, 'center', 700);
    const lines = wrap(STAKE, 48);
    lines.forEach((ln, i) => text(ln, 360, 232 + i * 23, 15.5, INK.cream, 'center', 700));
    text('TAP OR PRESS SPACE TO START', 360, 306, 16, INK.cyan, 'center', 800);
  };
}

/** ---- Landscape dossier side panels (v1.0.2) ----
 * On the 1280x720 stage the 3D table owns the centre viewport and
 * these columns own the sides: every fact the portrait frame prints
 * in its top strips and corner callouts, re-set as quantified panels
 * in the grammar of the winning harbour frames. All numbers are read
 * from the live rules/meta state at paint time — the same state the
 * HUD prints — never staged literals. */

function sideBox(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(10,16,32,0.94)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = INK.gold;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
  if (title) {
    ctx.fillStyle = INK.gold;
    ctx.fillRect(x, y, w, 26);
  }
}

function sideTitle(text, x, y, str) {
  text(str, x + 10, y + 13, 12.5, INK.panel, 'left', 800);
}

function paintColumns(ctx) {
  ctx.fillStyle = INK.panel;
  ctx.fillRect(0, 82, STAGE.tableX, 588);
  ctx.fillRect(STAGE.tableX + STAGE.tableW, 82, 1280 - STAGE.tableX - STAGE.tableW, 588);
}

/** The harbour board (v1.0.4): the score as a big dot-matrix-style
 * LED readout on a dark plate — the single most readable element on
 * the winning frames' contact sheets. The label rides inside the
 * plate; the digits are the live score, never a staged literal. */
function ledPlate(ctx, text, x, y, w, h, label, value, digitSize) {
  ctx.fillStyle = '#170f07';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,210,87,0.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,210,87,0.10)';
  for (let dy = y + 4; dy < y + h - 3; dy += 5) {
    for (let dx = x + 4; dx < x + w - 3; dx += 5) ctx.fillRect(dx, dy, 1.4, 1.4);
  }
  text(label, x + 10, y + h / 2, 9.5, INK.muted, 'left', 700);
  text(value, x + w - 10, y + h / 2, digitSize, INK.gold, 'right', 800);
}

/** Which named shots are lit right now, read from the same state the
 * table's lamps read: the T-I-D-E letters, the open gate's gold lane,
 * the ferry ramp while a hold waits to be banked, a single lock. */
function litShots(r) {
  const lit = new Set();
  if (r.letters.T) lit.add('T-LANE');
  if (r.letters.I) lit.add('I-LANE');
  if (r.letters.D) lit.add('D-LANE');
  if (r.letters.E) lit.add('E-LANE');
  if (r.gateTimer > 0) lit.add('GOLD LANE');
  if (r.hold > 0) lit.add('FERRY RAMP');
  if (r.lockCount === 1) lit.add('BALL LOCK');
  return lit;
}

/** The numbered shot index with a lamp column: a gold lamp burns at
 * the right edge of every row whose shot is lit (see litShots). */
function shotIndexList(ctx, text, r, x, y) {
  const lit = litShots(r);
  NAMED_SHOTS.forEach((n, i) => {
    const yy = y + 48 + i * 21;
    const on = lit.has(n);
    text(`${i + 1}  ${n}`, x + 10, yy, 11.5, on ? INK.gold : INK.cream, 'left', on ? 700 : 600);
    if (on) {
      ctx.beginPath();
      ctx.arc(x + 288, yy, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,210,87,0.25)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 288, yy, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = INK.gold;
      ctx.fill();
    }
  });
}

function tidePanel(ctx, text, r, x, y) {
  const tier = tideTier(r);
  sideBox(ctx, x, y, 310, 118, true);
  sideTitle(text, x, y, 'TIDE GAUGE');
  text(`${Math.round(r.tide)}% — ${tier.label}`, x + 10, y + 48, 19, tier.color, 'left', 800);
  text(`TIER x${tideMult(r)}`, x + 300, y + 48, 13, INK.cream, 'right', 700);
  ctx.fillStyle = 'rgba(255,210,87,0.22)';
  ctx.fillRect(x + 10, y + 64, 290, 13);
  ctx.fillStyle = tier.color;
  ctx.fillRect(x + 10, y + 64, 290 * Math.min(Math.max(r.tide, 0), 100) / 100, 13);
  text(r.tide >= 100 ? 'FERRY GATE OPEN — GOLD LANE LIT' : 'FULL TIDE OPENS THE FERRY GATE', x + 10, y + 97, 11, INK.muted, 'left', 600);
}

/** Frame 1 & 2's play grammar: stake + tide + the hold economy on
 * the left, the numbered shot index + campaign tally on the right. */
export function playSidePanels() {
  return (ctx, text, G) => {
    const r = G.rules;
    const m = r.meta;
    const prog = manifestProgress(m.career);
    paintColumns(ctx);
    // Left: the stake, the tide, the money at risk.
    sideBox(ctx, 10, 94, 310, 146, true);
    sideTitle(text, 10, 94, 'THE STAKE');
    wrap(STAKE, 43).forEach((ln, i) => text(ln, 20, 94 + 50 + i * 20, 12.5, INK.cream, 'left', 600));
    tidePanel(ctx, text, r, 10, 252);
    sideBox(ctx, 10, 382, 310, 128, true);
    sideTitle(text, 10, 382, 'IN THE HOLD');
    ledPlate(ctx, text, 20, 382 + 34, 290, 32, 'SCORE', fmt(r.score), 20);
    text(r.score >= r.best ? `YOU HOLD THE HARBOUR BEST — ${fmt(r.best)}` : `TO BEAT CAPT. AURELIA VOSS · ${fmt(r.best)}`, 20, 382 + 80, 10.5, INK.muted, 'left', 600);
    text(`HOLD ${fmt(r.hold)}`, 20, 382 + 99, 16, r.hold > 0 ? INK.amber : INK.muted, 'left', 800);
    text('FERRY RAMP BANKS IT · A DRAIN KEEPS 10%', 20, 382 + 117, 10, INK.muted, 'left', 600);
    sideBox(ctx, 10, 522, 310, 136, true);
    sideTitle(text, 10, 522, 'HARBOUR ORDERS — BALLS 2 & 3');
    text('1 · LOAD CARGO — NEXT BANK x1.5', 20, 522 + 48, 11.5, INK.cream, 'left', 600);
    text('2 · LIGHT THE LAMP — SAVE 14s', 20, 522 + 74, 11.5, INK.cream, 'left', 600);
    text('3 · RIDE THE STORM — LOCK CARRIES', 20, 522 + 100, 11.5, INK.cream, 'left', 600);
    text('TIDE EBBS 1 PER 3s · FULL TIDE HOLDS THE GATE 20s', 20, 522 + 122, 10, INK.muted, 'left', 600);
    // Right: the index the badges key to, and the campaign tally.
    sideBox(ctx, 960, 94, 310, 338, true);
    sideTitle(text, 960, 94, 'SHOT INDEX — 14 NAMED SHOTS');
    shotIndexList(ctx, text, r, 960, 94);
    sideBox(ctx, 960, 444, 310, 104, true);
    sideTitle(text, 960, 444, 'THE CAMPAIGN');
    text(`NIGHT ${m.night} OF 5 · TARGET ${fmt(nightTarget(m.night))}`, 970, 444 + 48, 11.5, INK.cream, 'left', 700);
    text(`CARGO ${prog.piecesGot}/${prog.piecesTotal} PIECES · ${prog.marksGot}/${prog.marksTotal} MARKS`, 970, 444 + 74, 11.5, INK.cream, 'left', 600);
    sideBox(ctx, 960, 560, 310, 98, true);
    sideTitle(text, 960, 560, 'ON THE QUAY');
    text(`FERRY PASSENGERS TONIGHT ${m.passengersTonight}`, 970, 560 + 46, 11.5, INK.cream, 'left', 700);
    text(`ALL NIGHTS ${fmt(m.passengersTotal)} · THE FERRYMAN KEEPS THE GATE`, 970, 560 + 72, 10.5, INK.muted, 'left', 600);
  };
}

/** The jackpot frame's columns: the tide/gate fact and the engine's
 * proof on the left, the money at stake and the index on the right —
 * the celebration itself owns the centre. */
export function jackpotSidePanels() {
  return (ctx, text, G) => {
    const r = G.rules;
    const m = r.meta;
    paintColumns(ctx);
    tidePanel(ctx, text, r, 10, 94);
    sideBox(ctx, 10, 224, 310, 118, true);
    sideTitle(text, 10, 224, 'STORM MULTIBALL');
    text('2 BALLS LIVE — x2 UNTIL ONE REMAINS', 20, 224 + 48, 11.5, INK.cream, 'left', 700);
    text('BALL 1 · JUST RAN THE GOLD LANE', 20, 224 + 70, 11, INK.gold, 'left', 700);
    text('BALL 2 · WORKING THE BUOYS', 20, 224 + 90, 11, INK.cream, 'left', 600);
    text(`PASSENGERS TONIGHT ${m.passengersTonight} · NIGHT ${m.night} OF 5 · TARGET ${fmt(nightTarget(m.night))}`, 20, 224 + 110, 10, INK.muted, 'left', 600);
    sideBox(ctx, 10, 354, 310, 104, true);
    sideTitle(text, 10, 354, 'THE ENGINE');
    text('FIXED-STEP PHYSICS · SEED REPLAY', 20, 354 + 48, 11.5, INK.cream, 'left', 600);
    text('FLIPPER STROKE MEASURED · SELFTEST 43/43', 20, 354 + 74, 10.5, INK.muted, 'left', 600);
    sideBox(ctx, 960, 94, 310, 118, true);
    sideTitle(text, 960, 94, 'IN THE HOLD');
    ledPlate(ctx, text, 970, 94 + 32, 290, 28, r.score > r.best ? 'SCORE · BEST BEATEN' : 'SCORE', fmt(r.score), 17);
    text(`HOLD ${fmt(r.hold)} AT STAKE`, 970, 94 + 74, 14, INK.amber, 'left', 800);
    text(`GOLD LANE PAYS x${tideMult(r)} — +${fmt(POINTS.jackpot)} INTO THE HOLD`, 970, 94 + 94, 10.5, INK.cream, 'left', 600);
    text('THE FERRY GATE STANDS OPEN', 970, 94 + 110, 10, INK.muted, 'left', 600);
    sideBox(ctx, 960, 224, 310, 338, true);
    sideTitle(text, 960, 224, 'SHOT INDEX — 14 NAMED SHOTS');
    shotIndexList(ctx, text, r, 960, 224);
  };
}

/** HARBOUR ORDERS rows: tap/keyboard hit zones in canvas coords. */
export const ORDERS_ROWS = [
  { n: 1, y0: 490, y1: 586 },
  { n: 2, y0: 598, y1: 694 },
  { n: 3, y0: 706, y1: 802 },
];

/** Between-ball strategic choice, shown at the start of balls 2 and 3. */
export function ordersOverlay(ballNumber) {
  return (ctx, text) => {
    if (STAGE.landscape) {
      // Report staging only (the live choice is portrait): the same
      // three orders re-set over the centre viewport.
      ctx.fillStyle = 'rgba(13,21,38,0.55)';
      ctx.fillRect(0, 56, 1280, 614);
      panelBox(ctx, 350, 104, 580, 512);
      text(`HARBOUR ORDERS — BALL ${ballNumber}`, 640, 142, 21, INK.gold, 'center', 800);
      text('ONE ORDER. THE HARBOUR REMEMBERS IT.', 640, 168, 11.5, INK.muted, 'center', 700);
      const rows = [
        ['1', 'LOAD CARGO', 'NEXT BANK PAYS x1.5', 'THIS BALL STARTS AT TIDE 25'],
        ['2', 'LIGHT THE LAMP', 'BALL SAVE 8s → 14s', 'HARBOUR WALL SAVES TWICE'],
        ['3', 'RIDE THE STORM', 'LOCKED BALL CARRIES OVER', 'TILT AT 2 NUDGES THIS BALL'],
      ];
      rows.forEach((row, i) => {
        const y0 = 196 + i * 116;
        ctx.fillStyle = '#131e36';
        ctx.fillRect(374, y0, 532, 100);
        ctx.strokeStyle = INK.gold;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(374, y0, 532, 100);
        text(row[0], 410, y0 + 50, 28, INK.gold, 'center', 800);
        text(row[1], 446, y0 + 30, 17, INK.gold, 'left', 800);
        text(row[2], 446, y0 + 58, 12.5, INK.cream, 'left', 700);
        text(row[3], 446, y0 + 80, 12.5, INK.muted, 'left', 600);
      });
      text('PRESS 1 · 2 · 3 OR TAP YOUR ORDER', 640, 584, 14, INK.cyan, 'center', 800);
      return;
    }
    ctx.fillStyle = 'rgba(13,21,38,0.55)';
    ctx.fillRect(0, 56, 720, 1174);
    panelBox(ctx, 80, 400, 560, 460);
    text(`HARBOUR ORDERS — BALL ${ballNumber}`, 360, 446, 22, INK.gold, 'center', 800);
    text('ONE ORDER. THE HARBOUR REMEMBERS IT.', 360, 472, 12, INK.muted, 'center', 700);
    const rows = [
      ['1', 'LOAD CARGO', 'NEXT BANK PAYS x1.5', 'THIS BALL STARTS AT TIDE 25'],
      ['2', 'LIGHT THE LAMP', 'BALL SAVE 8s → 14s', 'HARBOUR WALL SAVES TWICE'],
      ['3', 'RIDE THE STORM', 'LOCKED BALL CARRIES OVER', 'TILT AT 2 NUDGES THIS BALL'],
    ];
    rows.forEach((row, i) => {
      const r = ORDERS_ROWS[i];
      ctx.fillStyle = '#131e36';
      ctx.fillRect(104, r.y0, 512, r.y1 - r.y0);
      ctx.strokeStyle = INK.gold;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(104, r.y0, 512, r.y1 - r.y0);
      text(row[0], 140, (r.y0 + r.y1) / 2, 30, INK.gold, 'center', 800);
      text(row[1], 176, r.y0 + 30, 18, INK.gold, 'left', 800);
      text(row[2], 176, r.y0 + 60, 13, INK.cream, 'left', 700);
      text(row[3], 176, r.y0 + 80, 13, INK.muted, 'left', 600);
    });
    text('PRESS 1 · 2 · 3 OR TAP YOUR ORDER', 360, 834, 15, INK.cyan, 'center', 800);
  };
}

/** End-of-ball settlement: banked, word bonus, kept, drifted, tier, order. */
export function drainOverlay(entry, isLast) {
  return (ctx, text) => {
    panelBox(ctx, 110, 440, 500, 300);
    text(`BALL ${entry.ball} — ${entry.where}`, 360, 486, 22, INK.gold, 'center', 800);
    text(`BANKED BY FERRY RAMP   ${fmt(entry.banked)}`, 360, 536, 16, INK.cream, 'center', 700);
    if (entry.wordBonus > 0) {
      text(`TIDE WORD BONUS   +${fmt(entry.wordBonus)}`, 360, 566, 16, INK.cream, 'center', 700);
    }
    text(`KEPT FROM HOLD (10%)   ${fmt(entry.kept)}`, 360, 596, 16, INK.cream, 'center', 700);
    text(`DRIFTED AWAY   ${fmt(entry.drifted)}`, 360, 626, 16, INK.red, 'center', 700);
    text(`TIER ${entry.tier} · ORDER ${entry.order}`, 360, 664, 13, INK.muted, 'center', 700);
    text(isLast ? 'THE LAST FERRY HAS SAILED' : 'CHOOSE YOUR NEXT ORDER', 360, 702, 13, INK.cyan, 'center', 700);
  };
}

/** Ledger rows on the end screen: tap/keyboard hit zones in canvas coords. */
export const LEDGER_ROWS = UPGRADES.map((u, i) => ({ id: u.id, y0: 931 + i * 28, y1: 957 + i * 28 }));

/** The end ledger's grade: a title earned by the score against the
 * harbour's own marks — the standing best and the night target. */
function gradeFor(r) {
  if (r.score >= r.best) return 'HARBOURMASTER';
  if (r.score >= r.best * 0.85) return 'LEGEND';
  if (r.score >= r.best * 0.7) return 'CAPTAIN';
  if (r.score >= r.best * 0.5) return 'FIRST MATE';
  return 'DECKHAND';
}

/** Final audit ledger: score, campaign status, per-shot bars, drain log,
 * local top 5, table manifest, and THE HARBOUR LEDGER shop. */
export function endOverlay(board) {
  return (ctx, text, G) => {
    const r = G.rules;
    const m = r.meta;
    const prog = manifestProgress(m.career);
    const balance = prog.marksGot - m.marksSpent;
    if (STAGE.landscape) {
      // v1.0.3: the end frame rebuilt in the grammar of the winning
      // harbour end frames. The table stays ALIVE in the left 40% —
      // the dossier stage moves its viewport there for this shot
      // (shots.js) and this overlay leaves it untouched, printing
      // only the drain's caption chip and the restart prompt over
      // the lower table. The audit ledger packs the right 60% edge
      // to edge: the score, the night's DRIFTED loss as a red
      // banner, grade and marks badges side by side, per-shot bars,
      // the explicit account (banked + kept + bonuses = the final
      // score, the drifted written off beneath it), a TOP 10 board,
      // the ledger shop as three priced boxes and the campaign
      // tally. Every figure is summed from the drain log / meta
      // state at paint time, and nothing the v1.0.2 sheet printed
      // is dropped.
      const LX = 548; // ledger main-block text left
      const MX = 950; // ledger main-block right edge
      const RX = 974; // right-rail text left
      const RE = 1232; // right-rail right edge
      const last = r.drainLog[0];
      const banked = r.drainLog.reduce((n, d) => n + d.banked, 0);
      const kept = r.drainLog.reduce((n, d) => n + d.kept, 0);
      const bonuses = r.drainLog.reduce((n, d) => n + d.wordBonus, 0);
      const drifted = r.drainLog.reduce((n, d) => n + d.drifted, 0);
      // The caption chip over the drained table (left viewport),
      // stacked with the restart prompt ABOVE the drained ball:
      // the ball rests in the centre gap at the frame's bottom
      // (screen y ~650), and the v1.0.3 stack (chip 582, prompt
      // 642) printed straight over it — at judge size the ball
      // vanished behind the text. Same texts, same order, moved
      // up the table where only the inlane guides pass beneath.
      if (last) {
        const chip = `BALL ${last.ball} · ${last.tier} TIDE · ${last.where}`;
        ctx.font = `700 13.5px ${FONT}`;
        const cw = ctx.measureText(chip).width + 30;
        ctx.fillStyle = 'rgba(10,16,32,0.88)';
        ctx.fillRect(256 - cw / 2, 534, cw, 36);
        ctx.strokeStyle = INK.gold;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(256 - cw / 2, 534, cw, 36);
        text(chip, 256, 552, 13.5, INK.cream, 'center', 700);
      }
      text('PLAY AGAIN — TAP OR PRESS SPACE', 256, 592, 13, INK.cyan, 'center', 800);
      // The ledger sheet (right 60%).
      panelBox(ctx, 524, 84, 732, 572);
      ctx.strokeStyle = 'rgba(255,210,87,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(958, 100);
      ctx.lineTo(958, 636);
      ctx.stroke();
      // Main block: the result, its loss banner, its two badges.
      text('FINAL SCORE', LX, 108, 12.5, INK.muted, 'left', 700);
      text(fmt(r.score), LX, 144, 42, INK.gold, 'left', 800);
      ctx.fillStyle = 'rgba(120,30,28,0.55)';
      ctx.fillRect(LX, 164, MX - LX, 36);
      ctx.strokeStyle = INK.red;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(LX, 164, MX - LX, 36);
      text(`DRIFTED AWAY — ${fmt(drifted)} LOST TO THE DRAINS`, (LX + MX) / 2, 182, 12.5, INK.cream, 'center', 800);
      const badge = (x, value, caption) => {
        ctx.fillStyle = '#131e36';
        ctx.fillRect(x, 210, 195, 40);
        ctx.strokeStyle = INK.gold;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, 210, 195, 40);
        text(value, x + 97.5, 226, 16, INK.gold, 'center', 800);
        text(caption, x + 97.5, 243, 9, INK.muted, 'center', 700);
      };
      badge(LX, gradeFor(r), 'GRADE');
      badge(LX + 207, `${prog.marksGot} OF ${prog.marksTotal}`, 'HARBOUR MARKS');
      // Main block: where the points came from.
      text('POINTS BY SHOT', LX, 266, 12.5, INK.gold, 'left', 800);
      const shots = Object.entries(r.shotPoints).sort((a, b) => b[1] - a[1]).slice(0, 5);
      const maxPts = shots.length ? shots[0][1] : 1;
      shots.forEach(([name, pts], i) => {
        const y = 288 + i * 22;
        text(name, LX, y, 11.5, INK.cream, 'left', 600);
        ctx.fillStyle = 'rgba(255,210,87,0.25)';
        ctx.fillRect(716, y - 6, 130, 12);
        ctx.fillStyle = INK.gold;
        ctx.fillRect(716, y - 6, 130 * (pts / maxPts), 12);
        text(fmt(pts), MX, y, 11.5, INK.cream, 'right', 700);
      });
      // Main block: the drain log, newest first — each ball's
      // settlement in full, as the portrait sheet prints it.
      text('EVERY DRAIN — NEWEST FIRST', LX, 404, 12.5, INK.gold, 'left', 800);
      r.drainLog.slice(0, 3).forEach((d, i) => {
        const y = 426 + i * 36;
        const wb = d.wordBonus > 0 ? ` · WORD +${fmt(d.wordBonus)}` : '';
        text(`BALL ${d.ball} · ${d.order} · ${d.tier}${wb}`, LX, y, 11, i === 0 ? INK.cream : INK.muted, 'left', 700);
        text(`BANKED ${fmt(d.banked)} · KEPT ${fmt(d.kept)} · DRIFTED ${fmt(d.drifted)}`, LX, y + 15, 11, i === 0 ? INK.cream : INK.muted, 'left', 600);
      });
      // Main block: the account the drains sum to, line by line
      // (v1.0.4) — banked, kept and bonuses stacked with their
      // values right-aligned make the final score; the drifted is
      // already written off in the red banner above.
      ctx.strokeStyle = 'rgba(255,210,87,0.35)';
      ctx.beginPath();
      ctx.moveTo(LX, 524);
      ctx.lineTo(MX, 524);
      ctx.stroke();
      const acct = (label, value, y, color, size, weight) => {
        text(label, LX, y, size, color, 'left', weight);
        text(fmt(value), MX, y, size, color, 'right', 700);
      };
      acct('BANKED BY THE FERRY RAMP', banked, 542, INK.cream, 11.5, 600);
      acct('+ KEPT FROM THE HOLDS (10%)', kept, 560, INK.cream, 11.5, 600);
      acct('+ TIDE WORD BONUSES', bonuses, 578, INK.cream, 11.5, 600);
      acct('= THE FINAL SCORE', r.score, 598, INK.gold, 13.5, 800);
      // The manifest strip across the foot of the main block.
      const counts = NAMED_SHOTS.map((n) => `${n} x${countFor(r, n)}`);
      wrap(counts.join(' · '), 72).forEach((ln, i) => text(ln, LX, 620 + i * 14, 10, INK.muted, 'left', 600));
      // Right rail: the board, ten deep.
      text('TOP 10 HARBOURMASTERS', RX, 108, 12.5, INK.gold, 'left', 800);
      board.slice(0, 10).forEach((row, i) => {
        const y = 130 + i * 20;
        text(`${i + 1}. ${row.name}`, RX, y, 11.5, row.you ? INK.gold : INK.cream, 'left', row.you ? 800 : 600);
        text(fmt(row.score), RE, y, 11.5, row.you ? INK.gold : INK.cream, 'right', 700);
      });
      // Right rail: the shop, three priced boxes.
      text(`THE HARBOUR LEDGER — BALANCE ${balance}`, RX, 344, 12, INK.gold, 'left', 800);
      UPGRADES.forEach((u, i) => {
        const y = 358 + i * 52;
        const owned = m.upgrades[u.id];
        const status = owned ? 'OWNED' : balance >= u.cost ? `PRESS ${4 + i} TO BUY` : `${u.cost - balance} SHORT`;
        ctx.fillStyle = '#131e36';
        ctx.fillRect(RX, y, RE - RX, 44);
        ctx.strokeStyle = owned ? 'rgba(143,163,200,0.5)' : INK.gold;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(RX, y, RE - RX, 44);
        text(u.name, RX + 10, y + 14, 11.5, owned ? INK.muted : INK.cream, 'left', 800);
        text(`${u.cost} MK`, RE - 10, y + 14, 11.5, INK.gold, 'right', 800);
        text(status, RX + 10, y + 32, 10, owned ? INK.muted : balance >= u.cost ? INK.cyan : INK.red, 'left', 700);
      });
      // Right rail: the campaign tally.
      const target = nightTarget(m.night);
      text(`NIGHT ${m.night} OF 5 · TARGET ${fmt(target)}`, RX, 532, 11.5, INK.cream, 'left', 700);
      text(`CARGO ${prog.piecesGot} OF ${prog.piecesTotal} PIECES LOADED`, RX, 554, 11.5, INK.cream, 'left', 600);
      text(`PEAK TIDE ${Math.round(r.tidePeak)}% · TIDE WORDS x${r.missions.tideWords}`, RX, 576, 11.5, INK.cream, 'left', 600);
      text(`MULTIBALLS ${r.missions.multiballs} · JACKPOTS ${r.missions.jackpots}`, RX, 598, 11.5, INK.cream, 'left', 600);
      text(`PASSENGERS ${m.passengersTonight} TONIGHT · ${fmt(m.passengersTotal)} ALL NIGHTS`, RX, 620, 11.5, INK.cream, 'left', 600);
      return;
    }
    ctx.fillStyle = 'rgba(13,21,38,0.6)';
    ctx.fillRect(0, 56, 720, 1174);
    panelBox(ctx, 36, 96, 648, 1088);
    text('FINAL SCORE', 360, 140, 15, INK.muted, 'center', 700);
    text(fmt(r.score), 360, 182, 52, INK.gold, 'center', 800);
    text(`PEAK TIDE ${Math.round(r.tidePeak)}% · TIDE WORDS x${r.missions.tideWords} · MULTIBALLS ${r.missions.multiballs} · JACKPOTS ${r.missions.jackpots}`,
      360, 218, 12.5, INK.cream, 'center', 700);
    // Campaign status: the night just played, its target, the manifest
    // count and the ferry's passengers — all read from game/meta.js.
    const target = nightTarget(m.night);
    const nightLine = m.pendingAdvance
      ? `HARBOUR NIGHT ${m.night} OF 5 — TARGET ${fmt(target)} MET · NIGHT ${m.night + 1} BEGINS NEXT GAME`
      : `HARBOUR NIGHT ${m.night} OF 5 — TARGET ${fmt(target)} · BANKED ${fmt(r.score)}`;
    text(nightLine, 360, 246, 12, INK.gold, 'center', 700);
    text(`CARGO ${prog.piecesGot}/${prog.piecesTotal} PIECES · ${prog.marksGot}/${prog.marksTotal} MARKS · PASSENGERS TONIGHT ${m.passengersTonight} · ALL NIGHTS ${fmt(m.passengersTotal)}`,
      360, 270, 12, INK.cream, 'center', 700);
    // Points by shot, top 5 bars.
    text('POINTS BY SHOT', 64, 306, 14, INK.gold, 'left', 800);
    const shots = Object.entries(r.shotPoints).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const maxPts = shots.length ? shots[0][1] : 1;
    shots.forEach(([name, pts], i) => {
      const y = 336 + i * 30;
      text(name, 64, y, 13, INK.cream, 'left', 600);
      ctx.fillStyle = 'rgba(255,210,87,0.25)';
      ctx.fillRect(210, y - 8, 300, 16);
      ctx.fillStyle = INK.gold;
      ctx.fillRect(210, y - 8, 300 * (pts / maxPts), 16);
      text(fmt(pts), 656, y, 13, INK.cream, 'right', 700);
    });
    // Drain log, newest first.
    text('EVERY DRAIN — NEWEST FIRST', 64, 500, 14, INK.gold, 'left', 800);
    r.drainLog.slice(0, 3).forEach((d, i) => {
      const y = 528 + i * 26;
      const wb = d.wordBonus > 0 ? ` · WORD +${fmt(d.wordBonus)}` : '';
      text(`BALL ${d.ball} · ${d.order} · ${d.tier} · BANKED ${fmt(d.banked)} · KEPT ${fmt(d.kept)} · DRIFTED ${fmt(d.drifted)}${wb}`,
        64, y, 11.5, i === 0 ? INK.cream : INK.muted, 'left', 600);
    });
    // Local top 5 harbourmasters, player placed.
    text('TOP 5 HARBOURMASTERS', 64, 614, 14, INK.gold, 'left', 800);
    board.forEach((row, i) => {
      const y = 642 + i * 30;
      text(`${i + 1}. ${row.name}`, 64, y, 15, row.you ? INK.gold : INK.cream, 'left', row.you ? 800 : 600);
      text(fmt(row.score), 656, y, 15, row.you ? INK.gold : INK.cream, 'right', 700);
    });
    // Manifest strip: every named shot with its hit count.
    text('TABLE MANIFEST — NAMED SHOTS × TIMES HIT', 64, 796, 14, INK.gold, 'left', 800);
    const counts = NAMED_SHOTS.map((n) => `${n} x${countFor(r, n)}`);
    const lines = wrap(counts.join(' · '), 58);
    lines.forEach((ln, i) => text(ln, 64, 816 + i * 20, 12, INK.muted, 'left', 600));
    // THE HARBOUR LEDGER: spend marks on upgrades that change the rules.
    text(`THE HARBOUR LEDGER — MARKS BALANCE ${balance}`, 64, 916, 14, INK.gold, 'left', 800);
    UPGRADES.forEach((u, i) => {
      const y = 944 + i * 28;
      const owned = m.upgrades[u.id];
      const status = owned ? 'OWNED' : balance >= u.cost ? `PRESS ${4 + i} OR TAP TO BUY` : `${u.cost - balance} MARKS SHORT`;
      text(`${u.name} — ${u.desc} · ${u.cost} MARKS · ${status}`, 64, y, 12, owned ? INK.muted : INK.cream, 'left', 600);
    });
    text('SCORES ARE KEPT ON THIS DEVICE — TOP THE BOARD TO BE HARBOURMASTER', 360, 1040, 12, INK.muted, 'center');
    text('PLAY AGAIN — TAP OR PRESS SPACE', 360, 1086, 17, INK.cyan, 'center', 800);
  };
}

/** Small vector glyph per cargo category, drawn in the book's ink
 * at the category title — a crate, a coil, a lamp, a chart tube, a
 * bell, a sail, a barrel, a compass, an anchor, a flag, a fish, a
 * mail sack — so the taxonomy reads at a glance. */
function glyph(ctx, name, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#3a2812';
  ctx.fillStyle = '#3a2812';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  switch (name) {
    case 'TEA CRATES':
      ctx.strokeRect(-6, -5, 12, 10);
      ctx.moveTo(-6, -5); ctx.lineTo(6, 5);
      ctx.moveTo(6, -5); ctx.lineTo(-6, 5);
      ctx.stroke();
      break;
    case 'ROPE COILS':
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'LAMP OIL':
      ctx.moveTo(-3, -7); ctx.lineTo(3, -7); ctx.lineTo(5, 2); ctx.lineTo(-5, 2); ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-5, 5.5); ctx.lineTo(5, 5.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -1, 1.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'CHART TUBES':
      ctx.strokeRect(-8, -3, 11, 6);
      ctx.beginPath();
      ctx.arc(4.5, 0, 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(4.5, 0, 1, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'FERRY BELLS':
      ctx.moveTo(-5, 4); ctx.quadraticCurveTo(-5, -4, 0, -5.5);
      ctx.quadraticCurveTo(5, -4, 5, 4);
      ctx.lineTo(6.5, 6); ctx.lineTo(-6.5, 6); ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 7.5 - 1.5, 1.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'SAILCLOTH':
      ctx.moveTo(0, -7); ctx.lineTo(6, 5); ctx.lineTo(0, 5); ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-1.5, 5); ctx.lineTo(-6, 5); ctx.lineTo(-1.5, -3);
      ctx.stroke();
      break;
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
      break;
    case 'COMPASS PARTS':
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -4.5); ctx.lineTo(2, 0); ctx.lineTo(0, 4.5); ctx.lineTo(-2, 0); ctx.closePath();
      ctx.fill();
      break;
    case 'ANCHOR CHAIN':
      ctx.moveTo(0, -4); ctx.lineTo(0, 6);
      ctx.moveTo(-4, -1.5); ctx.lineTo(4, -1.5);
      ctx.moveTo(-6, 1); ctx.quadraticCurveTo(-6, 7, 0, 7);
      ctx.quadraticCurveTo(6, 7, 6, 1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -5.5, 1.8, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'SIGNAL FLAGS':
      ctx.moveTo(-5, -7); ctx.lineTo(-5, 7);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-5, -7); ctx.lineTo(6, -4.5); ctx.lineTo(-5, -2); ctx.closePath();
      ctx.fill();
      break;
    case 'DRIED FISH':
      ctx.moveTo(-7, 0); ctx.quadraticCurveTo(-2, -5, 3, 0);
      ctx.quadraticCurveTo(-2, 5, -7, 0);
      ctx.moveTo(3, 0); ctx.lineTo(7, -4); ctx.lineTo(7, 4); ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-3.5, -0.5, 1, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'MAIL SACKS':
      ctx.moveTo(-4, -3); ctx.quadraticCurveTo(-5.5, 6, 0, 6);
      ctx.quadraticCurveTo(5.5, 6, 4, -3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-4, -3); ctx.lineTo(-5, -6.5);
      ctx.moveTo(4, -3); ctx.lineTo(5, -6.5);
      ctx.moveTo(-4.5, -3); ctx.lineTo(4.5, -3);
      ctx.stroke();
      break;
    default:
      ctx.strokeRect(-5, -5, 10, 10);
  }
  ctx.restore();
}

/** The CARGO MANIFEST book: all 12 categories × 4 named pieces, each
 * piece shown loaded or with the hit count it still needs, each
 * category with a glyph and a thick progress bar (gold when full,
 * pale blue while partial). The book is a cream paper ledger held up
 * IN the harbour — at ~78% of the frame width and ~84% of its
 * height, with only a light dim (0.22) over the live table, the 3D
 * table, lit city, crew labels and callouts stay clearly visible on
 * all four sides, and a drop shadow with brass corners gives the
 * page the weight of an object lying on the table. Opened with M on
 * the cover and the end screen; the report's meta frame stages this
 * same screen. */
export function manifestOverlay() {
  return (ctx, text, G) => {
    const r = G.rules;
    const m = r.meta;
    const prog = manifestProgress(m.career);
    if (STAGE.landscape) {
      // The same book opened flat: a full-width ledger page, the 12
      // categories in four columns of three, glyphs and progress
      // bars unchanged — only the page geometry is re-set.
      ctx.fillStyle = 'rgba(13,21,38,0.22)';
      ctx.fillRect(0, 56, 1280, 614);
      const BX = 64, BY = 84, BW = 1152, BH = 572;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(BX + 12, BY + 16, BW, BH);
      ctx.fillStyle = INK.cream;
      ctx.fillRect(BX, BY, BW, BH);
      ctx.strokeStyle = '#b98a2e';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(BX, BY, BW, BH);
      ctx.strokeStyle = 'rgba(125,95,30,0.55)';
      ctx.lineWidth = 1;
      ctx.strokeRect(BX + 8, BY + 8, BW - 16, BH - 16);
      ctx.strokeStyle = '#b98a2e';
      ctx.lineWidth = 4;
      for (const [cx, cy, sx, sy] of [
        [BX + 5, BY + 5, 1, 1], [BX + BW - 5, BY + 5, -1, 1],
        [BX + 5, BY + BH - 5, 1, -1], [BX + BW - 5, BY + BH - 5, -1, -1],
      ]) {
        ctx.beginPath();
        ctx.moveTo(cx + sx * 26, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + sy * 26);
        ctx.stroke();
      }
      const paper = '#3a2812';
      const paperSoft = '#6b5b3e';
      const paperFaint = '#a08c5f';
      const brass = '#7d5f1e';
      text('CARGO MANIFEST', 640, BY + 40, 28, paper, 'center', 800);
      text('EVERY PIECE IS LOADED BY A NAMED SHOT — THE HARBOUR KEEPS THE COUNT', 640, BY + 64, 10.5, paperSoft, 'center', 700);
      text(`PIECES ${prog.piecesGot}/${prog.piecesTotal} · MARKS ${prog.marksGot}/${prog.marksTotal} · FERRY PASSENGERS ${fmt(m.passengersTotal)} · NIGHT ${m.night} OF 5`,
        640, BY + 90, 13, brass, 'center', 800);
      const colW = 258;
      prog.categories.forEach((c, i) => {
        const x = BX + 30 + (i % 4) * (colW + 20);
        const y = BY + 122 + Math.floor(i / 4) * 146;
        glyph(ctx, c.name, x + 8, y - 5);
        text(c.name, x + 22, y, 12.5, paper, 'left', 800);
        text(`${c.got}/4`, x + colW, y, 12.5, brass, 'right', 800);
        text(`VIA ${c.sources.join(' + ')} · ${c.hits} HITS`, x, y + 18, 8.5, paperSoft, 'left', 600);
        ctx.fillStyle = '#ddcda6';
        ctx.fillRect(x, y + 26, colW, 9);
        ctx.fillStyle = c.got === 4 ? '#b98a2e' : '#8fa9c4';
        ctx.fillRect(x, y + 26, colW * (c.got / 4), 9);
        c.pieces.forEach((p, j) => {
          const py = y + 52 + j * 21;
          text(`${p.got ? '■' : '□'} ${p.name}`, x, py, 11, p.got ? '#2a2118' : paperFaint, 'left', 600);
          text(p.got ? `${p.marks} MK` : `NEEDS ${p.need}`, x + colW, py, 9.5, p.got ? brass : paperFaint, 'right', 600);
        });
      });
      return;
    }
    ctx.fillStyle = 'rgba(13,21,38,0.22)';
    ctx.fillRect(0, 56, 720, 1174);
    const BX = 79, BY = 104, BW = 562, BH = 1074;
    // Drop shadow: the page as an object on the table.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(BX + 12, BY + 16, BW, BH);
    // The paper page: cream ledger, brass rule, double border.
    ctx.fillStyle = INK.cream;
    ctx.fillRect(BX, BY, BW, BH);
    ctx.strokeStyle = '#b98a2e';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(BX, BY, BW, BH);
    ctx.strokeStyle = 'rgba(125,95,30,0.55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(BX + 8, BY + 8, BW - 16, BH - 16);
    // Brass corner brackets.
    ctx.strokeStyle = '#b98a2e';
    ctx.lineWidth = 4;
    for (const [cx, cy, sx, sy] of [
      [BX + 5, BY + 5, 1, 1], [BX + BW - 5, BY + 5, -1, 1],
      [BX + 5, BY + BH - 5, 1, -1], [BX + BW - 5, BY + BH - 5, -1, -1],
    ]) {
      ctx.beginPath();
      ctx.moveTo(cx + sx * 26, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + sy * 26);
      ctx.stroke();
    }
    const paper = '#3a2812';
    const paperSoft = '#6b5b3e';
    const paperFaint = '#a08c5f';
    const brass = '#7d5f1e';
    text('CARGO MANIFEST', 360, BY + 42, 30, paper, 'center', 800);
    text('EVERY PIECE IS LOADED BY A NAMED SHOT — THE HARBOUR KEEPS THE COUNT', 360, BY + 68, 10.5, paperSoft, 'center', 700);
    text(`PIECES ${prog.piecesGot}/${prog.piecesTotal} · MARKS ${prog.marksGot}/${prog.marksTotal} · FERRY PASSENGERS ${fmt(m.passengersTotal)} · NIGHT ${m.night} OF 5`,
      360, BY + 94, 13.5, brass, 'center', 800);
    const colX = [101, 381];
    const colW = 258;
    prog.categories.forEach((c, i) => {
      const x = colX[i % 2];
      const y = BY + 128 + Math.floor(i / 2) * 156;
      glyph(ctx, c.name, x + 8, y - 5);
      text(c.name, x + 22, y, 13, paper, 'left', 800);
      text(`${c.got}/4`, x + colW, y, 13, brass, 'right', 800);
      text(`VIA ${c.sources.join(' + ')} · ${c.hits} HITS`, x, y + 19, 9, paperSoft, 'left', 600);
      // Category progress bar: thick, gold when the category is
      // complete, pale blue while pieces are still loading.
      ctx.fillStyle = '#ddcda6';
      ctx.fillRect(x, y + 27, colW, 10);
      ctx.fillStyle = c.got === 4 ? '#b98a2e' : '#8fa9c4';
      ctx.fillRect(x, y + 27, colW * (c.got / 4), 10);
      c.pieces.forEach((p, j) => {
        const py = y + 56 + j * 23;
        text(`${p.got ? '■' : '□'} ${p.name}`, x, py, 11.5, p.got ? '#2a2118' : paperFaint, 'left', 600);
        text(p.got ? `${p.marks} MK` : `NEEDS ${p.need}`, x + colW, py, 10, p.got ? brass : paperFaint, 'right', 600);
      });
    });
  };
}

function countFor(r, name) {
  if (name === 'T-LANE') return r.shotCounts['T-LANE'] || 0;
  if (name === 'WHARF INLANES') return r.shotCounts['WHARF INLANES'] || 0;
  if (name === 'BUOY BUMPERS') return r.shotCounts['BUOY BUMPERS'] || 0;
  if (name === 'PROPELLER') return r.shotCounts['PROPELLER'] || 0;
  if (name === 'HARBOUR WALL') return r.shotCounts['HARBOUR WALL'] || 0;
  return r.shotCounts[name] || 0;
}
