// EMBERTIDE sound: synthesized pinball effects, no assets.
import { createTonePlayer } from './sfx/synthesized-tone-player.js';
import { tableVoices } from './sfx/table-effect-voices.js';

export function createSfx() {
  const player = createTonePlayer();
  return { unlock: player.unlock, ...tableVoices(player.tone) };
}
