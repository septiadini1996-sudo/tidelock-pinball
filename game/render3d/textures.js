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
  // Deep-water base. v1.0.6 EMBERTIDE: complementary tension —
  // deep TEAL shadow in the upper water falling to warm umber at
  // the quay, so the amber lamp pools burn against both. (The
  // v1.0.5 indigo base read mauve-grey in the upper lanes.)
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#2c3638');
  grad.addColorStop(0.25, '#33291a');
  grad.addColorStop(1, '#1d1206');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  // Chart scallops (two-tone wave pattern, large scale).
  g.lineWidth = 3;
  for (let row = 0; row < 12; row += 1) {
    for (let col = 0; col < 7; col += 1) {
      const cx = col * 170 + (row % 2 ? 85 : 0);
      const cy = row * 150 + 40;
      g.strokeStyle = row % 2 ? 'rgba(245,234,210,0.13)' : 'rgba(80,200,210,0.10)';
      g.beginPath();
      g.arc(cx, cy, 78, Math.PI * 0.08, Math.PI * 0.92);
      g.stroke();
    }
  }
  // Chart ring under the compass medallion (the 2D build's central print).
  g.strokeStyle = 'rgba(255,210,87,0.28)';
  g.lineWidth = 5;
  g.beginPath(); g.arc(X(330), Y(890), X(118), 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(245,234,210,0.16)';
  g.lineWidth = 2;
  g.beginPath(); g.arc(X(330), Y(890), X(100), 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(X(330), Y(890), X(136), 0, Math.PI * 2); g.stroke();
  // Deck tints under the 3D dressing: lane plates, jetty, docks, quay.
  g.fillStyle = 'rgba(120,86,40,0.36)';
  g.fillRect(X(40), Y(424), X(412), Y(96));
  g.fillRect(X(112), Y(688), X(196), Y(160));
  g.fillRect(X(560), Y(790), X(92), Y(150));
  g.fillStyle = 'rgba(120,86,40,0.44)';
  g.fillRect(X(40), Y(1096), X(206), Y(70));
  g.fillRect(X(474), Y(1096), X(172), Y(70));
  // Centre light pool. v1.0.5: the lantern light actually lands on
  // the water now — a strong warm pool mid-table and a second spill
  // over the lower playfield where the flippers work.
  const pool = g.createRadialGradient(X(360), Y(700), 40, X(360), Y(700), X(430));
  pool.addColorStop(0, 'rgba(255,214,130,0.30)');
  pool.addColorStop(1, 'rgba(255,214,130,0)');
  g.fillStyle = pool;
  g.fillRect(0, 0, W, H);
  const pool2 = g.createRadialGradient(X(360), Y(1020), 30, X(360), Y(1020), X(300));
  pool2.addColorStop(0, 'rgba(255,196,110,0.18)');
  pool2.addColorStop(1, 'rgba(255,196,110,0)');
  g.fillStyle = pool2;
  g.fillRect(0, 0, W, H);
  // A third pool under the rollover lanes, so the T-I-D-E letters
  // sit in lantern light, not in the teal shadow.
  const pool3 = g.createRadialGradient(X(280), Y(480), 30, X(280), Y(480), X(280));
  pool3.addColorStop(0, 'rgba(255,205,120,0.17)');
  pool3.addColorStop(1, 'rgba(255,205,120,0)');
  g.fillStyle = pool3;
  g.fillRect(0, 0, W, H);
  // Gold-lane corridor tint + chevrons.
  g.fillStyle = 'rgba(255,210,87,0.20)';
  g.fillRect(X(452), Y(424), X(104), Y(640));
  g.fillStyle = 'rgba(255,210,87,0.5)';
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
  g.fillStyle = 'rgba(245,234,210,0.68)';
  [['T', 87], ['I', 186], ['D', 278], ['E', 372]].forEach(([ch, x]) => g.fillText(ch, X(x), Y(472)));
  // Lock saucer ring.
  g.strokeStyle = 'rgba(255,210,87,0.55)';
  g.lineWidth = 4;
  g.beginPath(); g.arc(X(178), Y(876), X(27), 0, Math.PI * 2); g.stroke();
  g.fillStyle = 'rgba(255,210,87,0.10)';
  g.beginPath(); g.arc(X(178), Y(876), X(27), 0, Math.PI * 2); g.fill();
  // Tide gauge panel (the dynamic fill bar is a 3D box on top).
  g.fillStyle = 'rgba(14,10,6,0.88)';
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
  g.fillStyle = 'rgba(140,105,55,0.30)';
  for (let i = 0; i < 4; i += 1) g.fillRect(X(560), Y(880 + i * 34), X(120), Y(24));
  for (let i = 0; i < 3; i += 1) g.fillRect(X(52), Y(1060 + i * 30), X(110), Y(20));
  // Plank seams on the quay bands.
  g.fillStyle = 'rgba(20,12,4,0.35)';
  for (let i = 0; i < 5; i += 1) g.fillRect(X(56 + i * 40), Y(1100), X(3), Y(62));
  for (let i = 0; i < 4; i += 1) g.fillRect(X(490 + i * 40), Y(1100), X(3), Y(62));
  return c;
}

/** City facade: dark tower face with a deterministic lit-window grid —
 * dense and warm, so the city reads lit from the celebration camera. */
export function makeFacadeTexture(seed = 7) {
  const [c, g] = canvas(256, 256);
  const rnd = lcg(seed);
  g.fillStyle = '#201409';
  g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 14; row += 1) {
    for (let col = 0; col < 9; col += 1) {
      const x = 10 + col * 27, y = 8 + row * 17.5;
      const r = rnd();
      if (r < 0.76) {
        g.fillStyle = r < 0.34 ? 'rgba(255,190,80,0.98)' : 'rgba(245,234,210,0.95)';
      } else {
        g.fillStyle = '#241a12';
      }
      g.fillRect(x, y, 14, 10);
    }
  }
  return c;
}

/** Compass-rose medallion face. */
export function makeCompassTexture() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = '#23150a';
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
  g.fillStyle = '#23150a';
  g.beginPath(); g.arc(cx, cy, 26, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffd257';
  g.beginPath(); g.arc(cx, cy, 12, 0, Math.PI * 2); g.fill();
  return c;
}

/** Anchor medallion face. */
export function makeAnchorTexture() {
  const [c, g] = canvas(128, 128);
  g.fillStyle = '#23150a';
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
