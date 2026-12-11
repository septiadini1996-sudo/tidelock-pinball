// Player actions: start, pause, nudge, orders, ledger, manifest.
import {
  ACTION_CONFIRM, ACTION_LEDGER_1, ACTION_LEDGER_2, ACTION_LEDGER_3,
  ACTION_MANIFEST, ACTION_NUDGE_L, ACTION_NUDGE_R, ACTION_ORDER_1,
  ACTION_ORDER_2, ACTION_ORDER_3, ACTION_PAUSE,
} from '../input.js';
import { onNudge } from '../rules.js';
import { buyUpgrade } from '../meta.js';
import { coverOverlay, endOverlay, manifestOverlay, LEDGER_ROWS, ORDERS_ROWS } from '../panels.js';
import { SCREEN } from '../render.js';
import { saveMeta } from './remember-best-board-and-meta.js';
import { serveBall } from './make-a-fresh-world.js';
export function chooseOrder(world, n) {
  const rules = world.rules;
  const names = ['LOAD THE BELLS', 'STOKE THE FURNACE', 'RIDE THE EMBERS'];
  if (n === 1) {
    rules.order = names[0];
    rules.cargoArmed = true;
    rules.tide = 25;
  } else if (n === 2) {
    rules.order = names[1];
    rules.ballSaveOverride = 14;
    world.devices.kickbackUses = 2;
    world.devices.kickbackArmed = true;
  } else {
    rules.order = names[2];
    rules.nudgeLimit = 2;
    rules.stormRide = true;
  }
  world.ordersPending = false;
  world.overlay = null;
  serveBall(world);
}
export function nudge(world, vx, sfx) {
  if (onNudge(world.rules)) {
    sfx.tilt();
    world.devices.shake = 8;
    return;
  }
  for (const ball of world.balls) {
    if (ball.mode === 'play') ball.vx += vx;
  }
  world.devices.shake = 5;
  sfx.nudge();
}
export function handleActions(world, input, sfx, startGame, eng) {
  const acts = input.takeActions();
  if (acts & ACTION_MANIFEST && (world.screen === SCREEN.COVER || world.screen === SCREEN.OVER)) {
    world.manifestOpen = !world.manifestOpen;
    world.overlay = world.manifestOpen
      ? manifestOverlay()
      : world.screen === SCREEN.COVER ? coverOverlay(eng) : endOverlay([]);
    return;
  }
  if (world.screen === SCREEN.OVER && !world.manifestOpen) {
    let pick = 0;
    if (acts & ACTION_LEDGER_1) pick = 1;
    else if (acts & ACTION_LEDGER_2) pick = 2;
    else if (acts & ACTION_LEDGER_3) pick = 3;
    else if ((acts & ACTION_CONFIRM) && input.lastTap) {
      const i = LEDGER_ROWS.findIndex((r) => input.lastTap.y >= r.y0 && input.lastTap.y <= r.y1);
      if (i >= 0) pick = i + 1;
    }
    if (pick && buyUpgrade(world.rules, LEDGER_ROWS[pick - 1].id)) {
      saveMeta(world.rules.meta);
      sfx.plunger();
    }
    return;
  }
  if (world.ordersPending) {
    let pick = 0;
    if (acts & ACTION_ORDER_1) pick = 1;
    else if (acts & ACTION_ORDER_2) pick = 2;
    else if (acts & ACTION_ORDER_3) pick = 3;
    else if ((acts & ACTION_CONFIRM) && input.lastTap) {
      const row = ORDERS_ROWS.find((r) => input.lastTap.y >= r.y0 && input.lastTap.y <= r.y1);
      if (row) pick = row.n;
    }
    if (pick) chooseOrder(world, pick);
    return;
  }
  if ((acts & ACTION_PAUSE) && world.screen === SCREEN.PLAY) world.paused = !world.paused;
  if (acts & ACTION_CONFIRM) {
    if (world.screen !== SCREEN.COVER || world.manifestOpen) {
      if (world.screen === SCREEN.OVER && !world.manifestOpen && world.rules.now > 1) startGame();
    } else {
      startGame();
    }
  }
  if (world.screen === SCREEN.PLAY && !world.paused) {
    if (acts & ACTION_NUDGE_L) nudge(world, -170, sfx);
    if (acts & ACTION_NUDGE_R) nudge(world, 170, sfx);
  }
}
