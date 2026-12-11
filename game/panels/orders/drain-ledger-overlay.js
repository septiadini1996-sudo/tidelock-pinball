// The drain ledger between balls: banked, kept, drifted and
// the word bonus, every point of the ball accounted.
import { INK, fmt } from '../../render/palette.js';
import { box } from '../cover/panel-ink-and-box.js';

export function drainOverlay(row, ferrySailed) {
  return (ctx, text) => {
    box(ctx, 110, 440, 500, 300);
    text(`BALL ${row.ball} — ${row.where}`, 360, 486, 22, INK.gold, 'center', 800);
    text(`BANKED BY FERRY RAMP   ${fmt(row.banked)}`, 360, 536, 16, INK.cream, 'center', 700);
    if (row.wordBonus > 0) {
      text(`TIDE WORD BONUS   +${fmt(row.wordBonus)}`, 360, 566, 16, INK.cream, 'center', 700);
    }
    text(`KEPT FROM HOLD (10%)   ${fmt(row.kept)}`, 360, 596, 16, INK.cream, 'center', 700);
    text(`DRIFTED AWAY   ${fmt(row.drifted)}`, 360, 626, 16, INK.red, 'center', 700);
    text(`TIER ${row.tier} · ORDER ${row.order}`, 360, 664, 13, INK.muted, 'center', 700);
    text(
      ferrySailed ? 'THE LAST FERRY HAS SAILED' : 'CHOOSE YOUR NEXT ORDER',
      360, 702, 13, INK.cyan, 'center', 800,
    );
  };
}
