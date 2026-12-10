// physics.js — fixed-step ball physics: gravity and collisions.
// Pure math, no DOM; the same step sequence always lands identically.
// Fixed-timestep ball physics: gravity, then collision against segments,
// circles, the two flippers and the ferry gate. Pure math, no DOM. Collisions
// push the ball out along the contact normal and reflect its velocity; active
// surfaces (flippers, gate) add their own surface velocity so a swinging
// flipper genuinely launches the ball.

import { TABLE } from './table.js';

export const SUBSTEPS = 4; // 4 x 1/240 s inside each 1/60 s frame step.
export const PHYSICS_HZ = 60 * SUBSTEPS;

function closestOnSegment(px, py, s) {
  const dx = s.x2 - s.x1;
  const dy = s.y2 - s.y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((px - s.x1) * dx + (py - s.y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return { x: s.x1 + dx * t, y: s.y1 + dy * t, t };
}

function collideSegment(ball, s, events, active) {
  const c = closestOnSegment(ball.x, ball.y, s);
  let nx = ball.x - c.x;
  let ny = ball.y - c.y;
  const dist = Math.hypot(nx, ny);
  const minDist = TABLE.ballRadius + (s.thick ?? 0);
  if (dist >= minDist || dist === 0) return;
  nx /= dist;
  ny /= dist;
  ball.x = c.x + nx * minDist;
  ball.y = c.y + ny * minDist;
  // Surface velocity at the contact point (flippers/gate pass one in).
  const svx = active ? active.vxAt(c.x, c.y) : 0;
  const svy = active ? active.vyAt(c.x, c.y) : 0;
  const rvx = ball.vx - svx;
  const rvy = ball.vy - svy;
  const vn = rvx * nx + rvy * ny;
  if (vn < 0) {
    const rest = s.rest ?? 0.32;
    const bounce = -(1 + rest) * vn;
    ball.vx += bounce * nx;
    ball.vy += bounce * ny;
    // A sweeping active surface must not leave the ball slower than itself.
    if (active) {
      const out = ball.vx * nx + ball.vy * ny;
      const surf = svx * nx + svy * ny;
      if (surf > out) {
        ball.vx += (surf - out) * nx;
        ball.vy += (surf - out) * ny;
      }
    }
    if (events && s.kind && s.kind !== 'wall') events.push({ type: s.kind, nx, ny });
  }
}

function collideCircle(ball, c, events) {
  let nx = ball.x - c.x;
  let ny = ball.y - c.y;
  const dist = Math.hypot(nx, ny);
  const minDist = TABLE.ballRadius + c.r;
  if (dist >= minDist || dist === 0) return;
  nx /= dist;
  ny /= dist;
  ball.x = c.x + nx * minDist;
  ball.y = c.y + ny * minDist;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    const rest = c.rest ?? 0.4;
    ball.vx -= (1 + rest) * vn * nx;
    ball.vy -= (1 + rest) * vn * ny;
    if (c.kind === 'bumper' && events) {
      // Pop bumpers fire: drive the ball out at a fixed lively speed.
      const speed = Math.max(Math.hypot(ball.vx, ball.vy), 540);
      ball.vx = nx * speed;
      ball.vy = ny * speed;
      events.push({ type: 'bumper', id: c.id });
    }
    if (c.kind === 'target' && events) {
      // Standup targets kick back firmly, softer than a pop bumper.
      const speed = Math.max(Math.hypot(ball.vx, ball.vy), 400);
      ball.vx = nx * speed;
      ball.vy = ny * speed;
      events.push({ type: 'target', id: c.id });
    }
  }
}

/**
 * Advance one ball by dt (one frame step) using substeps. `solids` carries the
 * table plus the live flipper/gate segments. Collision events are appended to
 * `events`. Ramp-riding balls are moved by ball.js, not here.
 */
export function stepBall(ball, solids, dt, events) {
  const sub = dt / SUBSTEPS;
  for (let i = 0; i < SUBSTEPS; i += 1) {
    ball.vy += TABLE.gravity * sub;
    ball.x += ball.vx * sub;
    ball.y += ball.vy * sub;
    for (const s of solids.segments) {
      if (s.kind === 'oneway' && ball.vy <= 0) continue;
      collideSegment(ball, s, events, null);
    }
    for (const c of solids.circles) collideCircle(ball, c, events);
    for (const f of solids.flippers) {
      collideSegment(ball, f.segment, events, f);
    }
    if (solids.gate) collideSegment(ball, solids.gate.segment, events, solids.gate);
    if (solids.beacon) collideSegment(ball, solids.beacon.segment, events, solids.beacon);
    // Hard playfield bounds as a safety net against tunnelling.
    if (ball.x < TABLE.ballRadius) { ball.x = TABLE.ballRadius; ball.vx = Math.abs(ball.vx) * 0.4; }
    if (ball.x > TABLE.width - TABLE.ballRadius) { ball.x = TABLE.width - TABLE.ballRadius; ball.vx = -Math.abs(ball.vx) * 0.4; }
    if (ball.y < TABLE.ballRadius) { ball.y = TABLE.ballRadius; ball.vy = Math.abs(ball.vy) * 0.4; }
  }
}

/** Elastic ball-to-ball collision for multiball (equal masses: swap normal parts). */
export function collideBalls(a, b) {
  let nx = b.x - a.x;
  let ny = b.y - a.y;
  const dist = Math.hypot(nx, ny);
  const minDist = TABLE.ballRadius * 2;
  if (dist >= minDist || dist === 0) return;
  nx /= dist;
  ny /= dist;
  const push = (minDist - dist) / 2;
  a.x -= nx * push; a.y -= ny * push;
  b.x += nx * push; b.y += ny * push;
  const van = a.vx * nx + a.vy * ny;
  const vbn = b.vx * nx + b.vy * ny;
  if (van - vbn > 0) {
    const diff = vbn - van;
    a.vx += diff * nx; a.vy += diff * ny;
    b.vx -= diff * nx; b.vy -= diff * ny;
  }
}
