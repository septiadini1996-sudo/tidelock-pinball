// The furnace gate swings between closed and open angles and
// publishes its collision segment with surface velocity.
import { GATE } from '../table.js';

export function updateGate(gate, dt) {
  const move = Math.sign(gate.target - gate.angle) * GATE.swingSpeed * dt;
  const before = gate.angle;
  if (Math.abs(gate.target - gate.angle) <= Math.abs(move)) {
    gate.angle = gate.target;
  } else {
    gate.angle += move;
  }
  gate.omega = dt > 0 ? (gate.angle - before) / dt : 0;
  gate.open = Math.abs(gate.angle - GATE.openAngle) < 0.05;
  const tipX = GATE.pivot.x + GATE.length * Math.cos(gate.angle);
  const tipY = GATE.pivot.y + GATE.length * Math.sin(gate.angle);
  gate.segment = {
    x1: GATE.pivot.x, y1: GATE.pivot.y, x2: tipX, y2: tipY,
    rest: 0.3, thick: GATE.radius, kind: 'gate',
  };
  gate.vxAt = (x, y) => -gate.omega * (y - GATE.pivot.y);
  gate.vyAt = (x) => gate.omega * (x - GATE.pivot.x);
}
