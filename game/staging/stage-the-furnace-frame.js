import { GATE, NAMED_SHOTS } from '../table.js';
import { createBall } from '../ball.js';
import { SCREEN } from '../render.js';
export function stageFurnace(world, stepFrames) {
  const rules = world.rules;
  world.screen = SCREEN.PLAY;
  Object.assign(rules, {
    score: 162300, hold: 48300, tide: 100, gateTimer: 14, ballNumber: 2,
    serveAt: -99, banner: null, floodShots: 14, floodPaid: 18900,
    letters: { T: true, I: true, D: true, E: false },
  });
  Object.assign(rules.quay, { damage: 5, bridge: 1.5, magnet: 1, tier: 2,
    need: 4, contracts: 2, mission: 27, hits: 2, jackpotX: 3, quayNo: 3, honours: 1023 });
  const counts = [3, 35, 28, 40, 24, 104, 8, 29, 2, 1, 64, 240, 16, 31];
  Object.assign(rules.meta, { night: 3, passengersTonight: 41, passengersTotal: 176,
    career: Object.fromEntries(NAMED_SHOTS.map((s, i) => [s, counts[i]])) });
  world.devices.gate.angle = GATE.openAngle;
  world.devices.gate.target = GATE.openAngle;
  const ball = createBall();
  ball.mode = 'play';
  ball.x = 498; ball.y = 812; ball.vx = -30; ball.vy = 150;
  ball.trail = [{ x: 502, y: 560 }, { x: 502, y: 680 }, { x: 500, y: 770 }];
  ball.big = true;
  ball.gold = true;
  world.balls = [ball];
  world.devices.bumperFlash.bumperC = .7;
  stepFrames(2);
}
