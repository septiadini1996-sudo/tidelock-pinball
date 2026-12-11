// A moment banner: the game shouting one true sentence.
import { INK } from '../ink/harbour-ink-palette.js';
import { roundBox } from '../ink/draw-a-filled-box.js';
import { fitText, text } from '../ink/write-one-line-of-text.js';
export function drawBanner(g, banner, w) {
  if (!banner) return;
  roundBox(g, w / 2 - 330, 92, 660, banner.sub ? 74 : 52, 10, 'rgba(120,20,0,0.94)', INK.gold, 2);
  fitText(g, banner.text, w / 2, banner.sub ? 118 : 118, 620, 30, '#ffffff');
  if (banner.sub) text(g, banner.sub, w / 2, 148, 16, INK.cream, 'center');
}
export function drawBottomBanner(g, s, w, h) {
  roundBox(g, 150, h - 96, w - 300, 54, 10, '#a01808', INK.gold, 2);
  fitText(g, s, w / 2, h - 69, w - 340, 34, '#ffffff');
}
