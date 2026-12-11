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
  const playing = w.screen === SCREEN.PLAY && !w.paused, live = playing && !r.tilted;
  w.flippers.left.pressed = live && input.held.left;
  w.flippers.right.pressed = live && input.held.right;
  const pl = w.devices.plunger;
  updateFlipper(w.flippers.left, dt); updateFlipper(w.flippers.right, dt);
  const plunging = w.balls.find((b) => b.mode === 'plunge');
  if (playing && plunging) {
    if (input.held.plunger) pl.charging = true;
    else if (pl.charging) {
      pl.charging = false; plunging.vy = -plungerPower(pl.charge);
      onLaunch(r, pl.charge); pl.charge = 0; sfx.plunger();
    }
  }
  updateDevices(w.devices, dt); w.spinnerAngle += 1.5 * dt;
  const events = [], t = w.table;
  stepBalls(w.balls, { segments: t.segments, circles: t.circles,
    flippers: [w.flippers.left, w.flippers.right], gate: w.devices.gate, beacon: w.devices.beacon },
  t.sensors, dt, events);
  w.rampActive = w.balls.some((b) => b.mode === 'ramp');
  for (const e of events) {
    if (e.type === 'drain') { settleDrainedBall(w, e.ball, sfx, statusEl); continue; }
    if (e.type === 'rePlunge' || e.type === 'unstuck') {
      r.banner = e.type === 'rePlunge'
        ? { text: 'BALL BACK IN THE LANE', sub: 'HOLD AND RELEASE TO LAUNCH AGAIN', until: r.now + 2 }
        : { text: 'BALL FREED', sub: 'THE QUAY SHAKES IT LOOSE', until: r.now + 2 };
      sfx.sling(); continue;
    }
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
