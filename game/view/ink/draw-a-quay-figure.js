import { INK } from './harbour-ink-palette.js';
import { lamp } from './draw-a-glowing-lamp.js';
function disc(g, colour, x, y, r) {
  g.fillStyle = colour;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
}
export function figure(g, x, y, s, coat, hat = '#1b2a3a', armsUp = false) {
  lamp(g, x + 20 * s, y - 12 * s, 30 * s, INK.gold, 0.34);
  g.fillStyle = 'rgba(0,0,10,0.55)';
  g.beginPath(); g.ellipse(x + 5 * s, y + 9 * s, 24 * s, 7 * s, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(0,0,10,0.4)';
  g.beginPath(); g.roundRect(x - 10 * s, y - 30 * s, 26 * s, 38 * s, 7 * s); g.fill();
  g.fillStyle = coat;
  g.beginPath(); g.roundRect(x - 13 * s, y - 34 * s, 26 * s, 38 * s, 7 * s); g.fill();
  g.fillStyle = 'rgba(255,233,176,0.5)';
  g.fillRect(x - 11 * s, y - 32 * s, 3 * s, 32 * s);
  g.strokeStyle = coat; g.lineWidth = 7 * s; g.lineCap = 'round';
  const handY = armsUp ? -48 : -4; const handX = armsUp ? 24 : 18;
  g.beginPath();
  g.moveTo(x - 11 * s, y - 26 * s); g.lineTo(x - handX * s, y + handY * s);
  g.moveTo(x + 11 * s, y - 26 * s); g.lineTo(x + handX * s, y + handY * s);
  g.stroke();
  disc(g, '#f2c79b', x, y - 46 * s, 11 * s);
  g.fillStyle = hat;
  g.fillRect(x - 13 * s, y - 58 * s, 26 * s, 6 * s);
  g.fillRect(x - 8 * s, y - 68 * s, 16 * s, 11 * s);
  disc(g, '#20303f', x - 4 * s, y - 46 * s, 1.6 * s);
  disc(g, '#20303f', x + 4 * s, y - 46 * s, 1.6 * s);
  g.fillStyle = INK.ember;
  g.beginPath(); g.roundRect(x - 10 * s, y - 38 * s, 20 * s, 7 * s, 3 * s); g.fill();
  g.fillRect(x + 4 * s, y - 32 * s, 6 * s, 14 * s);
  for (const by of [-24, -15, -6]) disc(g, INK.gold, x, y + by * s, 1.8 * s);
  lamp(g, x + 20 * s, y - 8 * s, 4.2 * s, INK.gold, 0.75);
}
export function figureLabel(g, s, x, y) {
  g.fillStyle = 'rgba(2,16,26,0.88)';
  const w = s.length * 7.4 + 14;
  g.beginPath(); g.roundRect(x - w / 2, y - 11, w, 22, 5); g.fill();
  g.strokeStyle = INK.panelEdge; g.lineWidth = 1; g.stroke();
}
