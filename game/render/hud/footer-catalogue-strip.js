// Footer strip: the catalogue counted aloud — named shots,
// lamps, ramp, lock, multiball, pieces, marks, nights.
import { footerStrip } from '../../table.js';
import { INK, SCREEN, STAGE, VIEW } from '../palette.js';
import { fillBand, goldRule, stripColour } from './top-strip-and-now-line.js';

export function drawFooter(ctx, text, screen) {
  const y = VIEW.height - VIEW.footer;
  fillBand(ctx, y, VIEW.footer, stripColour());
  goldRule(ctx, y);
  text(footerStrip(), 12, y + 25, STAGE.hud ? 12.5 : 11, INK.gold, 'left', 700);
  if (screen === SCREEN.PLAY) {
    text(
      'FLIP · PLUNGE · NUDGE', VIEW.width - 12, y + 25,
      STAGE.hud ? 12.5 : 10.5, INK.muted, 'right',
    );
  }
}
