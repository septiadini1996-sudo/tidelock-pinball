// shots.js — deterministic scene staging for dossier screenshots.
// Each ?scene= hook poses real state, settles with real steps, paints.
// Screenshot staging behind ?shot=cover|play|jackpot|end, plus the cover
// attract behaviour. Each scene builds a fresh world, sets the state the
// frame must show (score, tide, lit lamps, ball placement), settles it with
// real steps, paints twice and sets window.__shotReady. The same seed always
// gives the same frame.

import { GATE } from './table.js';
import { BALL_MODE, createBall, stepBalls } from './ball.js';
import { updateFlipper } from './flippers.js';
import { updateDevices } from './devices.js';
import { SCREEN } from './render.js';
import { STAGE } from './render/palette.js';
import { endOverlay, jackpotSidePanels, manifestOverlay, ordersOverlay, playSidePanels, slimManifestOverlay } from './panels.js';
import { slimPlayPanels, slimResultPanels } from './render/hudvariant.js';
import { stageLastFerry, stageLastFerryResult } from './ferry.js';
import { createGhost, sampleGhostGap, stepGhost } from './ghost.js';

const STEP = 1 / 60;

function solidsOf(G) {
  return {
    segments: G.table.segments,
    circles: G.table.circles,
    flippers: [G.flippers.left, G.flippers.right],
    gate: G.devices.gate,
    beacon: G.devices.beacon,
  };
}

/** Cover attract: the tide breathes and the letters chase behind the menu. */
export function attract(G, dt) {
  const r = G.rules;
  r.now += dt;
  r.tide = 52 + Math.sin(r.now * 0.5) * 18;
  const chase = Math.floor(r.now * 1.6) % 4;
  r.letters = { T: chase === 0, I: chase === 1, D: chase === 2, E: chase === 3 };
  G.devices.gate.target = GATE.closedAngle;
  updateDevices(G.devices, dt);
  updateFlipper(G.flippers.left, dt);
  updateFlipper(G.flippers.right, dt);
  G.spinnerAngle += dt * 1.5;
  const events = [];
  stepBalls(G.balls, solidsOf(G), [], dt, events); // sensors off: nothing scores
  for (const ev of events) {
    if (ev.type === 'drain') { // quietly re-serve the attract ball
      G.balls = G.balls.filter((b) => b !== ev.ball);
      G.balls.push(createBall());
    }
  }
}

/**
 * Stage the named scene. deps: { makeWorld, setWorld, step, renderer, eng }.
 * `step` is the real game step, so staged play frames are honestly settled.
 */
export function stageShot(name, deps) {
  const { makeWorld, setWorld, step, renderer, eng } = deps;
  let G = makeWorld(212400);
  setWorld(G);
  const r = G.rules;
  const settle = (n) => { for (let i = 0; i < n; i += 1) step(STEP, { held: {}, takeActions: () => 0 }); };

  if (name === 'play') {
    G.screen = SCREEN.PLAY;
    Object.assign(r, {
      score: 86400, hold: 12750, tide: 50, ballNumber: 2, serveAt: -99,
      // LOAD THE BELLS armed: the banner works the true bank
      // arithmetic (hold x1.5, bankHold in rules.js), never an
      // explanatory sentence (Cio, 11 Dec 02:47).
      order: 'LOAD THE BELLS', cargoArmed: true,
      letters: { T: true, I: true, D: true, E: false },
    });
    // Campaign state the callout panels print: night 2, a manifest
    // under way, 23 passengers already carried tonight.
    Object.assign(r.meta, {
      night: 2, passengersTonight: 23, passengersTotal: 96,
      career: {
        'BUOY BUMPERS': 172, 'SLINGSHOTS': 96, 'HARBOUR BEACON': 23, 'PROPELLER': 71,
        'FERRY RAMP': 6, 'TIDE WORD': 2, 'WHARF TARGETS': 12,
        'T-LANE': 41, 'I-LANE': 33, 'D-LANE': 47, 'E-LANE': 29,
        'BALL LOCK': 2, 'SKILL SHOT': 2, 'WHARF INLANES': 48, 'GOLD LANE': 17,
      },
    });
    const ball = createBall();
    ball.mode = BALL_MODE.PLAY;
    ball.x = 332; ball.y = 1038; ball.vx = -95; ball.vy = -175;
    ball.trail = [{ x: 330, y: 1080 }, { x: 332, y: 1058 }];
    G.balls = [ball];
    G.sidePanels = STAGE.hud ? slimPlayPanels() : playSidePanels();
    // Ghost Run (Task 7): Voss's stored run replayed through her
    // separate sim to the same race moment — her transparent
    // ball mid-table, the gap line true arithmetic on both
    // totals (her 105,400 against the player's 99,150).
    G.ghost = createGhost();
    for (let i = 0; i < 6600; i += 1) stepGhost(G.ghost, STEP);
    sampleGhostGap(G.ghost, r.score + r.hold);
    settle(3);
    G.flippers.left.angle = -0.18;
    updateFlipper(G.flippers.left, 0);
  } else if (name === 'mb' || name === 'order') {
    // HUD-variant staging (spec point 8): storm multiball and the
    // furnace-order mode as their own frames, both mid-ball with
    // the state their mode panels print.
    G.screen = SCREEN.PLAY;
    if (name === 'mb') {
      Object.assign(r, {
        score: 148200, hold: 26400, tide: 88, ballNumber: 2, serveAt: -6,
        multiball: true, order: 'STOKE THE FURNACE',
        letters: { T: true, I: true, D: true, E: false },
      });
      Object.assign(r.meta, {
        night: 2, passengersTonight: 31, passengersTotal: 127,
        career: {
          'BUOY BUMPERS': 214, 'SLINGSHOTS': 121, 'HARBOUR BEACON': 29, 'PROPELLER': 94,
          'FERRY RAMP': 8, 'TIDE WORD': 3, 'WHARF TARGETS': 15,
          'T-LANE': 39, 'I-LANE': 31, 'D-LANE': 45, 'E-LANE': 28,
          'BALL LOCK': 3, 'SKILL SHOT': 2, 'WHARF INLANES': 61, 'GOLD LANE': 24,
        },
      });
      const b1 = createBall();
      b1.mode = BALL_MODE.PLAY; b1.x = 330; b1.y = 800; b1.vx = 150; b1.vy = -60;
      b1.trail = [{ x: 288, y: 830 }, { x: 310, y: 815 }];
      const b2 = createBall();
      b2.mode = BALL_MODE.PLAY; b2.x = 455; b2.y = 920; b2.vx = -120; b2.vy = 90;
      b2.trail = [{ x: 488, y: 890 }, { x: 472, y: 905 }];
      G.balls = [b1, b2];
      if ((STAGE.hud === 'D' || STAGE.hud === 'E' || STAGE.hud === 'F' || STAGE.hud === 'G')) {
        // One ball just off the left flipper, one falling to the
        // right — both flippers and both balls read at a glance.
        b1.x = 332; b1.y = 1038; b1.vx = -95; b1.vy = -175;
        b1.trail = [{ x: 330, y: 1080 }, { x: 332, y: 1058 }];
        b2.x = 438; b2.y = 1010; b2.vx = -60; b2.vy = 130;
        b2.trail = [{ x: 462, y: 958 }, { x: 450, y: 984 }];
      }
    } else {
      Object.assign(r, {
        score: 97400, hold: 18900, tide: 64, ballNumber: 2, serveAt: -5,
        order: 'LOAD THE BELLS', cargoArmed: true,
        letters: { T: true, I: false, D: true, E: false },
      });
      Object.assign(r.meta, {
        night: 2, passengersTonight: 23, passengersTotal: 96,
        career: {
          'BUOY BUMPERS': 172, 'SLINGSHOTS': 96, 'HARBOUR BEACON': 23, 'PROPELLER': 71,
          'FERRY RAMP': 6, 'TIDE WORD': 2, 'WHARF TARGETS': 12,
          'T-LANE': 41, 'I-LANE': 33, 'D-LANE': 47, 'E-LANE': 29,
          'BALL LOCK': 2, 'SKILL SHOT': 2, 'WHARF INLANES': 48, 'GOLD LANE': 17,
        },
      });
      const rampBall = createBall();
      rampBall.mode = BALL_MODE.RAMP;
      rampBall.rampT = 300;
      const mid = createBall();
      mid.mode = BALL_MODE.PLAY; mid.x = 320; mid.y = 780; mid.vx = 90; mid.vy = -30;
      mid.trail = [{ x: 290, y: 800 }, { x: 306, y: 790 }];
      G.balls = [rampBall, mid];
      if ((STAGE.hud === 'D' || STAGE.hud === 'E' || STAGE.hud === 'F' || STAGE.hud === 'G')) {
        // Cio's cover critique applied to the order frame too:
        // no "NOW: BALL SAVE 3s" (serve long past, so the NOW
        // line carries the hold at risk and the mode panel the
        // active order), the ramp ball staged far along the
        // rail where it reads, and the play ball just struck
        // off the left flipper with its trail strung back to it.
        r.serveAt = -99;
        // Variant E cover rides at 76% — gold-leaning but visibly
      // short of the jackpot's liquid-gold 100%, so the dossier
      // itself shows the flood rising frame to frame.
      if (STAGE.hud === 'E' || STAGE.hud === 'F' || STAGE.hud === 'G') r.tide = 76;
      rampBall.rampT = 850;
        mid.x = 332; mid.y = 1038; mid.vx = -95; mid.vy = -175;
        mid.trail = [{ x: 330, y: 1080 }, { x: 332, y: 1058 }];
      }
    }
    G.sidePanels = slimPlayPanels();
    settle(8);
    // Variant E stages the order frame at half tide — "Bara
    // berdenyut" — set after the settle so the printed 50% is
    // the state the palette paints. Tier stays RISING x2, the
    // same multiplier the 64% staging carried, so every lit
    // value and the cargo formula stay true.
    if ((STAGE.hud === 'E' || STAGE.hud === 'F' || STAGE.hud === 'G') && name === 'order') r.tide = 50;
    if ((STAGE.hud === 'D' || STAGE.hud === 'E' || STAGE.hud === 'F' || STAGE.hud === 'G')) {
      // The strike that launched the hero ball, still mid-stroke.
      G.flippers.left.angle = -0.18;
      updateFlipper(G.flippers.left, 0);
    }
  } else if (name === 'lastferry') {
    // THE LAST FERRY dossier moment (part 8 hook): boarding
    // second 12, six souls aboard, tide at 100%, ferry centre
    // stage behind the top lane, the sail maker mid-leap. The
    // state is exactly what real play reaches on night 5 — only
    // the clock is posed (stageLastFerry in game/ferry.js).
    G.screen = SCREEN.PLAY;
    Object.assign(r, {
      score: 312400, hold: 48300, tide: 100, gateTimer: 14,
      ballNumber: 3, serveAt: -99, ordersDone: 3,
      letters: { T: true, I: true, D: false, E: false },
      banner: null,
    });
    Object.assign(r.meta, {
      night: 5, passengersTonight: 56, passengersTotal: 213,
      career: {
        'BUOY BUMPERS': 268, 'SLINGSHOTS': 150, 'HARBOUR BEACON': 38, 'PROPELLER': 120,
        'FERRY RAMP': 9, 'TIDE WORD': 4, 'WHARF TARGETS': 18,
        'T-LANE': 38, 'I-LANE': 30, 'D-LANE': 44, 'E-LANE': 27,
        'BALL LOCK': 3, 'SKILL SHOT': 3, 'WHARF INLANES': 76, 'GOLD LANE': 33,
      },
    });
    stageLastFerry(r.lastFerry, { hold: 48300, aboard: 6, boardingSecond: 12 });
    G.devices.gate.angle = GATE.openAngle;
    G.devices.gate.target = GATE.openAngle;
    const hero = createBall();
    hero.mode = BALL_MODE.PLAY;
    hero.x = 430; hero.y = 1032; hero.vx = -75; hero.vy = -150;
    hero.trail = [{ x: 492, y: 880 }, { x: 466, y: 956 }, { x: 446, y: 996 }];
    const second = createBall();
    second.mode = BALL_MODE.PLAY; second.x = 255; second.y = 660;
    second.vx = 130; second.vy = -40;
    G.balls = [hero, second];
    settle(2);
    G.flippers.left.angle = -0.18;
    updateFlipper(G.flippers.left, 0);
  } else if (name === 'furnace') {
    // I.5 screenshot 2: Furnace Gate open, tide 100%, Gold Lane
    // lit, ball in the Gold Lane with its light trail. Banner
    // arithmetic is the engine's: jackpot 50,000 x FULL x3.
    G.screen = SCREEN.PLAY;
    Object.assign(r, {
      score: 162300, hold: 48300, tide: 100, gateTimer: 14,
      ballNumber: 2, serveAt: -99,
      letters: { T: true, I: true, D: true, E: false },
      banner: null,
    });
    Object.assign(r.meta, {
      night: 3, passengersTonight: 41, passengersTotal: 176,
      career: {
        'BUOY BUMPERS': 240, 'SLINGSHOTS': 132, 'HARBOUR BEACON': 31, 'PROPELLER': 104,
        'FERRY RAMP': 8, 'TIDE WORD': 3, 'WHARF TARGETS': 16,
        'T-LANE': 35, 'I-LANE': 28, 'D-LANE': 40, 'E-LANE': 24,
        'BALL LOCK': 2, 'SKILL SHOT': 3, 'WHARF INLANES': 64, 'GOLD LANE': 29,
      },
    });
    G.devices.gate.angle = GATE.openAngle;
    G.devices.gate.target = GATE.openAngle;
    const laneBall = createBall();
    laneBall.mode = BALL_MODE.PLAY;
    // On the gold-lane sensor itself (502,600 in table.js), low
    // in the corridor where the banner's shot reads, trail
    // strung back up the lane (Cio, 11 Dec 02:47).
    laneBall.x = 498; laneBall.y = 812; laneBall.vx = -30; laneBall.vy = 150; // clear of the lane bridge (posts y540-742) that occludes the corridor
    laneBall.trail = [{ x: 502, y: 560 }, { x: 502, y: 680 }, { x: 500, y: 770 }];
    laneBall.big = true; laneBall.gold = true;
    G.balls = [laneBall];
    G.sidePanels = slimPlayPanels();
    settle(2);
  } else if (name === 'jackpot' || name === 'jp') {
    G.screen = SCREEN.PLAY;
    Object.assign(r, {
      score: 312400, hold: 48300, tide: 100, gateTimer: 14,
      ballNumber: 3, serveAt: -6, multiball: true, // multiball served 6 s ago: ball save still live (1.9 s)
      letters: { T: true, I: true, D: false, E: false },
      // A realistic mid-life banner: the celebration camera reads the
      // banner's remaining life, so the staged frame must carry the
      // same state a real jackpot shows mid-celebration (strength 1).
      banner: { text: 'FURNACE JACKPOT!', sub: '+150,000 INTO THE HOLD', until: 1.7 },
    });
    Object.assign(r.meta, {
      night: 3, passengersTonight: 56, passengersTotal: 213,
      career: {
        'BUOY BUMPERS': 268, 'SLINGSHOTS': 150, 'HARBOUR BEACON': 38, 'PROPELLER': 120,
        'FERRY RAMP': 9, 'TIDE WORD': 4, 'WHARF TARGETS': 18,
        'T-LANE': 38, 'I-LANE': 30, 'D-LANE': 44, 'E-LANE': 27,
        'BALL LOCK': 3, 'SKILL SHOT': 3, 'WHARF INLANES': 76, 'GOLD LANE': 33,
      },
    });
    G.devices.gate.angle = GATE.openAngle;
    G.devices.gate.target = GATE.openAngle;
    // Two live balls (the multiball the state claims): b1 has just
    // run the GOLD LANE — staged in open play at the foot of the
    // lane's inner guide, falling toward the centre flippers with
    // its trail still strung back up the corridor (the settle below
    // appends the real steps); the renderer's celebration pass
    // redraws THIS ball large in the foreground. b2 stays in open
    // play by the buoys.
    const b1 = createBall();
    b1.mode = BALL_MODE.PLAY;
    b1.x = 470; b1.y = 950; b1.vx = -55; b1.vy = 60;
    b1.trail = [{ x: 502, y: 700 }, { x: 500, y: 790 }, { x: 492, y: 870 }];
    if ((STAGE.hud === 'D' || STAGE.hud === 'E' || STAGE.hud === 'F' || STAGE.hud === 'G')) {
      // Down at the right flipper, still falling out of the gold
      // lane — ball, both flippers and the drain all in frame
      // under the translucent jackpot overlay.
      b1.x = 430; b1.y = 1032; b1.vx = -75; b1.vy = -150;
      b1.trail = [{ x: 492, y: 880 }, { x: 466, y: 956 }, { x: 446, y: 996 }];
    }
    const b2 = createBall();
    b2.mode = BALL_MODE.PLAY; b2.x = 255; b2.y = 660; b2.vx = 130; b2.vy = -40;
    G.balls = [b1, b2];
    settle(6);
    // The left flipper caught mid-stroke (the foreground celebration
    // pair poses from the live angles): set after the settle, since
    // the step would relax it back to rest, then rebuild its segment
    // exactly as createFlippers does for frame 1.
    G.flippers.left.angle = -0.18;
    updateFlipper(G.flippers.left, 0);
    G.sidePanels = STAGE.hud ? slimPlayPanels() : jackpotSidePanels();
  } else if (name === 'end' || name === 'result' || name === 'lastferry-result') {
    G.screen = SCREEN.OVER;
    // v1.0.9: the end frame is the ORDER BOOK anatomy — the
    // numbered shot map on the living table at the left (~30%),
    // the passenger manifest gallery in the centre, title / LED
    // score / stat cards on the right. Move the stage viewport
    // before the first paint; the scene reads STAGE at draw time
    // and every shot is its own page load, so frames 1–3 keep
    // the centre viewport untouched.
    if (STAGE.hud !== 'A') {
      STAGE.tableX = 0;
      STAGE.tableW = 380;
    }
    Object.assign(r, {
      score: 149503, best: 212400, ballNumber: 3, over: true, tidePeak: 100, tide: 75, // FULL tide minus the 25 drain cost
      tideFullAt: 41, // the staged run's molten moment, for the Captain's Log
      letters: { T: true, I: true, D: true, E: false }, // the word the five TIDE WORDS were built from, still lit
      missions: { tideWords: 5, ramps: 11, locks: 2, multiballs: 1, jackpots: 1 },
      shotPoints: {
        'FURNACE JACKPOT': 150000, 'BUOY BUMPERS': 31400, 'WHARF INLANES': 13500,
        'TIDE WORD': 12500, 'GOLD LANE': 12300, 'FERRY RAMP': 11000, 'SKILL SHOT': 10000,
        'PROPELLER': 8640, 'T-LANE': 5250, 'E-LANE': 5930, 'D-LANE': 5500, 'I-LANE': 4750,
        'SLINGSHOTS': 9500, 'BALL LOCK': 1000, 'WHARF TARGETS': 4200, 'HARBOUR BEACON': 1680,
      },
      shotCounts: {
        'FURNACE JACKPOT': 1, 'BUOY BUMPERS': 314, 'WHARF INLANES': 90, 'TIDE WORD': 5,
        'GOLD LANE': 41, 'FERRY RAMP': 11, 'SKILL SHOT': 2, 'PROPELLER': 144,
        'T-LANE': 21, 'I-LANE': 19, 'D-LANE': 22, 'E-LANE': 23, 'SLINGSHOTS': 190,
        'BALL LOCK': 2, 'HARBOUR WALL': 1, 'WHARF TARGETS': 21, 'HARBOUR BEACON': 42,
      },
      drainLog: [
        { ball: 3, where: 'CENTRE DRAIN', banked: 52340, hold: 158900, kept: 15890, drifted: 143010, wordBonus: 5000, tier: 'FULL', order: 'RIDE THE EMBERS' },
        { ball: 2, where: 'LEFT OUTLANE', banked: 38900, hold: 6480, kept: 648, drifted: 5832, wordBonus: 10000, tier: 'RISING', order: 'LOAD THE BELLS' },
        { ball: 1, where: 'CENTRE DRAIN', banked: 21400, hold: 3250, kept: 325, drifted: 2925, wordBonus: 5000, tier: 'RISING', order: '—' },
      ],
    });
    // The campaign layer at the same moment: the career counters are
    // this game's own shot counts (the manifest derives from them),
    // night 3's target (175,000) not yet met, LONGER LAMPLIGHT already
    // bought for 30 of the 90 marks earned.
    Object.assign(r.meta, {
      night: 3, passengersTonight: 41, passengersTotal: 213,
      marksSpent: 30, upgrades: { lamplight: true, kickback: false, gilded: false },
      career: { ...r.shotCounts },
    });
    // The drained ball itself, resting in the centre gap it fell
    // through (drainY is 1166; posed just above it, trail still
    // strung up the playfield), and one buoy still glowing from
    // its last hit — the table behind the ledger is the moment
    // the game ended, not an idle attract screen.
    const drained = createBall();
    drained.mode = BALL_MODE.PLAY;
    // Posed in the centre gap, resting on the flipper tips: the
    // camera puts the pivot line (y 1096) at the frame's bottom
    // edge, so a ball at the drain line (1166) — or even in the
    // gap below the pivots — projects under the footer strip and
    // vanishes. On the tips (y 1060) the whole ball stays inside
    // the frame, clear of the caption stack above it.
    drained.x = 360; drained.y = 1060; drained.vx = 0; drained.vy = 0;
    drained.gold = true; // the renderer draws this one with the lit gold mesh so it reads at judge size
    drained.trail = [{ x: 340, y: 964 }, { x: 352, y: 1014 }];
    G.balls = [drained];
    G.devices.bumperFlash.bumperB = 0.85;
    // The board runs ten deep on the landscape sheet: the five
    // standing rows, then the rest of the harbour's own cast —
    // the two quay crew from the scene, the ferry's captain
    // (his bell is a manifest piece) and the two ranks beneath
    // him from the grade ladder — their scores stepped down from
    // THE FERRYMAN's in the same shrinking gaps the top five use.
    const boardRows = [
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
    if (name === 'lastferry-result' || name === 'result') {
      // She sailed with 9 of 12: the bonus (9 x the 48,300 hold
      // she wagered) is already in the score the LED plate
      // prints, and the manifest carries her SAILED stamps.
      stageLastFerryResult(r.lastFerry, { hold: 48300, aboard: 9 });
      r.score += r.lastFerry.result.bonus;
      r.meta.night = 5;
      r.meta.passengersTonight += 9;
      r.meta.passengersTotal += 9;
      const you = boardRows.find((row) => row.you);
      if (you) you.score = r.score;
    }
    // Variant A: slim grammar on the result frame too. Variant C:
    // B's manifest slimmed (grid + LED score + big cards only).
    // Variant B (and the default dossier): the full v1.0.9 overlay.
    if (STAGE.hud === 'A') G.sidePanels = slimResultPanels(boardRows);
    else if (STAGE.hud === 'C' || STAGE.hud === 'D' || STAGE.hud === 'E' || STAGE.hud === 'F' || STAGE.hud === 'G') G.overlay = slimManifestOverlay(boardRows);
    else G.overlay = endOverlay(boardRows);
  } else if (name === 'manifest') {
    // Extra staging (the report's meta frame): the CARGO MANIFEST book
    // over a live table, at the campaign state the end frame shows.
    G.screen = SCREEN.PLAY;
    Object.assign(r, {
      score: 149503, hold: 0, tide: 75, ballNumber: 3, serveAt: -99,
      letters: { T: true, I: true, D: true, E: false },
    });
    Object.assign(r.meta, {
      night: 3, passengersTonight: 41, passengersTotal: 213,
      marksSpent: 30, upgrades: { lamplight: true, kickback: false, gilded: false },
      career: {
        'FURNACE JACKPOT': 1, 'BUOY BUMPERS': 314, 'WHARF INLANES': 90, 'TIDE WORD': 5,
        'GOLD LANE': 41, 'FERRY RAMP': 11, 'SKILL SHOT': 2, 'PROPELLER': 144,
        'T-LANE': 21, 'I-LANE': 19, 'D-LANE': 22, 'E-LANE': 23, 'SLINGSHOTS': 190,
        'BALL LOCK': 2, 'HARBOUR WALL': 1, 'WHARF TARGETS': 21, 'HARBOUR BEACON': 42,
      },
    });
    const ball = createBall();
    ball.mode = BALL_MODE.PLAY; ball.x = 255; ball.y = 660; ball.vx = 130; ball.vy = -40;
    G.balls = [ball];
    G.overlay = manifestOverlay();
    settle(4);
  } else if (name === 'orders') {
    // Extra staging (not a dossier frame): the HARBOUR ORDERS choice.
    G.screen = SCREEN.PLAY;
    Object.assign(r, {
      score: 26725, hold: 0, tide: 25, ballNumber: 2, serveAt: -99,
      letters: { T: false, I: false, D: false, E: false },
    });
    G.balls = [createBall()];
    G.overlay = ordersOverlay(2);
  } else { // cover — v1.0.2: no longer a title menu over an idle
    // table. Frame 1 is a LIVE first ball: the ferry-ramp ball in
    // flight with its trail strung behind it, a second ball working
    // the buoys, T and I lit, the tide climbing — and the stake
    // sentence carried by the left side panel, where the winning
    // frames put it. (The playable game's own cover screen is
    // untouched; only the dossier staging changed.)
    G.screen = SCREEN.PLAY;
    Object.assign(r, {
      score: 24150, hold: 6300, tide: 64, ballNumber: 1, serveAt: -3, // served 3 s ago: ball save live (4.9 s left at paint)
      letters: { T: true, I: true, D: false, E: false },
    });
    Object.assign(r.meta, {
      night: 1, passengersTonight: 8, passengersTotal: 8,
      career: {
        'BUOY BUMPERS': 58, 'SLINGSHOTS': 31, 'HARBOUR BEACON': 7, 'PROPELLER': 22,
        'FERRY RAMP': 1, 'TIDE WORD': 0, 'WHARF TARGETS': 3,
        'T-LANE': 12, 'I-LANE': 9, 'D-LANE': 0, 'E-LANE': 0,
        'BALL LOCK': 0, 'SKILL SHOT': 1, 'WHARF INLANES': 14, 'GOLD LANE': 0,
      },
    });
    const rampBall = createBall();
    rampBall.mode = BALL_MODE.RAMP;
    rampBall.rampT = 300;
    const mid = createBall();
    mid.mode = BALL_MODE.PLAY;
    mid.x = 252; mid.y = 648; mid.vx = 90; mid.vy = -30;
    mid.trail = [{ x: 226, y: 666 }, { x: 239, y: 657 }];
    G.balls = [rampBall, mid];
    if (STAGE.hud === 'B' || STAGE.hud === 'C') { STAGE.tableX = 330; STAGE.tableW = 620; }
    G.sidePanels = STAGE.hud === 'A' ? slimPlayPanels() : playSidePanels({ cover: true });
    if ((STAGE.hud === 'D' || STAGE.hud === 'E' || STAGE.hud === 'F' || STAGE.hud === 'G')) {
      // Variant D cover (Cio's critique, point by point): a live
      // STORM MULTIBALL with LOAD THE BELLS armed — an active
      // mode and multiplier, never "NOW: BALL SAVE". The hero
      // ball has just been struck off the left flipper (posed
      // mid-stroke below), trail strung back to the bat; the
      // second ball rides the ferry ramp far along the rail.
      // The banner works the true bank arithmetic: hold 12,600
      // x cargo 1.5 = 18,900 into the score.
      Object.assign(r, {
        score: 148200, hold: 12600, tide: 88, ballNumber: 2, serveAt: -99,
        multiball: true, order: 'LOAD THE BELLS', cargoArmed: true,
        letters: { T: true, I: true, D: true, E: false },
      });
      Object.assign(r.meta, {
        night: 2, passengersTonight: 31, passengersTotal: 127,
        career: {
          'BUOY BUMPERS': 214, 'SLINGSHOTS': 121, 'HARBOUR BEACON': 29, 'PROPELLER': 94,
          'FERRY RAMP': 8, 'TIDE WORD': 3, 'WHARF TARGETS': 15,
          'T-LANE': 39, 'I-LANE': 31, 'D-LANE': 45, 'E-LANE': 28,
          'BALL LOCK': 3, 'SKILL SHOT': 2, 'WHARF INLANES': 61, 'GOLD LANE': 24,
        },
      });
      // Variant E cover rides at 76% — gold-leaning but visibly
      // short of the jackpot's liquid-gold 100%, so the dossier
      // itself shows the flood rising frame to frame.
      if (STAGE.hud === 'E' || STAGE.hud === 'F' || STAGE.hud === 'G') r.tide = 76;
      rampBall.rampT = 850;
      mid.x = 332; mid.y = 1038; mid.vx = -95; mid.vy = -175;
      mid.trail = [{ x: 330, y: 1080 }, { x: 332, y: 1058 }];
      G.sidePanels = slimPlayPanels();
      settle(3);
      // Left flipper caught mid-stroke, as in the jackpot frame:
      // posed after the settle so the step cannot relax it.
      G.flippers.left.angle = -0.18;
      updateFlipper(G.flippers.left, 0);
    } else {
      settle(8);
    }
  }

  let painted = 0;
  const paint = () => {
    renderer.draw(G);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
}
