import { INK } from '../ink/harbour-ink-palette.js';
import { text } from '../ink/write-one-line-of-text.js';
import { fmt } from '../ink/format-a-score-with-commas.js';
import { bankValue } from '../hud/draw-the-hold-panel.js';
import { project } from '../table/project-table-to-screen.js';
export function litTarget(r) {
  return r.tide >= 100 && r.gateTimer > 0
    ? { x: 502, y: 600, name: 'GOLD LANE', value: 150000 * r.quay.jackpotX, colour: INK.gold }
    : { x: 120, y: 722, name: 'FERRY RAMP', value: bankValue(r), colour: INK.tide };
}
export function drawAim(g, w) {
  const ball = w.balls.find((b) => b.mode === 'play');
  const ferry = w.rules.lastFerry;
  if (!ball || w.screen !== 'play') return;
  if (ferry && ferry.phase !== 'idle' && ferry.phase !== 'result') return;
  const target = litTarget(w.rules);
  const from = project(ball.x, ball.y); const to = project(target.x, target.y);
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  g.save(); g.strokeStyle = target.colour; g.fillStyle = target.colour;
  g.globalAlpha = .85; g.lineWidth = 3; g.setLineDash([10, 8]);
  g.beginPath(); g.moveTo(from.x, from.y); g.lineTo(to.x, to.y); g.stroke();
  g.setLineDash([]);
  for (const t of [.22, .42, .62, .82]) {
    const cx = from.x + (to.x - from.x) * t; const cy = from.y + (to.y - from.y) * t;
    g.beginPath();
    for (const [d, r] of [[0, 11], [2.5, 9], [-2.5, 9]]) {
      const px = cx + Math.cos(angle + d) * r; const py = cy + Math.sin(angle + d) * r;
      if (d === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath(); g.fill();
  }
  const pulse = 1 + Math.sin(w.rules.now * 6) * .14;
  for (const [r, a] of [[36, .3], [26, .6], [16, 1]]) {
    g.globalAlpha = a; g.beginPath(); g.arc(to.x, to.y, r * pulse, 0, Math.PI * 2); g.stroke();
  }
  g.globalAlpha = 1;
  const label = `LANDS HERE · ${target.name}${target.value > 0 ? ` ${fmt(target.value)}` : ''}`;
  const width = label.length * 9.4 + 24;
  const lx = Math.max(230, Math.min(740, to.x));
  g.fillStyle = 'rgba(2,16,26,.94)'; g.beginPath();
  g.roundRect(lx - width / 2, to.y - 82, width, 32, 8); g.fill();
  g.lineWidth = 2.5; g.stroke();
  text(g, label, lx, to.y - 65, 17, INK.cream, 'center');
  g.restore();
}
