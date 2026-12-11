// EMBERTIDE dot-matrix score digits: a 5x7 lamp grid per glyph,
// drawn as lit dots so the score reads like a harbour departure
// board at contact-sheet size.
const GLYPHS = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ',': ['00000', '00000', '00000', '00000', '00000', '01100', '00100'],
  '-': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
  '+': ['00000', '00100', '00100', '01110', '00100', '00100', '00000'],
};

export function dotScoreWidth(text, pitch) {
  return text.length * 6 * pitch - pitch;
}

// Draws the score centred on cx, top edge at y. Unlit lamps stay
// faintly visible so the board reads as hardware, not flat text.
export function drawDotScore(ctx, text, cx, y, pitch, lit, dim) {
  const width = dotScoreWidth(text, pitch);
  let x = cx - width / 2;
  for (const ch of text) {
    const glyph = GLYPHS[ch] || GLYPHS['0'];
    for (let row = 0; row < 7; row += 1) {
      for (let col = 0; col < 5; col += 1) {
        const on = glyph[row][col] === '1';
        ctx.fillStyle = on ? lit : dim;
        ctx.beginPath();
        ctx.arc(x + col * pitch, y + row * pitch, pitch * (on ? 0.42 : 0.3), 0, 2 * Math.PI);
        ctx.fill();
      }
    }
    x += 6 * pitch;
  }
  return width;
}
