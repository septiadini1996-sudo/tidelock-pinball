// T-I-D-E lanes and the skill shot: a new letter pays more,
// the full word pays its bonus and raises the tide hard.
import { POINTS, fmtPoints } from './points-table-for-every-shot.js';
import { award } from './award-points-into-the-hold.js';
import { raiseTide } from './raise-the-ember-tide.js';
import { showBanner } from './create-the-rules-state.js';

const LANE_LETTER = { laneT: 'T', laneI: 'I', laneD: 'D', laneE: 'E' };
const LANE_NAME = { laneT: 'T-LANE', laneI: 'I-LANE', laneD: 'D-LANE', laneE: 'E-LANE' };

export function isLaneSensor(id) {
  return id in LANE_LETTER;
}

function skillShot(rules) {
  const inWindow = rules.launchCharge >= 0.42 && rules.launchCharge <= 0.58
    && rules.now - rules.launchAt < 3.5;
  if (!inWindow) return;
  award(rules, 'SKILL SHOT', POINTS.skillShot);
  showBanner(
    rules, 'SKILL SHOT!',
    `+${fmtPoints(POINTS.skillShot)} INTO THE HOLD`, 1.8,
  );
  rules.launchCharge = -1;
}

export function applyLane(rules, sensorId) {
  skillShot(rules);
  const letter = LANE_LETTER[sensorId];
  if (rules.letters[letter]) {
    award(rules, LANE_NAME[sensorId], POINTS.laneLit);
    raiseTide(rules, 3);
    return;
  }
  rules.letters[letter] = true;
  award(rules, LANE_NAME[sensorId], rules.meta.upgrades.gilded ? 400 : POINTS.laneNew);
  raiseTide(rules, 8);
  if (Object.values(rules.letters).every(Boolean)) {
    rules.letters = { T: false, I: false, D: false, E: false };
    award(rules, 'TIDE WORD', POINTS.tideWord);
    rules.wordBonus += 5000;
    rules.missions.tideWords += 1;
    raiseTide(rules, 25);
    showBanner(rules, 'TIDE COMPLETE!', '+5,000 END-OF-BALL BONUS', 2);
  }
}
