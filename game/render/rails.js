// Rails, the ferry-ramp ribbon, orbit channel/arch and bridge dressing.
// Split from render.js in v1.16 (mechanical move, no logic change):
// functions receive the shared renderer scope S and call siblings
// in other modules through it.

import { gateIsOpen } from '../rules.js';
import { RAMP_PATH } from '../table.js';
import { INK } from './palette.js';

export function createRails(S) {
  /** Every wall segment as a wooden rail: dark base, warm body, lit edge. */
  function drawRails(G) {
    for (const pass of [[12, INK.woodDark], [8, INK.woodMid], [2.5, 'rgba(196,152,84,0.85)']]) {
      for (const s of G.table.segments) S.strokeSeg(s, pass[1], pass[0]);
    }
  }

  /** The ferry ramp as a FILLED RIBBON (v1.12). Every stroke-built
   * version read as a glowing wire at 512 px — the v1.11 verdict named
   * it the flattest element left on the table — so the ramp is now a
   * wide steel plate: a polygon swept along RAMP_PATH (perpendicular
   * offsets, ±14 px), drawn as contact shadow, then a dark side face
   * (the same polygon shifted down-right, so a wall shows along the
   * plate's lower edge), timber posts, a two-tone deck, railed edges,
   * and a gold centre stripe while the ramp is live. Shading only:
   * the path, the scoop and every collider are untouched. */
  function drawRamp(G) {
    const P = RAMP_PATH;
    const HW = 14;
    const nrm = P.map((p, i) => {
      const a = P[Math.max(0, i - 1)];
      const b = P[Math.min(P.length - 1, i + 1)];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      return { x: -dy / len, y: dx / len };
    });
    const edge = (sgn, hw) => P.map((p, i) => ({
      x: p.x + nrm[i].x * hw * sgn,
      y: p.y + nrm[i].y * hw * sgn,
    }));
    const ribbon = (hw) => {
      const top = edge(1, hw);
      const bot = edge(-1, hw);
      S.ctx.beginPath();
      S.ctx.moveTo(top[0].x, top[0].y);
      for (const p of top.slice(1)) S.ctx.lineTo(p.x, p.y);
      for (const p of bot.reverse()) S.ctx.lineTo(p.x, p.y);
      S.ctx.closePath();
    };
    // Contact shadow: the plate floats above the surface.
    S.ctx.save();
    S.ctx.translate(7, 10);
    ribbon(HW);
    S.ctx.fillStyle = 'rgba(3,8,18,0.32)';
    S.ctx.fill();
    S.ctx.restore();
    // Side face: the plate's wall, showing along its lower edge.
    S.ctx.save();
    S.ctx.translate(4, 7);
    ribbon(HW);
    S.ctx.fillStyle = '#132239';
    S.ctx.fill();
    S.ctx.restore();
    // Timber posts grounding the plate at three points.
    for (const idx of [1, 3, 6]) {
      const p = P[idx];
      S.ctx.fillStyle = '#241806';
      S.ctx.fillRect(p.x - 2.5, p.y + 8, 5, 22);
      S.ctx.fillStyle = 'rgba(230,190,110,0.5)';
      S.ctx.fillRect(p.x - 2.5, p.y + 8, 5, 1.5);
    }
    // Deck: a darker steel border pass under a lighter inner plate.
    ribbon(HW);
    S.ctx.fillStyle = G.rampActive ? '#3a5c86' : '#2c4a6e';
    S.ctx.fill();
    ribbon(HW - 4);
    S.ctx.fillStyle = G.rampActive ? '#4a6f9e' : '#3a5c84';
    S.ctx.fill();
    // Railed edges: both lips of the plate catch the light.
    for (const sgn of [1, -1]) {
      const e = edge(sgn, HW - 1);
      S.ctx.beginPath();
      S.ctx.moveTo(e[0].x, e[0].y);
      for (const p of e.slice(1)) S.ctx.lineTo(p.x, p.y);
      S.ctx.strokeStyle = '#c49854';
      S.ctx.lineWidth = 3;
      S.ctx.lineCap = 'round';
      S.ctx.lineJoin = 'round';
      S.ctx.stroke();
    }
    // Live stripe: gold down the centre while the ramp is hot.
    if (G.rampActive) {
      S.ctx.beginPath();
      S.ctx.moveTo(P[0].x, P[0].y);
      for (const p of P.slice(1)) S.ctx.lineTo(p.x, p.y);
      S.ctx.strokeStyle = INK.gold;
      S.ctx.lineWidth = 4;
      S.ctx.lineCap = 'round';
      S.ctx.lineJoin = 'round';
      S.ctx.stroke();
    }
    S.ctx.save();
    S.ctx.translate(40, 490);
    S.ctx.rotate(-Math.PI / 2);
    S.text('FERRY RAMP', 0, 0, 11, INK.muted, 'center', 700);
    S.ctx.restore();
  }

  /** Canal wall for the left orbit (v1.11): a shaded wall band on the
   * channel side of the orbit guide (x 106, y 492..682), darkest at the
   * guide and fading across 14 px of channel floor, with a hard dark
   * line at the wall's foot — the orbit reads as a dug channel with a
   * wall, not open water beside a line. Drawn under the rails, which
   * stroke the guide itself. Shading only: no geometry changes. */
  function drawOrbitChannel() {
    // Defined channel floor (v1.12): a translucent dark deck fills the
    // lane so the orbit reads as a dug channel with a floor of its own,
    // not open water beside a line; the water motif still ghosts
    // through, so the surface measure does not suffer.
    S.ctx.fillStyle = 'rgba(9,18,34,0.38)';
    S.ctx.fillRect(89, 492, 17, 190);
    S.ctx.fillStyle = 'rgba(196,152,84,0.35)';
    S.ctx.fillRect(89, 492, 1.5, 190);
    const g = S.ctx.createLinearGradient(92, 0, 106, 0);
    g.addColorStop(0, 'rgba(6,12,24,0)');
    g.addColorStop(1, 'rgba(6,12,24,0.52)');
    S.ctx.fillStyle = g;
    S.ctx.fillRect(92, 492, 14, 190);
    S.ctx.fillStyle = 'rgba(4,8,16,0.65)';
    S.ctx.fillRect(103.5, 492, 2.5, 190);
  }

  /** Channel floor for the orbit's upper-right run (v1.13): the left
   * orbit guide gained a defined floor in v1.12, but the arch's right
   * descent — the guide line the orbit follows across the top right,
   * named the flattest line left in the v1.12 verdict — was still a
   * bare rail over open water. A translucent deck band now hugs the
   * inside of the arch from its top-right shoulder down to the
   * plunger throat, with a dark foot line and a brass lip along its
   * inner edge: the left channel's floor-and-lip treatment, bent
   * along the curve. Shading only: the arch segments and every
   * collider are untouched. Drawn before the rails, which stroke the
   * arch itself over the band's outer edge. */
  function drawOrbitArchFloor() {
    S.ctx.beginPath();
    S.ctx.arc(364, 330, 313, -1.15, 0);
    S.ctx.strokeStyle = 'rgba(9,18,34,0.38)';
    S.ctx.lineWidth = 34;
    S.ctx.stroke();
    S.ctx.beginPath();
    S.ctx.arc(364, 330, 294, -1.15, 0);
    S.ctx.strokeStyle = 'rgba(4,8,16,0.65)';
    S.ctx.lineWidth = 2.5;
    S.ctx.stroke();
    S.ctx.beginPath();
    S.ctx.arc(364, 330, 290, -1.15, 0);
    S.ctx.strokeStyle = 'rgba(196,152,84,0.35)';
    S.ctx.lineWidth = 1.5;
    S.ctx.stroke();
  }

  /** The orbit arch's upper-right rail as a FILLED BAND (v1.14).
   * The v1.13 verdict left exactly two nameable gaps; this closes
   * the closable one (the other — backdrop wrap down the table's
   * full length — is structural). The arch's right descent still
   * carried the generic rail treatment, three centred strokes
   * (12 / 8 / 2.5 px), and read as a thin linear guide floating over
   * the channel floor v1.13 laid beneath it. The band re-uses the
   * v1.12 ramp construction in arc form: concentric filled bands
   * around the arch centre (364, 330) over the floor's own angular
   * run (theta -1.15..0) — a contact shadow, a shaded wall face
   * dropping from the deck's inner lip to the channel floor, a dark
   * back rim, a two-tone wooden deck, and firm brass lips on both
   * edges. Drawn over drawRails, so the thin strokes survive only
   * outside this run. Shading only: the arch segments and every
   * collider are untouched. */
  function drawArchRailBand() {
    const CX = 364;
    const CY = 330;
    const A0 = -1.15;
    const A1 = 0;
    const band = (rIn, rOut) => {
      S.ctx.beginPath();
      S.ctx.arc(CX, CY, rOut, A0, A1);
      S.ctx.arc(CX, CY, rIn, A1, A0, true);
      S.ctx.closePath();
    };
    // Contact shadow: the built-up rail floats over the water.
    S.ctx.save();
    S.ctx.translate(5, 7);
    band(320, 338);
    S.ctx.fillStyle = 'rgba(3,8,18,0.30)';
    S.ctx.fill();
    S.ctx.restore();
    // Back rim: a dark outer edge standing against the backdrop.
    band(334, 339);
    S.ctx.fillStyle = INK.woodDark;
    S.ctx.fill();
    // Wall face: shaded from the deck's inner lip down to the
    // channel floor, darkest at its foot — the left canal wall's
    // treatment (v1.11) in radial form.
    const g = S.ctx.createRadialGradient(CX, CY, 318, CX, CY, 323.4);
    g.addColorStop(0, '#150f08');
    g.addColorStop(1, '#1d3049');
    band(318, 323.4);
    S.ctx.fillStyle = g;
    S.ctx.fill();
    // Deck: a darker wooden border under a lighter inner plate,
    // the ramp ribbon's two-tone construction along the arc.
    band(325, 334.5);
    S.ctx.fillStyle = INK.wood;
    S.ctx.fill();
    band(327.5, 332);
    S.ctx.fillStyle = INK.woodMid;
    S.ctx.fill();
    // Lips: both edges of the deck catch the light as firm bands,
    // not hairlines.
    band(333.2, 334.8);
    S.ctx.fillStyle = 'rgba(196,152,84,0.85)';
    S.ctx.fill();
    band(323.2, 325.2);
    S.ctx.fillStyle = 'rgba(196,152,84,0.95)';
    S.ctx.fill();
  }

  /** Bridge posts at the gold lane's edges (the physical bodies live in
   * table.js): brass collars with lit lamp heads. */
  function drawBridgePosts() {
    for (const y of [540, 742]) {
      for (const x of [461, 547]) {
        S.ctx.beginPath();
        S.ctx.arc(x + 3, y + 4, 9, 0, Math.PI * 2);
        S.ctx.fillStyle = 'rgba(3,8,18,0.30)';
        S.ctx.fill();
        S.ctx.beginPath();
        S.ctx.arc(x, y, 9, 0, Math.PI * 2);
        S.ctx.fillStyle = '#3a2812';
        S.ctx.fill();
        S.ctx.strokeStyle = INK.brass;
        S.ctx.lineWidth = 2;
        S.ctx.stroke();
      }
    }
  }

  /** Bridge lintels, drawn AFTER the balls so a ball in the lane passes
   * UNDER the beam: a wooden span across the corridor with a lamp head
   * at each end. */
  function drawBridgeBeams(G) {
    const open = gateIsOpen(G.rules);
    for (const y of [540, 742]) {
      S.ctx.fillStyle = INK.woodMid;
      S.ctx.fillRect(450, y - 6, 108, 12);
      S.ctx.fillStyle = 'rgba(196,152,84,0.9)';
      S.ctx.fillRect(450, y - 6, 108, 3);
      S.ctx.fillStyle = INK.woodDark;
      S.ctx.fillRect(450, y + 3, 108, 3);
      for (const x of [461, 547]) {
        if (open) {
          const halo = S.ctx.createRadialGradient(x, y, 1, x, y, 17);
          halo.addColorStop(0, 'rgba(255,210,87,0.55)');
          halo.addColorStop(1, 'rgba(255,210,87,0)');
          S.ctx.fillStyle = halo;
          S.ctx.fillRect(x - 17, y - 17, 34, 34);
        }
        const head = S.ctx.createRadialGradient(x - 1.5, y - 1.5, 1, x, y, 6);
        head.addColorStop(0, '#fff6cf');
        head.addColorStop(1, open ? INK.gold : '#cf8c22');
        S.ctx.beginPath();
        S.ctx.arc(x, y, 5.5, 0, Math.PI * 2);
        S.ctx.fillStyle = head;
        S.ctx.fill();
      }
    }
  }

  return { drawRails, drawRamp, drawOrbitChannel, drawOrbitArchFloor, drawArchRailBand, drawBridgePosts, drawBridgeBeams };
}
