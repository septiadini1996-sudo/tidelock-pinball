// Playfield dressing: jetty/dock/quay carpentry, medallions, cargo props, island face.
// Split from render.js in v1.16 (mechanical move, no logic change):
// functions receive the shared renderer scope S and call siblings
// in other modules through it.

import { INK } from './palette.js';

export function createPlayfield(S) {
  /** Playfield print and dressing for the quiet zones: a bold printed
   * chart ring under the glass with the compass medallion at its centre
   * (v1.6: the central graphic mass the critics asked for), an anchor
   * medallion, floating cargo (barrel, crate), a slack anchor chain and
   * gold-lane guide chevrons. Pure decoration — no device lives in these
   * zones and nothing here collides. */
  function drawPlayfieldArt() {
    S.drawChartRing(330, 890, 118);
    S.drawCompassRose(330, 890, 84);
    S.drawAnchorMedallion(465, 895, 30);
    drawBarrel(408, 800);
    drawCrate(120, 795);
    drawChain();
    goldChevron(490, 878, 0.5);
    goldChevron(483, 942, 0.34);
    drawJetty();
    drawLowerDock();
    drawQuay();
  }

  /** A planked timber box: wood gradient, seam lines along its length,
   * a dark frame beam and a lit inner edge. Shared by the jetty, the
   * finger walkway, the lower dock and the bottom quay bands (v1.5). */
  function plankBox(x, y, w, h, vertical) {
    const g = S.ctx.createLinearGradient(x, y, vertical ? x + w : x, vertical ? y : y + h);
    g.addColorStop(0, '#5d4423');
    g.addColorStop(1, '#3a2812');
    S.ctx.fillStyle = g;
    S.ctx.fillRect(x, y, w, h);
    S.ctx.strokeStyle = 'rgba(16,9,2,0.6)';
    S.ctx.lineWidth = 1.6;
    S.ctx.beginPath();
    if (vertical) {
      const step = w > 40 ? 16 : 8;
      for (let sx = x + step; sx < x + w - 2; sx += step) {
        S.ctx.moveTo(sx, y + 3);
        S.ctx.lineTo(sx, y + h - 3);
      }
    } else {
      for (let sy = y + 7; sy < y + h - 2; sy += 7) {
        S.ctx.moveTo(x + 3, sy);
        S.ctx.lineTo(x + w - 3, sy);
      }
    }
    S.ctx.stroke();
    S.ctx.strokeStyle = '#241708';
    S.ctx.lineWidth = 3;
    S.ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
    S.ctx.strokeStyle = 'rgba(216,172,96,0.5)';
    S.ctx.lineWidth = 1.2;
    S.ctx.strokeRect(x + 4.5, y + 4.5, w - 9, h - 9);
  }

  /** A mooring bollard seen from above: warm bronze disc, brass core. */
  function bollard(x, y, r) {
    S.ctx.beginPath();
    S.ctx.arc(x + 2, y + 3, r, 0, Math.PI * 2);
    S.ctx.fillStyle = 'rgba(3,8,18,0.35)';
    S.ctx.fill();
    const g = S.ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r);
    g.addColorStop(0, '#5a4630');
    g.addColorStop(1, '#241a10');
    S.ctx.beginPath();
    S.ctx.arc(x, y, r, 0, Math.PI * 2);
    S.ctx.fillStyle = g;
    S.ctx.fill();
    S.ctx.strokeStyle = '#120b04';
    S.ctx.lineWidth = 2;
    S.ctx.stroke();
    S.ctx.beginPath();
    S.ctx.arc(x, y, r * 0.38, 0, Math.PI * 2);
    S.ctx.fillStyle = INK.brass;
    S.ctx.fill();
  }

  /** A flat coiled rope printed on the field: two heavy concentric rings. */
  function ropeCoil(x, y, r) {
    S.ctx.beginPath();
    S.ctx.arc(x, y, r, 0, Math.PI * 2);
    S.ctx.strokeStyle = '#54401f';
    S.ctx.lineWidth = r * 0.45;
    S.ctx.stroke();
    S.ctx.beginPath();
    S.ctx.arc(x, y, r * 0.45, 0, Math.PI * 2);
    S.ctx.strokeStyle = '#6b4c24';
    S.ctx.lineWidth = r * 0.34;
    S.ctx.stroke();
  }

  /** The left-centre jetty (v1.5): a planked deck on piles along the
   * orbit's foot, cargo waiting on it, a boat moored beneath, and a
   * finger walkway reaching down toward the lock with a lit lantern at
   * its end — solid harbour mass where the critic found plain waves
   * around the LOCK and below the BEACON. Floor art: nothing collides. */
  function drawJetty() {
    // Finger walkway first (the deck and boat layer over its head).
    plankBox(224, 742, 24, 94, true);
    // Piles under the deck.
    S.ctx.fillStyle = '#241708';
    for (const px of [126, 176, 238]) S.ctx.fillRect(px, 714, 9, 20);
    S.ctx.fillStyle = INK.brass;
    for (const px of [126, 176, 238]) S.ctx.fillRect(px, 714, 9, 3);
    // The moored boat, riding below the deck.
    const hg = S.ctx.createLinearGradient(0, 718, 0, 750);
    hg.addColorStop(0, '#6b4c24');
    hg.addColorStop(1, '#2c1e0c');
    S.ctx.beginPath();
    S.ctx.moveTo(130, 720);
    S.ctx.lineTo(242, 720);
    S.ctx.lineTo(230, 740);
    S.ctx.quadraticCurveTo(186, 750, 142, 740);
    S.ctx.closePath();
    S.ctx.fillStyle = hg;
    S.ctx.fill();
    S.ctx.strokeStyle = '#1c1206';
    S.ctx.lineWidth = 2.5;
    S.ctx.stroke();
    S.ctx.strokeStyle = 'rgba(255,210,87,0.75)';
    S.ctx.lineWidth = 2.5;
    S.ctx.beginPath();
    S.ctx.moveTo(130, 720);
    S.ctx.lineTo(242, 720);
    S.ctx.stroke();
    S.ctx.fillStyle = '#8a6130';
    S.ctx.fillRect(152, 724, 16, 4);
    S.ctx.fillRect(198, 724, 16, 4);
    S.ctx.fillStyle = 'rgba(245,234,210,0.13)';
    S.ctx.fillRect(146, 756, 44, 2.5);
    S.ctx.fillRect(196, 756, 30, 2.5);
    // The deck itself, with cargo and bollards on top.
    plankBox(120, 696, 132, 18, false);
    drawCrate(146, 687, 9);
    drawBarrel(205, 677);
    bollard(132, 705, 5);
    bollard(240, 705, 5);
    // Lantern at the walkway's end: pole plus a lit lamp head.
    S.ctx.fillStyle = '#241708';
    S.ctx.fillRect(234.5, 836, 3, 10);
    const halo = S.ctx.createRadialGradient(236, 850, 1, 236, 850, 16);
    halo.addColorStop(0, 'rgba(255,210,87,0.45)');
    halo.addColorStop(1, 'rgba(255,210,87,0)');
    S.ctx.fillStyle = halo;
    S.ctx.fillRect(220, 834, 32, 32);
    const head = S.ctx.createRadialGradient(234.5, 848.5, 0.5, 236, 850, 5.5);
    head.addColorStop(0, '#fff6cf');
    head.addColorStop(1, INK.gold);
    S.ctx.beginPath();
    S.ctx.arc(236, 850, 5, 0, Math.PI * 2);
    S.ctx.fillStyle = head;
    S.ctx.fill();
    // A net platform reaching toward the buoys, and a pontoon below the
    // boat — the patch right of the walkway and under the hull is worked
    // harbour too, not plain water.
    plankBox(254, 678, 44, 52, true);
    ropeCoil(276, 664, 9);
    bollard(276, 704, 7);
    plankBox(118, 820, 74, 16, false);
    bollard(130, 828, 4);
    bollard(180, 828, 4);
    // A timber raft with a rope coil, moored between the boat and the
    // lock, under the beacon's sweep.
    plankBox(156, 786, 84, 15, false);
    bollard(168, 793, 4);
    bollard(228, 793, 4);
    ropeCoil(200, 764, 10);
  }

  /** The lower-right dock (v1.5): a planked loading platform below the
   * wharf island with bollards and a rope coil — solid mass in the
   * patch the critic flagged under the wharf. Floor art only. */
  function drawLowerDock() {
    plankBox(566, 796, 80, 138, true);
    bollard(584, 820, 8);
    bollard(628, 820, 8);
    bollard(584, 908, 8);
    bollard(628, 908, 8);
    ropeCoil(606, 864, 12);
  }

  /** The bottom quay (v1.5): two timber bands with pile bollards fill
   * the dead bottom corners outside the slingshots, leaving the centre
   * drain gap open; two flat details dress the corners above them. */
  function drawQuay() {
    plankBox(40, 1100, 206, 62, false);
    plankBox(474, 1100, 172, 62, false);
    for (const px of [72, 132, 192, 512, 572, 624]) bollard(px, 1138, 9);
    ropeCoil(80, 948, 11);
    bollard(114, 974, 7);
    bollard(620, 948, 7);
    // Crates staged in the dead corners outside the slingshots, below
    // the bottom guides in the drain margins.
    drawCrate(64, 1072, 13);
    drawCrate(632, 1072, 13);
  }

  /** Rollover-lane deck plates (v1.5): a planked wooden plate fills each
   * T-I-D-E corridor between the divider posts, framed by the divider
   * rails and carrying the lane lens on top — the upper lane band reads
   * as built decking, not open water between posts. */
  function drawLaneDecks() {
    for (const [x0, x1] of [[44, 134], [146, 226], [238, 318], [330, 410]]) {
      // Contact shadow (v1.7): the plate sits raised off the surface.
      S.rrect(x0 + 5, 437, x1 - x0, 84, 7);
      S.ctx.fillStyle = 'rgba(3,8,18,0.35)';
      S.ctx.fill();
      const g = S.ctx.createLinearGradient(x0, 430, x0, 514);
      g.addColorStop(0, '#503d1e');
      g.addColorStop(1, '#33260f');
      S.rrect(x0, 430, x1 - x0, 84, 7);
      S.ctx.fillStyle = g;
      S.ctx.fill();
      S.ctx.strokeStyle = '#1c1206';
      S.ctx.lineWidth = 2.5;
      S.ctx.stroke();
      S.ctx.strokeStyle = 'rgba(14,8,2,0.55)';
      S.ctx.lineWidth = 1.6;
      S.ctx.beginPath();
      for (let sy = 451; sy < 514; sy += 21) {
        S.ctx.moveTo(x0 + 5, sy);
        S.ctx.lineTo(x1 - 5, sy);
      }
      S.ctx.stroke();
      S.ctx.fillStyle = '#c79c46';
      for (const [sx, sy] of [[x0 + 8, 438], [x1 - 8, 438], [x0 + 8, 506], [x1 - 8, 506]]) {
        S.ctx.beginPath();
        S.ctx.arc(sx, sy, 2.1, 0, Math.PI * 2);
        S.ctx.fill();
      }
      // Bevel (v1.7): lit top and left edges, shaded bottom edge.
      S.ctx.lineWidth = 2;
      S.ctx.beginPath();
      S.ctx.moveTo(x0 + 5, 432);
      S.ctx.lineTo(x1 - 5, 432);
      S.ctx.moveTo(x0 + 2, 435);
      S.ctx.lineTo(x0 + 2, 509);
      S.ctx.strokeStyle = 'rgba(255,220,140,0.50)';
      S.ctx.stroke();
      S.ctx.beginPath();
      S.ctx.moveTo(x0 + 5, 512);
      S.ctx.lineTo(x1 - 5, 512);
      S.ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      S.ctx.stroke();
    }
  }

  /** A floating barrel: staved wooden body, dark hoops, soft shadow. */
  function drawBarrel(cx, cy) {
    S.ctx.fillStyle = 'rgba(3,8,18,0.35)';
    S.ctx.beginPath();
    S.ctx.ellipse(cx + 3, cy + 16, 17, 6, 0, 0, Math.PI * 2);
    S.ctx.fill();
    const g = S.ctx.createLinearGradient(cx - 16, 0, cx + 16, 0);
    g.addColorStop(0, '#4a3418');
    g.addColorStop(0.5, '#8a6130');
    g.addColorStop(1, '#3d2a10');
    S.ctx.beginPath();
    S.ctx.ellipse(cx, cy, 16, 19, 0, 0, Math.PI * 2);
    S.ctx.fillStyle = g;
    S.ctx.fill();
    S.ctx.save();
    S.ctx.clip();
    // Solid iron hoops with a lit top edge.
    S.ctx.fillStyle = '#20262e';
    S.ctx.fillRect(cx - 16, cy - 10, 32, 5);
    S.ctx.fillRect(cx - 16, cy + 5, 32, 5);
    S.ctx.fillStyle = 'rgba(220,230,240,0.35)';
    S.ctx.fillRect(cx - 16, cy - 10, 32, 1.6);
    S.ctx.fillRect(cx - 16, cy + 5, 32, 1.6);
    S.ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    S.ctx.lineWidth = 1.5;
    for (const lx of [-8, 0, 8]) {
      S.ctx.beginPath();
      S.ctx.moveTo(cx + lx, cy - 19);
      S.ctx.lineTo(cx + lx, cy + 19);
      S.ctx.stroke();
    }
    S.ctx.restore();
    // Top face: a lighter lid ellipse so the barrel reads as a 3D solid.
    S.ctx.beginPath();
    S.ctx.ellipse(cx, cy - 15, 12.5, 4.6, 0, 0, Math.PI * 2);
    S.ctx.fillStyle = '#9c713a';
    S.ctx.fill();
    S.ctx.strokeStyle = 'rgba(28,18,6,0.8)';
    S.ctx.lineWidth = 1.5;
    S.ctx.stroke();
    S.ctx.beginPath();
    S.ctx.ellipse(cx, cy, 16, 19, 0, 0, Math.PI * 2);
    S.ctx.strokeStyle = '#1c1206';
    S.ctx.lineWidth = 2.5;
    S.ctx.stroke();
  }

  /** A floating cargo crate: solid panel, thick dark frame beams,
   * cross-brace and corner bolts — a heavy object, not an outline. */
  function drawCrate(cx, cy, s = 19) {
    S.ctx.fillStyle = 'rgba(3,8,18,0.4)';
    S.ctx.fillRect(cx - s + 3, cy + s - 2, s * 2, 7);
    const g = S.ctx.createLinearGradient(cx - s, cy - s, cx + s, cy + s);
    g.addColorStop(0, '#77572c');
    g.addColorStop(1, '#4a3418');
    S.ctx.fillStyle = g;
    S.ctx.fillRect(cx - s, cy - s, s * 2, s * 2);
    // Cross-brace in a darker solid tone.
    S.ctx.beginPath();
    S.ctx.moveTo(cx - s + 4, cy - s + 4);
    S.ctx.lineTo(cx + s - 4, cy + s - 4);
    S.ctx.moveTo(cx + s - 4, cy - s + 4);
    S.ctx.lineTo(cx - s + 4, cy + s - 4);
    S.ctx.strokeStyle = 'rgba(30,20,8,0.55)';
    S.ctx.lineWidth = 4;
    S.ctx.stroke();
    // Thick frame beams with a lit inner edge.
    S.ctx.strokeStyle = '#241708';
    S.ctx.lineWidth = 6;
    S.ctx.strokeRect(cx - s + 3, cy - s + 3, s * 2 - 6, s * 2 - 6);
    S.ctx.strokeStyle = 'rgba(216,172,96,0.85)';
    S.ctx.lineWidth = 1.8;
    S.ctx.strokeRect(cx - s + 6.5, cy - s + 6.5, s * 2 - 13, s * 2 - 13);
    // Corner bolts.
    S.ctx.fillStyle = '#14100a';
    for (const [bx, by] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      S.ctx.beginPath();
      S.ctx.arc(cx + bx * (s - 6), cy + by * (s - 6), 2.2, 0, Math.PI * 2);
      S.ctx.fill();
    }
  }

  /** A slack anchor chain arcing from the barrel to the medallion. */
  function drawChain() {
    const p0 = { x: 414, y: 814 };
    const p1 = { x: 446, y: 830 };
    const p2 = { x: 450, y: 872 };
    S.ctx.strokeStyle = 'rgba(190,160,100,0.55)';
    S.ctx.lineWidth = 2;
    for (let i = 0; i <= 6; i += 1) {
      const t = i / 6;
      const x = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x;
      const y = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y;
      S.ctx.beginPath();
      S.ctx.arc(x, y, 3.4, 0, Math.PI * 2);
      S.ctx.stroke();
    }
  }

  function goldChevron(cx, cy, alpha) {
    S.ctx.beginPath();
    S.ctx.moveTo(cx - 15, cy - 8);
    S.ctx.lineTo(cx, cy + 6);
    S.ctx.lineTo(cx + 15, cy - 8);
    S.ctx.strokeStyle = `rgba(255,210,87,${alpha})`;
    S.ctx.lineWidth = 4;
    S.ctx.lineCap = 'round';
    S.ctx.stroke();
  }

  /** The wharf island's filled face (its wooden rim comes from drawRails):
   * a deep navy mass with a warehouse silhouette and a lit apex lamp, so
   * the right-centre field reads as a built wharf, not water. */
  function drawIslandFace() {
    // Contact shadow (v1.7): the whole massif is grounded on the field
    // before its deck is painted — the diamond silhouette, offset
    // down-right under one consistent light (from upper-left).
    S.ctx.beginPath();
    S.ctx.moveTo(610, 605);
    S.ctx.lineTo(654, 695);
    S.ctx.lineTo(610, 785);
    S.ctx.lineTo(566, 695);
    S.ctx.closePath();
    S.ctx.fillStyle = 'rgba(3,8,18,0.32)';
    S.ctx.fill();
    // The wharf deck (v1.5): planked timber fills the diamond, so the
    // island reads as a built wooden wharf the cargo sits on — not a
    // dark field inside a rim.
    S.ctx.save();
    S.ctx.beginPath();
    S.ctx.moveTo(603, 596);
    S.ctx.lineTo(647, 686);
    S.ctx.lineTo(603, 776);
    S.ctx.lineTo(559, 686);
    S.ctx.closePath();
    S.ctx.clip();
    const dg = S.ctx.createLinearGradient(559, 596, 647, 776);
    dg.addColorStop(0, '#5d4423');
    dg.addColorStop(1, '#3a2812');
    S.ctx.fillStyle = dg;
    S.ctx.fillRect(559, 596, 88, 180);
    S.ctx.strokeStyle = 'rgba(16,9,2,0.55)';
    S.ctx.lineWidth = 2;
    S.ctx.beginPath();
    for (let sx = 575; sx < 647; sx += 16) {
      S.ctx.moveTo(sx, 596);
      S.ctx.lineTo(sx, 776);
    }
    S.ctx.stroke();
    S.ctx.restore();
    S.ctx.beginPath();
    S.ctx.moveTo(603, 596);
    S.ctx.lineTo(647, 686);
    S.ctx.lineTo(603, 776);
    S.ctx.lineTo(559, 686);
    S.ctx.closePath();
    const g = S.ctx.createLinearGradient(559, 596, 647, 776);
    g.addColorStop(0, 'rgba(27,44,76,0.25)');
    g.addColorStop(1, 'rgba(10,20,40,0.25)');
    S.ctx.fillStyle = g;
    S.ctx.fill();
    // Warehouse block at the island's heart.
    S.ctx.fillStyle = '#060b14';
    S.ctx.fillRect(584, 676, 38, 26);
    S.ctx.beginPath();
    S.ctx.moveTo(580, 676);
    S.ctx.lineTo(603, 660);
    S.ctx.lineTo(626, 676);
    S.ctx.closePath();
    S.ctx.fill();
    S.ctx.fillStyle = 'rgba(245,234,210,0.85)';
    S.ctx.fillRect(594, 684, 5, 6);
    S.ctx.fillRect(606, 684, 5, 6);
    // Cargo filling the island's interior (v1.5), clipped to the diamond
    // so the stacks sit INSIDE the wharf: a crate and a barrel low in the
    // hull, a rope coil toward the apex — the interior is loaded, not a
    // dark field behind a wireframe rim.
    S.ctx.save();
    S.ctx.beginPath();
    S.ctx.moveTo(603, 596);
    S.ctx.lineTo(647, 686);
    S.ctx.lineTo(603, 776);
    S.ctx.lineTo(559, 686);
    S.ctx.closePath();
    S.ctx.clip();
    drawCrate(588, 732, 13);
    drawBarrel(620, 718);
    drawCrate(606, 758, 9);
    S.ctx.beginPath();
    S.ctx.arc(603, 638, 10, 0, Math.PI * 2);
    S.ctx.strokeStyle = '#54401f';
    S.ctx.lineWidth = 5;
    S.ctx.stroke();
    S.ctx.restore();
    // A lamp hung from the apex into the island's heart.
    S.ctx.strokeStyle = '#241708';
    S.ctx.lineWidth = 2;
    S.ctx.beginPath();
    S.ctx.moveTo(603, 600);
    S.ctx.lineTo(603, 618);
    S.ctx.stroke();
    const lampHalo = S.ctx.createRadialGradient(603, 624, 1, 603, 624, 15);
    lampHalo.addColorStop(0, 'rgba(255,210,87,0.5)');
    lampHalo.addColorStop(1, 'rgba(255,210,87,0)');
    S.ctx.fillStyle = lampHalo;
    S.ctx.fillRect(588, 609, 30, 30);
    S.ctx.beginPath();
    S.ctx.arc(603, 624, 4, 0, Math.PI * 2);
    S.ctx.fillStyle = INK.gold;
    S.ctx.fill();
    // Apex lamp.
    S.ctx.beginPath();
    S.ctx.arc(603, 596, 4.5, 0, Math.PI * 2);
    S.ctx.fillStyle = INK.gold;
    S.ctx.fill();
    S.text('WHARF TARGETS', 603, 806, 10, INK.muted, 'center', 700);
    // Mooring rock face (its rim comes from drawRails).
    S.ctx.beginPath();
    S.ctx.moveTo(75, 778);
    S.ctx.lineTo(97, 800);
    S.ctx.lineTo(75, 822);
    S.ctx.lineTo(53, 800);
    S.ctx.closePath();
    const rg = S.ctx.createLinearGradient(53, 778, 97, 822);
    rg.addColorStop(0, '#1b2c4c');
    rg.addColorStop(1, '#0a1428');
    S.ctx.fillStyle = rg;
    S.ctx.fill();
    S.ctx.beginPath();
    S.ctx.arc(75, 778, 3, 0, Math.PI * 2);
    S.ctx.fillStyle = INK.gold;
    S.ctx.fill();
    // Bevel (v1.7): light catches the island's upper-left slope; the
    // lower-right slope falls into shade — the massif reads raised.
    S.ctx.lineCap = 'round';
    S.ctx.beginPath();
    S.ctx.moveTo(562, 683);
    S.ctx.lineTo(601, 600);
    S.ctx.strokeStyle = 'rgba(255,220,140,0.45)';
    S.ctx.lineWidth = 2.5;
    S.ctx.stroke();
    S.ctx.beginPath();
    S.ctx.moveTo(644, 689);
    S.ctx.lineTo(605, 772);
    S.ctx.strokeStyle = 'rgba(0,0,0,0.40)';
    S.ctx.lineWidth = 2.5;
    S.ctx.stroke();
  }

  return { drawPlayfieldArt, plankBox, bollard, ropeCoil, drawJetty, drawLowerDock, drawQuay, drawLaneDecks, drawBarrel, drawCrate, drawChain, goldChevron, drawIslandFace };
}
