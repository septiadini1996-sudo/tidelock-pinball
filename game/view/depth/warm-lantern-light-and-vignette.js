// Depth without heavy 3D: warm lantern pools, vignette.
export function drawWarmLight(g, w, h) {
  const pools = [[238, 240, 190], [92, 580, 210], [1010, 580, 210],
    [640, 400, 430], [640, 660, 360]];
  for (const [x, y, r] of pools) {
    const glow = g.createRadialGradient(x, y, 8, x, y, r);
    glow.addColorStop(0, 'rgba(255,170,60,0.20)');
    glow.addColorStop(0.55, 'rgba(255,130,40,0.07)');
    glow.addColorStop(1, 'rgba(255,120,30,0)');
    g.fillStyle = glow;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const shade = g.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.95);
  shade.addColorStop(0, 'rgba(0,0,10,0)');
  shade.addColorStop(1, 'rgba(0,0,12,0.42)');
  g.fillStyle = shade;
  g.fillRect(0, 0, w, h);
}
