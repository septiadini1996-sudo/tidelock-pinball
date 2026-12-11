import { onServe } from '../rules.js';
import { serveBall } from './make-a-fresh-world.js';
export function applyRuleActions(w, actions, sfx) {
  for (const a of actions) {
    if (a.action === 'serve') serveBall(w);
    else if (a.action === 'holdBall') {
      a.ball.mode = 'locked'; a.ball.x = 178; a.ball.y = 876;
      a.ball.vx = 0; a.ball.vy = 0; a.ball.trail = []; sfx.lock();
    } else if (a.action === 'startMultiball') {
      const locked = w.balls.find((b) => b.mode === 'locked');
      if (locked) { locked.mode = 'play'; locked.x = 178; locked.y = 838; locked.vx = 150; locked.vy = -90; }
      a.ball.vx = -130; a.ball.vy = -70; sfx.jackpot();
    } else if (a.action === 'kickback' && w.devices.kickbackArmed) {
      a.ball.x = 76; a.ball.vx = 150; a.ball.vy = -1240;
      w.devices.kickbackUses -= 1;
      if (w.devices.kickbackUses <= 0) w.devices.kickbackArmed = false;
      w.rules.spinsSinceKick = 0; sfx.plunger();
    } else if (a.action === 'armKickback') {
      w.devices.kickbackArmed = true;
      w.devices.kickbackUses = Math.max(w.devices.kickbackUses, w.rules.meta.upgrades.kickback ? 2 : 1);
    }
  }
}
export function armServe(w) { onServe(w.rules); }
