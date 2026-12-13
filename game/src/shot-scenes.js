// Screenshot scenes: four honest moments of the game, set up on request.
//
// Opening the game with ?shot=cast (or fight, catch, ledger) arranges a
// real game state — a line out at dawn, a trout surging against the
// tension meter, a catch card being written, the ledger and shop open
// at dusk — and holds it still for the camera. Nothing here draws
// anything; it only deals the state the game's own painter renders, the
// same state a player reaches by playing. A seed makes it repeatable.

import { speciesById } from './species-table.js';
import { spawnRipple, spawnSplash, updateEffects } from './cast-and-fight.js';

function shadow(state, speciesId, x, y, dir, size) {
  state.shadowFish.push({
    species: speciesById(speciesId), x, y, dir, size,
    speed: 14 + state.rng() * 16,
  });
}

function settleEffects(state, seconds) {
  // Let splashes and ripples bloom to mid-life, then hold them there.
  const steps = 14;
  for (let i = 0; i < steps; i++) updateEffects(state, seconds / steps);
  state.freezeEffects = true;
}

export function applyShotScene(state, name) {
  const ledger = state.ledger;
  state.shotMode = true;

  if (name === 'cast') {
    // First light, line out in the open water, fish gathering.
    ledger.clockMin = 6 * 60 + 24;
    ledger.coinsToday = 34;
    ledger.caughtToday = 3;
    state.coins = 128;
    state.baitId = 'corn';
    state.baitStock = { worms: 7, corn: 6, 'glow-lure': 0 };
    state.mode = 'waiting';
    state.zone = 'open';
    state.bobber = { x: 812, y: 546 };
    shadow(state, 'amber-trout', 742, 574, 1, 76);
    shadow(state, 'sunperch', 884, 596, -1, 50);
    shadow(state, 'glass-minnow', 566, 588, 1, 36);
    shadow(state, 'moon-carp', 1036, 566, -1, 84);
    spawnRipple(state, 812, 552, 58, 1.8);
    spawnRipple(state, 812, 552, 34, 1.4);
    state.say('First light', 'The reeds, the open water, the deep channel — choose your cast.');
    settleEffects(state, 0.7);
  } else if (name === 'fight') {
    // A trout on, mid-surge warning, tension climbing into the amber.
    ledger.clockMin = 8 * 60 + 40;
    ledger.coinsToday = 52;
    ledger.caughtToday = 4;
    state.coins = 146;
    state.baitId = 'corn';
    state.baitStock = { worms: 7, corn: 5, 'glow-lure': 0 };
    state.mode = 'fighting';
    state.zone = 'open';
    const species = speciesById('amber-trout');
    state.hooked = {
      species, kg: 1.42,
      dist: 330, castDist: 470,
      tension: 68,
      stamina: 26, maxStamina: 48,
      surgeIn: 0, surgePhase: 'warning', surgeT: 0.45,
      leapT: 0.34, reelClickT: 0,
      x: 768, y: 500,
    };
    state.bobber = { x: 768, y: 546 };
    shadow(state, 'sunperch', 596, 600, 1, 48);
    shadow(state, 'moon-carp', 1010, 580, -1, 82);
    spawnSplash(state, 768, 546, 30);
    spawnRipple(state, 768, 552, 74, 1.6);
    state.say('Amber Trout on!', 'Hold to reel. Ease off when it surges.');
    settleEffects(state, 0.3);
  } else if (name === 'catch') {
    // The card: a moon carp weighed, priced and counted past target.
    ledger.clockMin = 16 * 60 + 20;
    ledger.coinsToday = 96;
    ledger.caughtToday = 7;
    state.coins = 214;
    state.baitId = 'corn';
    state.baitStock = { worms: 4, corn: 3, 'glow-lure': 0 };
    state.mode = 'caught';
    state.zone = 'open';
    const species = speciesById('moon-carp');
    state.lastCatch = ledger.recordCatch(species, 2.84, 45, 'open');
    ledger.coinsToday = 96; // the card shows the day as it stands
    ledger.caughtToday = 7;
    shadow(state, 'amber-trout', 700, 586, 1, 88);
    shadow(state, 'glass-minnow', 540, 600, -1, 38);
    state.say('', '');
    settleEffects(state, 0.2);
  } else if (name === 'ledger') {
    // Dusk: the book open, the day weighed, the shop beside it.
    ledger.clockMin = 18 * 60 + 5;
    state.coins = 214;
    state.baitId = 'corn';
    state.baitStock = { worms: 4, corn: 3, 'glow-lure': 0 };
    state.rodId = 'carbon-rod';
    state.ownedRods = new Set(['bamboo-rod', 'carbon-rod']);
    const day = [
      ['sunperch', 0.46, 14, 'reeds', '06:12'],
      ['amber-trout', 1.18, 24, 'open', '07:03'],
      ['glass-minnow', 0.14, 5, 'reeds', '08:47'],
      ['slate-pike', 1.64, 36, 'reeds', '11:26'],
      ['amber-trout', 0.92, 18, 'open', '14:15'],
      ['moon-carp', 2.84, 45, 'open', '16:20'],
    ];
    for (const [id, kg, coins, zone, at] of day) {
      const entry = ledger.recordCatch(speciesById(id), kg, coins, zone);
      entry.at = at;
    }
    ledger.coinsToday = 142;
    state.mode = 'panel';
    state.panel = 'book';
    shadow(state, 'velvet-catfish', 1046, 574, -1, 118);
    state.say('', '');
    settleEffects(state, 0.2);
  }
}
