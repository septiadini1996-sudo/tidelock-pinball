import { POINTS, fmtPoints } from './points-table-for-every-shot.js';
import { award } from './award-points-into-the-hold.js';
import { raiseTide } from './raise-the-ember-tide.js';
import { showBanner } from './create-the-rules-state.js';
const LANE_LETTER = { laneT: 'T', laneI: 'I', laneD: 'D', laneE: 'E' };
const LANE_NAME = { laneT: 'T-LANE', laneI: 'I-LANE', laneD: 'D-LANE', laneE: 'E-LANE' };
export function isLaneSensor(id) { return id in LANE_LETTER; }
function skillShot(r) {
  if (!(r.launchCharge >= .42 && r.launchCharge <= .58 && r.now - r.launchAt < 3.5)) return;
  award(r, 'SKILL SHOT', POINTS.skillShot);
  showBanner(r, 'SKILL SHOT!', `+${fmtPoints(POINTS.skillShot)} INTO THE HOLD`, 1.8);
  r.launchCharge = -1;
}
export function applyLane(r, sensorId) {
  skillShot(r); const letter = LANE_LETTER[sensorId];
  if (r.letters[letter]) { award(r, LANE_NAME[sensorId], POINTS.laneLit); raiseTide(r, 3); return; }
  r.letters[letter] = true;
  award(r, LANE_NAME[sensorId], r.meta.upgrades.gilded ? 400 : POINTS.laneNew);
  raiseTide(r, 8);
  if (Object.values(r.letters).every(Boolean)) {
    r.letters = { T: false, I: false, D: false, E: false };
    award(r, 'TIDE WORD', POINTS.tideWord); r.wordBonus += 5000;
    r.missions.tideWords += 1; raiseTide(r, 25);
    showBanner(r, 'TIDE COMPLETE!', '+5,000 END-OF-BALL BONUS', 2);
  }
}
