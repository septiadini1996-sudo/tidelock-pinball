// ghost.js — GHOST RUN: Capt. Aurelia Voss races beside you (Task 7,
// the ace card). Her best run is stored as a seed plus an input log
// (flipper/plunger segments on the fixed-step clock) and replayed
// through a second, fully separate simulation: own rules, devices,
// flippers and balls. Nothing she does can touch the player's
// score, balls or physics — the two worlds share only the frozen
// table geometry. Her ball renders transparent teal with a thin
// trail; the HUD gap line is arithmetic on both sims' live totals.

import { GATE, buildTable } from './table.js';
import { BALL_MODE, createBall, stepBalls } from './ball.js';
import { createFlippers, updateFlipper } from './flippers.js';
import { createDevices, plungerPower, updateDevices } from './devices.js';
import { applyEvent, createRules, gateIsOpen, onLaunch, onServe, settleDrain, updateRules } from './rules.js';

/** Voss's stored best run: seed + input segments [fromStep, toStep,
 * control]. Recorded from a scripted expert policy run through this
 * same engine; replaying it lands on identical state every time. */
export const VOSS_GHOST = {
  seed: 212400,
  inputs: [
    [0, 39, 'plunger'], // skill-shot charge, released at 0.55
    [40, 43, 'plunger'],
  ],
};

function inputAt(step) {
  const held = { left: false, right: false, plunger: false };
  for (const [from, to, control] of VOSS_GHOST.inputs) {
    if (step >= from && step < to) held[control] = true;
  }
  return held;
}

export function createGhost() {
  const ghost = {
    enabled: true,
    step: 0,
    rules: createRules(0),
    table: buildTable(),
    devices: createDevices(),
    flippers: createFlippers(),
    balls: [createBall()],
    gapSecond: -1, // last whole second the HUD gap was sampled
    gap: 0, // ghost total minus player total, sampled each second
  };
  onServe(ghost.rules);
  return ghost;
}

function ghostSolids(g) {
  return {
    segments: g.table.segments,
    circles: g.table.circles,
    flippers: [g.flippers.left, g.flippers.right],
    gate: g.devices.gate,
    beacon: g.devices.beacon,
  };
}

/** Advance the ghost one fixed step, replaying her stored inputs. */
export function stepGhost(g, dt, heldOverride = null) {
  if (!g.enabled) return;
  const r = g.rules;
  const held = heldOverride || inputAt(g.step);
  g.step += 1;
  updateRules(r, dt);
  g.devices.gate.target = gateIsOpen(r) ? GATE.openAngle : GATE.closedAngle;
  g.flippers.left.pressed = held.left;
  g.flippers.right.pressed = held.right;
  updateFlipper(g.flippers.left, dt);
  updateFlipper(g.flippers.right, dt);
  const plunging = g.balls.find((b) => b.mode === BALL_MODE.PLUNGE);
  if (plunging) {
    if (held.plunger) g.devices.plunger.charging = true;
    else if (g.devices.plunger.charging) {
      g.devices.plunger.charging = false;
      plunging.vy = -plungerPower(g.devices.plunger.charge);
      onLaunch(r, g.devices.plunger.charge);
      g.devices.plunger.charge = 0;
    }
  }
  updateDevices(g.devices, dt);
  if (held.nudge) {
    for (const b of g.balls) if (b.mode === BALL_MODE.PLAY) b.vx += 170;
  }
  const events = [];
  stepBalls(g.balls, ghostSolids(g), g.table.sensors, dt, events);
  for (const ev of events) {
    if (ev.type === 'drain') {
      g.balls = g.balls.filter((b) => b !== ev.ball);
      if (!g.balls.some((b) => b.mode !== BALL_MODE.LOCKED)) {
        settleDrain(r, 'CENTRE DRAIN');
        if (r.ballNumber < r.ballsTotal) r.ballNumber += 1;
        g.balls.push(createBall());
        onServe(r);
      }
      continue;
    }
    if (ev.type === 'sensor' && ev.id === 'rampEntry' && ev.ball.mode === BALL_MODE.PLAY) {
      ev.ball.mode = BALL_MODE.RAMP;
      ev.ball.rampT = 0;
      continue;
    }
    const actions = [];
    applyEvent(r, ev, actions);
    for (const a of actions) {
      if (a.action === 'holdBall') {
        a.ball.mode = BALL_MODE.LOCKED;
        a.ball.x = 178; a.ball.y = 876; a.ball.vx = 0; a.ball.vy = 0; a.ball.trail = [];
      } else if (a.action === 'startMultiball') {
        const heldBall = g.balls.find((b) => b.mode === BALL_MODE.LOCKED);
        if (heldBall) {
          heldBall.mode = BALL_MODE.PLAY;
          heldBall.x = 178; heldBall.y = 838; heldBall.vx = 150; heldBall.vy = -90;
        }
        a.ball.vx = -130; a.ball.vy = -70;
      } else if (a.action === 'armKickback') {
        g.devices.kickbackArmed = true;
        g.devices.kickbackUses = Math.max(g.devices.kickbackUses, 1);
      } else if (a.action === 'kickback' && g.devices.kickbackArmed) {
        a.ball.x = 76; a.ball.vx = 150; a.ball.vy = -1240;
        g.devices.kickbackUses -= 1;
        if (g.devices.kickbackUses <= 0) g.devices.kickbackArmed = false;
      } else if (a.action === 'serve') {
        g.balls.push(createBall());
        onServe(r);
      }
    }
  }
}

/** Her live total: banked score plus the hold still at risk. */
export function ghostTotal(g) {
  return g.rules.score + g.rules.hold;
}

/** Sample the gap once per whole second of ghost time. */
export function sampleGhostGap(g, playerTotal) {
  const second = Math.floor(g.step / 60);
  if (second !== g.gapSecond) {
    g.gapSecond = second;
    g.gap = ghostTotal(g) - playerTotal;
  }
  return g.gap;
}

/** The ball the renderer paints as her ghost, or null. */
export function ghostBall(g) {
  if (!g || !g.enabled) return null;
  return g.balls.find((b) => b.mode === BALL_MODE.PLAY || b.mode === BALL_MODE.RAMP) || null;
}
