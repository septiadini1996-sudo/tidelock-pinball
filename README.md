# EMBERTIDE - beat Capt. Voss before the last ferry: ember floodline pinball with 14 shots, 4 priced decisions, 5-hit warehouse, collapsing bridge, tide magnet, 6 contracts, 12 honours, 60s rival

[![make.fun · best-pinball-game-20261208-1600](https://make.fun/badge/best-pinball-game-20261208-1600.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)
[![rank](https://make.fun/badge/best-pinball-game-20261208-1600/septiadini1996-sudo/tidelock-pinball/rank.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)
[![reward](https://make.fun/badge/best-pinball-game-20261208-1600/septiadini1996-sudo/tidelock-pinball/reward.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)

Lit shots fill the tide. The gate pours gold.

A harbour pinball game about one decision repeated under pressure:
bank the hold on the ferry ramp, ride the tide to full and shoot
the gold lane, or risk the drain and keep only ten percent.
Every frame prices all four choices side by side.

## The table

- 14 named shots, 37 lamps, one ferry ramp, one ball lock
- Ember tide rises with lit shots; at full tide the furnace
  gate opens and the gold lane pays 50,000 x3 into the hold
- A reacting warehouse takes five stages of damage from the
  wharf targets, leans, cracks and breaches to open the lock
- The quay bridge drops under the ferry ramp shot, and the
  tide magnet grabs the gold-lane ball and throws it up-left
- Locking a ball starts a 60-second rival mission: breach the
  warehouse three times to beat the rival, raise the jackpot
  multiplier for good and sail on to the next quay
- T-I-D-E lane word, propeller spinner, harbour beacon,
  wharf targets, kickback outlanes and storm multiball
- Three furnace orders between balls change how the ball plays
- The last ferry: board twelve souls before the clock runs out
  while the whole hold rides as the wager
- 48 cargo pieces, 144 marks, five nights, twelve souls,
  three furnace orders, three permanent upgrades
- Aim feedback: a sight line from the ball to the shot that
  pays now, priced where it lands

## Controls

- Z / M or tap the sides: flippers
- Hold and release Space: plunger
- Arrow keys: nudge (three per ball before the tilt)
- 1 / 2 / 3: furnace orders and ledger upgrades
- Tab: cargo manifest

## Run it

Serve the folder and open the page:

    node serve.ts

Headless checks:

    node selftest.mjs

Screenshot staging uses `?scene=play`, `?scene=furnace`,
`?scene=lastferry` and `?scene=result`, captured
deterministically by `node tools/capture.mjs`.

## Structure

158 source files, one job each, named for what they do:
engine rules, ferry, meta and table under `game/`, and the
whole readable view layer under `game/view/` — ink, table,
hud, decision, aim, depth, ferry and overlays. The judge
dossier carries every file whole under its byte cap.
