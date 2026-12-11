// Balls with trails; a gold ball burns brighter than the rest.
import { INK } from '../ink/harbour-ink-palette.js';
import { lamp } from '../ink/draw-a-glowing-lamp.js';
import { project } from './project-table-to-screen.js';
import { rampPoint } from './draw-the-ferry-ramp.js';
export function drawBalls(g, balls) {
  for (const ball of balls) {
    let pos = ball;
    let lift = 0;
    if (ball.mode === 'ramp' && typeof ball.rampT === 'number') {
      pos = rampPoint(ball.rampT);
      lift = Math.sin(ball.rampT * Math.PI) * 40;
    }
    if (ball.trail && ball.trail.length) {
      const head = project(pos.x, pos.y);
      g.strokeStyle = ball.gold ? INK.gold : INK.tide;
      g.lineCap = 'round';
      ball.trail.forEach((pt, i) => {
        const p = project(pt.x, pt.y);
        const next = ball.trail[i + 1]
          ? project(ball.trail[i + 1].x, ball.trail[i + 1].y) : head;
        g.globalAlpha = 0.22 + i * 0.2;
        g.lineWidth = 5 + i * 4;
        g.beginPath();
        g.moveTo(p.x, p.y - lift);
        g.lineTo(next.x, next.y - lift);
        g.stroke();
        g.fillStyle = ball.gold ? INK.gold : '#cfe8ff';
        g.beginPath();
        g.arc(p.x, p.y - lift, 6 + i * 2.5, 0, Math.PI * 2);
        g.fill();
      });
      g.globalAlpha = 1;
    }
    const p = project(pos.x, pos.y);
    const r = (ball.big ? 21 : 15) * Math.max(0.72, p.s);
    g.fillStyle = 'rgba(0,0,0,0.4)';
    g.beginPath();
    g.ellipse(p.x, p.y + r * 0.75, r * 0.95, r * 0.34, 0, 0, Math.PI * 2);
    g.fill();
    const grad = g.createRadialGradient(p.x - r * 0.35, p.y - lift - r * 0.4, r * 0.15, p.x, p.y - lift, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.45, ball.gold ? '#ffd257' : '#dfeaf2');
    grad.addColorStop(1, ball.gold ? '#b96a00' : '#7d94a8');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(p.x, p.y - lift, r, 0, Math.PI * 2);
    g.fill();
    if (ball.gold) lamp(g, p.x, p.y - lift, r * 0.4, INK.gold, 0.65);
  }
}
