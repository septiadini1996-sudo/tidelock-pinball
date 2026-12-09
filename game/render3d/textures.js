// textures.js — procedural canvas textures for the gen3d scene: the
// playfield floor (water + chart scallops + lane print + gauge panel),
// the city facade (lit windows), and the two medallion faces. All drawn
// once at boot from the same palette; deterministic (seeded LCG).

function lcg(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

/** Floor texture: canvas pixels map 1:1 onto table coordinates via k. */
export function makeFloorTexture() {
  const W = 1024, H = 1670;
  const k = W / 720;
  const [c, g] = canvas(W, H);
  const X = (x) => x * k, Y = (y) => y * k;
  // Deep-water base.
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#20365e');
  grad.addColorStop(0.55, '#1a2c4e');
  grad.addColorStop(1, '#142540');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  // Chart scallops (two-tone wave pattern, large scale).
  g.lineWidth = 3;
  for (let row = 0; row < 12; row += 1) {
    for (let col = 0; col < 7; col += 1) {
      const cx = col * 170 + (row % 2 ? 85 : 0);
      const cy = row * 150 + 40;
      g.strokeStyle = row % 2 ? 'rgba(245,234,210,0.055)' : 'rgba(110,160,215,0.07)';
      g.beginPath();
      g.arc(cx, cy, 78, Math.PI * 0.08, Math.PI * 0.92);
      g.stroke();
    }
  }
  // Centre light pool.
  const pool = g.createRadialGradient(X(360), Y(700), 40, X(360), Y(700), X(400));
  pool.addColorStop(0, 'rgba(255,240,200,0.07)');
  pool.addColorStop(1, 'rgba(255,240,200,0)');
  g.fillStyle = pool;
  g.fillRect(0, 0, W, H);
  // Gold-lane corridor tint + chevrons.
  g.fillStyle = 'rgba(255,210,87,0.08)';
  g.fillRect(X(452), Y(424), X(104), Y(640));
  g.fillStyle = 'rgba(255,210,87,0.35)';
  for (let i = 0; i < 4; i += 1) {
    const y = 560 + i * 120;
    g.beginPath();
    g.moveTo(X(478), Y(y)); g.lineTo(X(504), Y(y - 22)); g.lineTo(X(530), Y(y));
    g.lineTo(X(530), Y(y + 12)); g.lineTo(X(504), Y(y - 8)); g.lineTo(X(478), Y(y + 12));
    g.closePath(); g.fill();
  }
  // Rollover lane print: letters + lane floor shading.
  g.fillStyle = 'rgba(245,234,210,0.06)';
  g.fillRect(X(40), Y(408), X(412), Y(122));
  g.font = `800 ${Math.round(44 * k)}px "Avenir Next", "Segoe UI", system-ui, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(245,234,210,0.55)';
  [['T', 87], ['I', 186], ['D', 278], ['E', 372]].forEach(([ch, x]) => g.fillText(ch, X(x), Y(472)));
  // Lock saucer ring.
  g.strokeStyle = 'rgba(255,210,87,0.55)';
  g.lineWidth = 4;
  g.beginPath(); g.arc(X(178), Y(876), X(27), 0, Math.PI * 2); g.stroke();
  g.fillStyle = 'rgba(255,210,87,0.10)';
  g.beginPath(); g.arc(X(178), Y(876), X(27), 0, Math.PI * 2); g.fill();
  // Tide gauge panel (the dynamic fill bar is a 3D box on top).
  g.fillStyle = 'rgba(10,16,32,0.88)';
  g.fillRect(X(26), Y(584), X(46), Y(402));
  g.strokeStyle = 'rgba(255,210,87,0.8)';
  g.lineWidth = 2;
  g.strokeRect(X(26), Y(584), X(46), Y(402));
  g.font = `800 ${Math.round(11 * k)}px "Avenir Next", "Segoe UI", system-ui, sans-serif`;
  g.fillStyle = '#ffd257';
  g.fillText('TIDE', X(49), Y(602));
  g.fillStyle = 'rgba(255,210,87,0.30)';
  for (let i = 0; i < 10; i += 1) {
    const y = 620 + 340 - (i + 0.5) * 34;
    g.fillRect(X(35), Y(y - 2), X(28), Y(4));
  }
  // Quay planks in the quiet lower corners (echo of the 2D dressing).
  g.fillStyle = 'rgba(93,68,35,0.35)';
  for (let i = 0; i < 4; i += 1) g.fillRect(X(560), Y(880 + i * 34), X(120), Y(24));
  for (let i = 0; i < 3; i += 1) g.fillRect(X(52), Y(1060 + i * 30), X(110), Y(20));
  return c;
}

/** City facade: dark tower face with a deterministic lit-window grid. */
export function makeFacadeTexture(seed = 7) {
  const [c, g] = canvas(256, 256);
  const rnd = lcg(seed);
  g.fillStyle = '#111d38';
  g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 12; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const x = 14 + col * 29, y = 12 + row * 20;
      const r = rnd();
      if (r < 0.5) {
        g.fillStyle = r < 0.2 ? 'rgba(255,210,87,0.95)' : 'rgba(245,234,210,0.85)';
      } else {
        g.fillStyle = '#182540';
      }
      g.fillRect(x, y, 15, 11);
    }
  }
  return c;
}

/** Compass-rose medallion face. */
export function makeCompassTexture() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = '#14233e';
  g.fillRect(0, 0, 256, 256);
  const cx = 128, cy = 128;
  for (let i = 0; i < 16; i += 1) {
    const a1 = (i / 16) * Math.PI * 2, a2 = ((i + 1) / 16) * Math.PI * 2;
    g.fillStyle = i % 2 ? '#c9a227' : '#f5ead2';
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(a1) * 108, cy + Math.sin(a1) * 108);
    g.lineTo(cx + Math.cos(a2) * 108, cy + Math.sin(a2) * 108);
    g.closePath(); g.fill();
  }
  g.strokeStyle = '#7d5f1e'; g.lineWidth = 10;
  g.beginPath(); g.arc(cx, cy, 112, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#14233e';
  g.beginPath(); g.arc(cx, cy, 26, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffd257';
  g.beginPath(); g.arc(cx, cy, 12, 0, Math.PI * 2); g.fill();
  return c;
}

/** Anchor medallion face. */
export function makeAnchorTexture() {
  const [c, g] = canvas(128, 128);
  g.fillStyle = '#14233e';
  g.fillRect(0, 0, 128, 128);
  const cx = 64;
  g.strokeStyle = '#7d5f1e'; g.lineWidth = 6;
  g.beginPath(); g.arc(cx, 64, 56, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#ffd257'; g.fillStyle = '#ffd257'; g.lineWidth = 7;
  g.beginPath(); g.arc(cx, 34, 9, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(cx, 43); g.lineTo(cx, 98); g.stroke();
  g.beginPath(); g.moveTo(cx - 20, 56); g.lineTo(cx + 20, 56); g.stroke();
  g.beginPath();
  g.moveTo(cx - 30, 78); g.quadraticCurveTo(cx - 28, 102, cx, 100);
  g.quadraticCurveTo(cx + 28, 102, cx + 30, 78); g.stroke();
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(cx + s * 30, 66); g.lineTo(cx + s * 30, 84); g.lineTo(cx + s * 16, 76);
    g.closePath(); g.fill();
  }
  return c;
}
