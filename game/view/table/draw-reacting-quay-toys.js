import { project } from './project-table-to-screen.js';
import { text } from '../ink/write-one-line-of-text.js';
import { INK } from '../ink/harbour-ink-palette.js';
function poly(g, pts, fill, stroke) {
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  g.closePath(); g.fillStyle = fill; g.fill();
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 3; g.stroke(); }
}
function label(g, s, x, y, colour = INK.cream) {
  const p = project(x, y);
  const size = Math.max(12, 17 * p.s);
  const w = s.length * size * 0.62 + 18;
  g.fillStyle = 'rgba(2,16,26,0.92)';
  g.beginPath(); g.roundRect(p.x - w / 2, p.y - size * 0.85, w, size * 1.7, 7); g.fill();
  g.strokeStyle = colour; g.lineWidth = 2; g.stroke();
  text(g, s, p.x, p.y, size, colour, 'center');
}
export function drawQuayToys(g, rules) {
  const q = rules.quay;
  if (!q) return;
  const lean = q.damage * 4;
  poly(g, [project(205, 505), project(500, 505),
    project(500 + lean, 330), project(205 + lean, 330)], '#6a3410', INK.gold);
  poly(g, [project(205 + lean, 330), project(500 + lean, 330),
    project(532 + lean, 362), project(237 + lean, 362)],
  q.damage >= 5 ? '#a01808' : '#8a4a16', INK.gold);
  g.strokeStyle = '#ffd98a'; g.lineWidth = 5; g.beginPath();
  const crane = project(470 + lean, 330);
  g.moveTo(crane.x, crane.y);
  const hook = project(560 + lean, 400); g.lineTo(hook.x, hook.y);
  g.stroke();
  for (let i = 0; i < 5; i += 1) {
    const p = project(245 + i * 52, 448);
    g.fillStyle = i < q.damage ? '#ff5a2a' : '#ffd98a';
    g.fillRect(p.x - 11 * p.s, p.y - 16 * p.s, 22 * p.s, 32 * p.s);
    g.strokeStyle = '#2a1608'; g.lineWidth = 2;
    g.strokeRect(p.x - 11 * p.s, p.y - 16 * p.s, 22 * p.s, 32 * p.s);
  }
  if (q.damage >= 3) {
    g.strokeStyle = '#ffb03a'; g.lineWidth = 4; g.beginPath();
    const p = project(285, 345); g.moveTo(p.x, p.y);
    const r = project(365 + lean, 470); g.lineTo(r.x, r.y);
    const s = project(445, 365); g.lineTo(s.x, s.y); g.stroke();
  }
  label(g, `WAREHOUSE ${q.damage}/5${q.damage >= 5 ? ' · LOCK OPEN' : ''}`,
    352, 535, q.damage >= 5 ? '#ff8a4a' : INK.gold);
  const drop = q.bridge > 0 ? 52 : 0;
  const shake = q.bridge > 0 ? Math.sin(rules.now * 40) * 5 : 0;
  poly(g, [project(448, 548 + drop + shake), project(566, 548 + drop - shake),
    project(566, 722 + drop - shake), project(448, 722 + drop + shake)],
  q.bridge > 0 ? 'rgba(160,24,8,0.92)' : 'rgba(14,90,109,0.92)', INK.gold);
  g.strokeStyle = '#ffd98a'; g.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    const a = project(458, 580 + i * 32 + drop);
    const b = project(556, 580 + i * 32 + drop);
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
  }
  label(g, q.bridge > 0 ? 'BRIDGE DOWN +2,500' : 'QUAY BRIDGE', 420, 760 + drop,
    q.bridge > 0 ? '#ff8a4a' : INK.tide);
  const m = project(572, 686);
  g.strokeStyle = q.magnet > 0 ? '#5ae0ff' : 'rgba(90,224,255,.5)';
  g.lineWidth = q.magnet > 0 ? 6 : 3;
  g.beginPath(); g.arc(m.x, m.y, (q.magnet > 0 ? 38 : 28) * m.s, 0, 7); g.stroke();
  g.beginPath(); g.arc(m.x, m.y, 17 * m.s, 0, 7); g.stroke();
  label(g, q.magnet > 0 ? 'MAGNET +1,500' : 'TIDE MAGNET', 585, 815, '#5ae0ff');
  if (q.mission > 0) {
    label(g, `RIVAL ${Math.ceil(q.mission)}s · ${q.hits}/3 · JACKPOT x${q.jackpotX}`,
      352, 262, '#ff8a4a');
  }
}
