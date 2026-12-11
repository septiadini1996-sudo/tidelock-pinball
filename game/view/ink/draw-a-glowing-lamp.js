export function lamp(g, x, y, r, colour, glow = .55) {
  const halo = g.createRadialGradient(x, y, 0, x, y, r * 4);
  halo.addColorStop(0, colour); halo.addColorStop(1, '#0000');
  g.globalAlpha = glow; g.fillStyle = halo;
  g.beginPath(); g.arc(x, y, r * 4, 0, 7); g.fill();
  g.globalAlpha = 1; g.fillStyle = colour;
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath();
  g.arc(x - r * .3, y - r * .3, r * .38, 0, 7); g.fill();
}
