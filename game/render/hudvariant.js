// HUD rework variants (Cio's 8-point spec, 10 Dec 2026 night).
//
// Variant A applies all eight points to every frame. Variant B
// applies them to the gameplay frames only and keeps the v1.0.9
// dossier cover/manifest. Both share this module: slim side panels
// (two per side, 150 px = 11.7% of the 1280 stage), a big formula
// banner under the table, a translucent jackpot overlay that never
// hides the table, teal/violet halos on lit shots, and the three
// harbour crew standing at the table's edge, arms up at a jackpot.
//
// Font contract (spec point 3, stated at 1080p; this stage is
// 720p, so every size here is the 1080p size divided by 1.5):
// nothing under 12 px (= 18 at 1080p), main numbers 30-46 px
// (= 45-69 at 1080p), the formula banner 23 px (= 34.5 at 1080p).
// Every number printed is read from live rules/meta state.

import { POINTS, formulaLine, tideMult, tideTier } from '../rules.js';
import { manifestProgress, nightTarget } from '../meta.js';
import { INK, STAGE, fmt } from './palette.js';
import {
  disciplineRamp, tideRamp,
} from './tidepalette.js';

const TEAL = '#2ee6c8';
const VIOLET = '#b78cff';
const disciplinedHud = () => ['F', 'G'].includes(STAGE.hud);
const trimInk = () => (disciplinedHud() ? '#B8893A' : INK.gold);
const PIXEL = () => STAGE.hud === 'G';
const hudDE = () => ['D', 'E', 'F', 'G'].includes(STAGE.hud);
const bannerPaint = () => (PIXEL() ? 'rgba(10,26,40,0.95)' : 'rgba(20,11,3,0.94)');
const dotInk = (i) => {
  const pair = disciplinedHud() ? ['#3FE0C5', '#FF7A2E'] : [TEAL, VIOLET];
  return pair[i % 2];
};
const PANEL_W = 150;
const LEFT_X = 8;
const RIGHT_X = 1280 - 8 - PANEL_W;

/** Which named shots burn right now — the same state the table
 * lamps read (letters, open gate, waiting hold, single lock). */
export function litShotNames(r) {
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

/** The three richest lit shots with the value the engine would
 * pay this second (base x live tide tier). */
function litShotRows(r) {
  const mult = tideMult(r);
  const rows = [];
  const lit = litShotNames(r);
  if (lit.has('GOLD LANE')) rows.push({ name: 'GOLD LANE', value: POINTS.jackpot * mult });
  if (lit.has('FERRY RAMP')) rows.push({ name: 'FERRY RAMP', value: r.hold });
  const letters = ['T', 'I', 'D', 'E'].filter((c) => r.letters[c]).length;
  if (letters > 0) rows.push({ name: `TIDE WORD ${letters}/4`, value: POINTS.tideWord * mult });
  if (lit.has('BALL LOCK')) rows.push({ name: 'BALL LOCK', value: POINTS.lock * mult });
  if (rows.length < 3) rows.push({ name: 'SKILL SHOT', value: POINTS.skillShot * mult });
  if (rows.length < 3) rows.push({ name: 'BUOY BUMPERS', value: POINTS.bumper * mult });
  return rows.slice(0, 3);
}

/** Insert-lamp colours for the floor arrows (Task 6): a lit shot
 * burns the same ink as its LIT SHOTS panel row (row order from
 * litShotRows: teal, ember, teal), so floor and panel agree.
 * Tide Word lanes share their row's ink. Unlit shots are absent
 * from the map and paint dark amber. State only, never staged. */
export function insertLampColors(r) {
  const lit = litShotNames(r);
  const rows = litShotRows(r);
  const rowInk = (name) => {
    const i = rows.findIndex((row) => row.name === name || row.name.startsWith(`${name} `));
    return i >= 0 ? dotInk(i) : dotInk(0);
  };
  const colors = new Map();
  if (lit.has('GOLD LANE')) colors.set('GOLD LANE', rowInk('GOLD LANE'));
  if (lit.has('FERRY RAMP')) colors.set('FERRY RAMP', rowInk('FERRY RAMP'));
  if (lit.has('BALL LOCK')) colors.set('BALL LOCK', rowInk('BALL LOCK'));
  for (const lane of ['T-LANE', 'I-LANE', 'D-LANE', 'E-LANE']) {
    if (lit.has(lane)) colors.set(lane, rowInk('TIDE WORD'));
  }
  return colors;
}

/** The active mode, named from state in priority order. */
function activeMode(r) {
  if (r.banner && r.banner.text === 'FURNACE JACKPOT!') {
    return { name: 'FURNACE JACKPOT', fact: `GATE OPEN ${Math.ceil(r.gateTimer)}s` };
  }
  if (r.multiball) return { name: 'STORM MULTIBALL', fact: '2 BALLS LIVE · x2' };
  if (r.gateTimer > 0) {
    const gateFact = `CLOSES IN ${r.gateTimer.toFixed(1)}s`;
    return { name: 'FURNACE GATE OPEN', fact: gateFact };
  }
  if (r.order) {
    const fact = r.order === 'LOAD THE BELLS' ? 'NEXT BANK PAYS x1.5'
      : r.order === 'STOKE THE FURNACE' ? 'BALL SAVE 14s · WALL x2'
        : 'LOCK CARRIES · TILT AT 2';
    return { name: r.order, fact };
  }
  return { name: 'RAISE THE TIDE', fact: 'BUMPERS +6 · LANES +8' };
}

function wrapWords(str, maxChars) {
  const lines = [];
  let line = '';
  for (const word of str.split(' ')) {
    if (line && (line + ' ' + word).length > maxChars) { lines.push(line); line = word; }
    else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
}

/** Walnut side columns behind the slim panels, so the widened
 * table viewport never shows raw clear colour at the edges. */
function paintColumns(ctx) {
  for (const x of [0, 1090]) {
    const g = ctx.createLinearGradient(x, 0, x + 190, 0);
    const columnStops = PIXEL()
      ? [[0, '#2e1d10'], [0.5, '#3A2618'], [1, '#241505']]
      : [[0, '#2a1a08'], [0.5, '#3a2410'], [1, '#241505']];
    for (const [at, colour] of columnStops) g.addColorStop(at, colour);
    ctx.fillStyle = g;
    ctx.fillRect(x, 82, 190, 588);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1;
    for (let y = 130; y < 670; y += 48) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 190, y); ctx.stroke();
    }
  }
}

function slimBox(ctx, x, y, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  const boxStops = PIXEL()
    ? [[0, '#16344a'], [0.12, '#122a3e'], [1, '#0d2233']]
    : [[0, '#4a2f12'], [0.12, '#33200c'], [1, '#241505']];
  for (const [at, colour] of boxStops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x, y, PANEL_W, h, 8);
  ctx.fill();
  const boxTrim = trimInk();
  ctx.strokeStyle = boxTrim;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function slimTitle(text, x, y, str) {
  text(str, x + PANEL_W / 2, y + 18, 12.5, INK.gold, 'center', 800);
}

/** One harbour crew figure at the table's edge: chibi proportions,
 * face, hat by trade, a lamp in hand. `cheer` throws both arms up
 * (the jackpot reaction); otherwise one arm holds the lamp out. */
function crewFigure(ctx, text, cx, feetY, name, coat, hat, cheer) {
  const s = 1.15;
  ctx.save();
  ctx.translate(cx, feetY);
  ctx.scale(s, s);
  // Lantern glow behind the figure.
  const glow = ctx.createRadialGradient(0, -52, 4, 0, -52, 58);
  glow.addColorStop(0, cheer ? 'rgba(255,210,87,0.55)' : 'rgba(255,180,64,0.30)');
  glow.addColorStop(1, 'rgba(255,180,64,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, -52, 58, 0, Math.PI * 2); ctx.fill();
  // Coat body.
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-17, 0); ctx.lineTo(-13, -58); ctx.lineTo(13, -58); ctx.lineTo(17, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(20,10,2,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  // Belt + buttons.
  ctx.fillStyle = '#241505'; ctx.fillRect(-14, -26, 28, 6);
  ctx.fillStyle = INK.gold;
  for (const by of [-48, -38]) { ctx.beginPath(); ctx.arc(0, by, 2.2, 0, Math.PI * 2); ctx.fill(); }
  // Arms: raised in cheer, lamp arm out at rest.
  ctx.strokeStyle = coat; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath();
  if (cheer) {
    ctx.moveTo(-12, -52); ctx.lineTo(-30, -82);
    ctx.moveTo(12, -52); ctx.lineTo(30, -82);
  } else {
    ctx.moveTo(-12, -52); ctx.lineTo(-24, -30);
    ctx.moveTo(12, -52); ctx.lineTo(28, -44);
  }
  ctx.stroke();
  // Hands + lamp.
  ctx.fillStyle = '#e8b98a';
  const hands = cheer ? [[-30, -82], [30, -82]] : [[-24, -30], [28, -44]];
  for (const [hx, hy] of hands) { ctx.beginPath(); ctx.arc(hx, hy, 5, 0, Math.PI * 2); ctx.fill(); }
  const [lx, ly] = cheer ? [30, -70] : [28, -32];
  ctx.fillStyle = '#241505'; ctx.fillRect(lx - 6, ly, 12, 15);
  ctx.fillStyle = cheer ? '#fff3c4' : INK.gold;
  ctx.fillRect(lx - 4, ly + 3, 8, 9);
  // Head: big, faced, hatted.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(0, -74, 17, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,10,2,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#241505';
  for (const ex of [-6, 6]) { ctx.beginPath(); ctx.arc(ex, -76, 2.1, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = '#7a4a20'; ctx.lineWidth = 2;
  ctx.beginPath();
  if (cheer) ctx.arc(0, -68, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  else ctx.arc(0, -66, 5, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = hat;
  ctx.fillRect(-19, -92, 38, 6);
  ctx.beginPath(); ctx.arc(0, -92, 12, Math.PI, 0); ctx.fill();
  ctx.restore();
  // Name plate.
  ctx.font = '700 12px "Avenir Next", "Segoe UI", system-ui, sans-serif';
  const w = ctx.measureText(name).width + 14;
  const platePaint = 'rgba(16,11,6,0.88)';
  ctx.fillStyle = platePaint;
  ctx.beginPath(); ctx.roundRect(cx - w / 2, feetY + 4, w, 20, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,87,0.6)'; ctx.lineWidth = 1; ctx.stroke();
  text(name, cx, feetY + 14, 12, INK.cream, 'center', 700);
}

/** The three crew at the table's edge; all three cheer together
 * while the jackpot banner stands. */
function drawCrew(ctx, text, r) {
  const cheer = !!(r.banner && r.banner.text === 'FURNACE JACKPOT!');
  const ferrymanCoat = PIXEL() ? '#1d4258' : '#8a5a20';
  crewFigure(ctx, text, 205, 596, 'THE FERRYMAN', ferrymanCoat, '#241505', cheer);
  crewFigure(ctx, text, 1075, 596, 'THE LAMPLIGHTER', '#175263', '#0d2f38', cheer);
  const masterCoat = PIXEL() ? '#16344a' : STAGE.hud === 'F' ? '#3A2618' : '#4a2f5e';
  crewFigure(ctx, text, 212, 252, 'THE HARBOURMASTER', masterCoat, '#241505', cheer);
}

/** Formula banner under the table (spec point 4): the worked
 * arithmetic of the shot that matters, at banner size. */
function formulaBanner(ctx, text, r) {
  // Variant D (Cio's cover critique): the banner is a formula,
  // never a rule explanation. When LOAD THE BELLS has armed the
  // cargo bonus, the true arithmetic is the bank itself — hold
  // x1.5 into the score (bankHold in rules.js) — so the banner
  // works that sum instead of explaining the drain rule. The
  // banner also drops 8 px (612 -> 620) so the drain gap the
  // new camera reveals stays clear above it.
  const cargoLine = hudDE() && r.cargoArmed && r.hold > 0 && r.gateTimer <= 0;
  const line = cargoLine
    ? `FERRY RAMP ${fmt(r.hold)} × CARGO x1.5 = ${fmt(Math.round(r.hold * 1.5))} INTO SCORE`
    : formulaLine(r);
  const w = 800;
  const x = 640 - w / 2;
  const y = hudDE() ? 620 : 612;
  ctx.fillStyle = bannerPaint();
  ctx.beginPath(); ctx.roundRect(x, y, w, 46, 8); ctx.fill();
  const formulaTrim = trimInk();
  ctx.strokeStyle = formulaTrim;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Variant H frame 2: the formula grows with the rest of the
  // frame's text (23 -> 27 px); the fit loop still guards width.
  let size = STAGE.hudH && r.banner ? 27 : 23;
  ctx.font = `800 ${size}px "Avenir Next", "Segoe UI", system-ui, sans-serif`;
  while (ctx.measureText(line).width > w - 32 && size > 15) {
    size -= 1;
    ctx.font = `800 ${size}px "Avenir Next", "Segoe UI", system-ui, sans-serif`;
  }
  text(line, 640, y + 23, size, INK.cream, 'center', 800);
}

/** Jackpot overlay (spec point 5): translucent, over the table,
 * the playfield stays visible through it. */
function jackpotOverlay(ctx, text, r) {
  if (!r.banner) return;
  const bad = r.banner.text.includes('TILT');
  // Variant H frame 2: kiencx-class text clarity — the overlay
  // rides higher (clear of the foreground flippers the low
  // camera raises) and the headline/sub grow a full class:
  // 46 -> 62 px and 19 -> 26 px on this 720p stage.
  const big = STAGE.hudH && !bad;
  const w = big ? 720 : 640;
  const x = 640 - w / 2;
  const y = big ? 112 : 238;
  const h = big ? 146 : 118;
  ctx.fillStyle = bad ? 'rgba(60,14,10,0.55)' : 'rgba(36,21,5,0.55)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  const overlayTrim = bad ? INK.red : trimInk();
  ctx.strokeStyle = overlayTrim;
  ctx.lineWidth = 2.5; ctx.stroke();
  text(r.banner.text, 640, y + (big ? 56 : 44), big ? 62 : 46, bad ? '#ff8a7a' : INK.gold, 'center', 800);
  text(r.banner.sub, 640, y + (big ? 114 : 88), big ? 26 : 19, INK.cream, 'center', 700);
}

/** Slim gameplay panels (spec point 2): left Ember Tide + Hold,
 * right Lit Shots (max 3) + active mode. No shot index here —
 * it lives on the result screen only. */
export function slimPlayPanels() {
  return (ctx, text, G) => {
    const r = G.rules;
    const m = r.meta;
    // Variant H frame 2 only (jackpot banner standing): panel
    // numbers grow a class — tide % 46->54, hold 32->42 (the
    // >=40 main-number class), lit values 16->21, mode 19->24.
    // Every other frame keeps G's sizes byte-for-byte.
    const big = STAGE.hudH && !!(r.banner && r.banner.text === 'FURNACE JACKPOT!');
    paintColumns(ctx);
    // Left 1: Ember Tide, the percentage huge.
    slimBox(ctx, LEFT_X, 94, 196);
    slimTitle(text, LEFT_X, 94, 'EMBER TIDE');
    const tier = tideTier(r);
    text(`${Math.round(r.tide)}%`, LEFT_X + PANEL_W / 2, 94 + 66, big ? 54 : 46, STAGE.hud === 'E' ? tideRamp(r.tide).accentCss : tier.color, 'center', 800);
    text(`${tier.label} · TIER x${tideMult(r)}`, LEFT_X + PANEL_W / 2, 94 + 102, 14, INK.cream, 'center', 700);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(LEFT_X + 12, 94 + 120, PANEL_W - 24, 14);
    const fill = (PANEL_W - 24) * Math.min(Math.max(r.tide, 0), 100) / 100;
    const mg = ctx.createLinearGradient(LEFT_X, 0, LEFT_X + PANEL_W, 0);
    const plainStops = [TEAL, '#ff7a26', INK.gold];
    const rampStops = disciplinedHud() ? disciplineRamp(r.tide).barStops
      : STAGE.hud === 'E' ? tideRamp(r.tide).barStops : plainStops;
    const stopAt = [0, 0.55, 1];
    stopAt.forEach((at, i) => mg.addColorStop(at, rampStops[i]));
    ctx.fillStyle = mg;
    ctx.fillRect(LEFT_X + 12, 94 + 120, fill, 14);
    const tideFact = r.gateTimer > 0
      ? `GATE CLOSES ${r.gateTimer.toFixed(1)}s`
      : r.tide >= 100 ? 'GATE STANDS OPEN' : 'FULL TIDE OPENS GATE';
    wrapWords(tideFact, 16).forEach((ln, i) => {
      text(ln, LEFT_X + PANEL_W / 2, 94 + 156 + i * 17, 12.5, INK.amber, 'center', 700);
    });
    // Left 2: Hold, the money at risk, plus the banked score.
    slimBox(ctx, LEFT_X, 306, 196);
    slimTitle(text, LEFT_X, 306, 'IN THE HOLD');
    text(fmt(r.hold), LEFT_X + PANEL_W / 2, 306 + 62, big ? 42 : 32, r.hold > 0 ? INK.amber : INK.muted, 'center', 800);
    text('AT RISK', LEFT_X + PANEL_W / 2, 306 + 92, 12.5, INK.muted, 'center', 700);
    // Variant D prints the cargo-armed bank the engine will
    // actually pay (hold x1.5), matching the formula banner.
    const bankPay = r.cargoArmed ? Math.round(r.hold * 1.5) : r.hold;
    text(`RAMP BANKS ${fmt(bankPay)}`, LEFT_X + PANEL_W / 2, 306 + 120, 12.5, INK.cream, 'center', 600);
    text(`DRAIN KEEPS ${fmt(Math.round(r.hold * 0.1))}`, LEFT_X + PANEL_W / 2, 306 + 140, 12.5, INK.cream, 'center', 600);
    text(`SCORE ${fmt(r.score)}`, LEFT_X + PANEL_W / 2, 306 + 172, 15, INK.gold, 'center', 800);
    // Ghost Run gap (Task 7): sampled each second from both
    // sims' live totals (score + hold), printed in the hold box.
    if (G.ghost && G.ghost.enabled) {
      const gap = G.ghost.gap;
      const line = gap >= 0 ? `VOSS +${fmt(gap)} AHEAD` : `YOU +${fmt(-gap)} AHEAD`;
      const gapPaint = gap >= 0 ? '#3FE0C5' : INK.amber;
      text(line, LEFT_X + PANEL_W / 2, 306 + 190, 12, gapPaint, 'center', 800);
    }
    // Right 1: Lit Shots, max three, teal/violet lamps.
    slimBox(ctx, RIGHT_X, 94, 196);
    slimTitle(text, RIGHT_X, 94, 'LIT SHOTS');
    litShotRows(r).forEach((row, i) => {
      const yy = 94 + 62 + i * 46;
      ctx.beginPath(); ctx.arc(RIGHT_X + 18, yy - 8, 7, 0, Math.PI * 2);
      ctx.fillStyle = dotInk(i);
      ctx.fill();
      ctx.beginPath(); ctx.arc(RIGHT_X + 18, yy - 8, 12, 0, Math.PI * 2);
      ctx.strokeStyle = i % 2 ? 'rgba(183,140,255,0.5)' : 'rgba(46,230,200,0.5)';
      ctx.lineWidth = 2; ctx.stroke();
      text(row.name, RIGHT_X + 34, yy - 8, big ? 15 : 13, INK.cream, 'left', 700);
      text(fmt(row.value), RIGHT_X + 34, yy + 14, big ? 21 : 16, INK.gold, 'left', 800);
    });
    // Right 2: the active mode.
    slimBox(ctx, RIGHT_X, 306, 196);
    slimTitle(text, RIGHT_X, 306, 'MODE');
    const mode = activeMode(r);
    wrapWords(mode.name, big ? 11 : 13).slice(0, 3).forEach((ln, i) => {
      text(ln, RIGHT_X + PANEL_W / 2, 306 + 58 + i * (big ? 30 : 26), big ? 24 : 19, TEAL, 'center', 800);
    });
    wrapWords(mode.fact, 17).forEach((ln, i) => {
      text(ln, RIGHT_X + PANEL_W / 2, 306 + 140 + i * 18, 12.5, INK.cream, 'center', 700);
    });
    text(`BALL ${Math.min(r.ballNumber, 3)}/3 · NIGHT ${m.night}/5`,
      RIGHT_X + PANEL_W / 2, 306 + 180, 12.5, INK.muted, 'center', 700);
    drawCrew(ctx, text, r);
    jackpotOverlay(ctx, text, r);
    formulaBanner(ctx, text, r);
  };
}

/** Variant A's result frame: the same slim grammar over the final
 * table — manifest counts left, collection right, the final score
 * in the banner under the table. The shot index lives here (spec
 * point 2: pause/result only), as the numbered legend strip. */
export function slimResultPanels(board) {
  return (ctx, text, G) => {
    const r = G.rules;
    const m = r.meta;
    const prog = manifestProgress(m.career);
    paintColumns(ctx);
    slimBox(ctx, LEFT_X, 94, 196);
    slimTitle(text, LEFT_X, 94, 'MANIFEST');
    text(`${prog.piecesGot}/${prog.piecesTotal}`, LEFT_X + PANEL_W / 2, 94 + 62, 36, INK.gold, 'center', 800);
    text('PIECES LOADED', LEFT_X + PANEL_W / 2, 94 + 94, 12.5, INK.cream, 'center', 700);
    text(`${prog.marksGot}/${prog.marksTotal}`, LEFT_X + PANEL_W / 2, 94 + 132, 28, TEAL, 'center', 800);
    text('MARKS STAMPED', LEFT_X + PANEL_W / 2, 94 + 160, 12.5, INK.cream, 'center', 700);
    slimBox(ctx, LEFT_X, 306, 196);
    slimTitle(text, LEFT_X, 306, 'THE ACCOUNT');
    const banked = r.drainLog.reduce((a, d) => a + d.banked, 0);
    const kept = r.drainLog.reduce((a, d) => a + d.kept, 0);
    const drifted = r.drainLog.reduce((a, d) => a + d.drifted, 0);
    const wordBonus = r.drainLog.reduce((a, d) => a + (d.wordBonus || 0), 0);
    const rows = [
      ['BANKED', banked], ['KEPT 10%', kept],
      ['BONUS', wordBonus], ['DRIFTED', drifted],
    ];
    rows.forEach(([label, value], i) => {
      const yy = 306 + 52 + i * 36;
      text(label, LEFT_X + 12, yy, 12.5, INK.muted, 'left', 700);
      text(fmt(value), LEFT_X + PANEL_W - 12, yy, 15, label === 'DRIFTED' ? '#ff8a7a' : INK.cream, 'right', 800);
    });
    slimBox(ctx, RIGHT_X, 94, 196);
    slimTitle(text, RIGHT_X, 94, 'PASSENGERS');
    text(`${m.passengersTonight}`, RIGHT_X + PANEL_W / 2, 94 + 62, 40, INK.gold, 'center', 800);
    text('TONIGHT', RIGHT_X + PANEL_W / 2, 94 + 94, 12.5, INK.cream, 'center', 700);
    text(`${fmt(m.passengersTotal)}`, RIGHT_X + PANEL_W / 2, 94 + 132, 28, VIOLET, 'center', 800);
    text('SOULS ALL NIGHTS', RIGHT_X + PANEL_W / 2, 94 + 160, 12.5, INK.cream, 'center', 700);
    slimBox(ctx, RIGHT_X, 306, 196);
    slimTitle(text, RIGHT_X, 306, 'TOP BOARD');
    board.slice(0, 4).forEach((row, i) => {
      const yy = 306 + 52 + i * 38;
      const name = row.you ? 'YOU' : row.name.replace('CAPT. ', '').split(' ')[0];
      text(`${i + 1} ${name}`, RIGHT_X + 12, yy, 12.5, row.you ? INK.gold : INK.cream, 'left', 700);
      text(fmt(row.score), RIGHT_X + PANEL_W - 12, yy + 16, 14, row.you ? INK.gold : INK.muted, 'right', 800);
    });
    drawCrew(ctx, text, r);
    // Final score banner under the table, rival gap included.
    const gap = r.best - r.score;
    const line = gap > 0
      ? `FINAL ${fmt(r.score)} · ${fmt(gap)} BEHIND CAPT. AURELIA VOSS`
      : `FINAL ${fmt(r.score)} · HARBOUR BEST BEATEN`;
    const w = 800;
    ctx.fillStyle = bannerPaint();
    ctx.beginPath(); ctx.roundRect(640 - w / 2, 612, w, 46, 8); ctx.fill();
    const finalTrim = trimInk();
    ctx.strokeStyle = finalTrim;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(line, 640, 612 + 23, 23, INK.cream, 'center', 800);
    const nightPaint = PIXEL() ? 'rgba(10,26,40,0.90)' : 'rgba(20,11,3,0.88)';
    ctx.fillStyle = nightPaint;
    ctx.beginPath(); ctx.roundRect(640 - 250, 574, 500, 28, 6); ctx.fill();
    text(`NIGHT ${m.night} OF 5 · TARGET ${fmt(nightTarget(m.night))} · GAME OVER`,
      640, 588, 14, INK.amber, 'center', 700);
  };
}
