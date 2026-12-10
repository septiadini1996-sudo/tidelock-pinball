// Lane inserts, gold-lane fill/floor/lights, lane markers and the ferry gate.
// Split from render.js in v1.16 (mechanical move, no logic change):
// functions receive the shared renderer scope S and call siblings
// in other modules through it.

import { gateIsOpen } from '../rules.js';
import { GATE } from '../table.js';
import { INK } from './palette.js';

export function createLanes(S) {
  /** Lamp-lens lane inserts: bright glowing gold when lit, dark lens when not. */
  function drawLanes(r) {
    const lanes = [
      ['T', 84, r.letters.T], ['I', 186, r.letters.I],
      ['D', 278, r.letters.D], ['E', 370, r.letters.E],
    ];
    for (const [ch, x, lit] of lanes) {
      if (lit) {
        const halo = S.ctx.createRadialGradient(x, 478, 4, x, 478, 32);
        halo.addColorStop(0, 'rgba(255,210,87,0.5)');
        halo.addColorStop(1, 'rgba(255,210,87,0)');
        S.ctx.fillStyle = halo;
        S.ctx.fillRect(x - 32, 446, 64, 64);
      }
      const lens = S.ctx.createRadialGradient(x - 5, 472, 2, x, 478, 17);
      if (lit) {
        lens.addColorStop(0, '#fff3c4');
        lens.addColorStop(1, INK.gold);
      } else {
        lens.addColorStop(0, '#22345c');
        lens.addColorStop(1, '#141f38');
      }
      S.ctx.beginPath();
      S.ctx.arc(x, 478, 17, 0, Math.PI * 2);
      S.ctx.fillStyle = lens;
      S.ctx.fill();
      S.ctx.strokeStyle = lit ? INK.brass : 'rgba(255,210,87,0.45)';
      S.ctx.lineWidth = 2;
      S.ctx.stroke();
      S.text(ch, x, 479, 16, lit ? '#181209' : INK.muted, 'center', 800);
    }
  }

  /** The gold lane's glowing fill (under the rails); gate + label come later. */
  function drawGoldLaneFill(G) {
    const open = gateIsOpen(G.rules);
    // Paved channel floor (v1.5): warm stone slabs with grout seams fill
    // the corridor under everything else, so its interior is built
    // surface; the gold state-glow still washes over it.
    S.ctx.fillStyle = '#38313e';
    S.ctx.fillRect(454, 462, 100, 368);
    S.ctx.strokeStyle = 'rgba(12,8,16,0.6)';
    S.ctx.lineWidth = 2;
    S.ctx.beginPath();
    for (let sy = 488; sy < 830; sy += 26) {
      S.ctx.moveTo(454, sy);
      S.ctx.lineTo(554, sy);
    }
    S.ctx.moveTo(504, 462);
    S.ctx.lineTo(504, 830);
    S.ctx.stroke();
    const grad = S.ctx.createLinearGradient(0, 462, 0, 830);
    if (open) {
      grad.addColorStop(0, 'rgba(255,210,87,0.42)');
      grad.addColorStop(1, 'rgba(255,178,64,0.20)');
    } else {
      grad.addColorStop(0, 'rgba(255,210,87,0.06)');
      grad.addColorStop(1, 'rgba(255,210,87,0.03)');
    }
    S.ctx.fillStyle = grad;
    S.ctx.fillRect(454, 462, 100, 368);
    if (open) {
      S.ctx.strokeStyle = 'rgba(255,210,87,0.75)';
      S.ctx.lineWidth = 3;
      for (const gx of [456, 552]) {
        S.ctx.beginPath();
        S.ctx.moveTo(gx, 466);
        S.ctx.lineTo(gx, 826);
        S.ctx.stroke();
      }
      // Gate-open light spill (v1.15): with the paddle swung up, light
      // pours out of the lane mouth onto the water in front of the
      // gate — a warm pool centred on the mouth, fading up-table, so
      // the opening itself glows on the surface before any device or
      // rail is drawn over it.
      const spill = S.ctx.createRadialGradient(502, 452, 8, 502, 452, 150);
      spill.addColorStop(0, 'rgba(255,226,138,0.50)');
      spill.addColorStop(0.45, 'rgba(255,205,92,0.22)');
      spill.addColorStop(1, 'rgba(255,205,92,0)');
      S.ctx.fillStyle = spill;
      S.ctx.fillRect(352, 302, 300, 300);
    }
    // Painted centreline dashes down the lane (flat paint on the surface,
    // like a runway centreline — the ball rolls over paint, not objects).
    S.ctx.save();
    S.ctx.setLineDash([26, 18]);
    S.ctx.beginPath();
    S.ctx.moveTo(504, 488);
    S.ctx.lineTo(504, 808);
    S.ctx.strokeStyle = open ? 'rgba(255,224,130,0.9)' : 'rgba(255,210,87,0.42)';
    S.ctx.lineWidth = 5;
    S.ctx.stroke();
    S.ctx.restore();
  }

  /** Gold-lane floor arrow lamps (v1.5): four inset plates embedded in
   * the corridor floor, each carrying a solid downward arrow. They are
   * real lamp state, not paint: a lit pulse travels down the plates —
   * slow amber while the gate is closed, fast bright gold once it opens —
   * so the corridor interior itself shows the lane's state. The ball
   * rolls over the inserts; the bridge beams still cross above them. */
  function drawGoldLaneFloor(G) {
    const r = G.rules;
    const open = gateIsOpen(r);
    // Canal sills: full-width timber beams across the corridor floor
    // between the arrow plates — the lane reads as a locked canal whose
    // floor is built, not open water.
    for (const by of [615, 700]) {
      S.ctx.fillStyle = 'rgba(3,8,18,0.35)';
      S.ctx.fillRect(461, by + 3, 86, 14);
      const bg = S.ctx.createLinearGradient(0, by, 0, by + 14);
      bg.addColorStop(0, '#6b4c24');
      bg.addColorStop(1, '#3a2812');
      S.ctx.fillStyle = bg;
      S.ctx.fillRect(459, by, 90, 14);
      S.ctx.fillStyle = 'rgba(216,172,96,0.6)';
      S.ctx.fillRect(459, by, 90, 2);
      S.ctx.fillStyle = INK.brass;
      for (const bx of [466, 542]) {
        S.ctx.beginPath();
        S.ctx.arc(bx, by + 7, 2.4, 0, Math.PI * 2);
        S.ctx.fill();
      }
    }
    const plates = [496, 581, 666, 751];
    const phase = Math.floor(r.now * (open ? 3.2 : 1.4)) % (plates.length + 1);
    plates.forEach((cy, i) => {
      const lit = phase === i;
      S.rrect(483, cy - 14, 42, 34, 8);
      S.ctx.fillStyle = 'rgba(3,8,18,0.35)';
      S.ctx.fill();
      if (lit) {
        const halo = S.ctx.createRadialGradient(504, cy, 2, 504, cy, 30);
        halo.addColorStop(0, `rgba(255,210,87,${open ? 0.5 : 0.28})`);
        halo.addColorStop(1, 'rgba(255,210,87,0)');
        S.ctx.fillStyle = halo;
        S.ctx.fillRect(474, cy - 30, 60, 60);
      }
      S.rrect(480, cy - 17, 48, 34, 8);
      S.ctx.fillStyle = lit ? '#43300a' : '#171208';
      S.ctx.fill();
      S.ctx.strokeStyle = lit ? INK.gold : INK.brass;
      S.ctx.lineWidth = lit ? 2.5 : 1.5;
      S.ctx.stroke();
      // The arrow: a filled shaft-and-head glyph pointing down-lane.
      S.ctx.beginPath();
      S.ctx.moveTo(499, cy - 11);
      S.ctx.lineTo(509, cy - 11);
      S.ctx.lineTo(509, cy + 1);
      S.ctx.lineTo(516, cy + 1);
      S.ctx.lineTo(504, cy + 13);
      S.ctx.lineTo(492, cy + 1);
      S.ctx.lineTo(499, cy + 1);
      S.ctx.closePath();
      S.ctx.fillStyle = lit ? (open ? '#ffe98a' : INK.gold) : '#7d5f1e';
      S.ctx.fill();
    });
  }

  /** Channel edge lights: solid lamp heads along BOTH edges of the gold
   * lane, from its mouth down the diagonal exit guide — the corridor reads
   * as a lit shipping channel, not open water. Amber when the gate is
   * closed; bright gold with halos once it opens. */
  function drawChannelLights(G) {
    const open = gateIsOpen(G.rules);
    const spots = [];
    for (let y = 502; y <= 752; y += 62) spots.push([452, y]);
    for (let y = 514; y <= 800; y += 62) spots.push([556, y]);
    for (const t of [0.24, 0.5, 0.76]) {
      spots.push([556 + (470 - 556) * t, 830 + (1046 - 830) * t]);
    }
    for (const [x, y] of spots) {
      if (open) {
        const halo = S.ctx.createRadialGradient(x, y, 2, x, y, 21);
        halo.addColorStop(0, 'rgba(255,210,87,0.5)');
        halo.addColorStop(1, 'rgba(255,210,87,0)');
        S.ctx.fillStyle = halo;
        S.ctx.fillRect(x - 21, y - 21, 42, 42);
      }
      const head = S.ctx.createRadialGradient(x - 2, y - 2, 1, x, y, 8);
      if (open) {
        head.addColorStop(0, '#fff6cf');
        head.addColorStop(1, INK.gold);
      } else {
        head.addColorStop(0, '#f7c873');
        head.addColorStop(1, '#cf8c22');
      }
      S.ctx.beginPath();
      S.ctx.arc(x, y, 7, 0, Math.PI * 2);
      S.ctx.fillStyle = head;
      S.ctx.fill();
      S.ctx.strokeStyle = '#5d4510';
      S.ctx.lineWidth = 2;
      S.ctx.stroke();
    }
  }

  /** Channel marker posts on the rollover-lane dividers: a solid lamp head
   * on a short filled post at each divider's head, plus a brass bead at
   * its foot — the upper lane corridors read as marked channels. The posts
   * sit ON the divider walls, never in a ball path or over a lane lens. */
  function drawLaneMarkers() {
    const dividers = [[140, 424], [232, 416], [324, 416], [416, 424]];
    for (const [x, top] of dividers) {
      S.ctx.fillStyle = '#120d08';
      S.ctx.fillRect(x - 4.5, top - 2, 9, 20);
      S.ctx.strokeStyle = INK.brass;
      S.ctx.lineWidth = 1.5;
      S.ctx.strokeRect(x - 4.5, top - 2, 9, 20);
      const head = S.ctx.createRadialGradient(x - 2, top - 7, 1, x, top - 5, 8);
      head.addColorStop(0, '#fff3c4');
      head.addColorStop(1, '#e8a33d');
      S.ctx.beginPath();
      S.ctx.arc(x, top - 5, 7, 0, Math.PI * 2);
      S.ctx.fillStyle = head;
      S.ctx.fill();
      S.ctx.strokeStyle = '#5d4510';
      S.ctx.lineWidth = 1.5;
      S.ctx.stroke();
      S.ctx.beginPath();
      S.ctx.arc(x, 513, 5, 0, Math.PI * 2);
      S.ctx.fillStyle = '#c79c46';
      S.ctx.fill();
      S.ctx.strokeStyle = '#5d4510';
      S.ctx.lineWidth = 1.5;
      S.ctx.stroke();
    }
  }

  /** The gate's swing made visible: a translucent swept fan between the
   * closed and open angles, a bright rim arc at paddle-tip radius, and
   * ghost paddles at intermediate angles — a light trail of the motion. */
  function drawGateArc(g) {
    const { pivot } = GATE;
    const a0 = Math.min(GATE.closedAngle, g.angle);
    const a1 = Math.max(GATE.closedAngle, g.angle);
    S.ctx.beginPath();
    S.ctx.moveTo(pivot.x, pivot.y);
    S.ctx.arc(pivot.x, pivot.y, GATE.length + 6, a0, a1);
    S.ctx.closePath();
    S.ctx.fillStyle = 'rgba(255,210,87,0.20)';
    S.ctx.fill();
    S.ctx.beginPath();
    S.ctx.arc(pivot.x, pivot.y, GATE.length + 6, a0, a1);
    S.ctx.strokeStyle = 'rgba(255,210,87,0.75)';
    S.ctx.lineWidth = 3;
    S.ctx.stroke();
    for (const t of [0.35, 0.7]) {
      const a = GATE.closedAngle + (g.angle - GATE.closedAngle) * t;
      S.ctx.beginPath();
      S.ctx.moveTo(pivot.x, pivot.y);
      S.ctx.lineTo(pivot.x + GATE.length * Math.cos(a), pivot.y + GATE.length * Math.sin(a));
      S.ctx.strokeStyle = 'rgba(255,210,87,0.3)';
      S.ctx.lineWidth = 9;
      S.ctx.lineCap = 'round';
      S.ctx.stroke();
    }
  }

  function drawGoldLane(G) {
    const open = gateIsOpen(G.rules);
    S.ctx.save();
    S.ctx.translate(532, 660);
    S.ctx.rotate(Math.PI / 2);
    S.text('GOLD LANE', 0, 0, 13, open ? INK.gold : INK.muted, 'center', 800);
    S.ctx.restore();
    // The ferry gate as a solid brass paddle on its pivot hub — drawn far
    // wider than its collision body so the swing reads at 512 px. When
    // open, a swept light arc and ghost paddles show the swing from the
    // gate's SHAPE, not from the label.
    const g = G.devices.gate;
    if (open) drawGateArc(g);
    if (open) {
      // The glowing mouth (v1.15): a bright core at the aperture the
      // paddle vacated, plus a shaft of light falling into the lane —
      // the open gate reads from its own light at 512 px; the GATE
      // OPEN label no longer carries the transformation on its own.
      const core = S.ctx.createRadialGradient(502, 466, 4, 502, 466, 60);
      core.addColorStop(0, 'rgba(255,246,196,0.95)');
      core.addColorStop(0.55, 'rgba(255,214,102,0.55)');
      core.addColorStop(1, 'rgba(255,214,102,0)');
      S.ctx.fillStyle = core;
      S.ctx.fillRect(442, 406, 120, 120);
      const shaft = S.ctx.createLinearGradient(0, 446, 0, 560);
      shaft.addColorStop(0, 'rgba(255,220,120,0.34)');
      shaft.addColorStop(1, 'rgba(255,220,120,0)');
      S.ctx.fillStyle = shaft;
      S.ctx.fillRect(458, 446, 92, 114);
    }
    // Contact shadow (v1.7) under the paddle, offset down-right.
    S.ctx.save();
    S.ctx.translate(5, 7);
    S.strokeSeg(g.segment, 'rgba(3,8,18,0.35)', 23);
    S.ctx.restore();
    S.strokeSeg(g.segment, '#4a3510', 23);
    S.strokeSeg(g.segment, INK.brass, 19);
    S.strokeSeg(g.segment, INK.gold, 13);
    S.strokeSeg(g.segment, '#fff3c4', 5);
    S.ctx.beginPath();
    S.ctx.arc(GATE.pivot.x, GATE.pivot.y, 12, 0, Math.PI * 2);
    S.ctx.fillStyle = INK.gold;
    S.ctx.fill();
    S.ctx.strokeStyle = '#8a6d1f';
    S.ctx.lineWidth = 2;
    S.ctx.stroke();
    S.ctx.beginPath();
    S.ctx.arc(GATE.pivot.x, GATE.pivot.y, 5, 0, Math.PI * 2);
    S.ctx.fillStyle = open ? INK.cyan : INK.base;
    S.ctx.fill();
    S.text(open ? 'GATE OPEN' : 'FURNACE GATE', GATE.pivot.x + 70, GATE.pivot.y - 16, 11,
      open ? INK.cyan : INK.muted, 'center', 700);
  }

  return { drawLanes, drawGoldLaneFill, drawGoldLaneFloor, drawChannelLights, drawLaneMarkers, drawGateArc, drawGoldLane };
}
