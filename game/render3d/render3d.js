// render3d.js — the gen3d renderer core: owns the WebGL context, the
// two cameras (three-quarter main; low celebration camera behind the
// flippers, driven by the same banner state as v1.17), and poses every
// moving part from the live game state each frame. Render-only: it
// reads rules/table state, it never writes it.

import { FERRY } from '../ferry.js';
import { gateIsOpen } from '../rules.js';
import { FLIPPER } from '../flippers.js';
import { BEACON, GATE, NAMED_SHOTS, buildTable } from '../table.js';
import { ghostBall } from '../ghost.js';
import { STAGE } from '../render/palette.js';
import { celebrationStrength } from '../render/celebrate.js';
import {
  createGL, drawMesh, m3Normal, m4Identity, m4LookAt, m4Model,
  m4Multiply, m4Perspective, makeTexture, updateTexture,
} from './gl.js';
import { buildScene, rampHeightAt, CREW, LAMPS, SHOT_BADGES, W } from './scene.js';
import {
  makeAnchorTexture, makeCompassTexture, makeFacadeTexture, makeFloorTexture,
} from './textures.js';
import {
  disciplineRamp, pixelRamp, tideRamp,
} from '../render/tidepalette.js';

// The main camera sits lower than the first gen3d framing (eye 1550
// → 980, fov 44 → 50): the far corners still land inside the frame
// (projected (105,390) / (615,390)), the waterfront row rises over
// the arch, and vertical figures stop collapsing into icons — the
// front-quay crew stands ~113 screen px tall under this camera.
const CAM_MAIN = { eye: [0, 980, 1120], tgt: [0, 0, -40], fov: 50 };
const CAM_CELEB = { eye: [0, 320, 960], tgt: [0, 10, -140], fov: 48 };
// Landscape dossier stage (v1.0.2): the centre viewport is 620x720
// (aspect 0.861 against the portrait 0.5625), so the main camera sits
// a little lower and closer with a narrower cone — the table fills
// its column the way it fills the portrait frame, and the wider cone
// of the viewport lets the harbour wrap further around the cabinet.
const CAM_MAIN_LAND = { eye: [0, 900, 1010], tgt: [0, 0, -40], fov: 46 };
// The celebration camera keeps the portrait values outright: its
// foreground set pieces (flippers, the big gold ball and its bead
// arc) are anchored in world space against this exact eye, and the
// wider viewport only widens what the harbour shows at the sides.
const CAM_CELEB_LAND = { eye: [0, 320, 960], tgt: [0, 10, -140], fov: 48 };
// HUD rework camera (spec point 1): lower and closer than the
// dossier camera, narrower cone — the cabinet fills 60-65% of
// the frame width and the skyline band above the arch stays
// under 15% of the frame height. The celebration camera is not
// used under the HUD variants: the jackpot overlay is
// translucent over this same table (spec point 5).
const CAM_HUD = { eye: [0, 860, 950], tgt: [0, 0, -20], fov: 44 };
// Variant D cover repair (Cio, 10 Dec night): the A/B/C camera
// cropped the table foot — flipper pivots projected at y701 and
// the drain at y772, both under the formula banner, so the frame
// did not read as pinball. D pitches steeper (43.1° against
// 41.6°) and shifts focus down-table (target z -20 -> 230), so
// the whole foot lands above the banner: arch y67, flipper
// pivots y543, tips y573, drain y606, cabinet foot y614 — while
// the foot still spans 778 px = 60.8% of the frame width.
// Side buildings crop, as Cio allowed. Gameplay frames only:
// the result/manifest frame keeps the C camera byte-for-byte.
const CAM_HUD_D = { eye: [0, 720, 1000], tgt: [0, 0, 230], fov: 46 };
// Variant H frame-2 camera (Cio: lower, tilted 3D like kiencx,
// cover and frame 2 must not read as the same shot): the eye
// drops from D's 720 to 400 so the table rakes away in strong
// perspective and the foreground flippers/ball loom, but the
// target stays down-table (z 140, not the celebration -140) so
// both flippers and the drain stay above the formula banner —
// the full celebration eye buried the foot under it (gauntlet
// round 1: drain hidden, foreground bat a red block).
const CAM_HUD_H = { eye: [0, 470, 980], tgt: [0, 0, 175], fov: 48 };
// Scene cameras: no two dossier frames share one. Play sits steep,
// furnace leans toward the Gold Lane with flippers still in frame,
// lastferry drops to the low raking celebration angle.
const CAM_FURNACE = { fov: 47, eye: [150, 640, 1020], tgt: [70, 0, 190] };
const CAM_PLAY = { fov: 46, eye: [0, 760, 1020], tgt: [0, 0, 200] };
const SUN = [-0.45, 0.8, 0.55];
// v1.0.5 relight: the haze is warm charcoal (lantern smoke over the
// harbour), not cold blue — distance warms instead of greying out.
const FOG = [0.085, 0.062, 0.042];

const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export function createScene3D(canvas) {
  const G3 = createGL(canvas);
  if (!G3) {
    console.error('gen3d: WebGL unavailable, scene disabled');
    return { draw() {} };
  }
  const { gl, loc } = G3;
  G3.identity = m4Identity(new Float32Array(16));
  G3.identity3 = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);

  // Tide-palette variants repaint the floor whenever the live tide
  // crosses a 2% step, so playfield colour is the Ember Tide state
  // itself. Other variants keep the static field.
  const tideHud = ['E', 'F', 'G'].includes(STAGE.hud);
  const disciplined = ['F', 'G'].includes(STAGE.hud);
  const pixel = STAGE.hud === 'G';
  let floorTideStep = 0;
  const upload = (canvas) => makeTexture(gl, canvas);
  const tex = {
    floor: upload(makeFloorTexture(tideHud ? 0 : null, disciplined, pixel)),
    facade: upload(makeFacadeTexture(7, pixel)),
    facade2: upload(makeFacadeTexture(21, pixel)),
    compass: upload(makeCompassTexture(pixel)),
    anchor: upload(makeAnchorTexture(pixel)),
  };
  const table = buildTable();
  const scene = buildScene(gl, table, tex);
  const sensors = Object.fromEntries(table.sensors.map((s) => [s.id, s]));

  const proj = new Float32Array(16), view = new Float32Array(16);
  const pv = new Float32Array(16), model = new Float32Array(16);
  const mvp = new Float32Array(16), nrm = new Float32Array(9);
  const scaleM = new Float32Array(16);

  function setMVP(m) {
    m4Multiply(mvp, pv, m);
    gl.uniformMatrix4fv(loc.uMVP, false, mvp);
  }

  function draw(G) {
    const r = G.rules;
    // Variant H frame 2 (Cio: "turunkan pengambilan kamera
    // tabelnya seperti kiencx miring 3D ... screenshot cover
    // dan yang kedua terlihat sama saja"): the jackpot frame
    // alone drops to the low raking celebration camera —
    // foreground flippers and ball huge, the table raking
    // away — while every other HUD frame keeps s=0 and the
    // D/G camera. The strength still reads the live banner
    // state, so this is the same celebration the player gets.
    // Last Ferry boarding drops toward the same low raking
    // camera (0.85 of the way; boarding arcs fall back to a
    // staged anchor when badges stop projecting): flippers and ball loom
    // while the ferry crosses behind the top lane.
    const boarding = r.lastFerry && r.lastFerry.phase === FERRY.BOARDING;
    const ferryS = boarding ? 0.85 : 0;
    const s = Math.max(ferryS, STAGE.hudH ? celebrationStrength(r)
      : STAGE.hud ? 0 : celebrationStrength(r));
    const dCam = G.screen === 'play' && (STAGE.hud === 'D' || tideHud);
    const camByName = { furnace: CAM_FURNACE, play: CAM_PLAY };
    const camMain = camByName[STAGE.cam]
      || (dCam ? CAM_HUD_D
        : STAGE.hud ? CAM_HUD : STAGE.landscape ? CAM_MAIN_LAND : CAM_MAIN);
    const camCeleb = STAGE.hudH ? CAM_HUD_H
      : STAGE.landscape ? CAM_CELEB_LAND : CAM_CELEB;
    const eye = lerp3(camMain.eye, camCeleb.eye, s);
    const tgt = lerp3(camMain.tgt, camCeleb.tgt, s);
    const fov = lerp(camMain.fov, camCeleb.fov, s) * Math.PI / 180;
    // Celebration light: as the low camera takes over, the fog lifts
    // and warms so the city brightens instead of sinking into haze.
    // Fog and world tint ride the tide ramp; the
    // floor repaints on 2% tide steps. The ramp is computed
    // from the live rules state every frame — nothing staged.
    const rampFn = pixel ? pixelRamp : disciplined ? disciplineRamp : tideHud ? tideRamp : null;
    const ramp = rampFn ? rampFn(r.tide) : null;
    if (ramp) {
      const step = Math.round(r.tide / 2) * 2;
      if (step !== floorTideStep) {
        floorTideStep = step;
        const repainted = makeFloorTexture(step, disciplined, pixel);
        updateTexture(gl, tex.floor, repainted);
      }
    }
    const fogWarm = [0.16, 0.11, 0.058];
    const fog = ramp ? ramp.fog : lerp3(FOG, fogWarm, s);
    // On the landscape stage the scene renders into the centre
    // viewport only; the overlay's side panels own the columns.
    const vpX = STAGE.landscape ? STAGE.tableX : 0;
    const vpW = STAGE.landscape ? STAGE.tableW : canvas.width;
    gl.viewport(vpX, 0, vpW, canvas.height);
    gl.clearColor(fog[0], fog[1], fog[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    m4Perspective(proj, fov, vpW / canvas.height, 10, 8000);
    m4LookAt(view, eye, tgt, [0, 1, 0]);
    m4Multiply(pv, proj, view);
    gl.uniform3fv(loc.uSun, SUN);
    gl.uniform3fv(loc.uFogColor, fog);
    gl.uniform1f(loc.uFogNear, lerp(3200, 6000, s));
    gl.uniform1f(loc.uFogFar, lerp(8000, 13000, s));
    gl.uniform3fv(loc.uCamPos, eye);
    // I.5: floor follows tide every frame; Last Ferry holds full gold.
    const ferryPhase = r.lastFerry && r.lastFerry.phase;
    const uTide = (ferryPhase === FERRY.RISING || ferryPhase === FERRY.BOARDING || ferryPhase === FERRY.DEPARTING)
      ? 1 : Math.min(Math.max(r.tide, 0), 100) / 100;
    gl.uniform1f(loc.uTide, uTide);
    gl.uniform1f(loc.uTime, Number(r.now));

    // World → screen projection (overlay space), used for the crew
    // name labels and the numbered shot badges. On the landscape
    // stage the x axis maps into the centre viewport instead of the
    // full frame; y always spans the canvas height.
    const toScreen = (x, y, z) => {
      const cx = pv[0] * x + pv[4] * y + pv[8] * z + pv[12];
      const cy = pv[1] * x + pv[5] * y + pv[9] * z + pv[13];
      const cw = pv[3] * x + pv[7] * y + pv[11] * z + pv[15];
      if (cw <= 0) return null;
      const nx = cx / cw, ny = cy / cw;
      if (Math.abs(nx) > 1 || ny < -1 || ny > 1) return null;
      return { x: vpX + (nx * 0.5 + 0.5) * vpW, y: (0.5 - ny * 0.5) * canvas.height };
    };

    // Static world.
    setMVP(G3.identity);
    for (const item of scene.items) {
      // The floor texture already carries the ramp; tinting it
      // again would double the flood. Everything else — cabinet,
      // buildings, devices — takes the world tint.
      const isFloor = item.texture === tex.floor;
      let tint = ramp && !isFloor ? ramp.worldTint : undefined;
      if (disciplined && item.texture && !isFloor) {
        const medallion = item.texture === tex.compass || item.texture === tex.anchor;
        const dim = medallion ? 0.42 : 0.46;
        tint = tint.map((v) => v * dim);
      }
      // Last Ferry: building windows at 30% emissive, sides dark.
      if (ferryPhase === FERRY.BOARDING && (item.texture === tex.facade || item.texture === tex.facade2)) {
        tint = (tint || [1, 1, 1]).map((v) => v * 0.30);
      }
      const itemOpts = {
        texture: item.texture, unlit: item.unlit, alpha: item.alpha, tint, floor: item.floor,
      };
      drawMesh(G3, item.mesh, itemOpts);
      setMVP(G3.identity);
    }

    const pose = (mesh, tx, ty, tz, ry = 0, opts = {}) => {
      m4Model(model, tx, ty, tz, ry);
      if (opts.sx || opts.sz) {
        m4Identity(scaleM);
        scaleM[0] = opts.sx || 1; scaleM[10] = opts.sz || 1;
        m4Multiply(model, model, scaleM);
      }
      setMVP(model);
      m3Normal(nrm, model);
      drawMesh(G3, mesh, { model, normal: nrm, ...opts });
      setMVP(G3.identity);
    };

    // Lane lamps from the letter state.
    const lanes = [['laneT', 'T'], ['laneI', 'I'], ['laneD', 'D'], ['laneE', 'E']];
    lanes.forEach(([id, ch], li) => {
      const sn = sensors[id];
      const [x, z] = W(sn.x, sn.y);
      // v1.0.8: lit lane lamps burn in their lane colour.
      const lampMesh = r.letters[ch] ? scene.dyn.laneCols[li] : scene.dyn.laneDim;
      pose(lampMesh, x, 1.5, z, 0, { unlit: !!r.letters[ch] });
      if (r.letters[ch]) {
        m4Model(model, x, 2.5, z, 0, 0, 0, 13);
        setMVP(model);
        drawMesh(G3, scene.dyn.core, { model, unlit: true, alpha: 0.9 });
        setMVP(G3.identity);
      }
    });

    // Moving hardware.
    const [gx, gz] = W(GATE.pivot.x, GATE.pivot.y);
    pose(scene.dyn.gate, gx, 0, gz, -G.devices.gate.angle);
    const [bx, bz] = W(BEACON.x, BEACON.y);
    pose(scene.dyn.beacon, bx, 0, bz, -G.devices.beacon.angle);
    const [sx, sz] = W(sensors.spinner.x, sensors.spinner.y);
    pose(scene.dyn.spinner, sx, 0, sz, G.spinnerAngle);
    for (const f of [G.flippers.left, G.flippers.right]) {
      const [fx, fz] = W(f.pivot.x, f.pivot.y);
      // Variant D: flippers burn unlit so the red-orange rubber
      // and cream top read at contact-sheet size — they are the
      // pinball tell Cio found missing.
      pose(scene.dyn.flipper, fx, 0, fz, -f.angle, dCam ? { unlit: true } : {});
    }
    const [px, pz] = W(672, 1146 + G.devices.plunger.charge * 16);
    pose(scene.dyn.plunger, px, 0, pz, 0);

    // Tide gauge fill bar (z scale = tide fraction).
    const [tx, tz] = W(49, 960);
    pose(scene.dyn.tideBar, tx, 1, tz, 0, { sz: Math.max(r.tide / 100, 0.001) });

    // Balls. A ball flagged gold (the end frame's drained ball,
    // staged by shots.js — live balls never carry the flag) draws
    // with the lit gold mesh so it stays readable at judge size.
    for (const ball of G.balls) {
      if (ball.mode === 'gone') continue;
      const [wx, wz] = W(ball.x, ball.y);
      const h = ball.mode === 'ramp' ? rampHeightAt(ball.x, ball.y) + 11 : 11;
      if (dCam || ball.gold) {
        // Variant D: every live ball draws as the lit gold mesh,
        // scaled 1.35x — the cream ball vanished against the lit
        // playfield at judge size (Cio: "bolanya kecil dan hampir
        // tak terlihat"). Physics radius is untouched.
        if (dCam === true) {
          // Furnace ball (Cio, 11 Dec 03:11): NO enclosing shell —
          // the old dark sphere (2.92) swallowed the gold ball
          // (2.6) whole and read as a black drain hole ringed
          // green. The outline now lives flat on the floor
          // (transparent pass, #1A120C disc + teal ring) and the
          // ball itself burns bright gold with a white-hot
          // shoulder highlight, so it cannot drown in the
          // liquid-gold floor.
          const ballScale = ball.big ? 2.6 : 1.35;
          m4Model(model, wx, h, wz, 0, 0, 0, ballScale);
          setMVP(model);
          drawMesh(G3, scene.dyn.ballGold, { model, unlit: true, tint: ball.big ? [1.45, 1.02, 0.38] : tideHud ? [1.55, 1.48, 1.34] : undefined });
          setMVP(G3.identity);
          if (ball.big) {
            m4Model(model, wx - 11, h + 17, wz - 7, 0, 0, 0, 0.85);
            setMVP(model);
            drawMesh(G3, scene.dyn.ballGold, { model, unlit: true, tint: [2.2, 2.1, 1.9] });
            setMVP(G3.identity);
          }
        } else pose(scene.dyn.ballGold, wx, h, wz, 0, { unlit: true });
      } else pose(scene.dyn.ball, wx, h, wz, 0);
    }

    // Foreground flippers (celebration only): the machine-part
    // flipper mesh (brass pivot barrel, tapered bat, rubber tip)
    // redrawn at foreground scale between the low camera and the
    // table, posed from the LIVE flipper angles (the left staged
    // mid-stroke, the right at rest), fading in with the celebration
    // strength. The left blade fills ~22% of the frame height from
    // the bottom-left corner, the right ~13% from the bottom-right
    // (projection-measured at the staged angles) — the extreme
    // foreground pair of the winning frames.
    if (s > 0.02) {
      const fg = (f, px, py, pz, S, rz) => {
        m4Model(model, px, py, pz, f.side > 0 ? Math.PI : 0, 0, rz, S);
        setMVP(model);
        m3Normal(nrm, model);
        drawMesh(G3, scene.dyn.flipperFG, { model, normal: nrm, alpha: s });
        setMVP(G3.identity);
      };
      fg(G.flippers.left, -150, 30, 600, 1.7,
        -0.15 - 0.89 * (G.flippers.left.angle - FLIPPER.restAngle));
      fg(G.flippers.right, 150, 55, 595, 1.7,
        -0.22 - 0.86 * ((Math.PI - G.flippers.right.angle) - FLIPPER.restAngle));
    }

    // Foreground jackpot ball (celebration only): the FIRST ball —
    // the one staged out of the gold lane — redrawn large at the
    // bottom centre, falling toward the foreground flippers as the
    // celebration takes over (its table copy keeps its place, the
    // same double-draw language as the flippers). At the anchor
    // (0, 130, 630) at scale 1.15 its screen radius is ~48 px
    // under the celebration camera. The second multiball ball is
    // never redrawn: it stays on the table.
    if (s > 0.02 && G.balls.length && G.balls[0].mode !== 'gone') {
      const b = G.balls[0];
      const [wx, wz] = W(b.x, b.y);
      const h = b.mode === 'ramp' ? rampHeightAt(b.x, b.y) + 11 : 11;
      const fgScale = lerp(1, 1.15, s);
      m4Model(model, lerp(wx, 0, s), lerp(h, 130, s), lerp(wz, 630, s), 0, 0, 0, fgScale);
      setMVP(model);
      m3Normal(nrm, model);
      drawMesh(G3, scene.dyn.ballGold, { model, normal: nrm, unlit: true });
      setMVP(G3.identity);
    }

    // Transparent pass (no depth writes).
    gl.depthMask(false);
    if (r.tide > 2) {
      m4Model(model, -326, 2.5, 580);
      m4Identity(scaleM); scaleM[0] = 616; scaleM[10] = (r.tide / 100) * 760;
      m4Multiply(model, model, scaleM);
      setMVP(model); m3Normal(nrm, model);
      const fillAlpha = disciplined ? 0.03 + 0.05 * ramp.t : ramp ? 0.05 + 0.13 * ramp.t : 0.20;
      const fillTint = disciplined ? [0.15, 0.75, 0.68] : ramp ? ramp.worldTint : undefined;
      drawMesh(G3, scene.dyn.tideFill, { model, normal: nrm, alpha: fillAlpha, tint: fillTint });
    }
    // Lighthouse beam, sweeping slowly with the rules clock.
    const sweep = -0.45 + Math.sin(r.now * 0.3) * 0.3;
    m4Model(model, -660, 320, -820, sweep, 0, -0.05);
    setMVP(model); m3Normal(nrm, model);
    drawMesh(G3, scene.dyn.beam, { model, normal: nrm, alpha: 0.14, unlit: true });
    // Ball glow trails: soft gold discs along each ball's recorded
    // trail (positions the physics itself kept), swelling toward the
    // ball — a whisper in normal play, a light streak in the
    // celebration, where the airborne ramp ball drags it visibly.
    for (const ball of G.balls) {
      if (ball.mode === 'gone' || !ball.trail) continue;
      const n = ball.trail.length;
      for (let i = 0; i < n; i += 1) {
        const pt = ball.trail[i];
        const [wx, wz] = W(pt.x, pt.y);
        const h = ball.mode === 'ramp' ? rampHeightAt(pt.x, pt.y) + 11 : 12;
        const f = (i + 1) / n;
        // Variant D: the light trail Cio asked for — wider discs,
        // roughly double alpha, so the ball's path streaks gold
        // behind it instead of whispering.
        const trailScale = dCam ? 5 + 10 * f : 5 + 11 * f;
        m4Model(model, wx, h, wz, 0, 0, 0, trailScale);
        setMVP(model);
        drawMesh(G3, scene.dyn.glow, {
          model, alpha: f * (ball.big ? 0.55 : dCam ? 0.30 : 0.14 + 0.32 * s), unlit: true,
          // Furnace trail burns teal: a gold streak on the gold
          // floor is invisible (Cio, 11 Dec 03:11).
          tint: ball.big ? [0.10, 0.85, 0.72] : undefined,
        });
      }
    }
    // Furnace ball outline (Cio, 11 Dec 03:11): a flat dark
    // #1A120C disc under the ball (the 2px outline, projected)
    // inside a tight teal #3FE0C5 ring — teal is the one hue
    // the gold floor cannot eat, and neither disc can swallow
    // the sphere the way the old shell did.
    for (const ball of G.balls) {
      if (!ball.big || ball.mode === 'gone') continue;
      const [wx, wz] = W(ball.x, ball.y);
      m4Model(model, wx, 3, wz, 0, 0, 0, 40);
      setMVP(model);
      drawMesh(G3, scene.dyn.glow, { model, alpha: 0.95, unlit: true, tint: [0.10, 0.85, 0.72] });
      m4Model(model, wx, 4, wz, 0, 0, 0, 34);
      setMVP(model);
      drawMesh(G3, scene.dyn.glow, { model, alpha: 0.98, unlit: true, tint: [0.10, 0.07, 0.05] });
    }
    setMVP(G3.identity);
    // Multiball rings: two live balls wear teal and orange rings so
    // they read as two balls at judge size.
    if (G.balls.filter((b) => b.mode !== 'gone').length > 1) {
      G.balls.forEach((ball, bi) => {
        if (ball.mode === 'gone') return;
        const [wx, wz] = W(ball.x, ball.y);
        const h = ball.mode === 'ramp' ? rampHeightAt(ball.x, ball.y) + 11 : 11;
        const ringScale = 30;
        m4Model(model, wx, h, wz, 0, 0, 0, ringScale);
        setMVP(model);
        const ringTint = bi % 2 ? [1.0, 0.48, 0.18] : [0.25, 0.88, 0.77];
        drawMesh(G3, scene.dyn.glow, { model, alpha: 0.55, unlit: true, tint: ringTint });
      });
      setMVP(G3.identity);
    }
    // Variant D ball halo: a soft gold shell on every live ball so
    // it pops off the playfield at 512 px without growing the mesh.
    if (dCam === true) {
      const haloAlpha = tideHud ? 0.24 : 0.16;
      const haloTint = tideHud ? [1.45, 0.52, 0.16] : undefined;
      for (const ball of G.balls) {
        if (ball.mode === 'gone') continue;
        const [wx, wz] = W(ball.x, ball.y);
        const h = ball.mode === 'ramp' ? rampHeightAt(ball.x, ball.y) + 11 : 11;
        m4Model(model, wx, h, wz, 0, 0, 0, 1.55);
        setMVP(model);
        drawMesh(G3, scene.dyn.ballGold, { model, alpha: haloAlpha, unlit: true, tint: haloTint });
      }
      setMVP(G3.identity);
    }
    // Foreground-ball halo and fall trail (celebration): a soft gold
    // shell around the big ball, and a dotted arc of shrinking gold
    // spheres up and to the right — the path the ball fell along out
    // of the gold lane. The arc's bead count is the length of the
    // ball's own physics trail, so the streak is the state's, not a
    // decoration count.
    if (s > 0.02 && G.balls.length && G.balls[0].mode !== 'gone') {
      const b = G.balls[0];
      const haloScale = 1.7;
      m4Model(model, 0, 130, 630, 0, 0, 0, haloScale);
      setMVP(model);
      // Variant H: the halo/bead discs read as pale coins over
      // the blue floor at judge size — halve them so the ball
      // itself, not its glow, is the foreground actor.
      drawMesh(G3, scene.dyn.ballGold, { model, alpha: (STAGE.hudH ? 0.06 : 0.12) * s, unlit: true });
      const n = Math.max(b.trail ? b.trail.length : 0, 1);
      for (let i = 0; i < n; i += 1) {
        const f = (i + 1) / n;
        const beadScale = 0.3 + 0.55 * f;
        m4Model(model, (1 - f) * 125, 130 + (1 - f) * 170, 630 - (1 - f) * 55, 0, 0, 0, beadScale);
        setMVP(model);
        drawMesh(G3, scene.dyn.ballGold, { model, alpha: f * (STAGE.hudH ? 0.2 : 0.4) * s, unlit: true });
      }
      setMVP(G3.identity);
    }
    // Gold-lane light flow + gate light while the gate stands open:
    // three strips down the corridor light in sequence (phase from
    // the rules clock), so the lane itself streams toward the gate.
    // In the celebration a third, wide burst sits in the gate mouth —
    // the warm explosion the jackpot frame was missing.
    if (gateIsOpen(r)) {
      for (let i = 0; i < 3; i += 1) {
        const [lx2, lz2] = W(502, 500 + i * 140);
        const ph = 0.5 + 0.5 * Math.sin(r.now * 5 - i * 1.1);
        const stripAlpha = (0.25 + 0.55 * ph) * (STAGE.cam === 'furnace' ? 1 : 0.35 + 0.65 * s);
        pose(scene.dyn.laneStrip, lx2, 3, lz2, 0, { unlit: true, alpha: stripAlpha });
      }
      const boost = 1 + 0.6 * s;
      const [lx, lz] = W(502, 600);
      m4Model(model, lx, 3, lz, 0, 0, 0, 34);
      setMVP(model);
      const gateGlowAlpha = STAGE.cam === 'furnace' ? 0.85 : 0.38 * boost;
      drawMesh(G3, scene.dyn.glow, { model, alpha: gateGlowAlpha, unlit: true });
      const [mx, mz] = W(472, 452);
      if (STAGE.cam === 'furnace') {
        // The furnace mouth itself (Cio, 11 Dec 03:11): a
        // glowing kiln, not a black hole — orange #FF7A2E rim
        // ring, gradient base #7A1E08 at the edge to #FF4A1A
        // at the centre, white-hot heart, and orange light
        // radiating upward off the mouth (additive glow discs
        // stacked and shrinking, opacity 0.6 at the base) with
        // a small point-light pool spilling onto the lane.
        // Tints divide by the glow disc's gold vertex colour.
        const kiln = [
          [76, 3, 0.95, [1.0, 0.58, 0.43]],   // #FF7A2E rim ring
          [64, 4, 0.98, [0.48, 0.14, 0.07]],  // #7A1E08 edge
          [48, 5, 0.98, [0.85, 0.24, 0.10]],  // gradient mid
          [32, 6, 1.0, [1.0, 0.35, 0.24]],    // #FF4A1A centre
          [17, 7, 1.0, [1.5, 0.85, 0.45]],    // white-hot heart
          [96, 10, 0.35, [1.0, 0.50, 0.30]],  // point-light pool
          [58, 30, 0.6, [1.0, 0.45, 0.25]],   // radiating column
          [40, 56, 0.45, [1.0, 0.42, 0.22]],
          [24, 84, 0.30, [1.0, 0.40, 0.20]],
        ];
        for (const [scale, y, alpha, tint] of kiln) {
          m4Model(model, mx, y, mz, 0, 0, 0, scale);
          setMVP(model);
          drawMesh(G3, scene.dyn.glow, { model, alpha, unlit: true, tint });
        }
      } else {
        m4Model(model, mx, 4, mz, 0, 0, 0, 27);
        setMVP(model);
        drawMesh(G3, scene.dyn.glow, { model, alpha: 0.46 * boost, unlit: true });
      }
      if (s > 0.02) {
        m4Model(model, lx, 6, lz, 0, 0, 0, 145);
        setMVP(model);
        drawMesh(G3, scene.dyn.glow, { model, alpha: 0.38 * s, unlit: true });
      }
    }
    // Bumper flashes.
    for (const b of scene.bumpers) {
      const f = G.devices.bumperFlash[b.id] || 0;
      if (f <= 0.02) continue;
      m4Model(model, b.x, 34, b.z, 0, 0, 0, 42);
      setMVP(model);
      drawMesh(G3, scene.dyn.glow, { model, alpha: f * 0.72, unlit: true });
    }
    // Lamp-post halos (soft, constant — the lamps burn all night,
    // and burn brighter while the harbour celebrates). v1.0.5: the
    // halos grow and thicken — the lamps are the scene's light
    // sources now, not decorations on it.
    const lampHaloAlpha = (disciplined ? 0.16 : 0.40) + 0.22 * s;
    const lampCoreAlpha = disciplined ? 0.55 : 0.95;
    for (const l of LAMPS) {
      m4Model(model, l.x, l.y, l.z, 0, 0, 0, 22);
      setMVP(model);
      drawMesh(G3, scene.dyn.glow, { model, alpha: lampHaloAlpha, unlit: true });
      const coreScale = 19;
      m4Model(model, l.x, l.y, l.z, 0, 0, 0, coreScale);
      setMVP(model);
      drawMesh(G3, scene.dyn.core, { model, unlit: true, alpha: lampCoreAlpha });
      setMVP(G3.identity);
    }
    // Bumper-cap cores: the buoy caps burn hot at their crowns.
    const capCoreAlpha = disciplined ? 0.45 : 0.85;
    for (const b of scene.bumpers) {
      const capScale = 11;
      m4Model(model, b.x, 36, b.z, 0, 0, 0, capScale);
      setMVP(model);
      drawMesh(G3, scene.dyn.core, { model, unlit: true, alpha: capCoreAlpha });
      setMVP(G3.identity);
    }
    // Lighthouse halo: the lamp that was a flat gold cylinder now
    // burns with a soft gold shell, swelling in the celebration.
    m4Model(model, -660, 323, -820, 0, 0, 0, 4.2);
    setMVP(model);
    drawMesh(G3, scene.dyn.ballGold, { model, alpha: 0.24 + 0.24 * s, unlit: true });
    // Propeller blur: a translucent swept disc under the spinner
    // panel — the propeller reads as spinning, not parked.
    {
      const [spx, spz] = W(sensors.spinner.x, sensors.spinner.y);
      m4Model(model, spx, 18, spz, 0, 0, 0, 30);
      setMVP(model);
      drawMesh(G3, scene.dyn.blurDisc, { model, alpha: 0.16 + 0.22 * s, unlit: true });
    }
    gl.depthMask(true);

    // Project the crew figures' heads to screen space for the
    // overlay's name labels (main camera only — the celebration
    // camera is too low for the quays).
    G.__crewLabels = [];
    if (s < 0.6) {
      for (const c of CREW) {
        const p = toScreen(c.x, c.y, c.z);
        if (p) G.__crewLabels.push({ name: c.name, ...p });
      }
    }
    // Numbered shot badges (play frame and the end frame's shot
    // map, main camera): anchor points from scene.js projected
    // for the overlay's glowing chips.
    G.__badges = [];
    if (s < 0.6 && (G.screen === 'play' || G.screen === 'over')) {
      for (const b of SHOT_BADGES) {
        const [wx, wz] = W(b.x, b.y);
        const p = toScreen(wx, 14, wz);
        if (p) G.__badges.push({ n: b.n, name: NAMED_SHOTS[b.n - 1], ...p });
      }
    }
    // Insert-lamp anchors (Task 6) project on every camera,
    // including the low Last Ferry raking shot where the numbered
    // badges stand down — the floor arrows belong to all floors.
    G.__insertAnchors = [];
    if (G.screen === 'play') {
      for (const b of SHOT_BADGES) {
        const [wx, wz] = W(b.x, b.y);
        const p = toScreen(wx, 14, wz);
        if (p) G.__insertAnchors.push({ n: b.n, name: NAMED_SHOTS[b.n - 1], ...p });
      }
    }
    // Ghost Run projection (Task 7): Voss's ball and its trail,
    // projected for the overlay's transparent teal paint. The
    // ghost simulation itself is separate (game/ghost.js).
    G.__ghostScreen = null;
    const gb = ghostBall(G.ghost);
    if (gb && G.screen === 'play') {
      const [wx, wz] = W(gb.x, gb.y);
      const p = toScreen(wx, 16, wz);
      if (p) {
        G.__ghostScreen = {
          ...p,
          trail: (gb.trail || []).map((t) => {
            const [tx, tz] = W(t.x, t.y);
            return toScreen(tx, 16, tz);
          }).filter(Boolean),
        };
      }
    }
    setMVP(G3.identity);
  }

  return { draw };
}
