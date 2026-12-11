// EMBERTIDE lit shots, compact: the three shots the table is
// offering right now, priced at the current tide tier.
import { POINTS, tideMult } from '../rules.js';

export function litShotRows(rules, litNames) {
  const tier = tideMult(rules);
  const rows = [];
  if (litNames.has('GOLD LANE')) {
    rows.push({ name: 'GOLD LANE', value: POINTS.jackpot * tier });
  }
  if (litNames.has('FERRY RAMP')) {
    rows.push({ name: 'FERRY RAMP', value: rules.hold });
  }
  const letters = ['T', 'I', 'D', 'E'].filter((k) => rules.letters[k]).length;
  if (letters > 0) {
    rows.push({ name: `TIDE WORD ${letters}/4`, value: POINTS.tideWord * tier });
  }
  if (litNames.has('BALL LOCK')) {
    rows.push({ name: 'BALL LOCK', value: POINTS.lock * tier });
  }
  if (rows.length < 3) rows.push({ name: 'SKILL SHOT', value: POINTS.skillShot * tier });
  if (rows.length < 3) rows.push({ name: 'BUOY BUMPERS', value: POINTS.bumper * tier });
  return rows.slice(0, 3);
}

export function drawLitShots(ctx, text, rules, litNames, x, y, width, fmt) {
  const rows = litShotRows(rules, litNames);
  text('LIT NOW', x, y, 12, '#ffd257', 'left', 800);
  rows.forEach((row, i) => {
    const rowY = y + 24 + i * 26;
    ctx.beginPath();
    ctx.arc(x + 7, rowY, 6, 0, 2 * Math.PI);
    ctx.fillStyle = i % 2 ? '#FF7A2E' : '#2ee6c8';
    ctx.fill();
    text(row.name, x + 22, rowY, 13.5, '#f5ead2', 'left', 700);
    text(fmt(row.value), x + width, rowY, 15, '#FFD36B', 'right', 800);
  });
  return y + 24 + rows.length * 26;
}
