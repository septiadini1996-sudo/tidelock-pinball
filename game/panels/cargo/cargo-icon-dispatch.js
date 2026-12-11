// Cargo icon dispatch: one ink, one size, twelve categories.
import { iconTeaRopeLampCharts } from './icons-tea-rope-lamp-charts.js';
import { iconBellsSailBrineCompass } from './icons-bells-sail-brine-compass.js';
import { iconChainFlagsFishMail } from './icons-chain-flags-fish-mail.js';

export function cargoIcon(ctx, name, x, y, ink = '#3a2812') {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  const drawn = iconTeaRopeLampCharts(ctx, name)
    || iconBellsSailBrineCompass(ctx, name)
    || iconChainFlagsFishMail(ctx, name);
  if (!drawn) ctx.strokeRect(-5, -5, 10, 10);
  ctx.restore();
}

export function shotHits(rules, shotName) {
  return rules.shotCounts[shotName] || 0;
}
