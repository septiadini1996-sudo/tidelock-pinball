import { ACTION_CONFIRM, ACTION_LEDGER_1, ACTION_LEDGER_2, ACTION_LEDGER_3,
  ACTION_MANIFEST, ACTION_NUDGE_L, ACTION_NUDGE_R, ACTION_ORDER_1,
  ACTION_ORDER_2, ACTION_ORDER_3, ACTION_PAUSE } from '../input.js';
import { onNudge } from '../rules.js';
import { buyUpgrade } from '../meta.js';
import { coverOverlay, endOverlay, manifestOverlay, LEDGER_ROWS, ORDERS_ROWS } from '../panels.js';
import { SCREEN } from '../render.js';
import { saveMeta } from './remember-best-board-and-meta.js';
import { serveBall } from './make-a-fresh-world.js';
export function chooseOrder(w, n) {
  const r = w.rules;
  r.order = ['LOAD THE BELLS', 'STOKE THE FURNACE', 'RIDE THE EMBERS'][n - 1];
  if (n === 1) { r.cargoArmed = true; r.tide = 25; }
  else if (n === 2) { r.ballSaveOverride = 14; w.devices.kickbackUses = 2; w.devices.kickbackArmed = true; }
  else { r.nudgeLimit = 2; r.stormRide = true; }
  w.ordersPending = false; w.overlay = null; serveBall(w);
}
export function nudge(w, vx, sfx) {
  if (onNudge(w.rules)) { sfx.tilt(); w.devices.shake = 8; return; }
  for (const ball of w.balls) if (ball.mode === 'play') {
    ball.vx += vx;
    if (Math.hypot(ball.vx, ball.vy) < 220) { ball.vy -= 240; ball.stillT = 0; }
  }
  w.devices.shake = 5; sfx.nudge();
}
function pickRow(acts, bits, rows, tap) {
  for (let i = 0; i < 3; i += 1) if (acts & bits[i]) return i + 1;
  if ((acts & ACTION_CONFIRM) && tap) {
    const i = rows.findIndex((row) => tap.y >= row.y0 && tap.y <= row.y1);
    if (i >= 0) return rows[i].n || i + 1;
  } return 0;
}
export function handleActions(w, input, sfx, startGame, eng) {
  const acts = input.takeActions();
  if (acts & ACTION_MANIFEST && (w.screen === SCREEN.COVER || w.screen === SCREEN.OVER)) {
    w.manifestOpen = !w.manifestOpen;
    w.overlay = w.manifestOpen ? manifestOverlay()
      : w.screen === SCREEN.COVER ? coverOverlay(eng) : endOverlay([]);
    return;
  }
  if (w.screen === SCREEN.OVER && !w.manifestOpen) {
    const pick = pickRow(acts, [ACTION_LEDGER_1, ACTION_LEDGER_2, ACTION_LEDGER_3], LEDGER_ROWS, input.lastTap);
    if (pick && buyUpgrade(w.rules, LEDGER_ROWS[pick - 1].id)) { saveMeta(w.rules.meta); sfx.plunger(); }
    return;
  }
  if (w.ordersPending) {
    const pick = pickRow(acts, [ACTION_ORDER_1, ACTION_ORDER_2, ACTION_ORDER_3], ORDERS_ROWS, input.lastTap);
    if (pick) chooseOrder(w, pick);
    return;
  }
  if ((acts & ACTION_PAUSE) && w.screen === SCREEN.PLAY) w.paused = !w.paused;
  if ((acts & ACTION_CONFIRM) && !w.manifestOpen
    && (w.screen === SCREEN.COVER || (w.screen === SCREEN.OVER && w.rules.now > 1))) startGame();
  if (w.screen === SCREEN.PLAY && !w.paused) {
    if (acts & ACTION_NUDGE_L) nudge(w, -170, sfx);
    if (acts & ACTION_NUDGE_R) nudge(w, 170, sfx);
  }
}
