// Last ferry frame: six aboard, eighteen seconds, hold wagered.
import { GATE } from '../table.js';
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
  Object.assign(rules.meta, {
    night: 5, passengersTonight: 56, passengersTotal: 213,
    career: {
      'BUOY BUMPERS': 268, SLINGSHOTS: 150, 'HARBOUR BEACON': 38, PROPELLER: 120,
      'FERRY RAMP': 9, 'TIDE WORD': 4, 'WHARF TARGETS': 18, 'T-LANE': 38,
      'I-LANE': 30, 'D-LANE': 44, 'E-LANE': 27, 'BALL LOCK': 3, 'SKILL SHOT': 3,
      'WHARF INLANES': 76, 'GOLD LANE': 33,
    },
  });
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
}
