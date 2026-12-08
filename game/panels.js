// Overlay panels drawn on top of the table: the cover menu (with the stake
// sentence and the measured engineering proof), the end-of-ball settlement
// panel (banked vs kept vs drifted), and the final audit ledger. All panels
// are dark navy with gold trim and cream text.

import { INK, fmt } from './render.js';
import { NAMED_SHOTS } from './table.js';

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

/** Cover menu overlay. eng: { hz, strokeMs } measured engineering figures. */
export function coverOverlay(eng) {
  return (ctx, text) => {
    ctx.fillStyle = 'rgba(13,21,38,0.45)';
    ctx.fillRect(0, 56, 720, 1174);
    panelBox(ctx, 56, 150, 608, 880);
    text('TIDELOCK', 360, 232, 68, INK.gold, 'center', 800);
    text('H A R B O U R · N I G H T · P I N B A L L', 360, 282, 15, INK.muted, 'center', 700);
    const lines = wrap(STAKE, 44);
    lines.forEach((ln, i) => text(ln, 360, 336 + i * 26, 17, INK.cream, 'center', 700));
    // Three mechanic cards.
    const cards = [
      ['TIDE GAUGE', 'EVERY HIT RAISES', 'THE WATER'],
      ['FERRY GATE', 'FULL TIDE SWINGS IT', 'OPEN FOR 20s'],
      ['GOLD LANE', 'JACKPOT 50,000 ×', 'TIDE TIER (x3)'],
    ];
    cards.forEach((c, i) => {
      const x = 80 + i * 192;
      ctx.fillStyle = '#131e36';
      ctx.fillRect(x, 470, 176, 128);
      ctx.strokeStyle = INK.gold;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, 470, 176, 128);
      text(c[0], x + 88, 502, 16, INK.gold, 'center', 800);
      text(c[1], x + 88, 540, 12, INK.cream, 'center');
      text(c[2], x + 88, 562, 12, INK.cream, 'center');
    });
    // The risk loop, stated plainly.
    const risk = wrap('POINTS WAIT IN THE HOLD, AT RISK. THE FERRY RAMP BANKS THEM. A DRAIN KEEPS ONLY 10% — THE REST DRIFTS.', 52);
    risk.forEach((ln, i) => text(ln, 360, 648 + i * 22, 13.5, INK.amber, 'center', 600));
    // Engineering proof: real measured numbers from the build's selftest.
    ctx.fillStyle = '#0d1526';
    ctx.fillRect(104, 736, 512, 108);
    ctx.strokeStyle = INK.muted;
    ctx.lineWidth = 1;
    ctx.strokeRect(104, 736, 512, 108);
    text('ENGINEERING — MEASURED, NOT PROMISED', 360, 762, 12, INK.muted, 'center', 700);
    text(`PHYSICS ${eng.hz} HZ FIXED STEP · FLIPPER STROKE ${eng.strokeMs} MS`, 360, 792, 14, INK.cream, 'center', 700);
    text('INPUT READ EVERY STEP (16.7 MS) · SEED REPLAY DETERMINISTIC', 360, 818, 14, INK.cream, 'center', 700);
    text('TAP OR PRESS SPACE TO START', 360, 906, 19, INK.cyan, 'center', 800);
    text('ARROWS — FLIPPERS · DOWN — PLUNGER · Z/M — NUDGE · 3 BALLS', 360, 944, 13, INK.muted, 'center');
    text('COMPLETE T-I-D-E FOR +5,000 END-OF-BALL BONUS', 360, 972, 13, INK.muted, 'center');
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

/** Final audit ledger: score, per-shot bars, drain log, local top 5, manifest. */
export function endOverlay(board) {
  return (ctx, text, G) => {
    const r = G.rules;
    ctx.fillStyle = 'rgba(13,21,38,0.6)';
    ctx.fillRect(0, 56, 720, 1174);
    panelBox(ctx, 36, 96, 648, 1088);
    text('FINAL SCORE', 360, 140, 15, INK.muted, 'center', 700);
    text(fmt(r.score), 360, 182, 52, INK.gold, 'center', 800);
    text(`PEAK TIDE ${Math.round(r.tidePeak)}% · TIDE WORDS x${r.missions.tideWords} · MULTIBALLS ${r.missions.multiballs} · JACKPOTS ${r.missions.jackpots}`,
      360, 224, 12.5, INK.cream, 'center', 700);
    // Points by shot, top 5 bars.
    text('POINTS BY SHOT', 64, 268, 14, INK.gold, 'left', 800);
    const shots = Object.entries(r.shotPoints).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const maxPts = shots.length ? shots[0][1] : 1;
    shots.forEach(([name, pts], i) => {
      const y = 300 + i * 34;
      text(name, 64, y, 13, INK.cream, 'left', 600);
      ctx.fillStyle = 'rgba(255,210,87,0.25)';
      ctx.fillRect(210, y - 8, 300, 16);
      ctx.fillStyle = INK.gold;
      ctx.fillRect(210, y - 8, 300 * (pts / maxPts), 16);
      text(fmt(pts), 656, y, 13, INK.cream, 'right', 700);
    });
    // Drain log, newest first.
    text('EVERY DRAIN — NEWEST FIRST', 64, 492, 14, INK.gold, 'left', 800);
    r.drainLog.slice(0, 3).forEach((d, i) => {
      const y = 524 + i * 26;
      const wb = d.wordBonus > 0 ? ` · WORD +${fmt(d.wordBonus)}` : '';
      text(`BALL ${d.ball} · ${d.order} · ${d.tier} · BANKED ${fmt(d.banked)} · KEPT ${fmt(d.kept)} · DRIFTED ${fmt(d.drifted)}${wb}`,
        64, y, 11.5, i === 0 ? INK.cream : INK.muted, 'left', 600);
    });
    // Local top 5 harbourmasters, player placed.
    text('TOP 5 HARBOURMASTERS', 64, 622, 14, INK.gold, 'left', 800);
    board.forEach((row, i) => {
      const y = 654 + i * 30;
      text(`${i + 1}. ${row.name}`, 64, y, 15, row.you ? INK.gold : INK.cream, 'left', row.you ? 800 : 600);
      text(fmt(row.score), 656, y, 15, row.you ? INK.gold : INK.cream, 'right', 700);
    });
    // Manifest strip: every named shot with its hit count.
    text('TABLE MANIFEST — NAMED SHOTS × TIMES HIT', 64, 826, 14, INK.gold, 'left', 800);
    const counts = NAMED_SHOTS.map((n) => `${n} x${countFor(r, n)}`);
    const lines = wrap(counts.join(' · '), 58);
    lines.forEach((ln, i) => text(ln, 64, 858 + i * 24, 12, INK.muted, 'left', 600));
    text('SCORES ARE KEPT ON THIS DEVICE — TOP THE BOARD TO BE HARBOURMASTER', 360, 966, 12, INK.muted, 'center');
    text('PLAY AGAIN — TAP OR PRESS SPACE', 360, 1014, 17, INK.cyan, 'center', 800);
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
