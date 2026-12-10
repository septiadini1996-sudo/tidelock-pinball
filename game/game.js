// EMBERTIDE — Lit shots fill the tide. The gate pours gold. The last
// ferry decides who sails.
//
// Design pillars:
//   TIDE  (progression) — lit shots raise the Ember Tide; at FULL the
//         Furnace Gate opens and the Gold Lane pays the jackpot x3.
//   HOLD  (risk/bank)   — points sit unbanked in the hold; the Ferry
//         Ramp banks them, a drain keeps a tenth and drifts the rest.
//   FERRY (climax+meta) — THE LAST FERRY wizard mode boards the twelve
//         manifest souls; the Cargo Manifest meta runs across nights.
//
// State flow:
//   PLAY ──tide 100%──▶ FURNACE GATE ──night 5 + 3 orders──▶ LAST FERRY
//     ▲                                                        │
//     └──────────────────── RESULT (manifest) ◀────────────────┘
//
// Technical notes: fixed-step physics (1/60 s steps, 4 substeps),
// seeded RNG (game/replay.js), deterministic replay of scripted
// inputs, 63 selftest checks (selftest.mjs) covering rules, ferry
// wager, manifest arithmetic and replay identity.
//
// Module map: tide.js gauge · hold.js bank/drain · ferry.js wizard
// mode · manifest.js cargo meta · shots.js scene staging ·
// render/hud.js HUD · physics.js ball physics · replay.js seeded RNG.
//
// Boot and the one loop: input is read every frame, the world
// advances in fixed 1/60 s steps, the renderer paints what is there.
// Screens: cover (attract + menu), play, drain settlement, game over ledger.
// ?shot=cover|play|jackpot|end&seed=N stages a deterministic scene instead.

import { GATE, buildTable } from './table.js';
import { BALL_MODE, createBall, stepBalls } from './ball.js';
import { createFlippers, flipperStrokeMs, updateFlipper } from './flippers.js';
import { createDevices, plungerPower, updateDevices } from './devices.js';
import { PHYSICS_HZ } from './physics.js';
import {
  applyEvent, ballSaveFor, createRules, gateIsOpen, onLaunch, onNudge, onServe,
  settleDrain, updateRules,
} from './rules.js';
import {
  createInput, ACTION_CONFIRM, ACTION_NUDGE_L, ACTION_NUDGE_R, ACTION_PAUSE,
  ACTION_ORDER_1, ACTION_ORDER_2, ACTION_ORDER_3,
  ACTION_LEDGER_1, ACTION_LEDGER_2, ACTION_LEDGER_3, ACTION_MANIFEST,
} from './input.js';
import { createRenderer, SCREEN } from './render.js';
import { STAGE, setHudVariant, setLandscapeStage } from './render/palette.js';
import { coverOverlay, drainOverlay, endOverlay, manifestOverlay, ordersOverlay, LEDGER_ROWS, ORDERS_ROWS } from './panels.js';
import { applyNightAdvance, buyUpgrade, nightTargetMet, reviveMeta } from './meta.js';
import {
  attract, stageShot,
} from './shots.js';
import { ferryDrain } from './ferry.js';
import { createGhost, sampleGhostGap, stepGhost } from './ghost.js';
import { createSfx } from './sfx.js';

const STEP = 1 / 60;
const BEST_KEY = 'tidelock-best';
const BOARD_KEY = 'tidelock-board';
const META_KEY = 'tidelock-meta';
const ENG = { hz: PHYSICS_HZ, strokeMs: flipperStrokeMs() };
const DEFAULT_BOARD = [
  { name: 'CAPT. AURELIA VOSS', score: 212400 },
  { name: 'OLD TAM', score: 98760 },
  { name: 'BRINEY JO', score: 64210 },
  { name: 'THE FERRYMAN', score: 41905 },
];

const params = new URLSearchParams(window.location.search);
// ?scene=lastferry|lastferry-result are the wizard-mode dossier
// hooks (part 8); they stage through the same path as ?shot=.
const shot = params.get('shot') || params.get('scene');
const canvas = document.getElementById('game');
const status = document.getElementById('status');
// Dossier staging composes landscape 1280x720 frames (v1.0.2): the
// stage geometry flips before the renderer reads it, and the canvas
// takes the stage's size outright. Live play (no ?shot=) keeps the
// portrait stage and its CSS exactly as before.
if (shot) {
  setLandscapeStage();
  const hudVariant = params.get('hud');
  if (['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].includes(hudVariant)) setHudVariant(hudVariant);
  // I.5 dossier hooks open directly: ?scene=play|furnace|lastferry|result
  // ride the G slim grammar + their own camera, no extra params.
  if (['play', 'furnace', 'lastferry', 'result'].includes(shot)) {
    if (!hudVariant) setHudVariant('G');
    STAGE.cam = shot;
    if (shot !== 'result') STAGE.crewClear = true;
  }
  // Variant D gameplay frames clear the giant front-quay 3D crew
  // off the flipper area (the 2D crew at the table edge remain);
  // the result frame keeps the C scene byte-for-byte.
  if ((hudVariant === 'D' || hudVariant === 'E' || hudVariant === 'F' || hudVariant === 'G' || hudVariant === 'H') && shot !== 'result' && shot !== 'end') STAGE.crewClear = true;
  canvas.width = 1280;
  canvas.height = 720;
  canvas.style.width = '1280px';
  canvas.style.height = '720px';
}
const renderer = createRenderer(canvas);
const sfx = createSfx();

function readJSON(key, fallback) {
  try {
    const v = JSON.parse(window.localStorage.getItem(key) ?? 'null');
    return v ?? fallback;
  } catch { return fallback; }
}
function writeJSON(key, value) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
}

function loadMeta() {
  return reviveMeta(readJSON(META_KEY, null));
}
function saveMeta() {
  writeJSON(META_KEY, G.rules.meta);
}

function makeWorld(best, meta = null) {
  return {
    rules: createRules(best, meta ?? loadMeta()),
    table: buildTable(),
    devices: createDevices(),
    flippers: createFlippers(),
    balls: [],
    screen: SCREEN.COVER,
    manifestOpen: false,
    spinnerAngle: 0,
    rampActive: false,
    overlay: null,
    overlayUntil: -1,
    pendingServe: false,
    pendingOrders: false,
    ordersPending: false,
    paused: false,
  };
}

let G = makeWorld(readJSON(BEST_KEY, 0));

function solids() {
  return {
    segments: G.table.segments,
    circles: G.table.circles,
    flippers: [G.flippers.left, G.flippers.right],
    gate: G.devices.gate,
    beacon: G.devices.beacon,
  };
}

function serve() {
  G.balls = G.balls.filter((b) => b.mode === BALL_MODE.LOCKED);
  G.balls.push(createBall());
  onServe(G.rules);
  G.pendingServe = false;
}

function startGame() {
  const best = Math.max(G.rules.best, readJSON(BEST_KEY, 0));
  const meta = loadMeta();
  G = makeWorld(best, meta);
  // A met target turns the harbour night as the next game begins.
  if (applyNightAdvance(G.rules)) saveMeta();
  if (meta.upgrades.kickback) G.devices.kickbackUses = 2; // TWIN KICKBACK
  G.screen = SCREEN.PLAY;
  G.ghost = createGhost(); // Voss races from the same gun (Task 7)
  serve();
  const startStatus = 'EMBERTIDE. Ball 1 of 3.';
  status.textContent = startStatus;
}

function currentBoard(score) {
  const stored = readJSON(BOARD_KEY, DEFAULT_BOARD);
  const rows = [...stored, { name: 'YOU', score, you: true }]
    .sort((a, b) => b.score - a.score).slice(0, 5);
  writeJSON(BOARD_KEY, rows.filter((r) => !r.you));
  return rows;
}

function gameOver() {
  const r = G.rules;
  r.over = true;
  G.screen = SCREEN.OVER;
  if (r.score > r.best) {
    r.best = r.score;
    writeJSON(BEST_KEY, r.best);
  }
  if (nightTargetMet(r)) r.meta.pendingAdvance = true; // applied at next start
  saveMeta();
  G.overlay = endOverlay(currentBoard(r.score));
  status.textContent = `Game over. Final score ${r.score}.`;
}

function drainWhere(ball) {
  if (G.rules.tilted) return 'TILT';
  if (ball.x < 126) return 'LEFT OUTLANE';
  if (ball.x < 260) return 'LEFT DRAIN';
  if (ball.x > 560) return 'RIGHT DRAIN';
  return 'CENTRE DRAIN';
}

function handleDrain(ball) {
  const r = G.rules;
  G.balls = G.balls.filter((b) => b !== ball);
  sfx.drain();
  if (G.balls.some((b) => b.mode !== BALL_MODE.LOCKED)) return; // multiball goes on
  const locked = G.balls.find((b) => b.mode === BALL_MODE.LOCKED);
  if (locked && r.stormRide) { // RIDE THE STORM: the lock carries to the next ball
    serve();
    return;
  }
  if (locked) { // the locked ball returns to the plunger instead of ending
    locked.mode = BALL_MODE.PLUNGE;
    locked.x = 672; locked.y = 1108; locked.vx = 0; locked.vy = 0; locked.trail = [];
    r.lockCount = 0;
    onServe(r);
    return;
  }
  // THE LAST FERRY: her own ball save covers the first 10 s of
  // boarding; a drain after that sails her early and the ball is
  // settled by the ordinary rules below.
  const ferryVerdict = r.tilted ? null : ferryDrain(r.lastFerry);
  if (ferryVerdict === 'saved') {
    r.banner = { text: 'THE FERRY SAVES YOU', sub: 'BACK TO THE PLUNGER — KEEP BOARDING', until: r.now + 1.6 };
    serve();
    return;
  }
  if (ferryVerdict === 'early') {
    r.banner = { text: 'SHE SAILS EARLY', sub: 'THE DRAIN CASTS HER OFF', until: r.now + 2 };
  }
  if (!r.saveUsed && r.now - r.serveAt < ballSaveFor(r) && !r.tilted) {
    r.saveUsed = true;
    r.banner = { text: 'BALL SAVED', sub: 'BACK TO THE PLUNGER', until: r.now + 1.6 };
    serve();
    return;
  }
  const entry = settleDrain(r, drainWhere(ball));
  if (r.ballNumber >= r.ballsTotal) { gameOver(); return; }
  r.ballNumber += 1;
  G.overlay = drainOverlay(entry, false);
  G.overlayUntil = r.now + 1.2;
  G.pendingServe = true;
  G.pendingOrders = true; // the orders panel replaces the drain panel shortly
}

function runActions(actions, ev) {
  for (const a of actions) {
    if (a.action === 'serve') serve();
    else if (a.action === 'holdBall') {
      a.ball.mode = BALL_MODE.LOCKED;
      a.ball.x = 178; a.ball.y = 876; a.ball.vx = 0; a.ball.vy = 0; a.ball.trail = [];
      sfx.lock();
    } else if (a.action === 'startMultiball') {
      const held = G.balls.find((b) => b.mode === BALL_MODE.LOCKED);
      if (held) {
        held.mode = BALL_MODE.PLAY;
        held.x = 178; held.y = 838; held.vx = 150; held.vy = -90;
      }
      a.ball.vx = -130; a.ball.vy = -70;
      sfx.jackpot();
    } else if (a.action === 'kickback') {
      if (G.devices.kickbackArmed) {
        a.ball.x = 76; a.ball.vx = 150; a.ball.vy = -1240;
        G.devices.kickbackUses -= 1;
        if (G.devices.kickbackUses <= 0) G.devices.kickbackArmed = false;
        G.rules.spinsSinceKick = 0;
        sfx.plunger();
      }
    } else if (a.action === 'armKickback') {
      G.devices.kickbackArmed = true;
      // TWIN KICKBACK (harbour ledger): the wall re-arms with 2 saves.
      G.devices.kickbackUses = Math.max(G.devices.kickbackUses, G.rules.meta.upgrades.kickback ? 2 : 1);
    }
  }
  void ev;
}

function step(dt, input) {
  const r = G.rules;
  updateRules(r, dt);
  // Ghost Run: her separate sim advances on the same fixed step;
  // the gap samples once per second from both live totals.
  if (G.ghost && G.screen === SCREEN.PLAY && !G.paused) {
    stepGhost(G.ghost, dt);
    sampleGhostGap(G.ghost, r.score + r.hold);
  }
  if (G.overlay && G.overlayUntil > 0 && r.now > G.overlayUntil) {
    G.overlay = null;
    G.overlayUntil = -1;
    if (G.pendingOrders) { // the drain panel gives way to the orders panel
      G.pendingOrders = false;
      G.ordersPending = true;
      G.overlay = ordersOverlay(r.ballNumber);
    } else if (G.pendingServe) serve();
  }
  G.devices.gate.target = gateIsOpen(r) ? GATE.openAngle : GATE.closedAngle;
  const live = G.screen === SCREEN.PLAY && !G.paused;
  G.flippers.left.pressed = live && !r.tilted && input.held.left;
  G.flippers.right.pressed = live && !r.tilted && input.held.right;
  updateFlipper(G.flippers.left, dt);
  updateFlipper(G.flippers.right, dt);

  // Plunger: charge while held with a ball resting in the lane, launch on release.
  const plunging = G.balls.find((b) => b.mode === BALL_MODE.PLUNGE);
  if (live && plunging) {
    if (input.held.plunger) G.devices.plunger.charging = true;
    else if (G.devices.plunger.charging) {
      G.devices.plunger.charging = false;
      plunging.vy = -plungerPower(G.devices.plunger.charge);
      onLaunch(r, G.devices.plunger.charge);
      G.devices.plunger.charge = 0;
      sfx.plunger();
    }
  }
  updateDevices(G.devices, dt);
  G.spinnerAngle += dt * 1.5;

  const events = [];
  stepBalls(G.balls, solids(), G.table.sensors, dt, events);
  G.rampActive = G.balls.some((b) => b.mode === BALL_MODE.RAMP);
  for (const ev of events) {
    if (ev.type === 'drain') { handleDrain(ev.ball); continue; }
    if (ev.type === 'sensor' && ev.id === 'rampEntry' && ev.ball.mode === BALL_MODE.PLAY) {
      ev.ball.mode = BALL_MODE.RAMP;
      ev.ball.rampT = 0;
      sfx.ramp();
      continue;
    }
    if (ev.type === 'bumper') { G.devices.bumperFlash[ev.id] = 1; sfx.bumper(); }
    if (ev.type === 'target') { G.devices.targetFlash[ev.id] = 1; sfx.bumper(); }
    if (ev.type === 'slingL' || ev.type === 'slingR' || ev.type === 'beacon') sfx.sling();
    if (ev.type === 'sensor' && ev.id.startsWith('lane')) sfx.lane();
    if (ev.type === 'sensor' && ev.id === 'spinner') { G.spinnerAngle += 2.5; sfx.spinner(); }
    if (ev.type === 'sensor' && ev.id === 'goldLane' && gateIsOpen(r)) sfx.jackpot();
    if (ev.type === 'rampDone') sfx.ramp();
    const actions = [];
    applyEvent(r, ev, actions);
    runActions(actions, ev);
  }
}

/** Apply the chosen HARBOUR ORDER, then serve the next ball. */
function pickOrder(n) {
  const r = G.rules;
  const orderNames = ['LOAD THE BELLS', 'STOKE THE FURNACE', 'RIDE THE EMBERS'];
  if (n === 1) { r.order = orderNames[0]; r.cargoArmed = true; r.tide = 25; }
  else if (n === 2) {
    r.order = orderNames[1];
    r.ballSaveOverride = 14;
    G.devices.kickbackUses = 2;
    G.devices.kickbackArmed = true;
  } else {
    r.order = orderNames[2];
    r.nudgeLimit = 2;
    r.stormRide = true;
  }
  G.ordersPending = false;
  G.overlay = null;
  serve();
}

function handleActions(input) {
  const a = input.takeActions();
  if ((a & ACTION_MANIFEST) && (G.screen === SCREEN.COVER || G.screen === SCREEN.OVER)) {
    // C toggles the CARGO MANIFEST book over the cover / end screens.
    G.manifestOpen = !G.manifestOpen;
    G.overlay = G.manifestOpen
      ? manifestOverlay()
      : G.screen === SCREEN.COVER ? coverOverlay(ENG) : endOverlay(currentBoard(G.rules.score));
    return;
  }
  if (G.screen === SCREEN.OVER && !G.manifestOpen) {
    // THE HARBOUR LEDGER: keys 4/5/6 or a tap on a row buys the upgrade.
    let buy = 0;
    if (a & ACTION_LEDGER_1) buy = 1;
    else if (a & ACTION_LEDGER_2) buy = 2;
    else if (a & ACTION_LEDGER_3) buy = 3;
    else if ((a & ACTION_CONFIRM) && input.lastTap) {
      const idx = LEDGER_ROWS.findIndex((row) => input.lastTap.y >= row.y0 && input.lastTap.y <= row.y1);
      if (idx >= 0) buy = idx + 1;
    }
    if (buy) {
      if (buyUpgrade(G.rules, LEDGER_ROWS[buy - 1].id)) { saveMeta(); sfx.plunger(); }
      return; // a ledger tap must not also restart the game
    }
  }
  if (G.ordersPending) { // the game waits: keys 1/2/3 or a tap on a row
    let pick = 0;
    if (a & ACTION_ORDER_1) pick = 1;
    else if (a & ACTION_ORDER_2) pick = 2;
    else if (a & ACTION_ORDER_3) pick = 3;
    else if (a & ACTION_CONFIRM && input.lastTap) {
      const row = ORDERS_ROWS.find((row) => input.lastTap.y >= row.y0 && input.lastTap.y <= row.y1);
      if (row) pick = row.n;
    }
    if (pick) pickOrder(pick);
    return;
  }
  if (a & ACTION_PAUSE && G.screen === SCREEN.PLAY) G.paused = !G.paused;
  if (a & ACTION_CONFIRM) {
    if (G.screen === SCREEN.COVER && !G.manifestOpen) startGame();
    else if (G.screen === SCREEN.OVER && !G.manifestOpen && G.rules.now > 1) startGame();
  }
  if (G.screen === SCREEN.PLAY && !G.paused) {
    if (a & ACTION_NUDGE_L) nudge(-170);
    if (a & ACTION_NUDGE_R) nudge(170);
  }
}

function nudge(power) {
  const r = G.rules;
  if (onNudge(r)) { sfx.tilt(); G.devices.shake = 8; return; }
  for (const b of G.balls) {
    if (b.mode === BALL_MODE.PLAY) b.vx += power;
  }
  G.devices.shake = 5;
  sfx.nudge();
}

function runGame() {
  const input = createInput(canvas, () => sfx.unlock());
  G.screen = SCREEN.COVER;
  G.balls = [createBall()];
  G.overlay = coverOverlay(ENG);
  let accumulator = 0;
  let last = performance.now();
  let fpsEma = 60;
  function frame(now) {
    requestAnimationFrame(frame);
    const frameDt = (now - last) / 1000;
    if (frameDt > 0) fpsEma = fpsEma * 0.95 + (1 / frameDt) * 0.05;
    // Ghost Run stands down if the frame rate sags (Task 7):
    // the player's game never pays for Voss's race.
    if (G.ghost && fpsEma < 55) G.ghost.enabled = false;
    accumulator += Math.min(frameDt, 0.25);
    last = now;
    handleActions(input);
    while (accumulator >= STEP) {
      if (G.screen === SCREEN.COVER) attract(G, STEP);
      else if (G.screen === SCREEN.PLAY && !G.ordersPending) step(STEP, input);
      accumulator -= STEP;
    }
    renderer.draw(G);
  }
  requestAnimationFrame(frame);
}

const shotDeps = {
  makeWorld, setWorld: (w) => { G = w; }, step, renderer, eng: ENG,
};
if (shot) stageShot(shot, shotDeps);
else runGame();
