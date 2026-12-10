// textures.js — procedural canvas textures for the gen3d scene: the
// playfield floor (water + chart scallops + lane print + gauge panel),
// the city facade (lit windows), and the two medallion faces. All drawn
// once at boot from the same palette; deterministic (seeded LCG).

import { DISCIPLINE_INK, TIDE_INK, disciplineRamp, pixelRamp, tideRamp } from '../render/tidepalette.js';

function lcg(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

/** Floor texture: canvas pixels map 1:1 onto table coordinates via k.
 * Variant E passes the live tide percentage and gets Cio's tide
 * palette painted from the ramp; every other variant passes null
 * and keeps the v1.0.8 violet-indigo field byte-for-byte. */
export function makeFloorTexture(tidePct = null, disciplined = false, pixel = false) {
  const W = 1024, H = 1670;
  const k = W / 720;
  const [c, g] = canvas(W, H);
  if (tidePct !== null) {
    paintTideFloor(g, W, H, k, tidePct, disciplined, pixel);
    return c;
  }
  const X = (x) => x * k, Y = (y) => y * k;
  // v1.0.8 TABLE COLOUR (Cio's order: colour in kiencx's class,
  // EMBERTIDE fiction). The v1.0.7 table measured monochrome —
  // 2 active hue bins, top hue 94.6% of colourful pixels — against
  // TEMPER's 8 bins / 37.8%. The fix is complementary contrast on
  // a deep violet-indigo field: ember-orange water on the left
  // (the molten side), teal water on the right (the cold side),
  // violet depth between, so every lamp and ramp burns against a
  // different ground. Luminance already beat his; hue diversity
  // was the whole gap.
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#241254');
  grad.addColorStop(0.45, '#1e0f4a');
  grad.addColorStop(1, '#170b38');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  // Ember side (left): molten wash rising from the furnace quay.
  const ember = g.createRadialGradient(X(60), Y(760), 40, X(60), Y(760), X(560));
  ember.addColorStop(0, 'rgba(255,92,12,0.66)');
  ember.addColorStop(0.55, 'rgba(220,64,16,0.30)');
  ember.addColorStop(1, 'rgba(214,70,24,0)');
  g.fillStyle = ember;
  g.fillRect(0, 0, W, H);
  // Cold side (right): teal water where the tide has not yet run molten.
  const cold = g.createRadialGradient(X(700), Y(620), 40, X(700), Y(620), X(440));
  cold.addColorStop(0, 'rgba(6,168,200,0.64)');
  cold.addColorStop(0.55, 'rgba(8,120,160,0.28)');
  cold.addColorStop(1, 'rgba(12,110,140,0)');
  g.fillStyle = cold;
  g.fillRect(0, 0, W, H);
  // Rivet-dot texture across the whole field (the playfield is a
  // riveted iron deck, not a flat wash): offset rows of dim dots,
  // warmer on the ember side, cooler on the cold side.
  for (let row = 0; row < 46; row += 1) {
    for (let col = 0; col < 20; col += 1) {
      const dx = col * 54 + (row % 2 ? 27 : 0);
      const dy = row * 37 + 18;
      const warmSide = dx < W * 0.42;
      g.fillStyle = warmSide ? 'rgba(255,150,70,0.16)' : 'rgba(120,190,230,0.13)';
      g.beginPath(); g.arc(dx, dy, 5.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(10,6,24,0.20)';
      g.beginPath(); g.arc(dx, dy + 2.4, 5.2, 0, Math.PI * 2); g.fill();
    }
  }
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
  g.fillStyle = 'rgba(70,40,130,0.40)';
  g.fillRect(X(40), Y(424), X(412), Y(96));
  g.fillRect(X(112), Y(688), X(196), Y(160));
  g.fillRect(X(560), Y(790), X(92), Y(150));
  g.fillStyle = 'rgba(90,44,140,0.42)';
  g.fillRect(X(40), Y(1096), X(206), Y(70));
  g.fillRect(X(474), Y(1096), X(172), Y(70));
  // Centre light pool. v1.0.5: the lantern light actually lands on
  // the water now — a strong warm pool mid-table and a second spill
  // over the lower playfield where the flippers work.
  const pool = g.createRadialGradient(X(360), Y(700), 40, X(360), Y(700), X(430));
  pool.addColorStop(0, 'rgba(255,214,130,0.16)');
  pool.addColorStop(1, 'rgba(255,214,130,0)');
  g.fillStyle = pool;
  g.fillRect(0, 0, W, H);
  const pool2 = g.createRadialGradient(X(360), Y(1020), 30, X(360), Y(1020), X(300));
  pool2.addColorStop(0, 'rgba(255,196,110,0.10)');
  pool2.addColorStop(1, 'rgba(255,196,110,0)');
  g.fillStyle = pool2;
  g.fillRect(0, 0, W, H);
  // A third pool under the rollover lanes, so the T-I-D-E letters
  // sit in lantern light, not in the teal shadow.
  const pool3 = g.createRadialGradient(X(280), Y(480), 30, X(280), Y(480), X(280));
  pool3.addColorStop(0, 'rgba(255,205,120,0.09)');
  pool3.addColorStop(1, 'rgba(255,205,120,0)');
  g.fillStyle = pool3;
  g.fillRect(0, 0, W, H);
  // Gold-lane corridor: v1.0.8 the corridor is the TEAL-WATER ramp
  // counterpart to the ember ferry ramp — saturated teal channel
  // with cream chevrons and gold edge lines, so the two great
  // routes read as complementary colours across the violet field.
  g.fillStyle = 'rgba(4,150,180,0.72)';
  g.fillRect(X(452), Y(424), X(104), Y(640));
  g.fillStyle = 'rgba(24,200,220,0.35)';
  g.fillRect(X(466), Y(424), X(76), Y(640));
  g.fillStyle = 'rgba(255,210,87,0.85)';
  g.fillRect(X(452), Y(424), X(5), Y(640));
  g.fillRect(X(551), Y(424), X(5), Y(640));
  g.fillStyle = 'rgba(245,234,210,0.75)';
  for (let i = 0; i < 4; i += 1) {
    const y = 560 + i * 120;
    g.beginPath();
    g.moveTo(X(478), Y(y)); g.lineTo(X(504), Y(y - 22)); g.lineTo(X(530), Y(y));
    g.lineTo(X(530), Y(y + 12)); g.lineTo(X(504), Y(y - 8)); g.lineTo(X(478), Y(y + 12));
    g.closePath(); g.fill();
  }
  // Coloured lane plates under T-I-D-E: each rollover lane wears
  // its own enamel colour (ember, amber, gold, teal).
  ['rgba(255,90,26,0.34)', 'rgba(255,150,40,0.32)', 'rgba(255,210,87,0.30)', 'rgba(18,181,165,0.34)']
    .forEach((col, i) => {
      g.fillStyle = col;
      g.fillRect(X(44 + i * 104), Y(412), X(96), Y(114));
    });
  // Rollover lane print: letters + lane floor shading.
  g.fillStyle = 'rgba(245,234,210,0.06)';
  g.fillRect(X(40), Y(408), X(412), Y(122));
  g.font = `800 ${Math.round(44 * k)}px "Avenir Next", "Segoe UI", system-ui, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(245,234,210,0.68)';
  [['T', 87], ['I', 186], ['D', 278], ['E', 372]].forEach(([ch, x]) => g.fillText(ch, X(x), Y(472)));
  // Diamond gem inserts (v1.0.8): a column of cut-gem lamps down
  // the centre spine between the lanes and the compass — red,
  // amber, gold, cream, teal — each a faceted diamond with a hot
  // core, the table's jewellery. Painted print; the 3D scene adds
  // unlit gem discs on top so they burn at judge size.
  const gems = ['#ff3b30', '#ff7a1a', '#ffb340', '#ffd257', '#fff3c4', '#37e0ff', '#12b5a5'];
  gems.forEach((col, i) => {
    const gx = X(360), gy = Y(560 + i * 44), r = X(17);
    g.fillStyle = 'rgba(8,5,20,0.55)';
    g.beginPath();
    g.moveTo(gx, gy - r); g.lineTo(gx + r * 0.72, gy); g.lineTo(gx, gy + r); g.lineTo(gx - r * 0.72, gy);
    g.closePath(); g.fill();
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(gx, gy - r * 0.86); g.lineTo(gx + r * 0.6, gy); g.lineTo(gx, gy + r * 0.86); g.lineTo(gx - r * 0.6, gy);
    g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.beginPath();
    g.moveTo(gx, gy - r * 0.86); g.lineTo(gx + r * 0.6, gy); g.lineTo(gx, gy);
    g.closePath(); g.fill();
  });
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
  g.fillStyle = 'rgba(8,140,160,0.34)';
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
export function makeFacadeTexture(seed = 7, pixel = false, quiet = false) {
  const [c, g] = canvas(256, 256);
  const rnd = lcg(seed);
  // Variant G: towers are midnight sea-blue silhouettes; only the
  // lit windows stay warm, so the skyline joins the 60% floor law.
  g.fillStyle = pixel ? '#102636' : '#201409';
  g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 14; row += 1) {
    for (let col = 0; col < 9; col += 1) {
      const x = 10 + col * 27, y = 8 + row * 17.5;
      const r = rnd();
      // Variant I.2 (blind critic): the lit-window grid was
      // texture-noise competing with the playfield and
      // camouflaging the ball — quiet towers, few dim windows.
      if (r < (quiet ? 0.16 : 0.76)) {
        g.fillStyle = quiet ? 'rgba(255,190,80,0.38)'
          : r < 0.34 ? 'rgba(255,190,80,0.98)' : 'rgba(245,234,210,0.95)';
      } else {
        g.fillStyle = pixel ? '#16303f' : '#241a12';
      }
      g.fillRect(x, y, 14, 10);
    }
  }
  return c;
}

/** Compass-rose medallion face. */
export function makeCompassTexture(pixel = false) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = pixel ? '#122c3e' : '#23150a';
  g.fillRect(0, 0, 256, 256);
  const cx = 128, cy = 128;
  for (let i = 0; i < 16; i += 1) {
    const a1 = (i / 16) * Math.PI * 2, a2 = ((i + 1) / 16) * Math.PI * 2;
    g.fillStyle = pixel ? (i % 2 ? '#8a6a30' : '#2a4a5e') : (i % 2 ? '#c9a227' : '#f5ead2');
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(a1) * 108, cy + Math.sin(a1) * 108);
    g.lineTo(cx + Math.cos(a2) * 108, cy + Math.sin(a2) * 108);
    g.closePath(); g.fill();
  }
  g.strokeStyle = '#7d5f1e'; g.lineWidth = 10;
  g.beginPath(); g.arc(cx, cy, 112, 0, Math.PI * 2); g.stroke();
  g.fillStyle = pixel ? '#122c3e' : '#23150a';
  g.beginPath(); g.arc(cx, cy, 26, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffd257';
  g.beginPath(); g.arc(cx, cy, 12, 0, Math.PI * 2); g.fill();
  return c;
}

/** Anchor medallion face. */
export function makeAnchorTexture(pixel = false) {
  const [c, g] = canvas(128, 128);
  g.fillStyle = pixel ? '#122c3e' : '#23150a';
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

/**
 * Variant E floor: Cio's tide palette painted at a live tide
 * percentage. The same deck furniture as the v1.0.8 field —
 * rivets, chart scallops, compass ring, lane print, gauge panel —
 * recoloured by the ramp so the transformation never empties the
 * table: at 0% the night blue still carries every printed detail,
 * at 50% the ember side pulses, at 100% the field is liquid gold
 * with the teal lane glowing and the ferry over the arch.
 */
function paintTideFloor(g, W, H, k, tidePct, disciplined = false, pixel = false) {
  const R = pixel ? pixelRamp(tidePct) : disciplined ? disciplineRamp(tidePct) : tideRamp(tidePct);
  const X = (x) => x * k, Y = (y) => y * k;
  // The field itself: night blue → warming brown-blue → liquid gold.
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, R.floorTop);
  grad.addColorStop(0.45, R.floorMid);
  grad.addColorStop(1, R.floorBot);
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  // Ember side (left): the molten wash, pulsing hardest at half tide.
  const ember = g.createRadialGradient(X(20), Y(760), 40, X(20), Y(760), X(380));
  ember.addColorStop(0, R.emberCore);
  ember.addColorStop(0.55, R.emberWash);
  ember.addColorStop(1, 'rgba(255,122,46,0)');
  g.fillStyle = ember;
  g.fillRect(0, 0, W, H);
  // Cold side (right): teal water that never surrenders, even to gold.
  const cold = g.createRadialGradient(X(700), Y(620), 40, X(700), Y(620), X(440));
  cold.addColorStop(0, R.tealWash);
  cold.addColorStop(1, 'rgba(63,224,197,0)');
  g.fillStyle = cold;
  g.fillRect(0, 0, W, H);
  // Rivet-dot deck texture — the guard against an empty-dark slack
  // table: the iron deck reads at every tide state.
  for (let row = 0; row < 46; row += 1) {
    for (let col = 0; col < 20; col += 1) {
      const dx = col * 54 + (row % 2 ? 27 : 0);
      const dy = row * 37 + 18;
      g.fillStyle = dx < W * 0.42 ? R.rivetWarm : R.rivetCool;
      g.beginPath(); g.arc(dx, dy, 5.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(10,14,20,0.20)';
      g.beginPath(); g.arc(dx, dy + 2.4, 5.2, 0, Math.PI * 2); g.fill();
    }
  }
  // Chart scallops in the ramp's own hue.
  g.lineWidth = 3;
  g.strokeStyle = R.scallop;
  for (let row = 0; row < 12; row += 1) {
    for (let col = 0; col < 7; col += 1) {
      const cx = col * 170 + (row % 2 ? 85 : 0);
      const cy = row * 150 + 40;
      g.beginPath();
      g.arc(cx, cy, 78, Math.PI * 0.08, Math.PI * 0.92);
      g.stroke();
    }
  }
  // Compass chart ring, gold line strengthening with the tide.
  g.strokeStyle = R.goldLine;
  g.lineWidth = 5;
  g.beginPath(); g.arc(X(330), Y(890), X(118), 0, Math.PI * 2); g.stroke();
  g.lineWidth = 2;
  g.beginPath(); g.arc(X(330), Y(890), X(100), 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(X(330), Y(890), X(136), 0, Math.PI * 2); g.stroke();
  // Brown deck tints under the 3D dressing (Cio's #3A2618).
  g.fillStyle = R.brownDeck;
  g.fillRect(X(40), Y(424), X(412), Y(96));
  g.fillRect(X(112), Y(688), X(196), Y(160));
  g.fillRect(X(560), Y(790), X(92), Y(150));
  g.fillRect(X(40), Y(1096), X(206), Y(70));
  g.fillRect(X(474), Y(1096), X(172), Y(70));
  // Lantern pools, warming as the tide climbs.
  for (const [px, py, pr] of [[360, 700, 430], [360, 1020, 300], [280, 480, 280]]) {
    const pool = g.createRadialGradient(X(px), Y(py), 30, X(px), Y(py), X(pr));
    pool.addColorStop(0, R.poolWarm);
    pool.addColorStop(1, 'rgba(255,211,107,0)');
    g.fillStyle = pool;
    g.fillRect(0, 0, W, H);
  }
  // The teal lane (right): Cio's glowing corridor, cream chevrons,
  // gold edges — the complementary anchor against ember and gold.
  g.fillStyle = R.tealDeep;
  g.fillRect(X(452), Y(424), X(104), Y(640));
  g.fillStyle = R.tealLane;
  // Variant F: the bright teal is a narrow tide path inside the
  // deep channel, not a glowing slab — lit accent stays under
  // the 10% law while the lane still reads from across the room.
  if (pixel) g.fillRect(X(495), Y(424), X(18), Y(640));
  else if (disciplined) g.fillRect(X(486), Y(424), X(36), Y(640));
  else g.fillRect(X(466), Y(424), X(76), Y(640));
  g.fillStyle = R.goldLine;
  g.fillRect(X(452), Y(424), X(5), Y(640));
  g.fillRect(X(551), Y(424), X(5), Y(640));
  g.fillStyle = disciplined ? 'rgba(184,137,58,0.55)' : 'rgba(245,234,210,0.80)';
  for (let i = 0; i < 4; i += 1) {
    const y = 560 + i * 120;
    g.beginPath();
    g.moveTo(X(478), Y(y)); g.lineTo(X(504), Y(y - 22)); g.lineTo(X(530), Y(y));
    g.lineTo(X(530), Y(y + 12)); g.lineTo(X(504), Y(y - 8)); g.lineTo(X(478), Y(y + 12));
    g.closePath(); g.fill();
  }
  // T-I-D-E lane plates in palette enamel: ember, ember-gold, gold, teal.
  (pixel
    ? ['rgba(18,44,62,0.72)', 'rgba(18,44,62,0.72)', 'rgba(18,44,62,0.72)', 'rgba(22,58,74,0.72)']
    : disciplined
    ? ['rgba(74,46,18,0.55)', 'rgba(74,46,18,0.55)', 'rgba(74,46,18,0.55)', 'rgba(22,58,74,0.65)']
    : ['rgba(255,122,46,0.36)', 'rgba(255,160,60,0.34)', 'rgba(255,211,107,0.32)', 'rgba(63,224,197,0.36)'])
    .forEach((col, i) => {
      g.fillStyle = col;
      g.fillRect(X(44 + i * 104), Y(412), X(96), Y(114));
    });
  g.font = `800 ${Math.round(44 * k)}px "Avenir Next", "Segoe UI", system-ui, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = disciplined ? 'rgba(214,178,110,0.62)' : 'rgba(245,234,210,0.72)';
  [['T', 87], ['I', 186], ['D', 278], ['E', 372]].forEach(([ch, x]) => g.fillText(ch, X(x), Y(472)));
  // The gold triangle column down the centre spine (Cio's sheet):
  // inserts light in sequence as the tide climbs, so a still frame
  // counts the tide by how many triangles burn.
  const TRI = 7;
  for (let i = 0; i < TRI; i += 1) {
    const gx = X(360), gy = Y(560 + i * 44), r = X(16);
    const lit = (i + 1) / TRI <= R.insertsLit + 0.001;
    g.fillStyle = 'rgba(20,14,8,0.55)';
    g.beginPath();
    g.moveTo(gx, gy - r); g.lineTo(gx + r * 0.8, gy + r * 0.72); g.lineTo(gx - r * 0.8, gy + r * 0.72);
    g.closePath(); g.fill();
    g.fillStyle = lit ? R.insertLit : R.insertDim;
    g.beginPath();
    g.moveTo(gx, gy - r * 0.84); g.lineTo(gx + r * 0.66, gy + r * 0.58); g.lineTo(gx - r * 0.66, gy + r * 0.58);
    g.closePath(); g.fill();
    if (lit) {
      g.fillStyle = 'rgba(255,255,255,0.75)';
      g.beginPath();
      g.moveTo(gx, gy - r * 0.84); g.lineTo(gx + r * 0.66, gy + r * 0.58); g.lineTo(gx, gy + r * 0.1);
      g.closePath(); g.fill();
    }
  }
  // Lock saucer ring.
  g.strokeStyle = R.goldLine;
  g.lineWidth = 4;
  g.beginPath(); g.arc(X(178), Y(876), X(27), 0, Math.PI * 2); g.stroke();
  // Tide gauge panel in deep brown with a gold frame.
  g.fillStyle = R.brownDeep;
  g.fillRect(X(26), Y(584), X(46), Y(402));
  g.strokeStyle = R.goldLine;
  g.lineWidth = 2;
  g.strokeRect(X(26), Y(584), X(46), Y(402));
  g.font = `800 ${Math.round(11 * k)}px "Avenir Next", "Segoe UI", system-ui, sans-serif`;
  g.fillStyle = disciplined ? DISCIPLINE_INK.brass : TIDE_INK.gold;
  g.fillText('TIDE', X(49), Y(602));
  g.fillStyle = 'rgba(255,211,107,0.32)';
  for (let i = 0; i < 10; i += 1) {
    const y = 620 + 340 - (i + 0.5) * 34;
    g.fillRect(X(35), Y(y - 2), X(28), Y(4));
  }
  // Quay planks: teal right, ember-brown left, seams in deep brown.
  g.fillStyle = R.tealWash;
  for (let i = 0; i < 4; i += 1) g.fillRect(X(560), Y(880 + i * 34), X(120), Y(24));
  g.fillStyle = pixel ? 'rgba(22,58,74,0.55)' : 'rgba(255,122,46,0.30)';
  for (let i = 0; i < 3; i += 1) g.fillRect(X(52), Y(1060 + i * 30), X(110), Y(20));
  g.fillStyle = 'rgba(26,16,8,0.40)';
  for (let i = 0; i < 5; i += 1) g.fillRect(X(56 + i * 40), Y(1100), X(3), Y(62));
  for (let i = 0; i < 4; i += 1) g.fillRect(X(490 + i * 40), Y(1100), X(3), Y(62));
  // The ferry silhouette over the arch (Cio's 100% panel): it sails
  // in as the tide nears full, dark against the liquid gold.
  if (R.ferryAlpha > 0.02) {
    g.fillStyle = R.ferryInk;
    const fx = X(360), fy = Y(398), s = k * 0.8;
    g.beginPath(); // hull
    g.moveTo(fx - 92 * s, fy);
    g.lineTo(fx + 92 * s, fy);
    g.lineTo(fx + 66 * s, fy + 30 * s);
    g.lineTo(fx - 66 * s, fy + 30 * s);
    g.closePath(); g.fill();
    g.fillRect(fx - 30 * s, fy - 34 * s, 60 * s, 34 * s); // cabin
    g.fillRect(fx - 6 * s, fy - 58 * s, 12 * s, 24 * s); // stack
    g.fillStyle = `rgba(255,211,107,${0.9 * R.ferryAlpha})`;
    g.fillRect(fx - 5 * s, fy - 26 * s, 10 * s, 12 * s); // lit cabin window
  }
}
