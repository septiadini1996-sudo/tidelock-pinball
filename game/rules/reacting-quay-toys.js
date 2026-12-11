import { showBanner } from './create-the-rules-state.js';
// Six quay contracts: a tier-1 rival, then tier-2 rivals pay more.
export const QUAY_CONTRACTS = ['EMBER', 'FERRY', 'GOLD', 'STORM', 'LANTERN', 'CAPTAIN'];
export const HONOURS = ['BREACH', 'BRIDGE DOWN', 'MAGNET GRAB', 'FIRST LOCK', 'STORM MULTIBALL',
  'CONTRACT', 'TIER-2 RIVAL', 'FLOOD SHOT', 'SURGE SHOT', 'GOLD LANE', 'FERRY BANK', 'SKILL SHOT'];
export function earn(r, i) { r.quay.honours |= 1 << i; }
function pay(r, name, pts) {
  r.score += pts; r.shotCounts[name] = (r.shotCounts[name] || 0) + 1;
}
export function createQuayToys() {
  return { damage: 0, bridge: 0, magnet: 0, mission: 0, hits: 0, need: 3,
    tier: 1, contracts: 0, jackpotX: 1, quayNo: 1, locks: 0, honours: 0 };
}
export const lockSealed = (r) => r.quay.damage < 5;
export function sealedLock(r, ball) {
  pay(r, 'SEALED LOCK', 250);
  if (ball) { ball.vx = 260; ball.vy = -420; }
  showBanner(r, 'LOCK SEALED!', `BREACH ${r.quay.damage}/5 TO OPEN IT`, 1.8);
}
export function hitWarehouse(r) {
  const q = r.quay;
  if (q.damage < 5) q.damage += 1;
  pay(r, 'WAREHOUSE', 750 * q.damage);
  if (q.damage === 5) { earn(r, 0); showBanner(r, 'WAREHOUSE BREACHED!', 'LOCK OPEN — STORM MULTIBALL NEXT', 2.4); }
  if (q.mission > 0 && (q.hits += 1) >= q.need) {
    pay(r, 'RIVAL BEATEN', (q.tier > 1 ? 40000 : 25000) * q.jackpotX);
    q.mission = 0; q.hits = 0; q.damage = 0; q.quayNo += 1;
    q.contracts += 1; q.jackpotX += 1; earn(r, 5);
    showBanner(r, 'RIVAL BEATEN!',
      `CONTRACT ${q.contracts}/6 · JACKPOT x${q.jackpotX} · QUAY ${q.quayNo}`, 2.8);
  }
}
export function collapseBridge(r, ball) {
  r.quay.bridge = 2.5; pay(r, 'BRIDGE DROP', 2500); earn(r, 1);
  if (ball) { ball.vx *= 0.12; ball.vy = 50; }
  showBanner(r, 'BRIDGE DOWN!', 'BALL DROPS TO THE TABLE +2,500', 1.8);
}
export function grabMagnet(r, ball) {
  r.quay.magnet = 1.4; pay(r, 'TIDE MAGNET', 1500); earn(r, 2);
  if (ball) { ball.vx = -280; ball.vy = -540; }
}
export function startMission(r) {
  const q = r.quay;
  if (q.mission > 0) return false;
  q.tier = q.quayNo > 1 ? 2 : 1; if (q.tier > 1) earn(r, 6);
  q.need = q.tier + 2;
  q.mission = q.tier > 1 ? 45 : 60;
  q.hits = 0;
  showBanner(r, `TIER-${q.tier} RIVAL!`,
    `BREACH ${q.need}x IN ${q.mission}s · PAYS ${q.tier > 1 ? '40,000' : '25,000'} x${q.jackpotX}`, 2.6);
  return true;
}
export function updateQuayToys(r, dt) {
  const q = r.quay;
  q.bridge = Math.max(0, q.bridge - dt); q.magnet = Math.max(0, q.magnet - dt);
  if (q.mission > 0 && (q.mission -= dt) <= 0) {
    q.mission = 0; q.hits = 0;
    showBanner(r, 'RIVAL ESCAPED', 'MISSION LOST — LOCK AGAIN TO RETRY', 2);
  }
}
