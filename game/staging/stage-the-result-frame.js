// Result frame: nine sailed, bonus counted, manifest complete.
import { createBall } from '../ball.js';
import { SCREEN } from '../render.js';
import { STAGE } from '../render/palette.js';
import { slimManifestOverlay } from '../panels.js';
import { stageLastFerryResult } from '../ferry.js';
export function stageResult(world, shot) {
  const rules = world.rules;
  world.screen = SCREEN.OVER;
  if (STAGE.hud !== 'A') {
    STAGE.tableX = 0;
    STAGE.tableW = 380;
  }
  Object.assign(rules, {
    score: 149503, best: 212400, ballNumber: 3, over: true,
    tidePeak: 100, tide: 75, tideFullAt: 41,
    letters: { T: true, I: true, D: true, E: false },
    missions: { tideWords: 5, ramps: 11, locks: 2, multiballs: 1, jackpots: 1 },
    shotPoints: {
      'FURNACE JACKPOT': 150000, 'BUOY BUMPERS': 31400, 'WHARF INLANES': 13500,
      'TIDE WORD': 12500, 'GOLD LANE': 12300, 'FERRY RAMP': 11000, 'SKILL SHOT': 10000,
      PROPELLER: 8640, 'T-LANE': 5250, 'E-LANE': 5930, 'D-LANE': 5500, 'I-LANE': 4750,
      SLINGSHOTS: 9500, 'BALL LOCK': 1000, 'WHARF TARGETS': 4200, 'HARBOUR BEACON': 1680,
    },
    shotCounts: {
      'FURNACE JACKPOT': 1, 'BUOY BUMPERS': 314, 'WHARF INLANES': 90, 'TIDE WORD': 5,
      'GOLD LANE': 41, 'FERRY RAMP': 11, 'SKILL SHOT': 2, PROPELLER: 144, 'T-LANE': 21,
      'I-LANE': 19, 'D-LANE': 22, 'E-LANE': 23, SLINGSHOTS: 190, 'BALL LOCK': 2,
      'HARBOUR WALL': 1, 'WHARF TARGETS': 21, 'HARBOUR BEACON': 42,
    },
    drainLog: [
      { ball: 3, where: 'CENTRE DRAIN', banked: 52340, hold: 158900, kept: 15890, drifted: 143010, wordBonus: 5000, tier: 'FULL', order: 'RIDE THE EMBERS' },
      { ball: 2, where: 'LEFT OUTLANE', banked: 38900, hold: 6480, kept: 648, drifted: 5832, wordBonus: 10000, tier: 'RISING', order: 'LOAD THE BELLS' },
      { ball: 1, where: 'CENTRE DRAIN', banked: 21400, hold: 3250, kept: 325, drifted: 2925, wordBonus: 5000, tier: 'RISING', order: '—' },
    ],
  });
  Object.assign(rules.meta, {
    night: 3, passengersTonight: 41, passengersTotal: 213, marksSpent: 30,
    upgrades: { lamplight: true, kickback: false, gilded: false },
    career: { ...rules.shotCounts },
  });
  const ball = createBall();
  ball.mode = 'play';
  ball.x = 360; ball.y = 1060; ball.gold = true;
  ball.trail = [{ x: 340, y: 964 }, { x: 352, y: 1014 }];
  world.balls = [ball];
  world.devices.bumperFlash.bumperB = 0.85;
  const board = [
    { name: 'CAPT. AURELIA VOSS', score: 212400 },
    { name: 'YOU', score: 149503, you: true },
    { name: 'OLD TAM', score: 98760 },
    { name: 'BRINEY JO', score: 64210 },
    { name: 'THE FERRYMAN', score: 41905 },
    { name: 'THE LAMPLIGHTER', score: 33480 },
    { name: 'THE EMBERMASTER', score: 27150 },
    { name: 'THE CAPTAIN', score: 21860 },
    { name: 'THE FIRST MATE', score: 17030 },
    { name: 'THE DECKHAND', score: 12675 },
  ];
  if (shot === 'lastferry-result' || shot === 'result') {
    stageLastFerryResult(rules.lastFerry, { hold: 48300, aboard: 9 });
    rules.score += rules.lastFerry.result.bonus;
    rules.meta.night = 5;
    rules.meta.passengersTonight += 9;
    rules.meta.passengersTotal += 9;
    const you = board.find((row) => row.you);
    if (you) you.score = rules.score;
  }
  world.overlay = slimManifestOverlay(board);
}
