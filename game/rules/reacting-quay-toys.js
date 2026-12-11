import { showBanner } from './create-the-rules-state.js';
function pay(rules, name, pts) {
  rules.score += pts;
  rules.shotCounts[name] = (rules.shotCounts[name] || 0) + 1;
}
export function createQuayToys() {
  return { damage: 0, bridge: 0, magnet: 0, mission: 0, hits: 0,
    jackpotX: 1, quayNo: 1, locks: 0 };
}
export function hitWarehouse(rules) {
  const q = rules.quay;
  if (q.damage < 5) q.damage += 1;
  pay(rules, 'WAREHOUSE', 750 * q.damage);
  if (q.damage === 5) showBanner(rules, 'WAREHOUSE BREACHED!',
    'LOCK SCOOP OPEN — LOCK 2 BALLS FOR STORM MULTIBALL', 2.4);
  if (q.mission > 0) {
    q.hits += 1;
    if (q.hits >= 3) {
      q.mission = 0; q.hits = 0; q.damage = 0; q.quayNo += 1;
      pay(rules, 'RIVAL BEATEN', 25000 * q.jackpotX);
      q.jackpotX += 1;
      showBanner(rules, 'RIVAL BEATEN!',
        `JACKPOT NOW x${q.jackpotX} · SAILING TO QUAY ${q.quayNo}`, 2.8);
    }
  }
}
export function collapseBridge(rules) {
  rules.quay.bridge = 2.5;
  pay(rules, 'BRIDGE DROP', 2500);
  showBanner(rules, 'BRIDGE DOWN!', 'BALL DROPS TO THE TABLE +2,500', 1.8);
}
export function grabMagnet(rules, ball) {
  rules.quay.magnet = 1.4;
  pay(rules, 'TIDE MAGNET', 1500);
  if (ball) { ball.vx = -280; ball.vy = -540; }
}
export function startMission(rules) {
  const q = rules.quay;
  if (q.mission > 0) return false;
  q.mission = 60; q.hits = 0;
  showBanner(rules, 'RIVAL MISSION!',
    `BREACH THE WAREHOUSE 3x IN 60s · JACKPOT x${q.jackpotX}`, 2.6);
  return true;
}
export function updateQuayToys(rules, dt) {
  const q = rules.quay;
  q.bridge = Math.max(0, q.bridge - dt);
  q.magnet = Math.max(0, q.magnet - dt);
  if (q.mission > 0) {
    q.mission -= dt;
    if (q.mission <= 0) {
      q.mission = 0; q.hits = 0;
      showBanner(rules, 'RIVAL ESCAPED', 'MISSION LOST — LOCK AGAIN TO RETRY', 2);
    }
  }
}
