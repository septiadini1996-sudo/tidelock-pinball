import { ballSaveFor, onServe, settleDrain } from '../rules.js';
import { ferryDrain } from '../ferry.js';
import { nightTargetMet } from '../meta.js';
import { drainOverlay, endOverlay } from '../panels.js';
import { SCREEN } from '../render.js';
import { recordScore, saveBest, saveMeta } from './remember-best-board-and-meta.js';
import { serveBall } from './make-a-fresh-world.js';
function drainWhere(ball) {
  if (ball.x < 126) return 'LEFT OUTLANE';
  if (ball.x < 260) return 'LEFT DRAIN';
  if (ball.x > 560) return 'RIGHT DRAIN';
  return 'CENTRE DRAIN';
}
function banner(r, text, sub, seconds) { r.banner = { text, sub, until: r.now + seconds }; }
export function settleDrainedBall(w, ball, sfx, statusEl) {
  const r = w.rules;
  w.balls = w.balls.filter((b) => b !== ball); sfx.drain();
  if (w.balls.some((b) => b.mode !== 'locked')) return;
  const locked = w.balls.find((b) => b.mode === 'locked');
  if (locked && r.stormRide) { serveBall(w); return; }
  if (locked) {
    locked.mode = 'plunge'; locked.x = 672; locked.y = 1108;
    locked.vx = 0; locked.vy = 0; locked.trail = [];
    r.lockCount = 0; onServe(r); return;
  }
  const ferry = r.tilted ? null : ferryDrain(r.lastFerry);
  if (ferry === 'saved') {
    banner(r, 'THE FERRY SAVES YOU', 'BACK TO THE PLUNGER — KEEP BOARDING', 1.6);
    serveBall(w); return;
  }
  if (ferry === 'early') banner(r, 'SHE SAILS EARLY', 'THE DRAIN CASTS HER OFF', 2);
  if (!r.saveUsed && r.now - r.serveAt < ballSaveFor(r) && !r.tilted) {
    r.saveUsed = true; banner(r, 'BALL SAVED', 'BACK TO THE PLUNGER', 1.6);
    serveBall(w); return;
  }
  const entry = settleDrain(r, r.tilted ? 'TILT' : drainWhere(ball));
  if (r.ballNumber >= r.ballsTotal) {
    r.over = true; w.screen = SCREEN.OVER;
    if (r.score > r.best) { r.best = r.score; saveBest(r.best); }
    if (nightTargetMet(r)) r.meta.pendingAdvance = true;
    saveMeta(r.meta); w.overlay = endOverlay(recordScore(r.score));
    statusEl.textContent = `Game over. Final score ${r.score}.`;
  } else {
    r.ballNumber += 1; w.overlay = drainOverlay(entry);
    w.overlayUntil = r.now + 1.2; w.pendingServe = true; w.pendingOrders = true;
  }
}
