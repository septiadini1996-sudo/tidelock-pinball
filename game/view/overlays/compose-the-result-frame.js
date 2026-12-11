// Result frame: ferry sails left, manifest centre, ledger right.
import { drawSailingAway } from './draw-the-sailing-away.js';
import { drawPassengerManifest } from './draw-the-passenger-manifest.js';
import { drawResultLedger } from './draw-the-result-ledger.js';
import { drawBunting } from '../ink/draw-festival-bunting.js';
export function slimManifestOverlay() {
  return (g, _t, world) => {
    drawSailingAway(g, world.rules, 8, 92, 330, 560);
    drawPassengerManifest(g, world.rules, 346, 92, 560, 560);
    drawResultLedger(g, world.rules, 914, 92, 358, 560);
    drawBunting(g, 346, 84, 560);
  };
}
