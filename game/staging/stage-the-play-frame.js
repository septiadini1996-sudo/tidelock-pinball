import { createBall } from '../ball.js';
import { updateFlipper } from '../flippers.js';
import { SCREEN } from '../render.js';
import { NAMED_SHOTS } from '../table.js';
export function stagePlay(world, stepFrames) {
  const rules = world.rules;
  world.screen = SCREEN.PLAY;
  Object.assign(rules, {
    score: 86400, hold: 12750, tide: 50, ballNumber: 2, serveAt: -99,
    order: 'LOAD THE BELLS', cargoArmed: true, floodShots: 6, floodPaid: 4125,
    letters: { T: true, I: true, D: true, E: false },
  });
  Object.assign(rules.quay, { damage: 3, bridge: 2, magnet: 1, tier: 2,
    need: 4, contracts: 1, mission: 42, hits: 1, jackpotX: 2, quayNo: 2, honours: 238 });
  const counts = [2, 41, 33, 47, 29, 71, 6, 17, 2, 1, 48, 172, 12, 23];
  Object.assign(rules.meta, { night: 2, passengersTonight: 23, passengersTotal: 96,
    career: Object.fromEntries(NAMED_SHOTS.map((s, i) => [s, counts[i]])) });
  const ball = createBall();
  ball.mode = 'play';
  ball.x = 332; ball.y = 1038; ball.vx = -95; ball.vy = -175;
  ball.trail = [{ x: 330, y: 1080 }, { x: 332, y: 1058 }];
  world.balls = [ball];
  world.devices.bumperFlash.bumperA = .82;
  stepFrames(3);
  world.flippers.left.angle = -0.18;
  updateFlipper(world.flippers.left, 0);
  world.flippers.left.omega = -26;
}
