import { INK } from '../ink/harbour-ink-palette.js';
import { text } from '../ink/write-one-line-of-text.js';
import { fmt } from '../ink/format-a-score-with-commas.js';
import { bankValue } from '../hud/draw-the-hold-panel.js';
import { project } from '../table/project-table-to-screen.js';

export function litTarget(rules) {
  return rules.tide >= 100 && rules.gateTimer > 0
    ? { x: 502, y: 600, name: 'GOLD LANE', value: 150000, colour: INK.gold }
    : { x: 120, y: 722, name: 'FERRY RAMP', value: bankValue(rules), colour: INK.tide };
}

export function drawAim(g, world) {
  const ball = world.balls.find((b) => b.mode === 'play');
  const ferry = world.rules.lastFerry;
  if (!ball || world.screen !== 'play') return;
  if (ferry && ferry.phase !== 'idle' && ferry.phase !== 'result') return;
  const target = litTarget(world.rules);
  const from = project(ball.x, ball.y);
  const to = project(target.x, target.y);
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  g.save();
  g.strokeStyle = target.colour;
  g.fillStyle = target.colour;
  g.globalAlpha = 0.85;
  g.lineWidth = 3;
  g.setLineDash([10, 8]);
  g.beginPath();
  g.moveTo(from.x, from.y);
  g.lineTo(to.x, to.y);
  g.stroke();
  g.setLineDash([]);
  for (const t of [0.22, 0.42, 0.62, 0.82]) {
    const cx = from.x + (to.x - from.x) * t;
    const cy = from.y + (to.y - from.y) * t;
    g.beginPath();
    for (const [d, r] of [[0, 11], [2.5, 9], [-2.5, 9]]) {
      const px = cx + Math.cos(angle + d) * r;
      const py = cy + Math.sin(angle + d) * r;
      if (d === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
  }
  const pulse = 1 + Math.sin(world.rules.now * 6) * 0.14;
  for (const [r, a] of [[36, 0.3], [26, 0.6], [16, 1]]) {
    const rr = r * pulse;
    g.globalAlpha = a;
    g.beginPath();
    g.arc(to.x, to.y, rr, 0, Math.PI * 2);
    g.stroke();
  }
  g.globalAlpha = 1;
  const price = target.value > 0 ? ` ${fmt(target.value)}` : '';
  const label = `LANDS HERE · ${target.name}${price}`;
  const w = label.length * 9.4 + 24;
  const lx = Math.max(230, Math.min(740, to.x));
  g.fillStyle = 'rgba(2,16,26,0.94)';
  g.beginPath();
  g.roundRect(lx - w / 2, to.y - 82, w, 32, 8);
  g.fill();
  g.lineWidth = 2.5;
  g.stroke();
  text(g, label, lx, to.y - 65, 17, INK.cream, 'center');
  g.restore();
}
