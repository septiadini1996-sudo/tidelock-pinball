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
export function stepWorld(w, dt, input, sfx, statusEl) {
  const r = w.rules; updateRules(r, dt);
  if (w.overlay && w.overlayUntil > 0 && r.now > w.overlayUntil) {
    w.overlay = null; w.overlayUntil = -1;
    if (w.pendingOrders) {
      w.pendingOrders = false; w.ordersPending = true;
      w.overlay = ordersOverlay(r.ballNumber);
    } else if (w.pendingServe) serveBall(w);
  }
  w.devices.gate.target = gateIsOpen(r) ? GATE.openAngle : GATE.closedAngle;
  const playing = w.screen === SCREEN.PLAY && !w.paused;
  w.flippers.left.pressed = playing && !r.tilted && input.held.left;
  w.flippers.right.pressed = playing && !r.tilted && input.held.right;
  updateFlipper(w.flippers.left, dt); updateFlipper(w.flippers.right, dt);
  const plunging = w.balls.find((b) => b.mode === 'plunge');
  if (playing && plunging) {
    if (input.held.plunger) w.devices.plunger.charging = true;
    else if (w.devices.plunger.charging) {
      w.devices.plunger.charging = false;
      plunging.vy = -plungerPower(w.devices.plunger.charge);
      onLaunch(r, w.devices.plunger.charge);
      w.devices.plunger.charge = 0; sfx.plunger();
    }
  }
  updateDevices(w.devices, dt); w.spinnerAngle += 1.5 * dt;
  const events = [];
  stepBalls(w.balls, { segments: w.table.segments, circles: w.table.circles,
    flippers: [w.flippers.left, w.flippers.right], gate: w.devices.gate,
    beacon: w.devices.beacon }, w.table.sensors, dt, events);
  w.rampActive = w.balls.some((b) => b.mode === 'ramp');
  for (const e of events) {
    if (e.type === 'drain') { settleDrainedBall(w, e.ball, sfx, statusEl); continue; }
    if (e.type === 'sensor' && e.id === 'rampEntry' && e.ball.mode === 'play') {
      e.ball.mode = 'ramp'; e.ball.rampT = 0; sfx.ramp(); continue;
    }
    if (e.type === 'bumper') { w.devices.bumperFlash[e.id] = 1; sfx.bumper(); }
    if (e.type === 'target') { w.devices.targetFlash[e.id] = 1; sfx.bumper(); }
    if (e.type === 'slingL' || e.type === 'slingR' || e.type === 'beacon') sfx.sling();
    if (e.type === 'sensor' && e.id.startsWith('lane')) sfx.lane();
    if (e.type === 'sensor' && e.id === 'spinner') { w.spinnerAngle += 2.5; sfx.spinner(); }
    if (e.type === 'sensor' && e.id === 'goldLane' && gateIsOpen(r)) sfx.jackpot();
    if (e.type === 'rampDone') sfx.ramp();
    const actions = []; applyEvent(r, e, actions); applyRuleActions(w, actions, sfx);
  }
}
