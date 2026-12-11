// A quay figure: coat, head, hat and lantern, arms optional.
import { INK } from './harbour-ink-palette.js';
import { lamp } from './draw-a-glowing-lamp.js';
export function figure(g, x, y, s, coat, hat = '#1b2a3a', armsUp = false) {
  g.fillStyle = 'rgba(0,0,10,0.45)';
  g.beginPath();
  g.ellipse(x, y + 7 * s, 20 * s, 6 * s, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = coat;
  g.beginPath();
  g.roundRect(x - 13 * s, y - 34 * s, 26 * s, 38 * s, 7 * s);
  g.fill();
  g.strokeStyle = coat;
  g.lineWidth = 7 * s;
  g.lineCap = 'round';
  g.beginPath();
  if (armsUp) {
    g.moveTo(x - 11 * s, y - 26 * s);
    g.lineTo(x - 24 * s, y - 48 * s);
    g.moveTo(x + 11 * s, y - 26 * s);
    g.lineTo(x + 24 * s, y - 48 * s);
  } else {
    g.moveTo(x - 11 * s, y - 26 * s);
    g.lineTo(x - 18 * s, y - 4 * s);
    g.moveTo(x + 11 * s, y - 26 * s);
    g.lineTo(x + 18 * s, y - 4 * s);
  }
  g.stroke();
  g.fillStyle = '#f2c79b';
  g.beginPath();
  g.arc(x, y - 46 * s, 11 * s, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = hat;
  g.fillRect(x - 13 * s, y - 58 * s, 26 * s, 6 * s);
  g.fillRect(x - 8 * s, y - 68 * s, 16 * s, 11 * s);
  g.fillStyle = '#20303f';
  g.beginPath();
  g.arc(x - 4 * s, y - 46 * s, 1.6 * s, 0, Math.PI * 2);
  g.arc(x + 4 * s, y - 46 * s, 1.6 * s, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = INK.ember;
  g.beginPath();
  g.roundRect(x - 10 * s, y - 38 * s, 20 * s, 7 * s, 3 * s);
  g.fill();
  g.fillRect(x + 4 * s, y - 32 * s, 6 * s, 14 * s);
  g.fillStyle = INK.gold;
  for (const by of [-24, -15, -6]) {
    g.beginPath();
    g.arc(x, y + by * s, 1.8 * s, 0, Math.PI * 2);
    g.fill();
  }
  lamp(g, x + 20 * s, y - 8 * s, 4.2 * s, INK.gold, 0.75);
}
export function figureLabel(g, s, x, y) {
  g.fillStyle = 'rgba(2,16,26,0.88)';
  const w = s.length * 7.4 + 14;
  g.beginPath();
  g.roundRect(x - w / 2, y - 11, w, 22, 5);
  g.fill();
  g.strokeStyle = INK.panelEdge;
  g.lineWidth = 1;
  g.stroke();
}
