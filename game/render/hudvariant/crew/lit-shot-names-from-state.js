// Which shots are lit right now, read from letters, gate,
// hold and lock state. One set shared by panel and badges.
export function litShotNames(rules) {
  const lit = new Set();
  if (rules.letters.T) lit.add('T-LANE');
  if (rules.letters.I) lit.add('I-LANE');
  if (rules.letters.D) lit.add('D-LANE');
  if (rules.letters.E) lit.add('E-LANE');
  if (rules.gateTimer > 0) lit.add('GOLD LANE');
  if (rules.hold > 0) lit.add('FERRY RAMP');
  if (rules.lockCount === 1) lit.add('BALL LOCK');
  return lit;
}

export function wrapWords(text, maxChars) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line && (line + ' ' + word).length > maxChars) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines;
}
