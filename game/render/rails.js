// Built structure over the water: wooden wall rails, the ferry ramp
// as a filled steel ribbon on timber posts, the orbit channel floor
// and its arched rail band, and the two bridges crossing the gold
// lane — posts under the ball's path, lintels over it. Shading only;
// every collider lives in the table definition, untouched here.

import { gateIsOpen } from '../rules.js';
import {
  RAMP_PATH,
} from '../table.js';
import {
  INK,
} from './palette.js';

export const createRails = (S) => {
  const c = S.ctx;

  function disc(x, y, r, paint) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = paint;
    c.fill();
  }
  function rect(x, y, w, h, paint) {
    c.fillStyle = paint;
    c.fillRect(x, y, w, h);
  }

  /** Every wall segment stroked as a wooden rail in three passes:
   * dark base, warm body, lit edge. */
  function drawRails(G) {
    const passes = [[12, INK.woodDark], [8, INK.woodMid], [2.5, 'rgba(196,152,84,0.85)']];
    for (const [width, paint] of passes) {
      for (const s of G.table.segments) S.strokeSeg(s, paint, width);
    }
  }

  /** Ferry ramp as a wide steel plate swept along its path: contact
   * shadow, shaded side face along the lower edge, timber posts, a
   * two-tone deck with railed lips, and a gold centre stripe while
   * the ramp is live. */
  function drawRamp(G) {
    const P = RAMP_PATH;
    const HW = 14;
    // Unit normals along the path, from each point's neighbours.
    const normals = P.map((p, i) => {
      const a = P[Math.max(0, i - 1)];
      const b = P[Math.min(P.length - 1, i + 1)];
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      return { x: -(b.y - a.y) / len, y: (b.x - a.x) / len };
    });
    const edgePoints = (sign, hw) => P.map((p, i) => ({
      x: p.x + normals[i].x * hw * sign,
      y: p.y + normals[i].y * hw * sign,
    }));
    const trace = (points) => {
      c.beginPath();
      c.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i += 1) c.lineTo(points[i].x, points[i].y);
    };
    const ribbon = (hw) => {
      const upper = edgePoints(1, hw);
      const lower = edgePoints(-1, hw).reverse();
      trace([...upper, ...lower]);
      c.closePath();
    };
    const shiftedPlate = (dx, dy, paint) => {
      c.save();
      c.translate(dx, dy);
      ribbon(HW);
      c.fillStyle = paint;
      c.fill();
      c.restore();
    };
    shiftedPlate(7, 10, 'rgba(3,8,18,0.32)');
    shiftedPlate(4, 7, '#132239');
    // Timber posts grounding the plate.
    for (const idx of [1, 3, 6]) {
      const p = P[idx];
      rect(p.x - 2.5, p.y + 8, 5, 22, '#241806');
      rect(p.x - 2.5, p.y + 8, 5, 1.5, 'rgba(230,190,110,0.5)');
    }
    // Deck: darker border plate under a lighter inner plate.
    ribbon(HW);
    c.fillStyle = G.rampActive ? '#3a5c86' : '#2c4a6e';
    c.fill();
    ribbon(HW - 4);
    c.fillStyle = G.rampActive ? '#4a6f9e' : '#3a5c84';
    c.fill();
    // Both lips catch the light.
    for (const sign of [1, -1]) {
      trace(edgePoints(sign, HW - 1));
      c.strokeStyle = '#c49854';
      c.lineWidth = 3;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.stroke();
    }
    if (G.rampActive) {
      trace(P);
      c.strokeStyle = INK.gold;
      c.lineWidth = 4;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.stroke();
    }
    c.save();
    c.translate(40, 490);
    c.rotate(-Math.PI / 2);
    const rampLabel = 'FERRY RAMP';
    S.text(rampLabel, 0, 0, 11, INK.muted, 'center', 700);
    c.restore();
  }

  /** Orbit channel floor and canal wall: a dark deck fills the lane,
   * shading deepens toward the guide, a hard line marks the wall's
   * foot — a dug channel, not open water beside a line. */
  function drawOrbitChannel() {
    rect(89, 492, 17, 190, 'rgba(9,18,34,0.38)');
    rect(89, 492, 1.5, 190, 'rgba(196,152,84,0.35)');
    const wallShade = c.createLinearGradient(92, 0, 106, 0);
    wallShade.addColorStop(0, 'rgba(6,12,24,0)');
    wallShade.addColorStop(1, 'rgba(6,12,24,0.52)');
    rect(92, 492, 14, 190, wallShade);
    rect(103.5, 492, 2.5, 190, 'rgba(4,8,16,0.65)');
  }

  /** Channel floor bent along the arch's upper-right descent: deck
   * band, dark foot line, brass lip on the inner edge. */
  function drawOrbitArchFloor() {
    const arcBand = (radius, paint, width) => {
      c.beginPath();
      c.arc(364, 330, radius, -1.15, 0);
      c.strokeStyle = paint;
      c.lineWidth = width;
      c.stroke();
    };
    arcBand(313, 'rgba(9,18,34,0.38)', 34);
    arcBand(294, 'rgba(4,8,16,0.65)', 2.5);
    arcBand(290, 'rgba(196,152,84,0.35)', 1.5);
  }

  /** The arch rail as concentric filled bands: contact shadow, dark
   * back rim, shaded wall face dropping to the channel floor, a
   * two-tone wooden deck and firm brass lips on both edges. */
  function drawArchRailBand() {
    const CX = 364;
    const CY = 330;
    const band = (rIn, rOut, paint) => {
      c.beginPath();
      c.arc(CX, CY, rOut, -1.15, 0);
      c.arc(CX, CY, rIn, 0, -1.15, true);
      c.closePath();
      c.fillStyle = paint;
      c.fill();
    };
    c.save();
    c.translate(5, 7);
    band(320, 338, 'rgba(3,8,18,0.30)');
    c.restore();
    band(334, 339, INK.woodDark);
    const wallFace = c.createRadialGradient(CX, CY, 318, CX, CY, 323.4);
    wallFace.addColorStop(0, '#150f08');
    wallFace.addColorStop(1, '#1d3049');
    band(318, 323.4, wallFace);
    band(325, 334.5, INK.wood);
    band(327.5, 332, INK.woodMid);
    band(333.2, 334.8, 'rgba(196,152,84,0.85)');
    band(323.2, 325.2, 'rgba(196,152,84,0.95)');
  }

  /** Bridge posts at the gold lane's edges: brass collars. */
  function drawBridgePosts() {
    for (const y of [540, 742]) {
      for (const x of [461, 547]) {
        disc(x + 3, y + 4, 9, 'rgba(3,8,18,0.30)');
        disc(x, y, 9, '#3a2812');
        c.beginPath();
        c.arc(x, y, 9, 0, Math.PI * 2);
        c.strokeStyle = INK.brass;
        c.lineWidth = 2;
        c.stroke();
      }
    }
  }

  /** Bridge lintels drawn after the balls, so a ball in the lane
   * passes under the beam; lamp heads glow when the gate is open. */
  function drawBridgeBeams(G) {
    const open = gateIsOpen(G.rules);
    for (const y of [540, 742]) {
      rect(450, y - 6, 108, 12, INK.woodMid);
      rect(450, y - 6, 108, 3, 'rgba(196,152,84,0.9)');
      rect(450, y + 3, 108, 3, INK.woodDark);
      for (const x of [461, 547]) {
        if (open) {
          const halo = c.createRadialGradient(x, y, 1, x, y, 17);
          halo.addColorStop(0, 'rgba(255,210,87,0.55)');
          halo.addColorStop(1, 'rgba(255,210,87,0)');
          rect(x - 17, y - 17, 34, 34, halo);
        }
        const head = c.createRadialGradient(x - 1.5, y - 1.5, 1, x, y, 6);
        head.addColorStop(0, '#fff6cf');
        head.addColorStop(1, open ? INK.gold : '#cf8c22');
        disc(x, y, 5.5, head);
      }
    }
  }

  const api = {
    drawRails, drawRamp, drawOrbitChannel, drawOrbitArchFloor,
    drawArchRailBand, drawBridgePosts, drawBridgeBeams,
  };
  return api;
};
