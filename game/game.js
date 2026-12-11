import { createBall } from './ball.js';
import { flipperStrokeMs } from './flippers.js';
import { PHYSICS_HZ } from './physics.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN } from './render.js';
import {
  STAGE, VIEW, setHudVariant, setLandscapeStage, setPortraitStage,
} from './render/palette.js';
import { coverOverlay } from './panels.js';
import { applyNightAdvance } from './meta.js';
import { attract, stageShot } from './shots.js';
import { createSfx } from './sfx.js';
import { loadBest, loadMeta, saveMeta } from './app/remember-best-board-and-meta.js';
import { makeWorld, serveBall } from './app/make-a-fresh-world.js';
import { stepWorld } from './app/step-the-whole-world.js';
import { handleActions } from './app/handle-player-actions.js';
const STEP = 1 / 60;
const eng = { hz: PHYSICS_HZ, strokeMs: flipperStrokeMs() };
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot') || params.get('scene');
const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
if (shot) {
  setLandscapeStage();
  const hud = params.get('hud');
  if (['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].includes(hud)) setHudVariant(hud);
  if (['play', 'furnace', 'lastferry', 'result'].includes(shot)) {
    if (!hud) setHudVariant('G');
    STAGE.cam = shot;
    if (shot !== 'result') STAGE.crewClear = true;
  }
  canvas.width = 1280;
  canvas.height = 720;
  canvas.style.width = '1280px';
  canvas.style.height = '720px';
}
const renderer = createRenderer(canvas);
const sfx = createSfx();
let world = makeWorld(loadBest());
function startGame() {
  const best = Math.max(world.rules.best, loadBest());
  const meta = loadMeta();
  world = makeWorld(best, meta);
  if (applyNightAdvance(world.rules)) saveMeta(world.rules.meta);
  if (world.rules.meta.upgrades.kickback) world.devices.kickbackUses = 2;
  world.screen = SCREEN.PLAY;
  serveBall(world);
  statusEl.textContent = 'EMBERTIDE. Ball 1 of 3.';
}
if (shot) {
  stageShot(shot, {
    makeWorld,
    setWorld: (w) => { world = w; },
    step: (dt, input) => stepWorld(world, dt, input, sfx, statusEl),
    renderer,
    eng,
  });
} else {
  const fitStage = () => {
    if (window.innerWidth > window.innerHeight) {
      setLandscapeStage();
      setHudVariant('G');
    } else setPortraitStage();
    const scale = Math.min(window.innerWidth / VIEW.width,
      window.innerHeight / VIEW.height);
    canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
    canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
  };
  fitStage();
  window.addEventListener('resize', fitStage);
  const input = createInput(canvas, () => sfx.unlock());
  world.screen = SCREEN.COVER;
  world.balls = [createBall()];
  world.overlay = coverOverlay(eng);
  let acc = 0;
  let last = performance.now();
  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = (now - last) / 1000;
    acc += Math.min(dt, 0.25);
    last = now;
    handleActions(world, input, sfx, startGame, eng);
    while (acc >= STEP) {
      if (world.screen === SCREEN.COVER) attract(world, STEP);
      else if (world.screen === SCREEN.PLAY && !world.paused && !world.ordersPending) {
        stepWorld(world, STEP, input, sfx, statusEl);
      }
      acc -= STEP;
    }
    renderer.draw(world);
  };
  requestAnimationFrame(frame);
}
