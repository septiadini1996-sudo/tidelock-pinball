// Closest point on a wall segment to the ball centre, clamped
// to the segment ends. Every segment collision starts here.
export function closestPoint(x, y, segment) {
  const dx = segment.x2 - segment.x1;
  const dy = segment.y2 - segment.y1;
  const lengthSq = dx * dx + dy * dy;
  let t = lengthSq === 0 ? 0 : ((x - segment.x1) * dx + (y - segment.y1) * dy) / lengthSq;
  t = Math.max(0, Math.min(1, t));
  return { x: segment.x1 + dx * t, y: segment.y1 + dy * t, t };
}
