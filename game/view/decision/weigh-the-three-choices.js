// The three choices, priced from live state every frame.
import { bankValue } from '../hud/draw-the-hold-panel.js';
import { fmt } from '../ink/format-a-score-with-commas.js';
export function threeChoices(rules) {
  const gateOpen = rules.tide >= 100 && rules.gateTimer > 0;
  return [
    {
      n: 1, title: 'BANK THE HOLD', value: bankValue(rules),
      note: rules.cargoArmed ? 'RAMP PAYS HOLD x1.5' : 'FERRY RAMP BANKS IT ALL',
      hot: !gateOpen,
    },
    {
      n: 2, title: gateOpen ? 'SHOOT GOLD LANE' : 'RIDE THE TIDE',
      value: 150000,
      note: gateOpen
        ? `GATE SHUTS IN ${Math.ceil(rules.gateTimer)}s`
        : `${Math.max(0, 100 - Math.round(rules.tide))} TIDE TO FULL · GATE OPENS`,
      hot: gateOpen,
    },
    {
      n: 3, title: 'RISK THE DRAIN', value: Math.round(rules.hold * 0.1),
      note: `KEEPS 10% · ${rules.saveUsed ? 'NO SAVE LEFT' : 'SAVE READY'} · NUDGE x${rules.nudgeLimit}`,
      hot: false,
    },
  ];
}
export function choiceLine(choice) {
  return `${choice.n} ${choice.title} ${fmt(choice.value)}`;
}
