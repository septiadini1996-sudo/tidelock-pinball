// hud.js — heads-up display: score strip, tide gauge, formula banner.
// Screen-space painting only; every number reads live rules state.
// HUD strip, NOW line, footer, formula chip and banner (screen space).
// Split from render.js in v1.16 (mechanical move, no logic change):
// functions receive the shared renderer scope S and call siblings
// in other modules through it.

import { POINTS, formulaLine, statusLine, tideMult, tideTier } from '../rules.js';
import { NAMED_SHOTS, footerStrip } from '../table.js';
import { manifestProgress, nightTarget } from '../meta.js';
import { FONT, INK, SCREEN, STAGE, VIEW, fmt } from './palette.js';

// Centre of the 3D table's screen area: the frame centre in the
// portrait game, the centre viewport's middle on the landscape stage.
const tableCx = () => (STAGE.landscape ? STAGE.tableX + STAGE.tableW / 2 : VIEW.width / 2);

export function createHud(S) {
  function drawHud(r) {
    S.ctx.fillStyle = STAGE.hud === 'G' ? '#0d2233' : INK.panel;
    S.ctx.fillRect(0, 0, VIEW.width, VIEW.hud);
    S.ctx.fillStyle = INK.gold;
    S.ctx.fillRect(0, VIEW.hud - 2, VIEW.width, 2);
    const y = VIEW.hud / 2;
    const tier = tideTier(r);
    const dot = (cx) => {
      S.ctx.beginPath();
      S.ctx.arc(cx, y, 6, 0, Math.PI * 2);
      S.ctx.fillStyle = tier.color;
      S.ctx.fill();
    };
    if (STAGE.landscape) {
      // The same seven facts spread across the full 1280 strip.
      // Under the HUD variants every size honours spec point 3
      // (>= 12 px on this 720p stage = 18 px at 1080p).
      const min = STAGE.hud ? 12.5 : 11;
      S.text('EMBERTIDE', 12, y, 19, INK.gold, 'left', 800);
      S.text(`BALL ${Math.min(r.ballNumber, 3)} OF 3`, 176, y, 13, INK.cream);
      S.text(`SCORE ${fmt(r.score)}`, 330, y, STAGE.hud ? 17 : 14, INK.cream, 'left', 700);
      dot(566);
      S.text(tier.label, 578, y, min, tier.color, 'left', 700);
      S.text(`HOLD ${fmt(r.hold)}`, 726, y, 14, r.hold > 0 ? INK.amber : INK.muted, 'left', 700);
      S.text(`TIER x${tideMult(r)}`, 916, y, 13, INK.cream, 'left', 700);
      S.text(`HI ${fmt(Math.max(r.best, r.score))}`, 1268, y, min, INK.muted, 'right');
      return;
    }
    S.text('EMBERTIDE', 12, y, 19, INK.gold, 'left', 800);
    S.text(`BALL ${Math.min(r.ballNumber, 3)} OF 3`, 116, y, 12.5, INK.cream);
    S.text(`SCORE ${fmt(r.score)}`, 200, y, 14, INK.cream, 'left', 700);
    dot(352);
    S.text(tier.label, 364, y, 11, tier.color, 'left', 700);
    S.text(`HOLD ${fmt(r.hold)}`, 470, y, 13.5, r.hold > 0 ? INK.amber : INK.muted, 'left', 700);
    S.text(`TIER x${tideMult(r)}`, 576, y, 12.5, INK.cream, 'left', 700);
    S.text(`HI ${fmt(Math.max(r.best, r.score))}`, 708, y, 11, INK.muted, 'right');
  }

  function drawNowLine(r) {
    S.ctx.fillStyle = STAGE.hud === 'G' ? 'rgba(13,34,51,0.92)' : 'rgba(36,21,5,0.88)';
    S.ctx.fillRect(0, VIEW.hud, VIEW.width, 26);
    S.text(`NOW: ${statusLine(r)}`, 12, VIEW.hud + 13, 13, INK.cyan, 'left', 700);
  }

  function drawFooter(screen) {
    const y0 = VIEW.height - VIEW.footer;
    S.ctx.fillStyle = STAGE.hud === 'G' ? '#0d2233' : INK.panel;
    S.ctx.fillRect(0, y0, VIEW.width, VIEW.footer);
    S.ctx.fillStyle = INK.gold;
    S.ctx.fillRect(0, y0, VIEW.width, 2);
    S.text(footerStrip(), 12, y0 + 25, STAGE.hud ? 12.5 : 11, INK.gold, 'left', 700);
    if (screen === SCREEN.PLAY) {
      S.text('FLIP · PLUNGE · NUDGE', VIEW.width - 12, y0 + 25, STAGE.hud ? 12.5 : 10.5, INK.muted, 'right');
    }
  }

  function drawChip(r) {
    const line = formulaLine(r);
    S.ctx.font = `700 13px ${FONT}`;
    const w = S.ctx.measureText(line).width + 28;
    const cx = tableCx();
    const x = cx - w / 2;
    const y = VIEW.height - VIEW.footer - 46;
    S.ctx.fillStyle = 'rgba(36,21,5,0.90)';
    S.ctx.fillRect(x, y, w, 30);
    S.ctx.strokeStyle = INK.gold;
    S.ctx.lineWidth = 1.5;
    S.ctx.strokeRect(x, y, w, 30);
    S.text(line, cx, y + 15, 13, INK.cream, 'center', 700);
  }

  /** Live callout panels on the play frame (gen3d attack 3): two small
   * harbour panels over the top corners of the table, each printing a
   * real count from the campaign systems — the cargo manifest tally
   * and tonight's ferry manifest — never a decoration. */
  function drawCallouts(r) {
    const prog = manifestProgress(r.meta.career);
    const panel = (x, y, w, lines) => {
      S.ctx.fillStyle = 'rgba(36,21,5,0.90)';
      S.ctx.fillRect(x, y, w, 58);
      S.ctx.strokeStyle = INK.gold;
      S.ctx.lineWidth = 1.5;
      S.ctx.strokeRect(x, y, w, 58);
      S.text(lines[0], x + 10, y + 17, 12.5, INK.gold, 'left', 800);
      S.text(lines[1], x + 10, y + 40, 11.5, INK.cream, 'left', 600);
    };
    panel(10, 168, 252, [
      'CARGO MANIFEST',
      `${prog.piecesGot}/${prog.piecesTotal} PIECES · ${prog.marksGot}/${prog.marksTotal} MARKS LOADED`,
    ]);
    panel(458, 168, 252, [
      `NIGHT ${r.meta.night} OF 5 · TARGET ${fmt(nightTarget(r.meta.night))}`,
      `FERRY PASSENGERS TONIGHT ${r.meta.passengersTonight}`,
    ]);
  }

  /** The shot index (play frame): the 14 numbered badges on the
   * table keyed to their names, in two lines under the NOW strip —
   * the legend that makes the badges a readable density system. */
  function drawShotIndex() {
    S.ctx.fillStyle = 'rgba(36,21,5,0.88)';
    S.ctx.fillRect(0, VIEW.hud + 26, VIEW.width, 42);
    S.ctx.fillStyle = INK.gold;
    S.ctx.fillRect(0, VIEW.hud + 68, VIEW.width, 1);
    const label = (from, to) => NAMED_SHOTS.slice(from, to)
      .map((n, i) => `${from + i + 1} ${n}`).join(' · ');
    S.text(label(0, 7), VIEW.width / 2, VIEW.hud + 37, 10, INK.cream, 'center', 600);
    S.text(label(7, 14), VIEW.width / 2, VIEW.hud + 57, 10, INK.cream, 'center', 600);
  }

  /** The big action callout (play frame): one wide panel over the
   * lower-centre water naming the shot that matters NOW and its
   * arithmetic, read live from state — what the ferry ramp banks,
   * or what the gold lane pays when the tide fills. Hidden while a
   * banner owns the frame. */
  function drawActionCallout(r) {
    if (r.banner) return;
    let title;
    let sub;
    if (r.gateTimer > 0) {
      title = `GOLD LANE LIT — PAYS ${fmt(POINTS.jackpot * tideMult(r))}`;
      sub = `FURNACE GATE OPEN ${Math.ceil(r.gateTimer)}s — THROUGH THE GATE, INTO THE HOLD`;
    } else if (r.hold > 0) {
      title = `FERRY RAMP — BANKS ${fmt(r.hold)}`;
      sub = `AT FULL TIDE: GOLD LANE ${fmt(POINTS.jackpot)} x3 = ${fmt(POINTS.jackpot * 3)} INTO THE HOLD`;
    } else {
      title = 'RAISE THE EMBER TIDE';
      sub = `BUOY BUMPERS +6 TIDE · T-I-D-E LANES +8 · FULL TIDE OPENS THE FURNACE GATE`;
    }
    // Portrait: a wide panel over the lower-centre water. Landscape:
    // the same panel fitted to the centre viewport, lower over the
    // drain area where the foreground flippers frame it.
    const w = STAGE.landscape ? 500 : 500;
    const x = STAGE.landscape ? STAGE.tableX + 60 : 110;
    const y = STAGE.landscape ? 556 : 970;
    const cx = x + w / 2;
    S.ctx.fillStyle = 'rgba(36,21,5,0.93)';
    S.ctx.fillRect(x, y, w, 68);
    S.ctx.strokeStyle = INK.gold;
    S.ctx.lineWidth = 2;
    S.ctx.strokeRect(x, y, w, 68);
    S.text(title, cx, y + 24, 19, INK.gold, 'center', 800);
    S.text(sub, cx, y + 51, 11.5, INK.cream, 'center', 600);
  }

  /** Proof panels (jackpot frame): two quantified state panels
   * flanking the celebration — the tide/gate fact and the hold at
   * stake with its multiplier — printed from the same state the
   * banner celebrates, never decoration. */
  function drawProofPanels(r) {
    if (!r.banner || r.banner.text !== 'FURNACE JACKPOT!') return;
    const panel = (x, y, w, title, line) => {
      S.ctx.fillStyle = 'rgba(36,21,5,0.92)';
      S.ctx.fillRect(x, y, w, 62);
      S.ctx.strokeStyle = INK.gold;
      S.ctx.lineWidth = 1.5;
      S.ctx.strokeRect(x, y, w, 62);
      S.text(title, x + 12, y + 19, 13, INK.gold, 'left', 800);
      S.text(line, x + 12, y + 42, 11.5, INK.cream, 'left', 600);
    };
    if (STAGE.landscape) {
      // The proof pair stacks in the left column's free run (the
      // right column is the shot index's, end to end).
      panel(10, 470, 310, `TIDE ${Math.round(r.tide)}% — ${tideTier(r).label}`, 'FURNACE GATE OPEN · GOLD LANE LIT');
      panel(10, 544, 310, `HOLD ${fmt(r.hold)} AT STAKE`, `GOLD LANE PAYS x${tideMult(r)} — INTO THE HOLD`);
      return;
    }
    panel(10, 660, 250, `TIDE ${Math.round(r.tide)}% — ${tideTier(r).label}`, `FURNACE GATE OPEN · GOLD LANE LIT`);
    panel(460, 660, 250, `HOLD ${fmt(r.hold)} AT STAKE`, `GOLD LANE PAYS x${tideMult(r)} — INTO THE HOLD`);
  }

  function drawBanner(r) {
    if (!r.banner) return;
    const b = r.banner;
    const bad = b.text.includes('TILT');
    const cx = tableCx();
    const by = STAGE.landscape ? 300 : 526;
    S.ctx.fillStyle = 'rgba(36,21,5,0.92)';
    S.ctx.fillRect(cx - 270, by, 540, 104);
    S.ctx.strokeStyle = bad ? INK.red : INK.gold;
    S.ctx.lineWidth = 2.5;
    S.ctx.strokeRect(cx - 270, by, 540, 104);
    S.text(b.text, cx, by + 38, 34, bad ? INK.red : INK.gold, 'center', 800);
    S.text(b.sub, cx, by + 78, 14, INK.cream, 'center', 600);
  }

  return { drawHud, drawNowLine, drawFooter, drawChip, drawBanner, drawCallouts, drawShotIndex, drawActionCallout, drawProofPanels };
}
