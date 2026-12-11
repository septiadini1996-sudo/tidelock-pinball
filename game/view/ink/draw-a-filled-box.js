// One filled rectangle, optionally with a contrasting edge.
export function box(g, x, y, w, h, fill, edge, lw = 2) {
  g.fillStyle = fill;
  g.fillRect(x, y, w, h);
  if (edge) {
    g.strokeStyle = edge;
    g.lineWidth = lw;
    g.strokeRect(x, y, w, h);
  }
}
export function roundBox(g, x, y, w, h, r, fill, edge, lw = 2) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fillStyle = fill;
  g.fill();
  if (edge) {
    g.strokeStyle = edge;
    g.lineWidth = lw;
    g.stroke();
  }
}
