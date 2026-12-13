// Casting and the fight: power, patience, and reading the line.
//
// A cast is charged by holding, and where it lands is a choice: a soft
// cast drops in the reeds, a full one reaches the deep channel — if the
// rod is long enough. Then patience: the drawn fish circles, nibbles,
// and finally commits, and the angler has a breath to strike. The fight
// is a tension meter, not a button-mash: reel to gain line and tire the
// fish, ease off when it surges, and never let the needle touch the red
// end or the line snaps and the ledger keeps a blank line.

import { drawSpecies, rollWeightKg } from './species-table.js';
import { baitById, rodById } from './tackle-catalog.js';
import { DOCK, ZONE_BANDS, rodPose } from './lake-painting.js';
import { lakeSounds } from './lake-sounds.js';

export function zoneAtX(x) {
  if (x < ZONE_BANDS.open[0]) return 'reeds';
  if (x < ZONE_BANDS.deep[0]) return 'open';
  return 'deep';
}

export function surfaceYForZone(zone) {
  return zone === 'reeds' ? 562 : zone === 'open' ? 546 : 530;
}

export function spawnRipple(state, x, y, radius = 46, life = 1.5) {
  state.ripples.push({ x, y, radius, life, age: 0 });
}

export function spawnSplash(state, x, y, count = 16, color = '#eaf6f8') {
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (state.rng() - 0.5) * 1.7;
    const speed = 60 + state.rng() * 190;
    state.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 1.8 + state.rng() * 3.2,
      color,
      life: 0.55 + state.rng() * 0.5,
      age: 0,
    });
  }
}

export function updateEffects(state, dt) {
  for (const r of state.ripples) r.age += dt;
  state.ripples = state.ripples.filter((r) => r.age < r.life);
  for (const p of state.particles) {
    p.age += dt;
    p.vy += 520 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  state.particles = state.particles.filter((p) => p.age < p.life);
}

export function beginCharge(state) {
  state.mode = 'charging';
  state.power = 0;
}

export function updateCharge(state, dt) {
  state.power = Math.min(1, state.power + dt / 1.15);
}

// Let the cast fly. Bait is spent here, one piece per cast, and the fish
// that will find it is drawn now from the zone, the hour and the bait.
export function releaseCast(state) {
  const rod = rodById(state.rodId);
  const bait = baitById(state.baitId);
  state.spendBait();
  const reach = state.power * rod.castReach;
  const targetX = Math.min(1205, 458 + reach * (1228 - 458) + (state.rng() - 0.5) * 22);
  state.zone = zoneAtX(targetX);
  state.castTarget = { x: targetX, y: surfaceYForZone(state.zone) };
  const pose = rodPose(state);
  state.bobber = { x: pose.tipX, y: pose.tipY };
  state.castFrom = { x: pose.tipX, y: pose.tipY };
  state.castT = 0;
  state.mode = 'casting';
  lakeSounds.castWhoosh();

  const species = drawSpecies(state.rng, state.zone, state.ledger.phase, bait.tilt);
  state.pendingFish = { species, kg: rollWeightKg(state.rng, species) };
  const zoneWait = state.zone === 'deep' ? 1.35 : state.zone === 'reeds' ? 0.85 : 1.0;
  state.biteIn = ((3.2 + state.rng() * 4.6) * zoneWait) / bait.biteSpeed;
  state.nibbleIn = state.biteIn * (0.35 + state.rng() * 0.3);
  state.ledger.advance(4);
}

export function updateCastFlight(state, dt) {
  state.castT += dt;
  const t = Math.min(1, state.castT / 0.85);
  const from = state.castFrom;
  const to = state.castTarget;
  state.bobber.x = from.x + (to.x - from.x) * t;
  const arc = Math.sin(t * Math.PI) * (120 + Math.abs(to.x - from.x) * 0.16);
  state.bobber.y = from.y + (to.y - from.y) * t - arc;
  if (t >= 1) {
    state.mode = 'waiting';
    state.waitedFor = 0;
    lakeSounds.bobberPlop();
    spawnRipple(state, to.x, to.y + 4, 52, 1.6);
    spawnSplash(state, to.x, to.y, 8);
    state.say('', 'Watch the bobber. Strike when it plunges.');
  }
}

export function updateWaiting(state, dt) {
  state.waitedFor += dt;
  if (state.nibbleIn > 0) {
    state.nibbleIn -= dt;
    if (state.nibbleIn <= 0 && state.biteIn > 0.7) {
      lakeSounds.nibbleTick();
      spawnRipple(state, state.bobber.x, state.bobber.y + 5, 26, 1.0);
      state.nibbleIn = 0.8 + state.rng() * 1.4;
      if (state.waitedFor > state.biteIn - 1.2) state.nibbleIn = -1;
    }
  }
  state.biteIn -= dt;
  if (state.biteIn <= 0) {
    state.mode = 'bite';
    state.biteWindow = 0.95;
    lakeSounds.biteDing();
    spawnRipple(state, state.bobber.x, state.bobber.y + 6, 64, 1.4);
    spawnSplash(state, state.bobber.x, state.bobber.y, 10);
    state.say('!', 'Strike! Press SPACE or click — now!');
  }
}

// The bite window closes unstruck: the fish takes the bait and the
// ledger records nothing but the lesson.
export function updateBiteWindow(state, dt) {
  state.biteWindow -= dt;
  if (state.biteWindow <= 0) {
    state.mode = 'idle';
    state.pendingFish = null;
    state.bobber = null;
    state.say('Too slow.', 'It took the bait and left a ripple. Cast again.');
    state.ledger.advance(3);
  }
}

export function strikeHook(state) {
  const { species, kg } = state.pendingFish;
  const sizeFactor = 0.65 + Math.min(1.1, kg / species.maxKg);
  state.hooked = {
    species,
    kg,
    dist: Math.max(90, state.bobber.x - DOCK.endX),
    castDist: Math.max(90, state.bobber.x - DOCK.endX),
    tension: 20,
    stamina: species.fight.stamina * sizeFactor,
    maxStamina: species.fight.stamina * sizeFactor,
    surgeIn: species.fight.surgeEvery * (0.8 + state.rng() * 0.5),
    surgePhase: 'calm', // calm -> warning -> surging
    surgeT: 0,
    leapT: 0,
    reelClickT: 0,
    x: state.bobber.x,
    y: state.bobber.y,
  };
  state.mode = 'fighting';
  state.pendingFish = null;
  lakeSounds.hookSet();
  spawnSplash(state, state.hooked.x, state.hooked.y, 22);
  state.say(`${species.name} on!`, 'Hold to reel. Ease off when it surges.');
}

// One frame of the fight. `holding` is the reel input. Returns 'caught',
// 'snapped' or null; the caller settles the ledger either way.
export function updateFight(state, dt, holding) {
  const fish = state.hooked;
  const rod = rodById(state.rodId);
  const fight = fish.species.fight;
  const tired = 1 - fish.stamina / fish.maxStamina; // 0 fresh, 1 spent
  const pull = fight.strength * (1.15 - tired * 0.65);

  // Surge cycle: a warning shake, then the run itself.
  fish.surgeIn -= dt;
  if (fish.surgePhase === 'calm' && fish.surgeIn <= 0) {
    fish.surgePhase = 'warning';
    fish.surgeT = 0.45;
    state.say('It gathers itself…', 'Ease off — a surge is coming.');
  } else if (fish.surgePhase === 'warning') {
    fish.surgeT -= dt;
    if (fish.surgeT <= 0) {
      fish.surgePhase = 'surging';
      fish.surgeT = 0.85;
      lakeSounds.splash();
      spawnSplash(state, fish.x, fish.y, 26);
    }
  } else if (fish.surgePhase === 'surging') {
    fish.surgeT -= dt;
    if (fish.surgeT <= 0) {
      fish.surgePhase = 'calm';
      fish.surgeIn = fight.surgeEvery * (0.75 + state.rng() * 0.6) * (1 + tired * 0.7);
    }
  }
  const surging = fish.surgePhase === 'surging';

  if (holding) {
    const gain = 118 * (1 - fish.tension / 175) * (0.75 + tired * 0.55);
    fish.dist -= gain * dt;
    fish.stamina = Math.max(0, fish.stamina - dt * (7 + fight.strength * 5));
    fish.tension += dt * (30 * pull + (surging ? 52 * fight.surgePower : 0)) / rod.tensionGrace;
    fish.reelClickT -= dt;
    if (fish.reelClickT <= 0) {
      lakeSounds.reelClick();
      fish.reelClickT = 0.09;
    }
  } else {
    fish.tension -= dt * 34;
    fish.dist += dt * (surging ? 64 * fight.surgePower : 17 * pull);
    fish.stamina = Math.min(fish.maxStamina, fish.stamina + dt * 1.6);
  }
  if (surging && !holding) fish.tension += dt * 9 * fight.surgePower / rod.tensionGrace;

  fish.dist = Math.min(fish.dist, fish.castDist + 70);
  fish.tension = Math.max(0, fish.tension);
  fish.x = DOCK.endX + fish.dist;
  const baseY = surfaceYForZone(state.zone);
  fish.leapT = Math.max(0, fish.leapT - dt);
  if (surging && fish.leapT <= 0 && state.rng() < dt * 1.6) {
    fish.leapT = 0.62;
    spawnSplash(state, fish.x, baseY, 18);
  }
  const leap = fish.leapT > 0 ? Math.sin((0.62 - fish.leapT) / 0.62 * Math.PI) * 54 : 0;
  fish.y = baseY + Math.sin(state.time * 6) * 3 - leap;
  if (state.rng() < dt * 7) spawnRipple(state, fish.x, baseY + 6, 40, 1.1);

  if (fish.tension >= 100) {
    state.mode = 'idle';
    state.hooked = null;
    state.bobber = null;
    lakeSounds.lineSnap();
    state.say('The line snapped!', 'Too much tension. The fish keeps the bait as a trophy.');
    state.ledger.advance(5);
    return 'snapped';
  }
  if (fish.dist <= 30) {
    return 'caught';
  }
  return null;
}
