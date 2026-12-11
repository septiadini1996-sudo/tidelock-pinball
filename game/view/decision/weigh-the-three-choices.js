import { bankValue } from '../hud/draw-the-hold-panel.js';
export function threeChoices(r) {
  const gateOpen = r.tide >= 100 && r.gateTimer > 0;
  return [
    { n: 1, title: 'BANK THE HOLD', value: bankValue(r),
      note: r.cargoArmed ? 'RAMP PAYS HOLD x1.5' : 'FERRY RAMP BANKS IT ALL', hot: !gateOpen },
    { n: 2, title: gateOpen ? 'SHOOT GOLD LANE' : 'RIDE THE TIDE', value: 150000 * r.quay.jackpotX,
      note: gateOpen ? `GATE SHUTS IN ${Math.ceil(r.gateTimer)}s`
        : `${Math.max(0, 100 - Math.round(r.tide))} TIDE TO FULL · GATE OPENS`, hot: gateOpen },
    { n: 3, title: 'RISK THE DRAIN', value: Math.round(r.hold * .1),
      note: `KEEPS 10% · ${r.saveUsed ? 'NO SAVE LEFT' : 'SAVE READY'} · NUDGE x${r.nudgeLimit}`, hot: false },
  ];
}
