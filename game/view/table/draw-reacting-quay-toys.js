import { project } from './project-table-to-screen.js';
import { text } from '../ink/write-one-line-of-text.js';
import { INK } from '../ink/harbour-ink-palette.js';
function poly(g, pts, fill, stroke) {
  g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  g.closePath(); g.fillStyle = fill; g.fill();
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 3; g.stroke(); }
}
const P = (pts) => pts.map(([x, y]) => project(x, y));
function label(g, s, x, y, colour = INK.cream) {
  const p = project(x, y); const size = Math.max(12, 17 * p.s);
  const w = s.length * size * .62 + 18;
  g.fillStyle = 'rgba(2,16,26,.94)'; g.beginPath();
  g.roundRect(p.x - w / 2, p.y - size * .85, w, size * 1.7, 7); g.fill();
  g.strokeStyle = colour; g.lineWidth = 2; g.stroke();
  text(g, s, p.x, p.y, size, colour, 'center');
}
export function drawQuayToys(g, rules) {
  const q = rules.quay; if (!q) return;
  const lean = q.damage * 4; const hot = q.damage >= 5;
  poly(g, P([[228, 532], [548, 532], [500, 505], [205, 505]]), 'rgba(0,0,10,.5)');
  poly(g, P([[500, 505], [548, 478], [548 + lean, 306], [500 + lean, 330]]), '#3d1e0a', INK.gold);
  poly(g, P([[205, 505], [500, 505], [500 + lean, 330], [205 + lean, 330]]), '#6a3410', INK.gold);
  poly(g, P([[205 + lean, 330], [500 + lean, 330], [548 + lean, 306], [253 + lean, 306]]), hot ? '#c02010' : '#a85a1e', INK.gold);
  poly(g, P([[205 + lean, 330], [500 + lean, 330], [532 + lean, 362], [237 + lean, 362]]), hot ? '#a01808' : '#8a4a16', INK.gold);
  const crane = project(470 + lean, 330); const hook = project(560 + lean, 400);
  g.strokeStyle = '#ffd98a'; g.lineWidth = 5; g.beginPath();
  g.moveTo(crane.x, crane.y); g.lineTo(hook.x, hook.y); g.stroke();
  for (let i = 0; i < 5; i += 1) {
    const p = project(245 + i * 52, 448);
    g.fillStyle = i < q.damage ? '#ff5a2a' : '#ffd98a';
    g.fillRect(p.x - 11 * p.s, p.y - 16 * p.s, 22 * p.s, 32 * p.s);
    g.fillStyle = 'rgba(255,255,255,.65)'; g.fillRect(p.x - 8 * p.s, p.y - 13 * p.s, 5 * p.s, 26 * p.s);
    g.strokeStyle = '#2a1608'; g.lineWidth = 2; g.strokeRect(p.x - 11 * p.s, p.y - 16 * p.s, 22 * p.s, 32 * p.s);
  }
  if (q.damage >= 3) {
    g.strokeStyle = '#ffb03a'; g.lineWidth = 4; g.beginPath();
    const p = project(285, 345); g.moveTo(p.x, p.y);
    const r = project(365 + lean, 470); g.lineTo(r.x, r.y);
    const s = project(445, 365); g.lineTo(s.x, s.y); g.stroke();
  }
  label(g, `WAREHOUSE ${q.damage}/5${hot ? ' · LOCK OPEN' : ''}`, 352, 535, hot ? '#ff8a4a' : INK.gold);
  const drop = q.bridge > 0 ? 52 : 0; const shake = q.bridge > 0 ? Math.sin(rules.now * 40) * 5 : 0;
  poly(g, P([[470, 580 + drop], [590, 580 + drop], [590, 748 + drop], [470, 748 + drop]]), 'rgba(0,0,10,.5)');
  poly(g, P([[566, 548 + drop - shake], [592, 532 + drop - shake], [592, 706 + drop - shake], [566, 722 + drop - shake]]), q.bridge ? '#5a0d04' : '#083a47', INK.gold);
  poly(g, P([[448, 548 + drop + shake], [566, 548 + drop - shake], [566, 722 + drop - shake], [448, 722 + drop + shake]]), q.bridge ? 'rgba(160,24,8,.92)' : 'rgba(14,90,109,.92)', INK.gold);
  for (let i = 0; i < 5; i += 1) {
    const a = project(458, 580 + i * 32 + drop); const b = project(556, 580 + i * 32 + drop);
    g.strokeStyle = '#ffd98a'; g.lineWidth = 3; g.beginPath();
    g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    g.strokeStyle = 'rgba(255,243,207,.8)'; g.lineWidth = 2; g.beginPath();
    g.moveTo(a.x, a.y - 14); g.lineTo(b.x, b.y - 14); g.stroke();
  }
  for (const px of [456, 558]) for (let i = 0; i < 4; i += 1) {
    const p = project(px, 566 + i * 48 + drop);
    g.strokeStyle = '#2a1608'; g.lineWidth = 5 * p.s; g.beginPath();
    g.moveTo(p.x, p.y - 16 * p.s); g.lineTo(p.x, p.y + 10 * p.s); g.stroke();
    g.fillStyle = INK.gold; g.beginPath(); g.arc(p.x, p.y - 18 * p.s, 4.4 * p.s, 0, 7); g.fill();
  }
  label(g, q.bridge ? 'BRIDGE DOWN +2,500' : 'QUAY BRIDGE', 420, 760 + drop, q.bridge ? '#ff8a4a' : INK.tide);
  const m = project(572, 686);
  g.fillStyle = 'rgba(0,0,10,.55)'; g.beginPath();
  g.ellipse(m.x + 8, m.y + 34 * m.s, 42 * m.s, 13 * m.s, 0, 0, 7); g.fill();
  for (const [r, colour, width] of [[40, 'rgba(20,90,120,.9)', 10], [34, q.magnet ? '#5ae0ff' : 'rgba(90,224,255,.55)', 6], [24, '#0e5a6d', 7], [16, q.magnet ? '#c8f6ff' : '#5ae0ff', 4]]) {
    g.strokeStyle = colour; g.lineWidth = width * m.s;
    g.beginPath(); g.arc(m.x, m.y - 6 * m.s, r * m.s, 0, 7); g.stroke();
  }
  g.fillStyle = q.magnet ? '#fff' : '#bff2ff'; g.beginPath();
  g.arc(m.x - 8 * m.s, m.y - 18 * m.s, 5 * m.s, 0, 7); g.fill();
  label(g, q.magnet ? 'MAGNET +1,500' : 'TIDE MAGNET', 585, 815, '#5ae0ff');
  if (q.mission > 0) label(g, `RIVAL ${Math.ceil(q.mission)}s · ${q.hits}/3 · JACKPOT x${q.jackpotX}`, 352, 262, '#ff8a4a');
  const s = project(178, 876);
  if (!hot) {
    g.strokeStyle = '#ff5a2a'; g.lineWidth = 5 * s.s; g.beginPath();
    for (const dx of [-16, 0, 16]) {
      const a = project(178 + dx, 846); const b = project(178 + dx, 906);
      g.moveTo(a.x, a.y); g.lineTo(b.x, b.y);
    } g.stroke();
  }
  label(g, hot ? 'LOCK OPEN' : `LOCK SEALED ${q.damage}/5`, 178, 928, hot ? '#5ae0ff' : '#ff8a4a');
}
