// One fixed step: rules, gate, flippers, plunger, balls, events.
import { GATE } from '../table.js';
import { stepBalls } from '../ball.js';
import { updateFlipper } from '../flippers.js';
import { plungerPower, updateDevices } from '../devices.js';
import { applyEvent, gateIsOpen, onLaunch, updateRules } from '../rules.js';
import { ordersOverlay } from '../panels.js';
import { SCREEN } from '../render.js';
import { serveBall } from './make-a-fresh-world.js';
import { settleDrainedBall } from './settle-a-drained-ball.js';
import { applyRuleActions } from './apply-rule-actions.js';
export function stepWorld(world, dt, input, sfx, statusEl) {
  const rules = world.rules;
  updateRules(rules, dt);
  if (world.overlay && world.overlayUntil > 0 && rules.now > world.overlayUntil) {
    world.overlay = null;
    world.overlayUntil = -1;
    if (world.pendingOrders) {
      world.pendingOrders = false;
      world.ordersPending = true;
      world.overlay = ordersOverlay(rules.ballNumber);
    } else if (world.pendingServe) {
      serveBall(world);
    }
  }
  world.devices.gate.target = gateIsOpen(rules) ? GATE.openAngle : GATE.closedAngle;
  const playing = world.screen === SCREEN.PLAY && !world.paused;
  world.flippers.left.pressed = playing && !rules.tilted && input.held.left;
  world.flippers.right.pressed = playing && !rules.tilted && input.held.right;
  updateFlipper(world.flippers.left, dt);
  updateFlipper(world.flippers.right, dt);
  const plunging = world.balls.find((b) => b.mode === 'plunge');
  if (playing && plunging) {
    if (input.held.plunger) {
      world.devices.plunger.charging = true;
    } else if (world.devices.plunger.charging) {
      world.devices.plunger.charging = false;
      plunging.vy = -plungerPower(world.devices.plunger.charge);
      onLaunch(rules, world.devices.plunger.charge);
      world.devices.plunger.charge = 0;
      sfx.plunger();
    }
  }
  updateDevices(world.devices, dt);
  world.spinnerAngle += 1.5 * dt;
  const events = [];
  stepBalls(world.balls, {
    segments: world.table.segments,
    circles: world.table.circles,
    flippers: [world.flippers.left, world.flippers.right],
    gate: world.devices.gate,
    beacon: world.devices.beacon,
  }, world.table.sensors, dt, events);
  world.rampActive = world.balls.some((b) => b.mode === 'ramp');
  for (const event of events) {
    if (event.type === 'drain') {
      settleDrainedBall(world, event.ball, sfx, statusEl);
      continue;
    }
    if (event.type === 'sensor' && event.id === 'rampEntry' && event.ball.mode === 'play') {
      event.ball.mode = 'ramp';
      event.ball.rampT = 0;
      sfx.ramp();
      continue;
    }
    if (event.type === 'bumper') {
      world.devices.bumperFlash[event.id] = 1;
      sfx.bumper();
    }
    if (event.type === 'target') {
      world.devices.targetFlash[event.id] = 1;
      sfx.bumper();
    }
    if (event.type === 'slingL' || event.type === 'slingR' || event.type === 'beacon') sfx.sling();
    if (event.type === 'sensor' && event.id.startsWith('lane')) sfx.lane();
    if (event.type === 'sensor' && event.id === 'spinner') {
      world.spinnerAngle += 2.5;
      sfx.spinner();
    }
    if (event.type === 'sensor' && event.id === 'goldLane' && gateIsOpen(rules)) sfx.jackpot();
    if (event.type === 'rampDone') sfx.ramp();
    const actions = [];
    applyEvent(rules, event, actions);
    applyRuleActions(world, actions, sfx);
  }
}
