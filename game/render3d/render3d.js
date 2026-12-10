// render3d.js — the gen3d renderer core: owns the WebGL context, the
// two cameras (three-quarter main; low celebration camera behind the
// flippers, driven by the same banner state as v1.17), and poses every
// moving part from the live game state each frame. Render-only: it
// reads rules/table state, it never writes it.

import { BEACON, GATE, buildTable } from '../table.js';
import { gateIsOpen } from '../rules.js';
import { FLIPPER } from '../flippers.js';
import { celebrationStrength } from '../render/celebrate.js';
import { STAGE } from '../render/palette.js';
import { createGL, drawMesh, m3Normal, m4Identity, m4LookAt, m4Model, m4Multiply, m4Perspective, makeTexture, updateTexture } from './gl.js';
import { disciplineRamp, pixelRamp, tideRamp } from '../render/tidepalette.js';
import { makeAnchorTexture, makeCompassTexture, makeFacadeTexture, makeFloorTexture } from './textures.js';
import { buildScene, rampHeightAt, CREW, LAMPS, SHOT_BADGES, W } from './scene.js';
import {
  PASSENGERS, createFerry, createPassengerMesh, createTideMaterial, deckSlot,
  drawTide, ferryPose, lfRandom, tideLevel,
} from '../lastFerry.js';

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

  // Variant E: the floor is repainted from Cio's tide palette
  // whenever the live tide crosses a 2% step, so the playfield
  // colour IS the Ember Tide state (night blue → pulsing ember
  // → liquid gold). Other variants keep the static v1.0.8 field.
  const tideHud = STAGE.hud === 'E' || STAGE.hud === 'F' || STAGE.hud === 'G';
  const disciplined = STAGE.hud === 'F' || STAGE.hud === 'G';
  const pixel = STAGE.hud === 'G'; // variant G: the pixel law
  let floorTideStep = 0;
  const tex = {
    floor: makeTexture(gl, makeFloorTexture(tideHud ? 0 : null, disciplined, pixel)),
    facade: makeTexture(gl, makeFacadeTexture(7, pixel, STAGE.hudI2)),
    facade2: makeTexture(gl, makeFacadeTexture(21, pixel, STAGE.hudI2)),
    compass: makeTexture(gl, makeCompassTexture(pixel)),
    anchor: makeTexture(gl, makeAnchorTexture(pixel)),
  };
  const table = buildTable();
  const scene = buildScene(gl, table, tex);
  // THE LAST FERRY set pieces, built once: liquid tide sheet,
  // the ferry, and the twelve manifest souls as deck figures.
  const tideMat = createTideMaterial(gl);
  const ferry = createFerry(gl);
  const soulMeshes = PASSENGERS.map((p) => createPassengerMesh(gl, p));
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
    const lf = r.lastFerry;
    // Variant I.3: boarding drops most of the way to H's low
    // raking camera (0.8, not I.2's 0.5) so both foreground
    // flippers, the drain and the ball land inside the frame
    // above the formula banner — at 0.5 the table foot was
    // cropped and the frame did not read as pinball.
    const lfCam = lf.phase === 'BOARDING' || lf.phase === 'DEPARTING'
      ? (STAGE.hudI3 ? 0.65 : 0.5)
      : lf.phase === 'RISING' ? tideLevel(lf) * (STAGE.hudI3 ? 0.65 : 1) : 0;
    const s = STAGE.hudH ? celebrationStrength(r)
      : STAGE.hudI ? lfCam
      : STAGE.hud ? 0 : celebrationStrength(r);
    const dCam = (STAGE.hud === 'D' || tideHud) && G.screen === 'play'; // F rides D's camera
    const camMain = dCam ? CAM_HUD_D
      : STAGE.hud ? CAM_HUD : STAGE.landscape ? CAM_MAIN_LAND : CAM_MAIN;
    const camCeleb = (STAGE.hudH || STAGE.hudI) ? CAM_HUD_H
      : STAGE.landscape ? CAM_CELEB_LAND : CAM_CELEB;
    const eye = lerp3(camMain.eye, camCeleb.eye, s);
    const tgt = lerp3(camMain.tgt, camCeleb.tgt, s);
    const fov = lerp(camMain.fov, camCeleb.fov, s) * Math.PI / 180;
    // Celebration light: as the low camera takes over, the fog lifts
    // and warms so the city brightens instead of sinking into haze.
    // Variant E: fog and world tint ride the tide ramp; the
    // floor repaints on 2% tide steps. The ramp is computed
    // from the live rules state every frame — nothing staged.
    const ramp = pixel ? pixelRamp(r.tide) : disciplined ? disciplineRamp(r.tide) : tideHud ? tideRamp(r.tide) : null;
    if (ramp) {
      const step = Math.round(r.tide / 2) * 2;
      if (step !== floorTideStep) {
        floorTideStep = step;
        updateTexture(gl, tex.floor, makeFloorTexture(step, disciplined, pixel));
      }
    }
    const fog = ramp ? ramp.fog : lerp3(FOG, [0.16, 0.11, 0.058], s);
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
      let tint = ramp && item.texture !== tex.floor ? ramp.worldTint : undefined;
      // Variant I.2: deepen the floor toward midnight sea-blue
      // (I.1 read murky teal-grey); lit accents keep their pop.
      if (STAGE.hudI2 && item.texture === tex.floor) tint = [0.62, 0.78, 1.12];
      // THE LAST FERRY: as the liquid tide rises the harbour
      // dims to 30% emissive — the table is the only light.
      const lfDim = 1 - 0.7 * tideLevel(lf);
      if (lfDim < 1 && item.texture !== tex.floor) {
        tint = (tint || [1, 1, 1]).map((v) => v * lfDim);
      }
      if (disciplined && item.texture && item.texture !== tex.floor) {
        let dim = item.texture === tex.compass || item.texture === tex.anchor ? 0.42 : 0.46;
        // Variant I.3: while the ferry boards, the compass
        // medallion sinks further — at the low camera it read
        // as a giant wheel owning the centre of the table.
        if (STAGE.hudI3 && item.texture === tex.compass && (lf.phase === 'BOARDING' || lf.phase === 'RISING')) dim *= 0.45;
        tint = tint.map((v) => v * dim);
      }
      const itemAlpha = STAGE.hudI3 && item.texture === tex.compass && (lf.phase === 'BOARDING' || lf.phase === 'RISING')
        ? 0.45 : item.alpha;
      drawMesh(G3, item.mesh, { texture: item.texture, unlit: item.unlit, alpha: itemAlpha, tint });
      setMVP(G3.identity);
    }

    const pose = (mesh, tx, ty, tz, ry = 0, opts = {}) => {
      m4Model(model, tx, ty, tz, ry, 0, 0, opts.scale || 1);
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

    // THE LAST FERRY set pieces. The liquid tide sheet lies
    // over the floor under ball and flippers (additive, no
    // depth write); the ferry crosses behind the top lane
    // with the boarded souls on deck and the next ones arcing
    // aboard from the shot that sent them.
    const lfLevel = tideLevel(lf);
    if (lfLevel > 0.01) {
      const lfRich = STAGE.hudI2 && (lf.phase === 'BOARDING' || lf.phase === 'RISING') ? 2
        : STAGE.hudI1 && (lf.phase === 'BOARDING' || lf.phase === 'RISING') ? 1 : 0;
      drawTide(gl, tideMat, pv, r.now, lfLevel, lfRich);
      gl.useProgram(G3.prog);
      // Orange point-light pools under each bumper (glow discs
      // standing in for lights the flat shader does not have).
      for (const b of scene.bumpers) {
        m4Model(model, b.x, 3, b.z, 0, 0, 0, 74);
        setMVP(model);
        drawMesh(G3, scene.dyn.glow, { model, alpha: 0.34 * lfLevel, unlit: true, tint: [1.0, 0.48, 0.18] });
      }
      setMVP(G3.identity);
    }
    const fp = ferryPose(lf);
    if (STAGE.hudI1 && !STAGE.hudI3 && fp.visible && (lf.phase === 'BOARDING' || lf.phase === 'RISING')) { fp.z += 152; fp.y += 4; }
    // Variant I.2: she sails closer and lower, heroic and
    // fully clear of the top banner — the frame's one hero.
    if (STAGE.hudI2 && !STAGE.hudI3 && fp.visible && (lf.phase === 'BOARDING' || lf.phase === 'RISING')) { fp.z += 255; fp.y -= 22; }
    // Variant I.3 (the anomaly Cio spotted): I.2's 2.05x ship
    // at z-77 was a 964-unit brown slab covering the top half
    // of the table, drawn depth-off over every device. She
    // now sails behind the top lane at ship scale (1.18x)
    // with the depth test ON: cabin, lit windows and deck
    // rim read under the banner, the arch occludes her
    // waterline, and the playfield stays the hero.
    if (STAGE.hudI3 && fp.visible && (lf.phase === 'BOARDING' || lf.phase === 'RISING')) {
      fp.z = -492;
      fp.y += 8;
    }
    if (fp.visible) {
      // Backdrop layer: the arch and skyline would swallow her
      // whole, so she sails with depth test off — a lit ship
      // crossing behind the top lane, over the harbour dark.
      // I.3 keeps the depth test: she is genuinely behind the
      // arch now, and occlusion is what sells the distance.
      if (!STAGE.hudI3) gl.disable(gl.DEPTH_TEST);
      const ferryScale = STAGE.hudI3 ? 1.18 : STAGE.hudI2 ? 2.05 : 1.6;
      pose(ferry.body, fp.x, fp.y, fp.z, fp.ry, { scale: ferryScale });
      pose(ferry.windows, fp.x, fp.y, fp.z, fp.ry, { unlit: true, scale: ferryScale });
      const cosR = Math.cos(fp.ry), sinR = Math.sin(fp.ry);
      const slotWorld = (i) => {
        const sl = deckSlot(i);
        return [fp.x + (sl.x * cosR + sl.z * sinR) * ferryScale, fp.y + sl.y * ferryScale, fp.z + (-sl.x * sinR + sl.z * cosR) * ferryScale];
      };
      const arcing = new Set(lf.arcs.map((a) => a.index));
      for (const i of lf.boarded) {
        if (arcing.has(i)) continue;
        const [px2, py2, pz2] = slotWorld(i);
        pose(soulMeshes[i], px2, py2, pz2, fp.ry, { scale: STAGE.hudI3 ? 1.0 : 1.55 });
      }
      for (const arc of lf.arcs) {
        const u = Math.min(arc.t / 0.6, 1);
        const [sx2, sz2] = W(arc.from[0], arc.from[1]);
        const [tx2, ty2, tz2] = slotWorld(arc.index);
        const px2 = sx2 + (tx2 - sx2) * u;
        const pz2 = sz2 + (tz2 - sz2) * u;
        const py2 = 14 + (ty2 - 14) * u + Math.sin(u * Math.PI) * 150;
        pose(soulMeshes[arc.index], px2, py2, pz2, fp.ry, { scale: STAGE.hudI3 ? 0.95 : 1.7 });
      }
      // Funnel smoke: seeded puffs cycling on the mode clock,
      // so the same seed always smokes the same way.
      const smokeSeed = { rngState: 7 };
      for (let i = 0; i < 14; i += 1) {
        const jitter = lfRandom(smokeSeed);
        const cyc = ((lf.t * 0.42 + i / 14 + jitter * 0.05) % 1 + 1) % 1;
        const px2 = fp.x - 168 * ferryScale * cosR - cyc * 90;
        const py2 = fp.y + 150 * ferryScale + cyc * 120;
        const pz2 = fp.z + 168 * ferryScale * sinR - cyc * 30;
        m4Model(model, px2, py2, pz2, 0, 0, 0, 16 + cyc * 44);
        setMVP(model);
        drawMesh(G3, scene.dyn.glow, {
          model, alpha: 0.16 * (1 - cyc), unlit: true, tint: [0.55, 0.5, 0.46],
        });
      }
      setMVP(G3.identity);
      gl.enable(gl.DEPTH_TEST);
      // Floating "… ABOARD" lines, projected for the overlay.
      G.__ferryTexts = lf.texts.map((tx) => {
        const [px2, py2, pz2] = slotWorld(tx.index);
        const p = toScreen(px2, py2 + 86 + tx.t * 26, pz2);
        return p ? { text: tx.text, alpha: Math.max(0, 1 - tx.t / 1.6), ...p } : null;
      }).filter(Boolean);
    } else {
      G.__ferryTexts = [];
    }

    // Lane lamps from the letter state.
    const lanes = [['laneT', 'T'], ['laneI', 'I'], ['laneD', 'D'], ['laneE', 'E']];
    lanes.forEach(([id, ch], li) => {
      const sn = sensors[id];
      const [x, z] = W(sn.x, sn.y);
      // v1.0.8: lit lane lamps burn in their lane colour.
      pose(r.letters[ch] ? scene.dyn.laneCols[li] : scene.dyn.laneDim, x, 1.5, z, 0, { unlit: !!r.letters[ch] });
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
      pose(scene.dyn.flipper, fx, 0, fz, -f.angle,
        dCam ? { unlit: true } : {});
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
      if (ball.gold || dCam || STAGE.hudI2) {
        // Variant D: every live ball draws as the lit gold mesh,
        // scaled 1.35x — the cream ball vanished against the lit
        // playfield at judge size (Cio: "bolanya kecil dan hampir
        // tak terlihat"). Physics radius is untouched.
        const dBall = dCam || STAGE.hudI2;
        if (dBall) {
          if (STAGE.hudI2) {
            // Halo disc under the ball: the one object that must
            // be unmistakable at 512px gets a molten ring no lamp
            // disc carries (blind critic round 2).
            m4Model(model, wx, 3, wz, 0, 0, 0, 46);
            setMVP(model);
            drawMesh(G3, scene.dyn.glow, { model, alpha: 0.55, unlit: true, tint: [1.0, 0.62, 0.16] });
            setMVP(G3.identity);
          }
          m4Model(model, wx, h, wz, 0, 0, 0, STAGE.hudI2 ? 1.85 : 1.35);
          setMVP(model);
          drawMesh(G3, scene.dyn.ballGold, { model, unlit: true, tint: STAGE.hudI2 ? [1.9, 1.75, 1.45] : tideHud ? [1.55, 1.48, 1.34] : undefined });
          setMVP(G3.identity);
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
    // (0, 130, 630) and scale 1.15 its screen radius measures ~48 px
    // under the celebration camera. The second multiball ball is
    // never redrawn: it stays on the table.
    if (s > 0.02 && G.balls.length && G.balls[0].mode !== 'gone') {
      const b = G.balls[0];
      const [wx, wz] = W(b.x, b.y);
      const h = b.mode === 'ramp' ? rampHeightAt(b.x, b.y) + 11 : 11;
      m4Model(model, lerp(wx, 0, s), lerp(h, STAGE.hudI1 ? 208 : 130, s), lerp(wz, STAGE.hudI1 ? 558 : 630, s), 0, 0, 0, lerp(1, STAGE.hudI1 ? 1.05 : 1.15, s));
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
      drawMesh(G3, scene.dyn.tideFill, { model, normal: nrm, alpha: disciplined ? 0.03 + 0.05 * ramp.t : ramp ? 0.05 + 0.13 * ramp.t : 0.20, tint: disciplined ? [0.15, 0.75, 0.68] : ramp ? ramp.worldTint : undefined });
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
        const dTrail = dCam;
        m4Model(model, wx, h, wz, 0, 0, 0, dTrail ? 5 + 10 * f : 5 + 11 * f);
        setMVP(model);
        drawMesh(G3, scene.dyn.glow, {
          model, alpha: f * (dTrail ? 0.30 : 0.14 + 0.32 * s), unlit: true,
        });
      }
    }
    // Variant D ball halo: a soft gold shell on every live ball so
    // it pops off the playfield at 512 px without growing the mesh.
    if (dCam) {
      for (const ball of G.balls) {
        if (ball.mode === 'gone') continue;
        const [wx, wz] = W(ball.x, ball.y);
        const h = ball.mode === 'ramp' ? rampHeightAt(ball.x, ball.y) + 11 : 11;
        m4Model(model, wx, h, wz, 0, 0, 0, 1.55);
        setMVP(model);
        drawMesh(G3, scene.dyn.ballGold, { model, alpha: tideHud ? 0.24 : 0.16, unlit: true, tint: tideHud ? [1.45, 0.52, 0.16] : undefined });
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
      m4Model(model, 0, 130, 630, 0, 0, 0, 1.7);
      setMVP(model);
      // Variant H: the halo/bead discs read as pale coins over
      // the blue floor at judge size — halve them so the ball
      // itself, not its glow, is the foreground actor.
      drawMesh(G3, scene.dyn.ballGold, { model, alpha: (STAGE.hudH ? 0.06 : 0.12) * s, unlit: true });
      const n = Math.max(b.trail ? b.trail.length : 0, 1);
      for (let i = 0; i < n; i += 1) {
        const f = (i + 1) / n;
        m4Model(model, (1 - f) * 125, 130 + (1 - f) * 170, 630 - (1 - f) * 55, 0, 0, 0, 0.3 + 0.55 * f);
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
        pose(scene.dyn.laneStrip, lx2, 3, lz2, 0,
          { unlit: true, alpha: (0.25 + 0.55 * ph) * (0.35 + 0.65 * s) });
      }
      const boost = 1 + 0.6 * s;
      const [lx, lz] = W(502, 600);
      m4Model(model, lx, 3, lz, 0, 0, 0, 34);
      setMVP(model);
      drawMesh(G3, scene.dyn.glow, { model, alpha: 0.38 * boost, unlit: true });
      const [mx, mz] = W(472, 452);
      m4Model(model, mx, 4, mz, 0, 0, 0, 27);
      setMVP(model);
      drawMesh(G3, scene.dyn.glow, { model, alpha: 0.46 * boost, unlit: true });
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
    for (const l of LAMPS) {
      m4Model(model, l.x, l.y, l.z, 0, 0, 0, 22);
      setMVP(model);
      drawMesh(G3, scene.dyn.glow, { model, alpha: (disciplined ? 0.16 : 0.40) + 0.22 * s, unlit: true });
      m4Model(model, l.x, l.y, l.z, 0, 0, 0, 19);
      setMVP(model);
      drawMesh(G3, scene.dyn.core, { model, unlit: true, alpha: disciplined ? 0.55 : 0.95 });
      setMVP(G3.identity);
    }
    // Bumper-cap cores: the buoy caps burn hot at their crowns.
    for (const b of scene.bumpers) {
      m4Model(model, b.x, 36, b.z, 0, 0, 0, 11);
      setMVP(model);
      drawMesh(G3, scene.dyn.core, { model, unlit: true, alpha: disciplined ? 0.45 : 0.85 });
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
        if (p) G.__badges.push({ n: b.n, ...p });
      }
    }
    setMVP(G3.identity);
  }

  return { draw };
}
