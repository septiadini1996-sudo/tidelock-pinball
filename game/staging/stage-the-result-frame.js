import { createBall } from '../ball.js';
import { SCREEN } from '../render.js';
import { slimManifestOverlay } from '../panels.js';
import { stageLastFerryResult } from '../ferry.js';
const SHOTS = ['FURNACE JACKPOT', 'BUOY BUMPERS', 'WHARF INLANES', 'TIDE WORD',
  'GOLD LANE', 'FERRY RAMP', 'SKILL SHOT', 'PROPELLER', 'T-LANE', 'E-LANE',
  'D-LANE', 'I-LANE', 'SLINGSHOTS', 'BALL LOCK', 'WHARF TARGETS', 'HARBOUR BEACON'];
const zip = (values) => Object.fromEntries(SHOTS.map((s, i) => [s, values[i]]));
const drain = (ball, where, banked, hold, wordBonus, tier, order) => ({
  ball, where, banked, hold, kept: hold / 10, drifted: hold * .9, wordBonus, tier, order });
export function stageResult(world, shot) {
  const rules = world.rules;
  world.screen = SCREEN.OVER;
  Object.assign(rules, {
    score: 149503, best: 212400, ballNumber: 3, over: true,
    tidePeak: 100, tide: 75, tideFullAt: 41, floodShots: 23, floodPaid: 31450,
    letters: { T: true, I: true, D: true, E: false },
    missions: { tideWords: 5, ramps: 11, locks: 2, multiballs: 1, jackpots: 1 },
    shotPoints: zip([150000, 31400, 13500, 12500, 12300, 11000, 10000, 8640,
      5250, 5930, 5500, 4750, 9500, 1000, 4200, 1680]),
    shotCounts: { ...zip([1, 314, 90, 5, 41, 11, 2, 144, 21, 23, 22, 19, 190,
      2, 21, 42]), 'HARBOUR WALL': 1 },
    drainLog: [
      drain(3, 'CENTRE DRAIN', 52340, 158900, 5000, 'FULL', 'RIDE THE EMBERS'),
      drain(2, 'LEFT OUTLANE', 38900, 6480, 10000, 'RISING', 'LOAD THE BELLS'),
      drain(1, 'CENTRE DRAIN', 21400, 3250, 5000, 'RISING', '—')],
  });
  Object.assign(rules.meta, { night: 3, passengersTonight: 41, passengersTotal: 213,
    marksSpent: 30, upgrades: { lamplight: true, kickback: false, gilded: false },
    career: { ...rules.shotCounts } });
  Object.assign(rules.quay, { damage: 5, mission: 0, tier: 2, need: 4,
    contracts: 2, jackpotX: 3, quayNo: 3 });
  const ball = createBall();
  ball.mode = 'play'; ball.x = 360; ball.y = 1060; ball.gold = true;
  ball.trail = [{ x: 340, y: 964 }, { x: 352, y: 1014 }];
  world.balls = [ball];
  world.devices.bumperFlash.bumperB = 0.85;
  const board = [['CAPT. AURELIA VOSS', 212400], ['YOU', 149503], ['OLD TAM', 98760],
    ['BRINEY JO', 64210], ['FERRYMAN', 41905], ['LAMPLIGHTER', 33480],
    ['EMBERMASTER', 27150], ['CAPTAIN', 21860], ['FIRST MATE', 17030],
    ['DECKHAND', 12675]].map(([name, score]) => ({ name, score, you: name === 'YOU' }));
  if (shot === 'lastferry-result' || shot === 'result') {
    stageLastFerryResult(rules.lastFerry, { hold: 48300, aboard: 9 });
    rules.score += rules.lastFerry.result.bonus;
    rules.meta.night = 5;
    rules.meta.passengersTonight += 9;
    rules.meta.passengersTotal += 9;
    board[1].score = rules.score;
  }
  world.overlay = slimManifestOverlay(board);
}
