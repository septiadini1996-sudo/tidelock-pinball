import { showBanner } from './create-the-rules-state.js';
function pay(r, name, pts) {
  r.score += pts; r.shotCounts[name] = (r.shotCounts[name] || 0) + 1;
}
export function createQuayToys() {
  return { damage: 0, bridge: 0, magnet: 0, mission: 0, hits: 0, jackpotX: 1, quayNo: 1, locks: 0 };
}
export function hitWarehouse(r) {
  const q = r.quay;
  if (q.damage < 5) q.damage += 1;
  pay(r, 'WAREHOUSE', 750 * q.damage);
  if (q.damage === 5) showBanner(r, 'WAREHOUSE BREACHED!', 'LOCK SCOOP OPEN — LOCK 2 BALLS FOR STORM MULTIBALL', 2.4);
  if (q.mission > 0) {
    q.hits += 1;
    if (q.hits >= 3) {
      q.mission = 0; q.hits = 0; q.damage = 0; q.quayNo += 1;
      pay(r, 'RIVAL BEATEN', 25000 * q.jackpotX); q.jackpotX += 1;
      showBanner(r, 'RIVAL BEATEN!', `JACKPOT NOW x${q.jackpotX} · SAILING TO QUAY ${q.quayNo}`, 2.8);
    }
  }
}
export function collapseBridge(r) {
  r.quay.bridge = 2.5; pay(r, 'BRIDGE DROP', 2500);
  showBanner(r, 'BRIDGE DOWN!', 'BALL DROPS TO THE TABLE +2,500', 1.8);
}
export function grabMagnet(r, ball) {
  r.quay.magnet = 1.4; pay(r, 'TIDE MAGNET', 1500);
  if (ball) { ball.vx = -280; ball.vy = -540; }
}
export function startMission(r) {
  const q = r.quay;
  if (q.mission > 0) return false;
  q.mission = 60; q.hits = 0;
  showBanner(r, 'RIVAL MISSION!', `BREACH THE WAREHOUSE 3x IN 60s · JACKPOT x${q.jackpotX}`, 2.6);
  return true;
}
export function updateQuayToys(r, dt) {
  const q = r.quay;
  q.bridge = Math.max(0, q.bridge - dt); q.magnet = Math.max(0, q.magnet - dt);
  if (q.mission > 0) {
    q.mission -= dt;
    if (q.mission <= 0) {
      q.mission = 0; q.hits = 0;
      showBanner(r, 'RIVAL ESCAPED', 'MISSION LOST — LOCK AGAIN TO RETRY', 2);
    }
  }
}
