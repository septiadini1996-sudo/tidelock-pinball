// render3d.js — the gen3d renderer core: owns the WebGL context, the
// two cameras (three-quarter main; low celebration camera behind the
// flippers, driven by the same banner state as v1.17), and poses every
// moving part from the live game state each frame. Render-only: it
// reads rules/table state, it never writes it.

import { BEACON, GATE, buildTable } from '../table.js';
import { gateIsOpen } from '../rules.js';
import { FLIPPER } from '../flippers.js';
import { celebrationStrength } from '../render/celebrate.js';
import { createGL, drawMesh, m3Normal, m4Identity, m4LookAt, m4Model, m4Multiply, m4Perspective, makeTexture } from './gl.js';
import { makeAnchorTexture, makeCompassTexture, makeFacadeTexture, makeFloorTexture } from './textures.js';
import { buildScene, rampHeightAt, CREW, LAMPS, SHOT_BADGES, W } from './scene.js';

// The main camera sits lower than the first gen3d framing (eye 1550
// → 980, fov 44 → 50): the far corners still land inside the frame
// (projected (105,390) / (615,390)), the waterfront row rises over
// the arch, and vertical figures stop collapsing into icons — the
// front-quay crew stands ~113 screen px tall under this camera.
const CAM_MAIN = { eye: [0, 980, 1120], tgt: [0, 0, -40], fov: 50 };
const CAM_CELEB = { eye: [0, 320, 960], tgt: [0, 10, -140], fov: 48 };
const SUN = [-0.45, 0.8, 0.55];
const FOG = [0.05, 0.083, 0.15];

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

  const tex = {
    floor: makeTexture(gl, makeFloorTexture()),
    facade: makeTexture(gl, makeFacadeTexture(7)),
    facade2: makeTexture(gl, makeFacadeTexture(21)),
    compass: makeTexture(gl, makeCompassTexture()),
    anchor: makeTexture(gl, makeAnchorTexture()),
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
    const s = celebrationStrength(r);
    const eye = lerp3(CAM_MAIN.eye, CAM_CELEB.eye, s);
    const tgt = lerp3(CAM_MAIN.tgt, CAM_CELEB.tgt, s);
    const fov = lerp(CAM_MAIN.fov, CAM_CELEB.fov, s) * Math.PI / 180;
    // Celebration light: as the low camera takes over, the fog lifts
    // and warms so the city brightens instead of sinking into haze.
    const fog = lerp3(FOG, [0.08, 0.095, 0.16], s);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(fog[0], fog[1], fog[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    m4Perspective(proj, fov, canvas.width / canvas.height, 10, 8000);
    m4LookAt(view, eye, tgt, [0, 1, 0]);
    m4Multiply(pv, proj, view);
    gl.uniform3fv(loc.uSun, SUN);
    gl.uniform3fv(loc.uFogColor, fog);
    gl.uniform1f(loc.uFogNear, lerp(3200, 6000, s));
    gl.uniform1f(loc.uFogFar, lerp(8000, 13000, s));
    gl.uniform3fv(loc.uCamPos, eye);

    // World → screen projection (720×1280 overlay space), used for
    // the crew name labels and the numbered shot badges.
    const toScreen = (x, y, z) => {
      const cx = pv[0] * x + pv[4] * y + pv[8] * z + pv[12];
      const cy = pv[1] * x + pv[5] * y + pv[9] * z + pv[13];
      const cw = pv[3] * x + pv[7] * y + pv[11] * z + pv[15];
      if (cw <= 0) return null;
      const nx = cx / cw, ny = cy / cw;
      if (Math.abs(nx) > 1 || ny < -1 || ny > 1) return null;
      return { x: (nx * 0.5 + 0.5) * 720, y: (0.5 - ny * 0.5) * 1280 };
    };

    // Static world.
    setMVP(G3.identity);
    for (const item of scene.items) {
      drawMesh(G3, item.mesh, { texture: item.texture, unlit: item.unlit, alpha: item.alpha });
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
    for (const [id, ch] of lanes) {
      const sn = sensors[id];
      const [x, z] = W(sn.x, sn.y);
      pose(r.letters[ch] ? scene.dyn.laneLit : scene.dyn.laneDim, x, 1.5, z, 0, { unlit: !!r.letters[ch] });
    }

    // Moving hardware.
    const [gx, gz] = W(GATE.pivot.x, GATE.pivot.y);
    pose(scene.dyn.gate, gx, 0, gz, -G.devices.gate.angle);
    const [bx, bz] = W(BEACON.x, BEACON.y);
    pose(scene.dyn.beacon, bx, 0, bz, -G.devices.beacon.angle);
    const [sx, sz] = W(sensors.spinner.x, sensors.spinner.y);
    pose(scene.dyn.spinner, sx, 0, sz, G.spinnerAngle);
    for (const f of [G.flippers.left, G.flippers.right]) {
      const [fx, fz] = W(f.pivot.x, f.pivot.y);
      pose(scene.dyn.flipper, fx, 0, fz, -f.angle);
    }
    const [px, pz] = W(672, 1146 + G.devices.plunger.charge * 16);
    pose(scene.dyn.plunger, px, 0, pz, 0);

    // Tide gauge fill bar (z scale = tide fraction).
    const [tx, tz] = W(49, 960);
    pose(scene.dyn.tideBar, tx, 1, tz, 0, { sz: Math.max(r.tide / 100, 0.001) });

    // Balls.
    for (const ball of G.balls) {
      if (ball.mode === 'gone') continue;
      const [wx, wz] = W(ball.x, ball.y);
      const h = ball.mode === 'ramp' ? rampHeightAt(ball.x, ball.y) + 11 : 11;
      pose(scene.dyn.ball, wx, h, wz, 0);
    }

    // Foreground flippers (celebration only): the same unit flipper
    // mesh redrawn at foreground scale between the low camera and
    // the table, posed from the LIVE flipper angles (the left
    // staged mid-stroke, the right at rest), fading in with the
    // celebration strength. The left blade fills ~22% of the frame
    // height from the bottom-left corner, the right ~13% from the
    // bottom-right (projection-measured at the staged angles) —
    // the extreme foreground pair of the winning frames.
    if (s > 0.02) {
      const fg = (f, px, py, pz, S, rz) => {
        m4Model(model, px, py, pz, f.side > 0 ? Math.PI : 0, 0, rz, S);
        setMVP(model);
        m3Normal(nrm, model);
        drawMesh(G3, scene.dyn.flipper, { model, normal: nrm, alpha: s });
        setMVP(G3.identity);
      };
      fg(G.flippers.left, -150, 30, 600, 2.2,
        -0.15 - 0.89 * (G.flippers.left.angle - FLIPPER.restAngle));
      fg(G.flippers.right, 150, 55, 595, 2.2,
        -0.22 - 0.86 * ((Math.PI - G.flippers.right.angle) - FLIPPER.restAngle));
    }

    // Transparent pass (no depth writes).
    gl.depthMask(false);
    if (r.tide > 2) {
      m4Model(model, -326, 2.5, 580);
      m4Identity(scaleM); scaleM[0] = 616; scaleM[10] = (r.tide / 100) * 760;
      m4Multiply(model, model, scaleM);
      setMVP(model); m3Normal(nrm, model);
      drawMesh(G3, scene.dyn.tideFill, { model, normal: nrm, alpha: 0.30 });
    }
    // Lighthouse beam, sweeping slowly with the rules clock.
    const sweep = -0.45 + Math.sin(r.now * 0.3) * 0.3;
    m4Model(model, -660, 320, -820, sweep, 0, -0.05);
    setMVP(model); m3Normal(nrm, model);
    drawMesh(G3, scene.dyn.beam, { model, normal: nrm, alpha: 0.10, unlit: true });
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
        m4Model(model, wx, h, wz, 0, 0, 0, 5 + 11 * f);
        setMVP(model);
        drawMesh(G3, scene.dyn.glow, { model, alpha: f * (0.10 + 0.30 * s), unlit: true });
      }
    }
    // Gate + gold-lane light while the gate stands open. In the
    // celebration a third, wide burst sits in the gate mouth — the
    // warm explosion the jackpot frame was missing.
    if (gateIsOpen(r)) {
      const boost = 1 + 0.6 * s;
      const [lx, lz] = W(502, 600);
      m4Model(model, lx, 3, lz, 0, 0, 0, 34);
      setMVP(model);
      drawMesh(G3, scene.dyn.glow, { model, alpha: 0.30 * boost, unlit: true });
      const [mx, mz] = W(472, 452);
      m4Model(model, mx, 4, mz, 0, 0, 0, 27);
      setMVP(model);
      drawMesh(G3, scene.dyn.glow, { model, alpha: 0.38 * boost, unlit: true });
      if (s > 0.02) {
        m4Model(model, lx, 6, lz, 0, 0, 0, 115);
        setMVP(model);
        drawMesh(G3, scene.dyn.glow, { model, alpha: 0.30 * s, unlit: true });
      }
    }
    // Bumper flashes.
    for (const b of scene.bumpers) {
      const f = G.devices.bumperFlash[b.id] || 0;
      if (f <= 0.02) continue;
      m4Model(model, b.x, 34, b.z, 0, 0, 0, 42);
      setMVP(model);
      drawMesh(G3, scene.dyn.glow, { model, alpha: f * 0.55, unlit: true });
    }
    // Lamp-post halos (soft, constant — the lamps burn all night,
    // and burn brighter while the harbour celebrates).
    for (const l of LAMPS) {
      m4Model(model, l.x, l.y, l.z, 0, 0, 0, 17);
      setMVP(model);
      drawMesh(G3, scene.dyn.glow, { model, alpha: 0.28 + 0.20 * s, unlit: true });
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
    // Numbered shot badges (play frame, main camera): anchor points
    // from scene.js projected for the overlay's glowing chips.
    G.__badges = [];
    if (s < 0.6 && G.screen === 'play') {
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
