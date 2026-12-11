// Drawing lamp digits: four passes of growing glow so each
// lit lamp blooms like a harbour bulb.
import { LAMP_GLYPHS, glyphW } from './lamp-digit-glyphs.js';

export function lampDigits(ctx, text, cx, cy, size, stretch = 1) {
  const lamps = [];
  let x = cx - (glyphW(text) * size * stretch) / 2;
  for (const ch of text) {
    const glyph = LAMP_GLYPHS[ch] || LAMP_GLYPHS[' '];
    glyph.forEach((row, rowIndex) => {
      for (let col = 0; col < row.length; col += 1) {
        if (row[col] === '1') {
          lamps.push([x + (col + 0.5) * size * stretch, cy + (rowIndex - 3) * size]);
        }
      }
    });
    x += (glyph[0].length + 1) * size * stretch;
  }
  const passes = [
    [0.62 * size, 'rgba(255,124,0,0.15)'],
    [0.4 * size, '#ff9a1a'],
    [0.27 * size, '#ffc44d'],
    [0.15 * size, '#fffef8'],
  ];
  for (const [radius, colour] of passes) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    for (const [lx, ly] of lamps) {
      ctx.moveTo(lx + radius, ly);
      ctx.arc(lx, ly, radius, 0, 2 * Math.PI);
    }
    ctx.fill();
  }
}
