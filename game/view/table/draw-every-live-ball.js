import { INK } from '../ink/harbour-ink-palette.js';
import { lamp } from '../ink/draw-a-glowing-lamp.js';
import { project } from './project-table-to-screen.js';
import { rampPoint } from './draw-the-ferry-ramp.js';
export const speedStreak = (vx, vy) => Math.min(1, Math.hypot(vx, vy) / 650);
export function drawBalls(g, balls) {
  for (const ball of balls) {
    let pos = ball, lift = 0;
    if (ball.mode === 'ramp' && typeof ball.rampT === 'number') { pos = rampPoint(ball.rampT); lift = Math.sin(ball.rampT * Math.PI) * 72; }
    if (ball.trail?.length) {
      const head = project(pos.x, pos.y);
      g.strokeStyle = ball.gold ? INK.gold : INK.tide; g.lineCap = 'round';
      ball.trail.forEach((pt, i) => {
        const p = project(pt.x, pt.y), next = ball.trail[i + 1] ? project(ball.trail[i + 1].x, ball.trail[i + 1].y) : head;
        g.globalAlpha = .22 + i * .2;
        g.lineWidth = (5 + i * 4) * (1 + Math.min(1, Math.hypot(ball.vx, ball.vy) / 900));
        g.beginPath(); g.moveTo(p.x, p.y - lift); g.lineTo(next.x, next.y - lift); g.stroke();
      });
      g.globalAlpha = 1;
    }
    const p = project(pos.x, pos.y), r = (ball.big ? 21 : 15) * Math.max(.72, p.s), streak = speedStreak(ball.vx, ball.vy);
    if (streak > .12) {
      const back = Math.atan2(ball.vy, ball.vx) + Math.PI;
      g.strokeStyle = ball.gold ? INK.gold : '#bfe9ff'; g.lineCap = 'round';
      for (const off of [-.42, 0, .42]) {
        g.globalAlpha = .55 * streak * (off ? .55 : 1); g.lineWidth = off ? 2.4 : 4;
        g.beginPath(); g.moveTo(p.x + Math.cos(back + off) * r, p.y - lift + Math.sin(back + off) * r);
        g.lineTo(p.x + Math.cos(back + off) * r * (2.6 + streak * 3.4), p.y - lift + Math.sin(back + off) * r * (2.6 + streak * 3.4)); g.stroke();
      }
      g.globalAlpha = 1;
    }
    lamp(g, p.x, p.y - lift, r * 1.5, ball.gold ? INK.gold : INK.tide, .34 + streak * .4);
    g.fillStyle = 'rgba(0,0,10,.55)'; g.beginPath();
    g.ellipse(p.x + r * .45 + lift * .22, p.y + r * .8, r * 1.05, r * .36, 0, 0, 7); g.fill();
    const grad = g.createRadialGradient(p.x - r * .35, p.y - lift - r * .4, r * .15, p.x, p.y - lift, r);
    grad.addColorStop(0, '#ffffff'); grad.addColorStop(.45, ball.gold ? '#ffd257' : '#dfeaf2');
    grad.addColorStop(1, ball.gold ? '#b96a00' : '#7d94a8');
    g.fillStyle = grad; g.beginPath(); g.arc(p.x, p.y - lift, r, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,220,160,.85)'; g.lineWidth = 2; g.beginPath();
    g.arc(p.x, p.y - lift, r - 1, Math.PI * .15, Math.PI * .75); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(p.x - r * .38, p.y - lift - r * .44, r * .3, r * .17, -.6, 0, 7); g.fill();
  }
}
