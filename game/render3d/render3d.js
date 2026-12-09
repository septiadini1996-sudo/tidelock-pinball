// render3d.js — the gen3d renderer core: owns the WebGL context, the
// two cameras (three-quarter main; low celebration camera behind the
// flippers, driven by the same banner state as v1.17), and poses every
// moving part from the live game state each frame. Render-only: it
// reads rules/table state, it never writes it.

import { BEACON, GATE, buildTable } from '../table.js';
import { gateIsOpen } from '../rules.js';
import { celebrationStrength } from '../render/celebrate.js';
import { createGL, drawMesh, m3Normal, m4Identity, m4LookAt, m4Model, m4Multiply, m4Perspective, makeTexture } from './gl.js';
import { makeAnchorTexture, makeCompassTexture, makeFacadeTexture, makeFloorTexture } from './textures.js';
import { buildScene, rampHeightAt, CREW, LAMPS, W } from './scene.js';

const CAM_MAIN = { eye: [0, 1550, 800], tgt: [0, 0, 50], fov: 44 };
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
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(FOG[0], FOG[1], FOG[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    m4Perspective(proj, fov, canvas.width / canvas.height, 10, 8000);
    m4LookAt(view, eye, tgt, [0, 1, 0]);
    m4Multiply(pv, proj, view);
    gl.uniform3fv(loc.uSun, SUN);
    gl.uniform3fv(loc.uFogColor, FOG);
    gl.uniform1f(loc.uFogNear, 3200);
    gl.uniform1f(loc.uFogFar, 8000);
    gl.uniform3fv(loc.uCamPos, eye);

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
    // Gate + gold-lane light while the gate stands open.
    if (gateIsOpen(r)) {
      const [lx, lz] = W(502, 600);
      m4Model(model, lx, 3, lz, 0, 0, 0, 34);
      setMVP(model);
      drawMesh(G3, scene.dyn.glow, { model, alpha: 0.30, unlit: true });
      const [mx, mz] = W(472, 452);
      m4Model(model, mx, 4, mz, 0, 0, 0, 27);
      setMVP(model);
      drawMesh(G3, scene.dyn.glow, { model, alpha: 0.38, unlit: true });
    }
    // Bumper flashes.
    for (const b of scene.bumpers) {
      const f = G.devices.bumperFlash[b.id] || 0;
      if (f <= 0.02) continue;
      m4Model(model, b.x, 34, b.z, 0, 0, 0, 42);
      setMVP(model);
      drawMesh(G3, scene.dyn.glow, { model, alpha: f * 0.55, unlit: true });
    }
    // Lamp-post halos (soft, constant — the lamps burn all night).
    for (const l of LAMPS) {
      m4Model(model, l.x, l.y, l.z, 0, 0, 0, 17);
      setMVP(model);
      drawMesh(G3, scene.dyn.glow, { model, alpha: 0.28, unlit: true });
    }
    gl.depthMask(true);

    // Project the crew figures' heads to screen space for the
    // overlay's name labels (main camera only — the celebration
    // camera is too low for the side docks).
    G.__crewLabels = [];
    if (s < 0.6) {
      for (const c of CREW) {
        const v = [c.x, c.y, c.z, 1];
        const cx = pv[0] * v[0] + pv[4] * v[1] + pv[8] * v[2] + pv[12];
        const cy = pv[1] * v[0] + pv[5] * v[1] + pv[9] * v[2] + pv[13];
        const cw = pv[3] * v[0] + pv[7] * v[1] + pv[11] * v[2] + pv[15];
        if (cw <= 0) continue;
        const nx = cx / cw, ny = cy / cw;
        if (Math.abs(nx) > 1 || ny < -1 || ny > 1) continue;
        G.__crewLabels.push({ name: c.name, x: (nx * 0.5 + 0.5) * 720, y: (0.5 - ny * 0.5) * 1280 });
      }
    }
    setMVP(G3.identity);
  }

  return { draw };
}
