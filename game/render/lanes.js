// Lane lighting: the T-I-D-E lamp lenses, the gold lane's paved
// channel with its state glow and travelling floor arrows, channel
// edge lights and marker posts, and the furnace gate paddle with the
// light that pours out when it swings open. Lamp states come from the
// rules engine; nothing here invents a lit state.

import { gateIsOpen } from '../rules.js';
import {
  GATE,
} from '../table.js';
import {
  INK,
} from './palette.js';

export const createLanes = (S) => {
  const c = S.ctx;
  const TAU = Math.PI * 2;

  function disc(x, y, r, paint) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fillStyle = paint;
    c.fill();
  }
  function rim(x, y, r, paint, width) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.strokeStyle = paint;
    c.lineWidth = width;
    c.stroke();
  }
  function halo(x, y, inner, outer, peak) {
    const g = c.createRadialGradient(x, y, inner, x, y, outer);
    g.addColorStop(0, `rgba(255,210,87,${peak})`);
    g.addColorStop(1, 'rgba(255,210,87,0)');
    c.fillStyle = g;
    c.fillRect(x - outer, y - outer, outer * 2, outer * 2);
  }
  function lampHead(x, y, r, litStops, darkStops, lit) {
    const g = c.createRadialGradient(x - 2, y - 2, 1, x, y, r + 1);
    const stops = lit ? litStops : darkStops;
    g.addColorStop(0, stops[0]);
    g.addColorStop(1, stops[1]);
    disc(x, y, r, g);
  }

  /** Rollover lenses: glowing gold when the letter is lit, dark glass
   * when it is not. */
  function drawLanes(r) {
    const lanes = [
      ['T', 84, r.letters.T], ['I', 186, r.letters.I],
      ['D', 278, r.letters.D], ['E', 370, r.letters.E],
    ];
    for (const [ch, x, lit] of lanes) {
      if (lit) halo(x, 478, 4, 32, 0.5);
      const lens = c.createRadialGradient(x - 5, 472, 2, x, 478, 17);
      lens.addColorStop(0, lit ? '#fff3c4' : '#22345c');
      lens.addColorStop(1, lit ? INK.gold : '#141f38');
      disc(x, 478, 17, lens);
      rim(x, 478, 17, lit ? INK.brass : 'rgba(255,210,87,0.45)', 2);
      const letterPaint = lit ? '#181209' : INK.muted;
      S.text(ch, x, 479, 16, letterPaint, 'center', 800);
    }
  }

  /** Gold lane channel floor under the rails: stone slabs with grout
   * seams, the gate-state glow washed over them, edge lines and a
   * painted centreline when the gate stands open. */
  function drawGoldLaneFill(G) {
    const open = gateIsOpen(G.rules);
    c.fillStyle = '#38313e';
    c.fillRect(454, 462, 100, 368);
    c.strokeStyle = 'rgba(12,8,16,0.6)';
    c.lineWidth = 2;
    c.beginPath();
    for (let sy = 488; sy < 830; sy += 26) {
      c.moveTo(454, sy);
      c.lineTo(554, sy);
    }
    c.moveTo(504, 462);
    c.lineTo(504, 830);
    c.stroke();
    const wash = c.createLinearGradient(0, 462, 0, 830);
    if (open) {
      wash.addColorStop(0, 'rgba(255,210,87,0.42)');
      wash.addColorStop(1, 'rgba(255,178,64,0.20)');
    } else {
      wash.addColorStop(0, 'rgba(255,210,87,0.06)');
      wash.addColorStop(1, 'rgba(255,210,87,0.03)');
    }
    c.fillStyle = wash;
    c.fillRect(454, 462, 100, 368);
    if (open) {
      c.strokeStyle = 'rgba(255,210,87,0.75)';
      c.lineWidth = 3;
      for (const gx of [456, 552]) {
        c.beginPath();
        c.moveTo(gx, 466);
        c.lineTo(gx, 826);
        c.stroke();
      }
      // Light spills out of the open mouth onto the water in front.
      const spill = c.createRadialGradient(502, 452, 8, 502, 452, 150);
      spill.addColorStop(0, 'rgba(255,226,138,0.50)');
      spill.addColorStop(0.45, 'rgba(255,205,92,0.22)');
      spill.addColorStop(1, 'rgba(255,205,92,0)');
      c.fillStyle = spill;
      c.fillRect(352, 302, 300, 300);
    }
    // Runway centreline dashes: flat paint the ball rolls over.
    c.save();
    c.setLineDash([26, 18]);
    c.beginPath();
    c.moveTo(504, 488);
    c.lineTo(504, 808);
    c.strokeStyle = open ? 'rgba(255,224,130,0.9)' : 'rgba(255,210,87,0.42)';
    c.lineWidth = 5;
    c.stroke();
    c.restore();
  }

  /** Floor arrow plates inset in the channel: a lit pulse travels
   * down them — slow amber while the gate is shut, fast bright gold
   * once it opens — between timber canal sills. */
  function drawGoldLaneFloor(G) {
    const r = G.rules;
    const open = gateIsOpen(r);
    for (const by of [615, 700]) {
      c.fillStyle = 'rgba(3,8,18,0.35)';
      c.fillRect(461, by + 3, 86, 14);
      const beam = c.createLinearGradient(0, by, 0, by + 14);
      beam.addColorStop(0, '#6b4c24');
      beam.addColorStop(1, '#3a2812');
      c.fillStyle = beam;
      c.fillRect(459, by, 90, 14);
      c.fillStyle = 'rgba(216,172,96,0.6)';
      c.fillRect(459, by, 90, 2);
      for (const bx of [466, 542]) disc(bx, by + 7, 2.4, INK.brass);
    }
    const plates = [496, 581, 666, 751];
    const phase = Math.floor(r.now * (open ? 3.2 : 1.4)) % (plates.length + 1);
    plates.forEach((cy, i) => {
      const lit = phase === i;
      const plateShadow = [483, cy - 14, 42, 34, 8];
      S.rrect(...plateShadow);
      c.fillStyle = 'rgba(3,8,18,0.35)';
      c.fill();
      if (lit) halo(504, cy, 2, 30, open ? 0.5 : 0.28);
      const plateFace = [480, cy - 17, 48, 34, 8];
      S.rrect(...plateFace);
      c.fillStyle = lit ? '#43300a' : '#171208';
      c.fill();
      c.strokeStyle = lit ? INK.gold : INK.brass;
      c.lineWidth = lit ? 2.5 : 1.5;
      c.stroke();
      // Shaft-and-head arrow pointing down-lane.
      const arrow = [[499, -11], [509, -11], [509, 1], [516, 1], [504, 13], [492, 1], [499, 1]];
      c.beginPath();
      c.moveTo(arrow[0][0], cy + arrow[0][1]);
      for (let k = 1; k < arrow.length; k += 1) c.lineTo(arrow[k][0], cy + arrow[k][1]);
      c.closePath();
      c.fillStyle = lit ? (open ? '#ffe98a' : INK.gold) : '#7d5f1e';
      c.fill();
    });
  }

  /** Lamp heads along both channel edges and down the exit guide:
   * amber while shut, bright gold with halos once open. */
  function drawChannelLights(G) {
    const open = gateIsOpen(G.rules);
    const spots = [];
    for (let y = 502; y <= 752; y += 62) spots.push([452, y]);
    for (let y = 514; y <= 800; y += 62) spots.push([556, y]);
    for (const t of [0.24, 0.5, 0.76]) {
      spots.push([556 + (470 - 556) * t, 830 + (1046 - 830) * t]);
    }
    for (const [x, y] of spots) {
      if (open) halo(x, y, 2, 21, 0.5);
      lampHead(x, y, 7, ['#fff6cf', INK.gold], ['#f7c873', '#cf8c22'], open);
      rim(x, y, 7, '#5d4510', 2);
    }
  }

  /** Marker posts on the rollover dividers: lamp head on a filled
   * post, brass bead at its foot, clear of every ball path. */
  function drawLaneMarkers() {
    const dividers = [[140, 424], [232, 416], [324, 416], [416, 424]];
    for (const [x, top] of dividers) {
      c.fillStyle = '#120d08';
      c.fillRect(x - 4.5, top - 2, 9, 20);
      c.strokeStyle = INK.brass;
      c.lineWidth = 1.5;
      c.strokeRect(x - 4.5, top - 2, 9, 20);
      const head = c.createRadialGradient(x - 2, top - 7, 1, x, top - 5, 8);
      head.addColorStop(0, '#fff3c4');
      head.addColorStop(1, '#e8a33d');
      disc(x, top - 5, 7, head);
      rim(x, top - 5, 7, '#5d4510', 1.5);
      disc(x, 513, 5, '#c79c46');
      rim(x, 513, 5, '#5d4510', 1.5);
    }
  }

  /** The gate's swing as light: swept fan, bright rim arc at tip
   * radius, ghost paddles at intermediate angles. */
  function drawGateArc(g) {
    const { pivot } = GATE;
    const a0 = Math.min(GATE.closedAngle, g.angle);
    const a1 = Math.max(GATE.closedAngle, g.angle);
    c.beginPath();
    c.moveTo(pivot.x, pivot.y);
    c.arc(pivot.x, pivot.y, GATE.length + 6, a0, a1);
    c.closePath();
    c.fillStyle = 'rgba(255,210,87,0.20)';
    c.fill();
    c.beginPath();
    c.arc(pivot.x, pivot.y, GATE.length + 6, a0, a1);
    c.strokeStyle = 'rgba(255,210,87,0.75)';
    c.lineWidth = 3;
    c.stroke();
    for (const t of [0.35, 0.7]) {
      const a = GATE.closedAngle + (g.angle - GATE.closedAngle) * t;
      c.beginPath();
      c.moveTo(pivot.x, pivot.y);
      c.lineTo(pivot.x + GATE.length * Math.cos(a), pivot.y + GATE.length * Math.sin(a));
      c.strokeStyle = 'rgba(255,210,87,0.3)';
      c.lineWidth = 9;
      c.lineCap = 'round';
      c.stroke();
    }
  }

  function drawGoldLane(G) {
    const open = gateIsOpen(G.rules);
    c.save();
    c.translate(532, 660);
    c.rotate(Math.PI / 2);
    const laneLabel = 'GOLD LANE';
    const lanePaint = open ? INK.gold : INK.muted;
    S.text(laneLabel, 0, 0, 13, lanePaint, 'center', 800);
    c.restore();
    const g = G.devices.gate;
    if (open) {
      drawGateArc(g);
      // Glowing mouth and the shaft of light falling into the lane.
      const core = c.createRadialGradient(502, 466, 4, 502, 466, 60);
      core.addColorStop(0, 'rgba(255,246,196,0.95)');
      core.addColorStop(0.55, 'rgba(255,214,102,0.55)');
      core.addColorStop(1, 'rgba(255,214,102,0)');
      c.fillStyle = core;
      c.fillRect(442, 406, 120, 120);
      const shaft = c.createLinearGradient(0, 446, 0, 560);
      shaft.addColorStop(0, 'rgba(255,220,120,0.34)');
      shaft.addColorStop(1, 'rgba(255,220,120,0)');
      c.fillStyle = shaft;
      c.fillRect(458, 446, 92, 114);
    }
    // Brass paddle drawn far wider than its collision body, layered
    // from dark edge to pale core, on its pivot hub.
    c.save();
    c.translate(5, 7);
    const paddleShadow = 'rgba(3,8,18,0.35)';
    S.strokeSeg(g.segment, paddleShadow, 23);
    c.restore();
    const layers = [['#4a3510', 23], [INK.brass, 19], [INK.gold, 13], ['#fff3c4', 5]];
    for (const [paint, width] of layers) S.strokeSeg(g.segment, paint, width);
    disc(GATE.pivot.x, GATE.pivot.y, 12, INK.gold);
    rim(GATE.pivot.x, GATE.pivot.y, 12, '#8a6d1f', 2);
    disc(GATE.pivot.x, GATE.pivot.y, 5, open ? INK.cyan : INK.base);
    const gateLabel = open ? 'GATE OPEN' : 'FURNACE GATE';
    S.text(gateLabel, GATE.pivot.x + 70, GATE.pivot.y - 16, 11,
      open ? INK.cyan : INK.muted, 'center', 700);
  }

  const api = {
    drawLanes, drawGoldLaneFill, drawGoldLaneFloor, drawChannelLights,
    drawLaneMarkers, drawGateArc, drawGoldLane,
  };
  return api;
};
