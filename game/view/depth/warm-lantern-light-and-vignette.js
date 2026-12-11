export function drawWarmLight(g, w, h) {
  const pools = [[238, 240, 210], [92, 580, 230], [1010, 580, 230],
    [640, 380, 470], [640, 660, 400], [360, 620, 260], [920, 620, 260]];
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const [x, y, r] of pools) {
    const glow = g.createRadialGradient(x, y, 8, x, y, r);
    glow.addColorStop(0, 'rgba(255,180,70,.22)');
    glow.addColorStop(.5, 'rgba(255,135,45,.08)');
    glow.addColorStop(1, 'rgba(255,120,30,0)');
    g.fillStyle = glow; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.restore();
  const shade = g.createRadialGradient(w / 2, h / 2, h * .4, w / 2, h / 2, h * .98);
  shade.addColorStop(0, 'rgba(0,0,10,0)');
  shade.addColorStop(.78, 'rgba(0,0,12,.16)');
  shade.addColorStop(1, 'rgba(0,0,12,.5)');
  g.fillStyle = shade; g.fillRect(0, 0, w, h);
}
