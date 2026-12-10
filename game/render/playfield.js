// Harbour dressing painted on the playfield's quiet water: timber
// decks and quays, mooring bollards, rope coils, floating cargo, the
// wharf island face. Everything here is floor art — no device sits in
// these zones and nothing collides with it. The module receives the
// shared renderer scope and reaches sibling painters through it.

import {
  INK,
} from './palette.js';

export const createPlayfield = (S) => {
  const c = S.ctx;
  const TAU = Math.PI * 2;

  // Small paint verbs shared by every prop below. Each one issues the
  // same canvas calls the longhand version did, in the same order.
  function disc(x, y, r, paint) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fillStyle = paint;
    c.fill();
  }
  function ring(x, y, r, paint, width) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.strokeStyle = paint;
    c.lineWidth = width;
    c.stroke();
  }
  function box(x, y, w, h, paint) {
    c.fillStyle = paint;
    c.fillRect(x, y, w, h);
  }
  function frame(x, y, w, h, paint, width) {
    c.strokeStyle = paint;
    c.lineWidth = width;
    c.strokeRect(x, y, w, h);
  }
  function shade(x0, y0, x1, y1, stops) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    for (const [at, colour] of stops) g.addColorStop(at, colour);
    return g;
  }
  function glow(x, y, r, stops) {
    const g = c.createRadialGradient(x, y, 1, x, y, r);
    for (const [at, colour] of stops) g.addColorStop(at, colour);
    return g;
  }
  function poly(points) {
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) c.lineTo(points[i][0], points[i][1]);
    c.closePath();
  }

  /** The printed chart ring and compass medallion anchor the centre;
   * around them sit an anchor medallion, drifting cargo, a slack chain
   * and gold-lane chevrons, then the built harbour: jetty, lower dock
   * and bottom quay. */
  function drawPlayfieldArt() {
    const medallions = [
      [S.drawChartRing, 330, 890, 118],
      [S.drawCompassRose, 330, 890, 84],
      [S.drawAnchorMedallion, 465, 895, 30],
    ];
    for (const [draw, mx, my, mr] of medallions) draw(mx, my, mr);
    drawBarrel(408, 800);
    drawCrate(120, 795);
    drawChain();
    goldChevron(490, 878, 0.5);
    goldChevron(483, 942, 0.34);
    drawJetty();
    drawLowerDock();
    drawQuay();
  }

  /** One timber deck slab: wood gradient, seams running along its
   * length, a heavy dark frame and a thin lit inner edge. The jetty,
   * walkway, dock and quay bands are all built from this slab. */
  function plankBox(x, y, w, h, vertical) {
    const endX = vertical ? x + w : x;
    const endY = vertical ? y : y + h;
    box(x, y, w, h, shade(x, y, endX, endY, [[0, '#5d4423'], [1, '#3a2812']]));
    c.strokeStyle = 'rgba(16,9,2,0.6)';
    c.lineWidth = 1.6;
    c.beginPath();
    if (vertical) {
      const step = w > 40 ? 16 : 8;
      for (let sx = x + step; sx < x + w - 2; sx += step) {
        c.moveTo(sx, y + 3);
        c.lineTo(sx, y + h - 3);
      }
    } else {
      for (let sy = y + 7; sy < y + h - 2; sy += 7) {
        c.moveTo(x + 3, sy);
        c.lineTo(x + w - 3, sy);
      }
    }
    c.stroke();
    frame(x + 1.5, y + 1.5, w - 3, h - 3, '#241708', 3);
    frame(x + 4.5, y + 4.5, w - 9, h - 9, 'rgba(216,172,96,0.5)', 1.2);
  }

  /** Mooring bollard from above: cast shadow, bronze dome, brass core. */
  function bollard(x, y, r) {
    disc(x + 2, y + 3, r, 'rgba(3,8,18,0.35)');
    const dome = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r);
    dome.addColorStop(0, '#5a4630');
    dome.addColorStop(1, '#241a10');
    disc(x, y, r, dome);
    ring(x, y, r, '#120b04', 2);
    disc(x, y, r * 0.38, INK.brass);
  }

  /** Coiled rope printed flat: two heavy concentric rings. */
  function ropeCoil(x, y, r) {
    ring(x, y, r, '#54401f', r * 0.45);
    ring(x, y, r * 0.45, '#6b4c24', r * 0.34);
  }

  /** Left-centre jetty: planked deck on piles along the orbit's foot,
   * cargo waiting on top, a boat moored underneath, and a finger
   * walkway reaching toward the lock with a lit lantern at its end.
   * Solid harbour mass where plain waves used to sit. */
  function drawJetty() {
    // Walkway first: deck and boat layer over its head.
    plankBox(224, 742, 24, 94, true);
    // Piles under the deck, brass-capped.
    for (const px of [126, 176, 238]) box(px, 714, 9, 20, '#241708');
    for (const px of [126, 176, 238]) box(px, 714, 9, 3, INK.brass);
    // Moored boat riding below the deck.
    c.beginPath();
    c.moveTo(130, 720);
    c.lineTo(242, 720);
    c.lineTo(230, 740);
    c.quadraticCurveTo(186, 750, 142, 740);
    c.closePath();
    c.fillStyle = shade(0, 718, 0, 750, [[0, '#6b4c24'], [1, '#2c1e0c']]);
    c.fill();
    c.strokeStyle = '#1c1206';
    c.lineWidth = 2.5;
    c.stroke();
    c.strokeStyle = 'rgba(255,210,87,0.75)';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(130, 720);
    c.lineTo(242, 720);
    c.stroke();
    box(152, 724, 16, 4, '#8a6130');
    box(198, 724, 16, 4, '#8a6130');
    box(146, 756, 44, 2.5, 'rgba(245,234,210,0.13)');
    box(196, 756, 30, 2.5, 'rgba(245,234,210,0.13)');
    // Deck with cargo and bollards.
    plankBox(120, 696, 132, 18, false);
    drawCrate(146, 687, 9);
    drawBarrel(205, 677);
    bollard(132, 705, 5);
    bollard(240, 705, 5);
    // Lantern at the walkway's end.
    box(234.5, 836, 3, 10, '#241708');
    box(220, 834, 32, 32, glow(236, 850, 16, [[0, 'rgba(255,210,87,0.45)'], [1, 'rgba(255,210,87,0)']]));
    const head = c.createRadialGradient(234.5, 848.5, 0.5, 236, 850, 5.5);
    head.addColorStop(0, '#fff6cf');
    head.addColorStop(1, INK.gold);
    disc(236, 850, 5, head);
    // Net platform toward the buoys, pontoon under the hull, and a
    // timber raft between boat and lock: worked harbour, not water.
    plankBox(254, 678, 44, 52, true);
    ropeCoil(276, 664, 9);
    bollard(276, 704, 7);
    plankBox(118, 820, 74, 16, false);
    bollard(130, 828, 4);
    bollard(180, 828, 4);
    plankBox(156, 786, 84, 15, false);
    bollard(168, 793, 4);
    bollard(228, 793, 4);
    ropeCoil(200, 764, 10);
  }

  /** Lower-right loading dock below the wharf island. */
  function drawLowerDock() {
    plankBox(566, 796, 80, 138, true);
    for (const [bx, by] of [[584, 820], [628, 820], [584, 908], [628, 908]]) bollard(bx, by, 8);
    ropeCoil(606, 864, 12);
  }

  /** Bottom quay: two timber bands fill the dead corners outside the
   * slingshots while the centre drain gap stays open. */
  function drawQuay() {
    plankBox(40, 1100, 206, 62, false);
    plankBox(474, 1100, 172, 62, false);
    for (const px of [72, 132, 192, 512, 572, 624]) bollard(px, 1138, 9);
    ropeCoil(80, 948, 11);
    bollard(114, 974, 7);
    bollard(620, 948, 7);
    // Crates staged in the drain margins below the bottom guides.
    drawCrate(64, 1072, 13);
    drawCrate(632, 1072, 13);
  }

  /** Wooden deck plates fill each T-I-D-E corridor between the divider
   * posts, carrying the lane lens on top, so the upper lane band reads
   * as built decking rather than open water between posts. */
  function drawLaneDecks() {
    const corridors = [[44, 134], [146, 226], [238, 318], [330, 410]];
    for (const [x0, x1] of corridors) {
      // Raised plate: contact shadow first, offset down-right.
      const deckShadow = [x0 + 5, 437, x1 - x0, 84, 7];
      S.rrect(...deckShadow);
      c.fillStyle = 'rgba(3,8,18,0.35)';
      c.fill();
      const deckFace = [x0, 430, x1 - x0, 84, 7];
      S.rrect(...deckFace);
      c.fillStyle = shade(x0, 430, x0, 514, [[0, '#503d1e'], [1, '#33260f']]);
      c.fill();
      c.strokeStyle = '#1c1206';
      c.lineWidth = 2.5;
      c.stroke();
      c.strokeStyle = 'rgba(14,8,2,0.55)';
      c.lineWidth = 1.6;
      c.beginPath();
      for (let sy = 451; sy < 514; sy += 21) {
        c.moveTo(x0 + 5, sy);
        c.lineTo(x1 - 5, sy);
      }
      c.stroke();
      for (const [sx, sy] of [[x0 + 8, 438], [x1 - 8, 438], [x0 + 8, 506], [x1 - 8, 506]]) {
        disc(sx, sy, 2.1, '#c79c46');
      }
      // Bevel: lit top and left edges, shaded bottom edge.
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x0 + 5, 432);
      c.lineTo(x1 - 5, 432);
      c.moveTo(x0 + 2, 435);
      c.lineTo(x0 + 2, 509);
      c.strokeStyle = 'rgba(255,220,140,0.50)';
      c.stroke();
      c.beginPath();
      c.moveTo(x0 + 5, 512);
      c.lineTo(x1 - 5, 512);
      c.strokeStyle = 'rgba(0,0,0,0.45)';
      c.stroke();
    }
  }

  /** Floating barrel: staved body, iron hoops, lighter lid ellipse. */
  function drawBarrel(cx, cy) {
    c.fillStyle = 'rgba(3,8,18,0.35)';
    c.beginPath();
    c.ellipse(cx + 3, cy + 16, 17, 6, 0, 0, TAU);
    c.fill();
    c.beginPath();
    c.ellipse(cx, cy, 16, 19, 0, 0, TAU);
    c.fillStyle = shade(cx - 16, 0, cx + 16, 0, [[0, '#4a3418'], [0.5, '#8a6130'], [1, '#3d2a10']]);
    c.fill();
    c.save();
    c.clip();
    // Iron hoops with a lit top edge, then the stave seams.
    for (const hy of [cy - 10, cy + 5]) box(cx - 16, hy, 32, 5, '#20262e');
    for (const hy of [cy - 10, cy + 5]) box(cx - 16, hy, 32, 1.6, 'rgba(220,230,240,0.35)');
    c.strokeStyle = 'rgba(0,0,0,0.35)';
    c.lineWidth = 1.5;
    for (const lx of [-8, 0, 8]) {
      c.beginPath();
      c.moveTo(cx + lx, cy - 19);
      c.lineTo(cx + lx, cy + 19);
      c.stroke();
    }
    c.restore();
    // Lid, then the heavy outline that seats the barrel on the water.
    c.beginPath();
    c.ellipse(cx, cy - 15, 12.5, 4.6, 0, 0, TAU);
    c.fillStyle = '#9c713a';
    c.fill();
    c.strokeStyle = 'rgba(28,18,6,0.8)';
    c.lineWidth = 1.5;
    c.stroke();
    c.beginPath();
    c.ellipse(cx, cy, 16, 19, 0, 0, TAU);
    c.strokeStyle = '#1c1206';
    c.lineWidth = 2.5;
    c.stroke();
  }

  /** Floating cargo crate: solid panel, cross-brace, thick frame beams
   * with a lit inner edge, corner bolts. A heavy object, not an outline. */
  function drawCrate(cx, cy, s = 19) {
    box(cx - s + 3, cy + s - 2, s * 2, 7, 'rgba(3,8,18,0.4)');
    box(cx - s, cy - s, s * 2, s * 2,
      shade(cx - s, cy - s, cx + s, cy + s, [[0, '#77572c'], [1, '#4a3418']]));
    c.beginPath();
    c.moveTo(cx - s + 4, cy - s + 4);
    c.lineTo(cx + s - 4, cy + s - 4);
    c.moveTo(cx + s - 4, cy - s + 4);
    c.lineTo(cx - s + 4, cy + s - 4);
    c.strokeStyle = 'rgba(30,20,8,0.55)';
    c.lineWidth = 4;
    c.stroke();
    frame(cx - s + 3, cy - s + 3, s * 2 - 6, s * 2 - 6, '#241708', 6);
    frame(cx - s + 6.5, cy - s + 6.5, s * 2 - 13, s * 2 - 13, 'rgba(216,172,96,0.85)', 1.8);
    for (const [bx, by] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      disc(cx + bx * (s - 6), cy + by * (s - 6), 2.2, '#14100a');
    }
  }

  /** Slack anchor chain: seven links along a quadratic arc from the
   * barrel toward the medallion. */
  function drawChain() {
    const from = { x: 414, y: 814 };
    const bend = { x: 446, y: 830 };
    const upto = { x: 450, y: 872 };
    for (let i = 0; i <= 6; i += 1) {
      const t = i / 6;
      const u = 1 - t;
      const x = u * u * from.x + 2 * u * t * bend.x + t * t * upto.x;
      const y = u * u * from.y + 2 * u * t * bend.y + t * t * upto.y;
      ring(x, y, 3.4, 'rgba(190,160,100,0.55)', 2);
    }
  }

  function goldChevron(cx, cy, alpha) {
    c.beginPath();
    c.moveTo(cx - 15, cy - 8);
    c.lineTo(cx, cy + 6);
    c.lineTo(cx + 15, cy - 8);
    c.strokeStyle = `rgba(255,210,87,${alpha})`;
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.stroke();
  }

  /** Wharf island face: planked diamond deck with a warehouse block,
   * cargo clipped inside the silhouette, lamps at the apex, and a
   * bevel that lifts the massif off the field. Its wooden rim is
   * painted by the rails module. */
  function drawIslandFace() {
    const diamond = [[603, 596], [647, 686], [603, 776], [559, 686]];
    // Contact shadow grounds the massif, offset down-right.
    poly([[610, 605], [654, 695], [610, 785], [566, 695]]);
    c.fillStyle = 'rgba(3,8,18,0.32)';
    c.fill();
    // Planked deck clipped to the diamond.
    c.save();
    poly(diamond);
    c.clip();
    box(559, 596, 88, 180, shade(559, 596, 647, 776, [[0, '#5d4423'], [1, '#3a2812']]));
    c.strokeStyle = 'rgba(16,9,2,0.55)';
    c.lineWidth = 2;
    c.beginPath();
    for (let sx = 575; sx < 647; sx += 16) {
      c.moveTo(sx, 596);
      c.lineTo(sx, 776);
    }
    c.stroke();
    c.restore();
    // Cool wash over the deck so it sits in the harbour light.
    poly(diamond);
    c.fillStyle = shade(559, 596, 647, 776,
      [[0, 'rgba(27,44,76,0.25)'], [1, 'rgba(10,20,40,0.25)']]);
    c.fill();
    // Warehouse block at the island's heart, windows lit.
    box(584, 676, 38, 26, '#0a0806');
    poly([[580, 676], [603, 660], [626, 676]]);
    c.fill();
    box(594, 684, 5, 6, 'rgba(245,234,210,0.85)');
    box(606, 684, 5, 6, 'rgba(245,234,210,0.85)');
    // Cargo loaded inside the silhouette.
    c.save();
    poly(diamond);
    c.clip();
    drawCrate(588, 732, 13);
    drawBarrel(620, 718);
    drawCrate(606, 758, 9);
    ring(603, 638, 10, '#54401f', 5);
    c.restore();
    // Lamp hung from the apex, then the apex lamp itself.
    c.strokeStyle = '#241708';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(603, 600);
    c.lineTo(603, 618);
    c.stroke();
    box(588, 609, 30, 30, glow(603, 624, 15, [[0, 'rgba(255,210,87,0.5)'], [1, 'rgba(255,210,87,0)']]));
    disc(603, 624, 4, INK.gold);
    disc(603, 596, 4.5, INK.gold);
    const targetsLabel = 'WHARF TARGETS';
    S.text(targetsLabel, 603, 806, 10, INK.muted, 'center', 700);
    // Mooring rock face beside the island.
    poly([[75, 778], [97, 800], [75, 822], [53, 800]]);
    c.fillStyle = shade(53, 778, 97, 822, [[0, '#1b2c4c'], [1, '#120d08']]);
    c.fill();
    disc(75, 778, 3, INK.gold);
    // Bevel: light on the upper-left slope, shade on the lower-right.
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(562, 683);
    c.lineTo(601, 600);
    c.strokeStyle = 'rgba(255,220,140,0.45)';
    c.lineWidth = 2.5;
    c.stroke();
    c.beginPath();
    c.moveTo(644, 689);
    c.lineTo(605, 772);
    c.strokeStyle = 'rgba(0,0,0,0.40)';
    c.lineWidth = 2.5;
    c.stroke();
  }

  const api = {
    drawPlayfieldArt, plankBox, bollard, ropeCoil, drawJetty,
    drawLowerDock, drawQuay, drawLaneDecks, drawBarrel, drawCrate,
    drawChain, goldChevron, drawIslandFace,
  };
  return api;
};
