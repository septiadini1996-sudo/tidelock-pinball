// Festival bunting strung across the top of the result frame.
const FLAGS = ['#ff5340', '#ffc53d', '#37e0ff', '#2ee6a8', '#ff7a1a'];
export function drawBunting(g, x, y, w) {
  const n = Math.floor(w / 44);
  for (let i = 0; i < n; i += 1) {
    const fx = x + i * 44;
    const sag = Math.sin((i / n) * Math.PI) * 10;
    g.fillStyle = FLAGS[i % FLAGS.length];
    g.beginPath();
    g.moveTo(fx, y + sag);
    g.lineTo(fx + 30, y + sag);
    g.lineTo(fx + 15, y + sag + 24);
    g.closePath();
    g.fill();
  }
}
