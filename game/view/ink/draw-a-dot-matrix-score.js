// The giant score, lit dots on a dark plaque like a real machine.
import { GLYPHS } from './dot-matrix-digit-glyphs.js';
import { fmt } from './format-a-score-with-commas.js';
export function dotScoreWidth(s, cell) {
  return s.length * cell * 6 - cell;
}
export function drawDotScore(g, value, cx, cy, cell, colour = '#ffb347') {
  const s = fmt(value);
  let x = cx - dotScoreWidth(s, cell) / 2;
  const y = cy - cell * 3.5;
  for (const ch of s) {
    const glyph = GLYPHS[ch] || GLYPHS[0];
    for (let row = 0; row < 7; row += 1) {
      for (let col = 0; col < 5; col += 1) {
        const lit = glyph[row][col] === '1';
        g.fillStyle = lit ? colour : 'rgba(255,160,60,0.13)';
        g.beginPath();
        g.arc(x + col * cell + cell / 2, y + row * cell + cell / 2, cell * 0.36, 0, Math.PI * 2);
        g.fill();
      }
    }
    x += cell * 6;
  }
}
