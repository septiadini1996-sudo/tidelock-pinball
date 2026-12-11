// Serve, launch and nudge: ball save timing, skill-shot charge
// recording, and the tilt budget of three nudges in four seconds.
import { showBanner } from './create-the-rules-state.js';

export function ballSaveFor(rules) {
  if (rules.ballSaveOverride != null) return rules.ballSaveOverride;
  return rules.meta.upgrades.lamplight ? 11 : 8;
}

export function onServe(rules) {
  rules.serveAt = rules.now;
  rules.saveUsed = false;
  rules.tilted = false;
  rules.nudgeTimes = [];
  rules.launchCharge = -1;
}

export function onLaunch(rules, charge) {
  rules.launchCharge = charge;
  rules.launchAt = rules.now;
}

export function onNudge(rules) {
  rules.nudgeTimes = rules.nudgeTimes.filter((at) => rules.now - at < 4);
  rules.nudgeTimes.push(rules.now);
  if (rules.nudgeTimes.length >= rules.nudgeLimit) {
    rules.tilted = true;
    showBanner(rules, 'TILT!', 'THE TABLE GOES DARK — BALL LOST', 2);
    return true;
  }
  return false;
}
