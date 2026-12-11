// A lamp: halo, bright core, and the point of light on top.
export function lamp(g, x, y, r, colour, glow = 0.55) {
  const halo = g.createRadialGradient(x, y, 0, x, y, r * 4);
  halo.addColorStop(0, colour);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalAlpha = glow;
  g.fillStyle = halo;
  g.beginPath();
  g.arc(x, y, r * 4, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;
  g.fillStyle = colour;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(x - r * 0.3, y - r * 0.3, r * 0.38, 0, Math.PI * 2);
  g.fill();
}
