// gl.js — tiny hand-written WebGL core for the gen3d renderer: mat4 math,
// one flat-shaded vertex-colour shader (optional texture, fog, one sun),
// and a mesh builder (box / cylinder / sphere / segment prism / ribbon).
// No library, no network. Math and shader shape adapted from the team's
// Goldwake render3d.js; everything here is written for TIDELOCK's scene.

export function m4Perspective(out, fovy, aspect, near, far) {
  const f = 1 / Math.tan(fovy / 2);
  out.fill(0);
  out[0] = f / aspect; out[5] = f;
  out[10] = (far + near) / (near - far); out[11] = -1;
  out[14] = (2 * far * near) / (near - far);
  return out;
}

export function m4LookAt(out, eye, center, up) {
  let zx = eye[0] - center[0], zy = eye[1] - center[1], zz = eye[2] - center[2];
  const zl = Math.hypot(zx, zy, zz) || 1; zx /= zl; zy /= zl; zz /= zl;
  let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
  const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
  out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
  out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
  out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  out[15] = 1;
  return out;
}

const _t = new Float32Array(16);
export function m4Multiply(out, a, b) {
  for (let c = 0; c < 4; c += 1) {
    for (let r = 0; r < 4; r += 1) {
      _t[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
  }
  out.set(_t);
  return out;
}

/** Model matrix: translate, rotY, rotX, rotZ, uniform scale. */
export function m4Model(out, tx, ty, tz, ry = 0, rx = 0, rz = 0, s = 1) {
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const cz = Math.cos(rz), sz = Math.sin(rz);
  out[0] = (cy * cz + sy * sx * sz) * s; out[1] = (cx * sz) * s; out[2] = (-sy * cz + cy * sx * sz) * s; out[3] = 0;
  out[4] = (-cy * sz + sy * sx * cz) * s; out[5] = (cx * cz) * s; out[6] = (sy * sz + cy * sx * cz) * s; out[7] = 0;
  out[8] = (sy * cx) * s; out[9] = (-sx) * s; out[10] = (cy * cx) * s; out[11] = 0;
  out[12] = tx; out[13] = ty; out[14] = tz; out[15] = 1;
  return out;
}

export function m4Identity(out) { out.fill(0); out[0] = out[5] = out[10] = out[15] = 1; return out; }

/** Normal matrix (inverse transpose of the model upper 3x3), as 9 floats. */
export function m3Normal(out, m) {
  const a = m[0], b = m[4], c = m[8], d = m[1], e = m[5], f = m[9], g = m[2], h = m[6], i = m[10];
  const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  const id = det === 0 ? 0 : 1 / det;
  out[0] = (e * i - f * h) * id; out[1] = (c * h - b * i) * id; out[2] = (b * f - c * e) * id;
  out[3] = (f * g - d * i) * id; out[4] = (a * i - c * g) * id; out[5] = (c * d - a * f) * id;
  out[6] = (d * h - e * g) * id; out[7] = (b * g - a * h) * id; out[8] = (a * e - b * d) * id;
  return out;
}

const VERT_SRC = `
  attribute vec3 aPos;
  attribute vec3 aNormal;
  attribute vec3 aColor;
  attribute vec2 aUv;
  uniform mat4 uMVP;
  uniform mat4 uModel;
  uniform mat3 uNormal;
  uniform vec3 uCamPos;
  varying vec3 vColor;
  varying vec3 vNormal;
  varying vec2 vUv;
  varying float vDist;
  varying vec3 vWorld;
  void main() {
    vec4 world = uModel * vec4(aPos, 1.0);
    vColor = aColor;
    vNormal = uNormal * aNormal;
    vUv = aUv;
    vWorld = world.xyz;
    vDist = length(world.xyz - uCamPos);
    gl_Position = uMVP * vec4(aPos, 1.0);
  }
`;

const FRAG_SRC = `
  precision mediump float;
  varying vec3 vColor;
  varying vec3 vNormal;
  varying vec2 vUv;
  varying float vDist;
  varying vec3 vWorld;
  uniform vec3 uSun;
  uniform highp vec3 uCamPos;
  uniform vec3 uFogColor;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform float uAlpha;
  uniform float uUnlit;
  uniform float uTexOn;
  uniform vec3 uTint;
  uniform sampler2D uTex;
  uniform float uTide;
  uniform float uTime;
  uniform float uFloor;
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
               mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  vec3 tideFloor(vec2 uv, vec3 tex) {
    float t = clamp(uTide, 0.0, 1.0);
    vec3 night = vec3(0.030, 0.075, 0.120);   // #0E2233 pre-light
    vec3 mid = vec3(0.045, 0.130, 0.175);     // #163A4A pre-light
    vec3 base = mix(night, mid, smoothstep(0.0, 0.5, t));
    float detail = 0.80 + 0.45 * dot(tex, vec3(0.299, 0.587, 0.114));
    base *= detail;
    // Ember veins: ridged deterministic noise, widening with tide.
    float n = vnoise(uv * vec2(14.0, 22.0)) * 0.65
            + vnoise(uv * vec2(34.0, 52.0)) * 0.35;
    float ridge = 1.0 - abs(n * 2.0 - 1.0);
    float width = mix(0.985, 0.88, smoothstep(0.0, 0.76, t));
    float vein = smoothstep(width, 1.0, ridge);
    float pulse = 0.85 + 0.15 * sin(uTime * 2.0);
    float veinAlpha = mix(0.30, 0.65, smoothstep(0.0, 0.5, t)) * pulse;
    vec3 ember = vec3(1.0, 0.478, 0.180);     // #FF7A2E
    base = mix(base, ember, vein * veinAlpha);
    // Orange pools around drain + inlanes from 76% up.
    float poolAmt = smoothstep(0.60, 0.85, t);
    float dDrain = length((uv - vec2(0.50, 0.97)) * vec2(1.0, 1.6));
    float dInL = length((uv - vec2(0.16, 0.88)) * vec2(1.0, 1.6));
    float dInR = length((uv - vec2(0.84, 0.88)) * vec2(1.0, 1.6));
    float pool = max(smoothstep(0.30, 0.02, dDrain),
                 max(smoothstep(0.22, 0.02, dInL), smoothstep(0.22, 0.02, dInR)));
    base = mix(base, ember * 0.9, pool * poolAmt * (0.35 + 0.4 * n));
    // Liquid gold at full tide: #E08A2A with flowing #FFD36B noise.
    float goldAmt = smoothstep(0.76, 1.0, t);
    float flow = vnoise(uv * vec2(9.0, 14.0) + vec2(0.0, -uTime * 0.05));
    vec3 gold = mix(vec3(0.878, 0.541, 0.165), vec3(1.0, 0.827, 0.420),
                    smoothstep(0.35, 0.85, flow));
    gold *= 0.85 + 0.30 * detail;
    base = mix(base, gold, goldAmt);
    // Veins keep burning through the gold.
    base = mix(base, vec3(1.0, 0.90, 0.55), vein * goldAmt * 0.5);
    return base;
  }
  void main() {
    vec3 col = vColor * uTint;
    vec3 tex = texture2D(uTex, vUv).rgb;
    if (uFloor > 0.5) col = tideFloor(vUv, tex);
    else if (uTexOn > 0.5) col *= tex;
    if (uUnlit < 0.5) {
      // v1.0.5 relight: one warm lantern-gold key light, a warm
      // hemisphere ambient (lit decks bounce gold, shadowed hulls
      // fall to warm umber — never flat blue), and a hot specular
      // core so brass, lamps and wet rails burn at thumbnail size.
      vec3 n = normalize(vNormal);
      vec3 sunDir = normalize(uSun);
      float diff = max(dot(n, sunDir), 0.0);
      vec3 amb = mix(vec3(0.32, 0.27, 0.24), vec3(0.56, 0.47, 0.34), n.y * 0.5 + 0.5);
      col *= amb + vec3(1.22, 0.98, 0.63) * diff;
      vec3 vdir = normalize(uCamPos - vWorld);
      vec3 hv = normalize(sunDir + vdir);
      float spec = pow(max(dot(n, hv), 0.0), 28.0);
      col += vec3(1.0, 0.78, 0.44) * spec * 0.38;
      float rim = pow(1.0 - abs(dot(n, vdir)), 2.0);
      col += vec3(1.0, 0.84, 0.58) * rim * 0.10;
      // Filmic exposure: highlights roll off to hot cores instead
      // of clipping flat, shadows keep their warmth.
      col = 1.0 - exp(-col * 1.75);
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(lum), col, 1.12);
    }
    float f = smoothstep(uFogNear, uFogFar, vDist);
    col = mix(col, uFogColor, f * 0.65);
    gl_FragColor = vec4(col, uAlpha);
  }
`;

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    throw new Error('shader compile: ' + gl.getShaderInfoLog(sh));
  }
  return sh;
}

export function createGL(canvas) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: true })
    || canvas.getContext('experimental-webgl');
  if (!gl) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT_SRC));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error('program link: ' + gl.getProgramInfoLog(prog));
  }
  gl.useProgram(prog);
  const loc = {
    aPos: gl.getAttribLocation(prog, 'aPos'),
    aNormal: gl.getAttribLocation(prog, 'aNormal'),
    aColor: gl.getAttribLocation(prog, 'aColor'),
    aUv: gl.getAttribLocation(prog, 'aUv'),
    uMVP: gl.getUniformLocation(prog, 'uMVP'),
    uModel: gl.getUniformLocation(prog, 'uModel'),
    uNormal: gl.getUniformLocation(prog, 'uNormal'),
    uCamPos: gl.getUniformLocation(prog, 'uCamPos'),
    uSun: gl.getUniformLocation(prog, 'uSun'),
    uFogColor: gl.getUniformLocation(prog, 'uFogColor'),
    uFogNear: gl.getUniformLocation(prog, 'uFogNear'),
    uFogFar: gl.getUniformLocation(prog, 'uFogFar'),
    uAlpha: gl.getUniformLocation(prog, 'uAlpha'),
    uUnlit: gl.getUniformLocation(prog, 'uUnlit'),
    uTexOn: gl.getUniformLocation(prog, 'uTexOn'),
    uTint: gl.getUniformLocation(prog, 'uTint'),
    uTex: gl.getUniformLocation(prog, 'uTex'),
    uTide: gl.getUniformLocation(prog, 'uTide'),
    uTime: gl.getUniformLocation(prog, 'uTime'),
    uFloor: gl.getUniformLocation(prog, 'uFloor'),
  };
  // 1x1 white texture as the default binding.
  const white = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, white);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  return { gl, prog, loc, white };
}

/** Re-upload a repainted canvas into an existing texture
 * (variant E repaints the floor as the tide moves). */
export function updateTexture(gl, tex, canvas) {
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
}

export function makeTexture(gl, canvas) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return tex;
}

/** Accumulates non-indexed triangles with per-face normals (flat shading).
 * Vertex layout: pos3, normal3, color3, uv2 = 11 floats. */
export class MeshBuilder {
  constructor() { this.data = []; }
  tri(p1, p2, p3, color, uv1 = [0, 0], uv2 = [1, 0], uv3 = [0, 1]) {
    const ux = p2[0] - p1[0], uy = p2[1] - p1[1], uz = p2[2] - p1[2];
    const vx = p3[0] - p1[0], vy = p3[1] - p1[1], vz = p3[2] - p1[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const push = (p, uv) => { this.data.push(p[0], p[1], p[2], nx, ny, nz, color[0], color[1], color[2], uv[0], uv[1]); };
    push(p1, uv1); push(p2, uv2); push(p3, uv3);
  }
  quad(p1, p2, p3, p4, color, uv = null) {
    // p1..p4 counter-clockwise seen from the normal side.
    const u = uv || [[0, 0], [1, 0], [1, 1], [0, 1]];
    this.tri(p1, p2, p3, color, u[0], u[1], u[2]);
    this.tri(p1, p3, p4, color, u[0], u[2], u[3]);
  }
  /** Axis-aligned box centred at (cx,cy,cz). top/side/bottom colours. */
  box(cx, cy, cz, sx, sy, sz, col, colTop = null, colBot = null) {
    const x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
    const ct = colTop || col, cb = colBot || col;
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], ct); // top
    this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], cb); // bottom
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col); // front (+z)
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col); // back
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col); // right
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col); // left
  }
  /** Box stretched between two floor points (a, b in world xz), height h, thickness t, base y0. */
  prism(ax, az, bx, bz, y0, h, t, col, colTop = null) {
    const dx = bx - ax, dz = bz - az;
    const len = Math.hypot(dx, dz) || 1;
    const nx = (-dz / len) * (t / 2), nz = (dx / len) * (t / 2);
    const y1 = y0 + h;
    const A = [ax + nx, y0, az + nz], B = [bx + nx, y0, bz + nz], C = [bx - nx, y0, bz - nz], D = [ax - nx, y0, az - nz];
    const At = [ax + nx, y1, az + nz], Bt = [bx + nx, y1, bz + nz], Ct = [bx - nx, y1, bz - nz], Dt = [ax - nx, y1, az - nz];
    this.quad(At, Bt, Ct, Dt, colTop || col);
    this.quad(B, C, Ct, Bt, col);
    this.quad(A, At, Dt, D, col);
    this.quad(D, Dt, Ct, C, col);
    this.quad(A, B, Bt, At, col);
  }
  /** Vertical cylinder (open ends optional), centred x/z, base y0. */
  cylinder(cx, cz, r, y0, h, col, colTop = null, sides = 18) {
    const ct = colTop || col;
    for (let i = 0; i < sides; i += 1) {
      const a1 = (i / sides) * Math.PI * 2, a2 = ((i + 1) / sides) * Math.PI * 2;
      const p1 = [cx + r * Math.cos(a1), y0, cz + r * Math.sin(a1)];
      const p2 = [cx + r * Math.cos(a2), y0, cz + r * Math.sin(a2)];
      const p1t = [p1[0], y0 + h, p1[2]], p2t = [p2[0], y0 + h, p2[2]];
      this.quad(p2, p1, p1t, p2t, col);
      this.tri([cx, y0 + h, cz], p2t, p1t, ct, [0.5, 0.5],
        [0.5 + 0.5 * Math.cos(a2), 0.5 + 0.5 * Math.sin(a2)],
        [0.5 + 0.5 * Math.cos(a1), 0.5 + 0.5 * Math.sin(a1)]);
    }
  }
  /** UV sphere via latitude bands. */
  sphere(cx, cy, cz, r, col, bands = 10, segs = 14) {
    for (let i = 0; i < bands; i += 1) {
      const t1 = (i / bands) * Math.PI, t2 = ((i + 1) / bands) * Math.PI;
      for (let j = 0; j < segs; j += 1) {
        const p1 = (j / segs) * Math.PI * 2, p2 = ((j + 1) / segs) * Math.PI * 2;
        const pt = (t, p) => [cx + r * Math.sin(t) * Math.cos(p), cy + r * Math.cos(t), cz + r * Math.sin(t) * Math.sin(p)];
        this.quad(pt(t1, p1), pt(t1, p2), pt(t2, p2), pt(t2, p1), col);
      }
    }
  }
  build(gl) {
    const arr = new Float32Array(this.data);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
    return { buf, count: arr.length / 11 };
  }
}

export function drawMesh(G3, mesh, opts = {}) {
  const { gl, loc } = G3;
  gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buf);
  const stride = 11 * 4;
  gl.enableVertexAttribArray(loc.aPos);
  gl.enableVertexAttribArray(loc.aNormal);
  gl.enableVertexAttribArray(loc.aColor);
  gl.enableVertexAttribArray(loc.aUv);
  gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, stride, 0);
  gl.vertexAttribPointer(loc.aNormal, 3, gl.FLOAT, false, stride, 12);
  gl.vertexAttribPointer(loc.aColor, 3, gl.FLOAT, false, stride, 24);
  gl.vertexAttribPointer(loc.aUv, 2, gl.FLOAT, false, stride, 36);
  gl.uniformMatrix4fv(loc.uModel, false, opts.model || G3.identity);
  gl.uniformMatrix3fv(loc.uNormal, false, opts.normal || G3.identity3);
  gl.uniform1f(loc.uAlpha, opts.alpha ?? 1);
  gl.uniform1f(loc.uUnlit, opts.unlit ? 1 : 0);
  gl.uniform1f(loc.uTexOn, opts.texture ? 1 : 0);
  gl.uniform1f(loc.uFloor, opts.floor ? 1 : 0);
  // Variant E world tint (tide palette); white = untouched.
  const tint = opts.tint || [1, 1, 1];
  gl.uniform3f(loc.uTint, tint[0], tint[1], tint[2]);
  gl.bindTexture(gl.TEXTURE_2D, opts.texture || G3.white);
  gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
}
