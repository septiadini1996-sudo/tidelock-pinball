// The 2D overlay canvas above the WebGL table, and the one
// text function every panel draws through.
import { FONT, VIEW } from '../palette.js';

export function createOverlay() {
  const canvas = document.createElement('canvas');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.position = 'fixed';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '5';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  function text(label, x, y, size, colour, align = 'left', weight = 600) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.fillStyle = colour;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y);
  }
  function fitTo(glCanvas) {
    const rect = glCanvas.getBoundingClientRect();
    canvas.style.left = `${rect.left}px`;
    canvas.style.top = `${rect.top}px`;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  }
  return { canvas, ctx, text, fitTo };
}
