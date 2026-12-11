import { GATE, NAMED_SHOTS } from '../table.js';
import { createBall } from '../ball.js';
import { updateFlipper } from '../flippers.js';
import { SCREEN } from '../render.js';
import { stageLastFerry } from '../ferry.js';
export function stageFerryFrame(world, stepFrames) {
  const rules = world.rules;
  world.screen = SCREEN.PLAY;
  Object.assign(rules, {
    score: 312400, hold: 48300, tide: 100, gateTimer: 14, ballNumber: 3,
    serveAt: -99, ordersDone: 3, banner: null,
    letters: { T: true, I: true, D: false, E: false },
  });
  Object.assign(rules.quay, { damage: 5, bridge: 1, magnet: 1, tier: 2,
    need: 4, contracts: 3, mission: 18, hits: 2, jackpotX: 4, quayNo: 4, honours: 2047 });
  const counts = [3, 38, 30, 44, 27, 120, 9, 33, 3, 1, 76, 268, 18, 38];
  Object.assign(rules.meta, { night: 5, passengersTonight: 56, passengersTotal: 213,
    career: Object.fromEntries(NAMED_SHOTS.map((s, i) => [s, counts[i]])) });
  stageLastFerry(rules.lastFerry, { hold: 48300, aboard: 6, boardingSecond: 12 });
  world.devices.gate.angle = GATE.openAngle;
  world.devices.gate.target = GATE.openAngle;
  const first = createBall();
  first.mode = 'play';
  first.x = 430; first.y = 1032; first.vx = -75; first.vy = -150;
  first.trail = [{ x: 492, y: 880 }, { x: 466, y: 956 }, { x: 446, y: 996 }];
  const second = createBall();
  second.mode = 'play';
  second.x = 255; second.y = 660; second.vx = 130; second.vy = -40;
  world.balls = [first, second];
  stepFrames(2);
  world.flippers.left.angle = -0.18;
  updateFlipper(world.flippers.left, 0);
  world.flippers.left.omega = -26;
}
