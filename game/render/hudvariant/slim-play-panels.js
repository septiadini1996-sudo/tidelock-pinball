// EMBERTIDE play panels, slim: ember tide and the hold on the
// left, the giant score-and-decision panel on the right, crew at
// the quay corners. The old bottom decision strip is gone; the
// decision now lives in the score panel, priced three ways.
import {
  a as tideTierOf, c as fmt, crew, frame,
  i as stage, l as tideMultOf, litShotNames, n as ink,
  s as disciplineRampOf, title, wrap,
} from './lit-shots-and-crew.js';
import { drawGiantScorePanel } from '../../decision/giant-score-and-decision-panel.js';

const EMBER = '#ff7a26';

function sideShading(ctx) {
  for (const x of [0, 1090]) {
    const grad = ctx.createLinearGradient(x, 0, x + 190, 0);
    grad.addColorStop(0, '#2e1d10');
    grad.addColorStop(0.5, '#3A2618');
    grad.addColorStop(1, '#241505');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 82, 190, 588);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1;
    for (let y = 130; y < 670; y += 48) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 190, y);
      ctx.stroke();
    }
  }
}

function tidePanel(ctx, text, rules, jackpotMoment) {
  frame(ctx, 8, 94, 196);
  title(text, 8, 94, 'EMBER TIDE');
  const tier = tideTierOf(rules);
  text(`${Math.round(rules.tide)}%`, 83, 160, jackpotMoment ? 54 : 46,
    tier.color, 'center', 800);
  text(`${tier.label} · TIER x${tideMultOf(rules)}`, 83, 196, 14,
    ink.cream, 'center', 700);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(20, 214, 126, 14);
  const filled = 126 * Math.min(Math.max(rules.tide, 0), 100) / 100;
  const bar = ctx.createLinearGradient(8, 0, 158, 0);
  const stops = disciplineRampOf(rules.tide).barStops;
  [0, 0.55, 1].forEach((at, i) => bar.addColorStop(at, stops[i] || EMBER));
  ctx.fillStyle = bar;
  ctx.fillRect(20, 214, filled, 14);
  const gateLine = rules.gateTimer > 0
    ? `GATE CLOSES ${rules.gateTimer.toFixed(1)}s`
    : rules.tide >= 100 ? 'GATE STANDS OPEN' : 'FULL TIDE OPENS GATE';
  wrap(gateLine, 16).forEach((line, i) => {
    text(line, 83, 250 + 17 * i, 12.5, ink.amber, 'center', 700);
  });
}

function holdPanel(ctx, text, rules, jackpotMoment) {
  frame(ctx, 8, 306, 196);
  title(text, 8, 306, 'IN THE HOLD');
  text(fmt(rules.hold), 83, 368, jackpotMoment ? 42 : 32,
    rules.hold > 0 ? ink.amber : ink.muted, 'center', 800);
  text('AT RISK', 83, 398, 12.5, ink.muted, 'center', 700);
  const bank = rules.cargoArmed ? Math.round(1.5 * rules.hold) : rules.hold;
  text(`RAMP BANKS ${fmt(bank)}`, 83, 426, 12.5, ink.cream, 'center', 600);
  text(`DRAIN KEEPS ${fmt(Math.round(0.1 * rules.hold))}`, 83, 446, 12.5,
    ink.cream, 'center', 600);
}

function crewAtQuay(ctx, text, rules) {
  const celebrating = Boolean(
    rules.banner && rules.banner.text === 'FURNACE JACKPOT!');
  crew(ctx, text, 205, 596, 'THE FERRYMAN', '#1d4258', '#241505', celebrating);
  crew(ctx, text, 905, 596, 'THE LAMPLIGHTER', '#175263', '#0d2f38', celebrating);
  crew(ctx, text, 212, 252, 'THE HARBOURMASTER', '#16344a', '#241505', celebrating);
}

function centreBanner(ctx, text, rules) {
  if (!rules.banner) return;
  const tilted = rules.banner.text.includes('TILT');
  const wide = stage.hudH && !tilted;
  const width = wide ? 720 : 640;
  const x = 640 - width / 2;
  const y = wide ? 112 : 238;
  const height = wide ? 146 : 118;
  ctx.fillStyle = tilted ? 'rgba(60,14,10,0.55)' : 'rgba(36,21,5,0.55)';
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 12);
  ctx.fill();
  ctx.strokeStyle = tilted ? ink.red : '#B8893A';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  text(rules.banner.text, 640, y + (wide ? 56 : 44), wide ? 62 : 46,
    tilted ? '#ff8a7a' : ink.gold, 'center', 800);
  text(rules.banner.sub, 640, y + (wide ? 114 : 88), wide ? 26 : 19,
    ink.cream, 'center', 700);
}

export function slimPlayPanels() {
  return (ctx, text, world) => {
    const rules = world.rules;
    const jackpotMoment = Boolean(
      stage.hudH && rules.banner && rules.banner.text === 'FURNACE JACKPOT!');
    sideShading(ctx);
    tidePanel(ctx, text, rules, jackpotMoment);
    holdPanel(ctx, text, rules, jackpotMoment);
    drawGiantScorePanel(ctx, text, rules, litShotNames(rules));
    crewAtQuay(ctx, text, rules);
    centreBanner(ctx, text, rules);
  };
}
