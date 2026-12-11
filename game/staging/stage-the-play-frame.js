// Play frame: ball 2, hold at risk, cargo armed, tide rising.
import { createBall } from '../ball.js';
import { updateFlipper } from '../flippers.js';
import { SCREEN } from '../render.js';
import { slimPlayPanels } from '../view/hud/slim-play-panels.js';
export function stagePlay(world, stepFrames) {
  const rules = world.rules;
  world.screen = SCREEN.PLAY;
  Object.assign(rules, {
    score: 86400, hold: 12750, tide: 50, ballNumber: 2, serveAt: -99,
    order: 'LOAD THE BELLS', cargoArmed: true,
    letters: { T: true, I: true, D: true, E: false },
  });
  Object.assign(rules.meta, {
    night: 2, passengersTonight: 23, passengersTotal: 96,
    career: {
      'BUOY BUMPERS': 172, SLINGSHOTS: 96, 'HARBOUR BEACON': 23, PROPELLER: 71,
      'FERRY RAMP': 6, 'TIDE WORD': 2, 'WHARF TARGETS': 12, 'T-LANE': 41,
      'I-LANE': 33, 'D-LANE': 47, 'E-LANE': 29, 'BALL LOCK': 2, 'SKILL SHOT': 2,
      'WHARF INLANES': 48, 'GOLD LANE': 17,
    },
  });
  const ball = createBall();
  ball.mode = 'play';
  ball.x = 332; ball.y = 1038; ball.vx = -95; ball.vy = -175;
  ball.trail = [{ x: 330, y: 1080 }, { x: 332, y: 1058 }];
  world.balls = [ball];
  world.sidePanels = slimPlayPanels();
  stepFrames(3);
  world.flippers.left.angle = -0.18;
  updateFlipper(world.flippers.left, 0);
}
