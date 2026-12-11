import { showBanner } from './create-the-rules-state.js';
export function ballSaveFor(r) {
  return r.ballSaveOverride != null ? r.ballSaveOverride : (r.meta.upgrades.lamplight ? 11 : 8);
}
export function onServe(r) {
  r.serveAt = r.now; r.saveUsed = false; r.tilted = false;
  r.nudgeTimes = []; r.launchCharge = -1;
}
export function onLaunch(r, charge) { r.launchCharge = charge; r.launchAt = r.now; }
export function onNudge(r) {
  r.nudgeTimes = r.nudgeTimes.filter((at) => r.now - at < 4);
  r.nudgeTimes.push(r.now);
  if (r.nudgeTimes.length >= r.nudgeLimit) {
    r.tilted = true; showBanner(r, 'TILT!', 'THE TABLE GOES DARK — BALL LOST', 2);
    return true;
  }
  return false;
}
