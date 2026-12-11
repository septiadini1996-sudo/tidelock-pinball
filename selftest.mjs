// Headless selftest for TIDELOCK: imports the same DOM-free modules the
// browser uses and checks physics stability, the tide -> gate -> jackpot
// path, lock -> multiball, the hold banking economy, drain cycling, flipper
// stroke timing, and full determinism of a scripted game. Run: node selftest.mjs

import { GATE, buildTable } from './game/table.js';
import { BALL_MODE, createBall, inPlungerLane, recoverBall, stepBalls } from './game/ball.js';
import { createFlippers, flipperStrokeMs, updateFlipper } from './game/flippers.js';
import { createDevices, updateDevices } from './game/devices.js';
import {
  applyEvent, bankHold, ballSaveFor, createRules, gateIsOpen, onNudge, onServe, settleDrain, updateRules,
} from './game/rules.js';
import {
  applyNightAdvance, buyUpgrade, manifestProgress, marksBalance, nightTargetMet,
} from './game/meta.js';
import {
  FERRY, aboardCount, boardingLeft, createLastFerry, ferryDrain,
  ferryObserve, ferryShot, ferryWager, stageLastFerry, tideLevel,
  updateLastFerry,
} from './game/ferry.js';
import { impactRing } from './game/view/table/draw-bumpers-posts-and-targets.js';
import { speedStreak } from './game/view/table/draw-every-live-ball.js';
import { swingGlow } from './game/view/table/draw-flippers-and-plunger.js';
import { spotCones } from './game/view/depth/draw-the-cabinet-in-deep-3d.js';

const STEP = 1 / 60;
let passed = 0;
let failed = 0;
function check(name, cond) {
  if (cond) { passed += 1; console.log(`ok   ${name}`); }
  else { failed += 1; console.log(`FAIL ${name}`); }
}

function makeWorld() {
  return {
    table: buildTable(),
    devices: createDevices(),
    flippers: createFlippers(),
    rules: createRules(0),
    balls: [],
  };
}
function solids(W) {
  return {
    segments: W.table.segments, circles: W.table.circles,
    flippers: [W.flippers.left, W.flippers.right], gate: W.devices.gate,
  };
}
function stepWorld(W, dt) {
  updateRules(W.rules, dt);
  W.devices.gate.target = gateIsOpen(W.rules) ? GATE.openAngle : GATE.closedAngle;
  updateFlipper(W.flippers.left, dt);
  updateFlipper(W.flippers.right, dt);
  updateDevices(W.devices, dt);
  const events = [];
  stepBalls(W.balls, solids(W), W.table.sensors, dt, events);
  return events;
}

// 1. Flipper stroke: simulated travel time matches the published figure.
{
  const f = createFlippers().left;
  f.pressed = true;
  let steps = 0;
  while (f.angle !== f.active && steps < 60) { updateFlipper(f, STEP); steps += 1; }
  const measured = Math.round(steps * STEP * 1000);
  check(`flipper stroke simulated ${measured}ms == published ${flipperStrokeMs()}ms`, measured === flipperStrokeMs());
}

// 2. Physics stability: 90 s of play with a crude flipper AI, no escapes/NaN.
{
  const W = makeWorld();
  const ball = createBall();
  ball.mode = BALL_MODE.PLAY; ball.x = 360; ball.y = 300; ball.vy = 100;
  W.balls = [ball];
  onServe(W.rules);
  let sane = true;
  let drains = 0;
  for (let i = 0; i < 90 * 60 && drains < 3; i += 1) {
    const near = ball.y > 950 && ball.vy > 0;
    W.flippers.left.pressed = near && ball.x < 360;
    W.flippers.right.pressed = near && ball.x >= 360;
    const events = stepWorld(W, STEP);
    if (!Number.isFinite(ball.x + ball.y + ball.vx + ball.vy)) sane = false;
    if (ball.mode !== BALL_MODE.GONE && (ball.x < 8 || ball.x > 712 || ball.y < 4)) sane = false;
    for (const ev of events) {
      const actions = [];
      applyEvent(W.rules, ev, actions);
      if (ev.type === 'drain') {
        drains += 1;
        ball.mode = BALL_MODE.PLAY; ball.x = 672; ball.y = 300; ball.vx = 0; ball.vy = 50;
      }
    }
  }
  check('physics stable for 90 s of auto-play (no NaN, no escapes)', sane);
  check('auto-play produced drains and score', drains >= 1 && W.rules.score + W.rules.hold > 0);
}

// 3. Tide fills from bumper hits; at full tide the gate physically opens.
{
  const W = makeWorld();
  W.balls = [];
  for (let i = 0; i < 20 && !gateIsOpen(W.rules); i += 1) {
    applyEvent(W.rules, { type: 'bumper', id: 'bumperA' }, []);
  }
  check('tide reaches full and gate window opens', gateIsOpen(W.rules) && W.rules.tide === 100);
  for (let i = 0; i < 40; i += 1) stepWorld(W, STEP);
  check('ferry gate paddle swings fully open', W.devices.gate.open === true);
  // Gold lane during the window pays the jackpot into the hold.
  const before = W.rules.hold;
  applyEvent(W.rules, { type: 'sensor', id: 'goldLane', ball: createBall() }, []);
  check('gold lane at full tide pays jackpot into the hold', W.rules.hold > before && W.rules.missions.jackpots === 1);
}

// 4. Hold economy: ramp banks at full value; drain keeps 10%, rest drifts.
{
  const r = createRules(0);
  applyEvent(r, { type: 'bumper', id: 'bumperA' }, []);
  applyEvent(r, { type: 'sensor', id: 'laneT', ball: createBall() }, []);
  const earned = r.hold;
  check('points accumulate in the hold, not the score', earned > 0 && r.score === 0);
  applyEvent(r, { type: 'rampDone', ball: { ...createBall(), y: 100 } }, []);
  check('ferry ramp banks the hold at full value', r.hold === 0 && r.score === earned + 1000 + 2500);
  applyEvent(r, { type: 'bumper', id: 'bumperB', ball: { y: 100 } }, []);
  const entry = settleDrain(r, 'CENTRE DRAIN');
  check('drain keeps 10% and drifts 90%', entry.kept === 10 && entry.drifted === 90 && r.score === earned + 1000 + 2500 + 10);
}

// 5. Lock captures a slow ball, serves another; second lock starts multiball.
{
  const r = createRules(0);
  for (let i = 0; i < 5; i += 1) applyEvent(r, { type: 'target' }, []);
  const slow = createBall(); slow.vx = 40; slow.vy = 30;
  const a1 = [];
  applyEvent(r, { type: 'sensor', id: 'lock', ball: slow }, a1);
  check('first lock holds the ball and serves a new one',
    a1.some((a) => a.action === 'holdBall') && a1.some((a) => a.action === 'serve'));
  const a2 = [];
  applyEvent(r, { type: 'sensor', id: 'lock', ball: slow }, a2);
  check('second lock starts STORM MULTIBALL', a2.some((a) => a.action === 'startMultiball') && r.multiball);
  const fast = createBall(); fast.vx = 900; fast.vy = 0;
  const a3 = [];
  applyEvent(r, { type: 'sensor', id: 'lock', ball: fast }, a3);
  check('a fast ball is NOT captured by the lock', a3.length === 0);
}

// 6. Drain -> next ball cycle: a dead ball falls, drains, and is replaced.
{
  const W = makeWorld();
  const ball = createBall();
  ball.mode = BALL_MODE.PLAY; ball.x = 360; ball.y = 1080; ball.vx = 0; ball.vy = 200;
  W.balls = [ball];
  let drained = false;
  for (let i = 0; i < 120 && !drained; i += 1) {
    drained = stepWorld(W, STEP).some((e) => e.type === 'drain');
  }
  check('unplayed ball drains within 2 s', drained && ball.mode === BALL_MODE.GONE);
}

// 7. Determinism: the same scripted inputs replay to the identical state.
{
  const run = () => {
    const W = makeWorld();
    const ball = createBall();
    ball.mode = BALL_MODE.PLAY; ball.x = 200; ball.y = 240; ball.vx = 320; ball.vy = 0;
    W.balls = [ball];
    let rng = 1234567;
    const rand = () => { rng = (rng * 1103515245 + 12345) & 0x7fffffff; return rng / 0x7fffffff; };
    for (let i = 0; i < 3600; i += 1) {
      if (i % 37 === 0) { W.flippers.left.pressed = rand() > 0.5; W.flippers.right.pressed = rand() > 0.5; }
      const events = stepWorld(W, STEP);
      for (const ev of events) applyEvent(W.rules, ev, []);
      if (ball.mode === BALL_MODE.GONE) { ball.mode = BALL_MODE.PLAY; ball.x = 360; ball.y = 200; ball.vx = 0; ball.vy = 0; }
    }
    return [ball.x, ball.y, ball.vx, ball.vy, W.rules.score, W.rules.hold, W.rules.tide]
      .map((v) => (typeof v === 'number' ? v.toFixed(6) : v)).join('|');
  };
  check('scripted 60 s game replays identically', run() === run());
}

// 8. Tide tier multiplier: SLACK x1, RISING x2, FULL x3 on the same base shot.
{
  const r = createRules(0);
  applyEvent(r, { type: 'bumper', id: 'bumperA' }, []);
  const slack = r.hold;
  r.tide = 50; r.ebbAcc = 0;
  applyEvent(r, { type: 'bumper', id: 'bumperA' }, []);
  const rising = r.hold - slack;
  r.tide = 100; r.gateTimer = 10;
  applyEvent(r, { type: 'bumper', id: 'bumperA' }, []);
  const full = r.hold - slack - rising;
  check(`tide tiers multiply a 100-point bumper (x1=${slack} x2=${rising} x3=${full})`,
    slack === 100 && rising === 200 && full === 300);
}

// 9. The tide ebbs -1 per 3 s of play, never while the gate is open.
{
  const r = createRules(0);
  r.tide = 50;
  updateRules(r, 3.2);
  updateRules(r, 2.8);
  check('tide ebbs 2 points over 6 s of play', r.tide === 48);
  r.tide = 100; r.gateTimer = 10;
  updateRules(r, 10);
  check('no ebb while the gate is open (tide falls to 55 at close)', r.tide === 55 && r.gateTimer === 0);
}

// 10. Drain costs 25 tide and pays the TIDE WORD bonus on top of the 10% keep.
{
  const r = createRules(0);
  r.tide = 60; r.wordBonus = 5000; r.hold = 1000;
  const entry = settleDrain(r, 'CENTRE DRAIN');
  check('drain pays word bonus + 10% keep and costs 25 tide',
    entry.kept === 100 && entry.drifted === 900 && entry.wordBonus === 5000
    && r.score === 5100 && r.tide === 35);
}

// 11. LOAD CARGO: the next bank pays x1.5, then the bonus is spent.
{
  const r = createRules(0);
  r.hold = 1000; r.cargoArmed = true;
  check('cargo bank pays x1.5 and disarms', bankHold(r) === 1500 && r.score === 1500 && !r.cargoArmed);
  r.hold = 1000;
  check('the following bank pays full value', bankHold(r) === 1000);
}

// 12. TILT limits: 3 nudges by default, 2 on RIDE THE STORM.
{
  const r = createRules(0);
  check('default tilt takes 3 nudges', !onNudge(r) && !onNudge(r) && onNudge(r));
  const s = createRules(0);
  s.nudgeLimit = 2;
  check('RIDE THE STORM tilts at 2 nudges', !onNudge(s) && onNudge(s));
}

// 13. A TIDE completion banks a 5,000 end-of-ball bonus (not a multiplier).
{
  const r = createRules(0);
  r.letters = { T: true, I: true, D: true, E: false };
  applyEvent(r, { type: 'sensor', id: 'laneE', ball: createBall() }, []);
  check('TIDE completion earns +5,000 word bonus and resets the letters',
    r.wordBonus === 5000 && !Object.values(r.letters).some(Boolean));
  const entry = settleDrain(r, 'CENTRE DRAIN');
  check('word bonus is paid at the drain', entry.wordBonus === 5000 && r.score >= 5000);
}

// 14. CARGO MANIFEST: real shot hits load pieces; marks are the pieces' own.
{
  const r = createRules(0);
  check('a fresh manifest is empty', manifestProgress(r.meta.career).piecesGot === 0);
  for (let i = 0; i < 60; i += 1) applyEvent(r, { type: 'bumper', id: 'bumperA' }, []);
  const prog = manifestProgress(r.meta.career);
  const tea = prog.categories.find((c) => c.name === 'TEA CRATES');
  check('60 career bumper hits load the first tea crate (2 marks)',
    tea.got === 1 && prog.piecesGot === 1 && prog.marksGot === 2);
  check('manifest totals are 48 pieces and 144 marks', prog.piecesTotal === 48 && prog.marksTotal === 144);
  const career = {
    'BUOY BUMPERS': 314, 'SLINGSHOTS': 190, 'HARBOUR BEACON': 42, 'PROPELLER': 144,
    'FERRY RAMP': 11, 'TIDE WORD': 5, 'WHARF TARGETS': 21,
    'T-LANE': 21, 'I-LANE': 19, 'D-LANE': 22, 'E-LANE': 23,
    'BALL LOCK': 2, 'SKILL SHOT': 2, 'WHARF INLANES': 90, 'GOLD LANE': 41,
  };
  const full = manifestProgress(career);
  check('the staged career loads 34/48 pieces and 90/144 marks',
    full.piecesGot === 34 && full.marksGot === 90);
}

// 15. FERRY PASSENGERS: banks carry 5, a jackpot sailing carries 15.
{
  const r = createRules(0);
  applyEvent(r, { type: 'rampDone', ball: { ...createBall(), y: 100 } }, []);
  check('a ferry ramp bank carries 5 passengers', r.meta.passengersTonight === 5 && r.meta.passengersTotal === 5);
  r.tide = 100; r.gateTimer = 10;
  applyEvent(r, { type: 'sensor', id: 'goldLane', ball: createBall() }, []);
  check('a harbour jackpot carries 15 more', r.meta.passengersTonight === 20 && r.meta.passengersTotal === 20);
}

// 16. THE HARBOUR LEDGER: marks buy real upgrades, once, when affordable.
{
  const r = createRules(0);
  check('an empty ledger cannot buy', buyUpgrade(r, 'lamplight') === false);
  r.meta.career = { 'BUOY BUMPERS': 380, 'SLINGSHOTS': 210, 'HARBOUR BEACON': 55 }; // 36 marks
  check('career marks are spendable (balance 36)', marksBalance(r) === 36);
  check('LONGER LAMPLIGHT buys for 30 marks', buyUpgrade(r, 'lamplight') === true && marksBalance(r) === 6);
  check('an owned upgrade cannot be bought twice', buyUpgrade(r, 'lamplight') === false);
  check('TWIN KICKBACK is now out of reach', buyUpgrade(r, 'kickback') === false);
}

// 17. Upgrade effects reach the rules: ball save and gilded lane values.
{
  const r = createRules(0);
  check('base ball save is 8 s', ballSaveFor(r) === 8);
  r.meta.upgrades.lamplight = true;
  check('LONGER LAMPLIGHT raises ball save to 11 s', ballSaveFor(r) === 11);
  r.ballSaveOverride = 14;
  check('LIGHT THE LAMP order still overrides to 14 s', ballSaveFor(r) === 14);
  const g = createRules(0);
  g.meta.upgrades.gilded = true;
  applyEvent(g, { type: 'sensor', id: 'laneT', ball: createBall() }, []);
  check('GILDED LANES pays 400 for a new letter', g.hold === 400);
}

// 18. HARBOUR NIGHTS: targets gate the advance; passengers reset per night.
{
  const r = createRules(0);
  r.score = 49999;
  check('49,999 does not meet the night 1 target', nightTargetMet(r) === false);
  r.score = 50000;
  check('50,000 meets the night 1 target', nightTargetMet(r) === true);
  r.meta.pendingAdvance = true;
  r.meta.passengersTonight = 41; r.meta.passengersTotal = 213;
  check('the advance turns the night and resets tonight only',
    applyNightAdvance(r) === true && r.meta.night === 2
    && r.meta.passengersTonight === 0 && r.meta.passengersTotal === 213);
  const last = createRules(0);
  last.meta.night = 5; last.score = 999999;
  check('night 5 has no further target to meet', nightTargetMet(last) === false);
}

// 19. THE LAST FERRY (parts 1+5, gate A): priming needs night 5,
// full tide and three worked orders; the wager freezes the hold.
{
  const lf = createLastFerry(7);
  check('ferry stays idle on night 4', ferryObserve(lf,
    { night: 4, tide: 100, ordersDone: 3, hold: 48300 }) === false && lf.phase === FERRY.IDLE);
  check('ferry stays idle below full tide', ferryObserve(lf,
    { night: 5, tide: 99, ordersDone: 3, hold: 48300 }) === false);
  check('ferry stays idle with two orders done', ferryObserve(lf,
    { night: 5, tide: 100, ordersDone: 2, hold: 48300 }) === false);
  check('ferry primes on night 5 at full tide with three orders',
    ferryObserve(lf, { night: 5, tide: 100, ordersDone: 3, hold: 48300 }) === true
    && lf.phase === FERRY.PRIMED && lf.holdAtStart === 48300);
  check('priming happens exactly once', ferryObserve(lf,
    { night: 5, tide: 100, ordersDone: 3, hold: 999 }) === false && lf.holdAtStart === 48300);
}

// 20. Phase timing on the fixed-step clock: 3 s rising, 30 s
// boarding, 4 s departing, then a settled result paid once.
{
  const lf = createLastFerry(7);
  ferryObserve(lf, { night: 5, tide: 100, ordersDone: 3, hold: 1000 });
  const events = [];
  for (let i = 0; i < 60 * 40; i += 1) {
    const ev = updateLastFerry(lf, STEP);
    if (ev) events.push(ev);
  }
  check('ferry phases run rising -> boarding -> departing -> result',
    events.join(',') === 'rising,boarding,departing,result' && lf.phase === FERRY.RESULT);
  check('an empty ferry pays nothing and leaves the whole wager behind',
    lf.result.aboard === 0 && lf.result.bonus === 0 && lf.result.leftBehind === 12000);
}

// 21. Boarding arithmetic: named shots board their soul, lit shots
// board two, bonus = frozen hold x aboard, left-behind printed true.
{
  const lf = createLastFerry(7);
  stageLastFerry(lf, { hold: 48300, aboard: 0, boardingSecond: 0 });
  const one = ferryShot(lf, 'GOLD LANE', false);
  check('a named shot boards its booked soul (mail clerk on the gold lane)',
    one.length === 1 && one[0].role === 'MAIL CLERK' && aboardCount(lf) === 1);
  const two = ferryShot(lf, 'BUOY BUMPERS', true);
  check('a lit shot boards two souls', two.length === 2 && aboardCount(lf) === 3);
  const w = ferryWager(lf);
  check('wager arithmetic: 3 x 48,300 aboard, 9 x 48,300 at risk',
    w.bonus === 144900 && w.atRisk === 434700 && w.waiting === 9);
  check('boarding clock reads 30 s at the open', boardingLeft(lf) === 30);
  check('liquid tide stands full while boarding', tideLevel(lf) === 1);
}

// 22. Drain law: saved inside 10 s, early sailing after it.
{
  const early = createLastFerry(7);
  stageLastFerry(early, { hold: 1000, aboard: 2, boardingSecond: 9 });
  check('a drain at second 9 is saved by the ferry',
    ferryDrain(early) === 'saved' && early.phase === FERRY.BOARDING);
  const late = createLastFerry(7);
  stageLastFerry(late, { hold: 1000, aboard: 2, boardingSecond: 11 });
  check('a drain at second 11 sails her early',
    ferryDrain(late) === 'early' && late.phase === FERRY.DEPARTING && late.earlySailing);
  for (let i = 0; i < 60 * 5; i += 1) updateLastFerry(late, STEP);
  check('early sailing still settles the wager (2 x 1,000)',
    late.phase === FERRY.RESULT && late.result.bonus === 2000 && late.result.leftBehind === 10000);
}

// 23. Rules integration: priming through updateRules, shots board
// through applyEvent, the bonus lands in the score exactly once.
{
  const r = createRules(0);
  r.meta.night = 5; r.tide = 100; r.ordersDone = 3; r.hold = 48300;
  updateRules(r, STEP);
  check('rules prime the ferry and freeze the hold',
    r.lastFerry.phase === FERRY.RISING && r.lastFerry.holdAtStart === 48300);
  for (let i = 0; i < 60 * 4; i += 1) updateRules(r, STEP);
  check('rules reach boarding after the 3 s rise', r.lastFerry.phase === FERRY.BOARDING);
  applyEvent(r, { type: 'bumper', id: 'bumperA' }, []);
  check('a bumper hit boards the tea merchant through applyEvent',
    aboardCount(r.lastFerry) === 1 && r.lastFerry.aboard[0] === 0);
  const scoreBefore = r.score;
  for (let i = 0; i < 60 * 40; i += 1) updateRules(r, STEP);
  check('the ferry bonus pays into the score exactly once',
    r.lastFerry.phase === FERRY.RESULT && r.score === scoreBefore + 48300);
}

// 24. Replay determinism: the same scripted boarding replays to the
// identical state, arc jitter included.
{
  const run = () => {
    const lf = createLastFerry(42);
    ferryObserve(lf, { night: 5, tide: 100, ordersDone: 3, hold: 7777 });
    const shots = ['BUOY BUMPERS', 'GOLD LANE', 'FERRY RAMP', 'PROPELLER', 'BALL LOCK'];
    for (let i = 0; i < 60 * 20; i += 1) {
      updateLastFerry(lf, STEP);
      if (i % 90 === 0) ferryShot(lf, shots[(i / 90) % shots.length], i % 180 === 0);
    }
    return JSON.stringify({
      phase: lf.phase, aboard: lf.aboard,
      arcs: lf.arcs.map((a) => [a.index, a.t.toFixed(6), a.jitter.toFixed(6)]),
      wager: ferryWager(lf),
    });
  };
  check('scripted Last Ferry boarding replays identically', run() === run());
}

// 25. Reacting quay toys: warehouse breach, bridge, magnet, timed rival.
{
  const r = createRules(0);
  const acts = [];
  for (let i = 0; i < 5; i += 1) applyEvent(r, { type: 'target' }, acts);
  check('five target hits breach the warehouse 5/5', r.quay.damage === 5);
  applyEvent(r, { type: 'rampDone' }, acts);
  check('ramp drops the quay bridge', r.quay.bridge > 0);
  const ball = createBall(); ball.vx = 10; ball.vy = 10;
  applyEvent(r, { type: 'sensor', id: 'goldLane', ball }, acts);
  check('gold lane magnet grabs and throws the ball up-left',
    r.quay.magnet > 0 && ball.vx < 0 && ball.vy < -400);
  applyEvent(r, { type: 'sensor', id: 'lock', ball }, acts);
  check('lock starts the 60s rival mission', r.quay.mission === 60);
  for (let i = 0; i < 3; i += 1) applyEvent(r, { type: 'target' }, acts);
  check('three breaches beat the rival: jackpot x2, next quay',
    r.quay.jackpotX === 2 && r.quay.quayNo === 2 && r.quay.mission === 0);
  applyEvent(r, { type: 'sensor', id: 'lock', ball }, acts);
  for (let i = 0; i < 61 * 60; i += 1) updateRules(r, STEP);
  check('an unfinished mission expires at 60s', r.quay.mission === 0);
}

// 26. I.26 physical gating: sealed lock deflects, bridge drops the ball.
{
  const r = createRules(0);
  const acts = [];
  const ball = createBall(); ball.vx = 30; ball.vy = 40;
  applyEvent(r, { type: 'sensor', id: 'lock', ball }, acts);
  check('sealed lock deflects the ball, no hold, no mission',
    acts.length === 0 && r.lockCount === 0 && r.quay.mission === 0
    && ball.vx > 200 && ball.vy < -300);
  for (let i = 0; i < 5; i += 1) applyEvent(r, { type: 'target' }, acts);
  const slow = createBall(); slow.vx = 30; slow.vy = 40;
  applyEvent(r, { type: 'sensor', id: 'lock', ball: slow }, acts);
  check('breached warehouse opens the lock scoop',
    acts.some((a) => a.action === 'holdBall') && r.lockCount === 1);
  const dropped = createBall(); dropped.vx = 120; dropped.vy = 240;
  applyEvent(r, { type: 'rampDone', ball: dropped }, acts);
  check('collapsing bridge drops the ball straight to the table',
    r.quay.bridge > 0 && Math.abs(dropped.vx) < 20 && dropped.vy === 50);
}

// 27. I.27 ace: the ember floodline pays shots below the tide line +50%.
{
  const dry = createRules(0); dry.tide = 50;
  applyEvent(dry, { type: 'bumper', id: 'b1', ball: { y: 200 } }, []);
  const wet = createRules(0); wet.tide = 50;
  applyEvent(wet, { type: 'bumper', id: 'b1', ball: { y: 1000 } }, []);
  check('flooded shot below the tide line pays half again',
    wet.hold === Math.round(dry.hold * 1.5) && wet.floodShots === 1
    && wet.floodPaid === wet.hold - dry.hold && dry.floodShots === 0);
  const slack = createRules(0); slack.tide = 5;
  applyEvent(slack, { type: 'bumper', id: 'b1', ball: { y: 1100 } }, []);
  check('no flood bonus while the tide is slack', slack.floodShots === 0);
  const full = createRules(0); full.tide = 100;
  applyEvent(full, { type: 'bumper', id: 'b1', ball: { y: 300 } }, []);
  check('full tide floods nearly the whole table', full.floodShots === 1);
}

// 28. I.28: tier-2 contracts and the flood surge at 75% tide.
{
  const r = createRules(0); const acts = [];
  for (let i = 0; i < 5; i += 1) applyEvent(r, { type: 'target' }, acts);
  applyEvent(r, { type: 'sensor', id: 'lock', ball: createBall() }, acts);
  for (let i = 0; i < 3; i += 1) applyEvent(r, { type: 'target' }, acts);
  check('first contract done, quay advances', r.quay.contracts === 1 && r.quay.quayNo === 2);
  for (let i = 0; i < 5; i += 1) applyEvent(r, { type: 'target' }, acts);
  applyEvent(r, { type: 'sensor', id: 'lock', ball: createBall() }, acts);
  check('second rival is tier-2: 45s, four breaches needed',
    r.quay.tier === 2 && r.quay.mission === 45 && r.quay.need === 4);
  const before = r.score;
  for (let i = 0; i < 3; i += 1) applyEvent(r, { type: 'target' }, acts);
  check('three breaches do not beat a tier-2 rival', r.quay.mission > 0);
  applyEvent(r, { type: 'target' }, acts);
  check('fourth breach pays tier-2 40,000 x jackpot, contract 2/6',
    r.quay.contracts === 2 && r.quay.jackpotX === 3 && r.score - before >= 80000);
  const surge = createRules(0); surge.tide = 80;
  const calm = createRules(0); calm.tide = 80;
  applyEvent(calm, { type: 'bumper', id: 'b1', ball: { y: 100 } }, []);
  applyEvent(surge, { type: 'bumper', id: 'b1', ball: { y: 1000 } }, []);
  check('flood surge at 75%+ pays double below the line',
    surge.hold === calm.hold * 2 && surge.floodPaid === calm.hold);
}

// 29. I.29: twelve harbour honours earned once from real events.
{
  const r = createRules(0); const acts = [];
  check('honours start empty', r.quay.honours === 0);
  for (let i = 0; i < 5; i += 1) applyEvent(r, { type: 'target' }, acts);
  applyEvent(r, { type: 'sensor', id: 'lock', ball: createBall() }, acts);
  applyEvent(r, { type: 'rampDone', ball: createBall() }, acts);
  const bits = r.quay.honours.toString(2).split('1').length - 1;
  check('breach, lock, bridge, flood and ferry bank earn five honours',
    bits === 5 && (r.quay.honours & 1) && (r.quay.honours & 8)
    && (r.quay.honours & 2) && (r.quay.honours & 128) && (r.quay.honours & 1024));
  const surge = createRules(0); surge.tide = 80;
  applyEvent(surge, { type: 'bumper', id: 'b1', ball: { y: 1000 } }, []);
  check('surge shot earns flood and surge honours',
    (surge.quay.honours & 128) && (surge.quay.honours & 256));
  applyEvent(surge, { type: 'bumper', id: 'b1', ball: { y: 1000 } }, []);
  check('honours are earned once, never twice',
    surge.quay.honours.toString(2).split('1').length - 1 === 2);
}

// 30. I.30 feel: impact rings expand as flash decays, streaks scale with speed.
{
  check('no impact ring without a hit', impactRing(0) === 0);
  check('impact ring expands while the flash decays',
    impactRing(.9) > 1.35 && impactRing(.3) > impactRing(.9));
  check('speed streak grows with ball speed and caps at one',
    speedStreak(0, 0) === 0 && speedStreak(325, 0) === .5 && speedStreak(900, 900) === 1);
}

// 31. I.31 feel: flipper swing afterglow follows real bat omega.
{
  check('no swing glow at rest', swingGlow(0) === 0 && swingGlow(undefined) === 0);
  check('swing glow grows with bat speed either way',
    swingGlow(-13) === .5 && swingGlow(13) === .5);
  check('swing glow caps at full stroke speed', swingGlow(-26) === 1 && swingGlow(99) === 1);
}

// 32. I.31 feel (Cio playtest): stuck ball frees, lane ball re-plunges.
{
  const lane = createBall();
  lane.mode = BALL_MODE.PLAY; lane.x = 672; lane.y = 1140; lane.vx = 5; lane.vy = 40;
  const ev1 = []; recoverBall(lane, STEP, ev1);
  check('ball back in the plunger lane can launch again',
    inPlungerLane({ x: 672, y: 1140 }) && lane.mode === BALL_MODE.PLUNGE
    && lane.x === 672 && lane.y === 1108 && lane.vy === 0 && ev1[0].type === 'rePlunge');
  const stuck = createBall();
  stuck.mode = BALL_MODE.PLAY; stuck.x = 120; stuck.y = 700; stuck.vx = 0; stuck.vy = 0;
  const ev2 = [];
  for (let i = 0; i < 200 && !ev2.length; i += 1) recoverBall(stuck, STEP, ev2);
  check('stuck ball is shaken loose toward the table',
    ev2[0].type === 'unstuck' && stuck.vx === 190 && stuck.vy === -280);
  const moving = createBall();
  moving.mode = BALL_MODE.PLAY; moving.x = 360; moving.y = 600; moving.vx = 300; moving.vy = -200;
  const ev3 = [];
  for (let i = 0; i < 200; i += 1) recoverBall(moving, STEP, ev3);
  check('moving ball is never disturbed', ev3.length === 0 && moving.vx === 300);
}

// 33. I.32 visual: three spotlight cones, centre widest, sides symmetric.
{
  const cones = spotCones(1280);
  check('three spotlight cones light the table', cones.length === 3);
  check('centre cone is widest and centred', cones[0][0] === 640 && cones[0][1] > cones[1][1]);
  check('side cones mirror each other', cones[1][0] + cones[2][0] === 1280 && cones[1][1] === cones[2][1]);
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
