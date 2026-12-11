// Furnace frame: full tide, gate open, gold ball under the gate.
import { GATE } from '../table.js';
import { createBall } from '../ball.js';
import { SCREEN } from '../render.js';
import { slimPlayPanels } from '../view/hud/slim-play-panels.js';
export function stageFurnace(world, stepFrames) {
  const rules = world.rules;
  world.screen = SCREEN.PLAY;
  Object.assign(rules, {
    score: 162300, hold: 48300, tide: 100, gateTimer: 14, ballNumber: 2,
    serveAt: -99, banner: null,
    letters: { T: true, I: true, D: true, E: false },
  });
  Object.assign(rules.meta, {
    night: 3, passengersTonight: 41, passengersTotal: 176,
    career: {
      'BUOY BUMPERS': 240, SLINGSHOTS: 132, 'HARBOUR BEACON': 31, PROPELLER: 104,
      'FERRY RAMP': 8, 'TIDE WORD': 3, 'WHARF TARGETS': 16, 'T-LANE': 35,
      'I-LANE': 28, 'D-LANE': 40, 'E-LANE': 24, 'BALL LOCK': 2, 'SKILL SHOT': 3,
      'WHARF INLANES': 64, 'GOLD LANE': 29,
    },
  });
  world.devices.gate.angle = GATE.openAngle;
  world.devices.gate.target = GATE.openAngle;
  const ball = createBall();
  ball.mode = 'play';
  ball.x = 498; ball.y = 812; ball.vx = -30; ball.vy = 150;
  ball.trail = [{ x: 502, y: 560 }, { x: 502, y: 680 }, { x: 500, y: 770 }];
  ball.big = true;
  ball.gold = true;
  world.balls = [ball];
  world.sidePanels = slimPlayPanels();
  stepFrames(2);
}
