export function drawWarmLight(g, w, h) {
  g.save(); g.globalCompositeOperation = 'lighter';
  const pools = [[92, 580, 230], [1010, 580, 230], [640, 520, 540], [640, 140, 300]];
  for (const [x, y, r] of pools) {
    const glow = g.createRadialGradient(x, y, 8, x, y, r);
    glow.addColorStop(0, '#ffbe5042'); glow.addColorStop(1, '#ff781e00');
    g.fillStyle = glow; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.restore();
  const shade = g.createRadialGradient(w / 2, h / 2, h * .4, w / 2, h / 2, h * .98);
  shade.addColorStop(0, '#00000a00'); shade.addColorStop(1, '#00000c85');
  g.fillStyle = shade; g.fillRect(0, 0, w, h);
}
