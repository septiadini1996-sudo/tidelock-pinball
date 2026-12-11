import { INK } from '../ink/harbour-ink-palette.js';
import { panel } from '../ink/draw-a-panel-frame.js';
import { text } from '../ink/write-one-line-of-text.js';
import { fmt } from '../ink/format-a-score-with-commas.js';
import { threeChoices } from './weigh-the-three-choices.js';
import { fourthChoice } from './weigh-the-fourth-choice.js';
export function drawCompactPlayerPanel(g, rules, w, h) {
  const y = h - 196;
  panel(g, 10, y, w - 20, 154);
  text(g, `SCORE ${fmt(rules.score)} · TO BEAT VOSS ${fmt(212400)}`,
    w / 2, y + 24, 19, INK.gold, 'center');
  text(g, `QUAY DECISION — WAREHOUSE ${rules.quay.damage}/5 · JACKPOT x${rules.quay.jackpotX}`,
    w / 2, y + 46, 15, INK.cream, 'center');
  [...threeChoices(rules), fourthChoice(rules)].forEach((choice, i) => {
    const x = 22 + (i % 2) * ((w - 44) / 2);
    const rowY = y + 82 + Math.floor(i / 2) * 42;
    if (choice.hot) {
      g.fillStyle = '#a01808';
      g.beginPath(); g.roundRect(x - 6, rowY - 20, (w - 44) / 2 - 4, 38, 8); g.fill();
    }
    text(g, `${choice.n} ${choice.title}`, x, rowY, 16, '#ffffff', 'left');
    text(g, fmt(choice.value), x + (w - 44) / 2 - 16, rowY, 16, INK.gold, 'right');
  });
}
