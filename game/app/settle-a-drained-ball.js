// Drain flow: locked ball, ferry save, ball save, ledger, game over.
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
export function settleDrainedBall(world, ball, sfx, statusEl) {
  const rules = world.rules;
  world.balls = world.balls.filter((b) => b !== ball);
  sfx.drain();
  if (world.balls.some((b) => b.mode !== 'locked')) return;
  const locked = world.balls.find((b) => b.mode === 'locked');
  if (locked && rules.stormRide) { serveBall(world); return; }
  if (locked) {
    locked.mode = 'plunge';
    locked.x = 672; locked.y = 1108; locked.vx = 0; locked.vy = 0; locked.trail = [];
    rules.lockCount = 0;
    onServe(rules);
    return;
  }
  const ferry = rules.tilted ? null : ferryDrain(rules.lastFerry);
  if (ferry === 'saved') {
    rules.banner = { text: 'THE FERRY SAVES YOU', sub: 'BACK TO THE PLUNGER — KEEP BOARDING', until: rules.now + 1.6 };
    serveBall(world);
    return;
  }
  if (ferry === 'early') {
    rules.banner = { text: 'SHE SAILS EARLY', sub: 'THE DRAIN CASTS HER OFF', until: rules.now + 2 };
  }
  if (!rules.saveUsed && rules.now - rules.serveAt < ballSaveFor(rules) && !rules.tilted) {
    rules.saveUsed = true;
    rules.banner = { text: 'BALL SAVED', sub: 'BACK TO THE PLUNGER', until: rules.now + 1.6 };
    serveBall(world);
    return;
  }
  const entry = settleDrain(rules, rules.tilted ? 'TILT' : drainWhere(ball));
  if (rules.ballNumber >= rules.ballsTotal) {
    rules.over = true;
    world.screen = SCREEN.OVER;
    if (rules.score > rules.best) {
      rules.best = rules.score;
      saveBest(rules.best);
    }
    if (nightTargetMet(rules)) rules.meta.pendingAdvance = true;
    saveMeta(rules.meta);
    world.overlay = endOverlay(recordScore(rules.score));
    statusEl.textContent = `Game over. Final score ${rules.score}.`;
  } else {
    rules.ballNumber += 1;
    world.overlay = drainOverlay(entry);
    world.overlayUntil = rules.now + 1.2;
    world.pendingServe = true;
    world.pendingOrders = true;
  }
}
