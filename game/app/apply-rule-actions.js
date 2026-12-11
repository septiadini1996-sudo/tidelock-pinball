// Rule actions become table events: serve, lock, multiball, kickback.
import { onServe } from '../rules.js';
import { serveBall } from './make-a-fresh-world.js';
export function applyRuleActions(world, actions, sfx) {
  for (const action of actions) {
    if (action.action === 'serve') {
      serveBall(world);
    } else if (action.action === 'holdBall') {
      action.ball.mode = 'locked';
      action.ball.x = 178; action.ball.y = 876;
      action.ball.vx = 0; action.ball.vy = 0; action.ball.trail = [];
      sfx.lock();
    } else if (action.action === 'startMultiball') {
      const locked = world.balls.find((b) => b.mode === 'locked');
      if (locked) {
        locked.mode = 'play';
        locked.x = 178; locked.y = 838; locked.vx = 150; locked.vy = -90;
      }
      action.ball.vx = -130;
      action.ball.vy = -70;
      sfx.jackpot();
    } else if (action.action === 'kickback') {
      if (world.devices.kickbackArmed) {
        action.ball.x = 76;
        action.ball.vx = 150;
        action.ball.vy = -1240;
        world.devices.kickbackUses -= 1;
        if (world.devices.kickbackUses <= 0) world.devices.kickbackArmed = false;
        world.rules.spinsSinceKick = 0;
        sfx.plunger();
      }
    } else if (action.action === 'armKickback') {
      world.devices.kickbackArmed = true;
      world.devices.kickbackUses = Math.max(
        world.devices.kickbackUses,
        world.rules.meta.upgrades.kickback ? 2 : 1,
      );
    }
  }
}
export function armServe(world) {
  onServe(world.rules);
}
