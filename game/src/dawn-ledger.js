// Dawn Ledger — boot, input and the day's loop.
//
// One state object carries the whole game: the ledger (clock, target,
// catch book), the purse and tackle, and whatever the line is doing.
// This module wires keyboard and mouse to the cast-and-fight logic,
// settles catches into the ledger, runs the shop, and paints each frame
// back to front: sky, hills, water, fish shadows, dock and angler, the
// line, then the paper — HUD, meters, cards and the open book.

import { DayLedger } from './day-ledger.js';
import { SPECIES, priceCoins } from './species-table.js';
import { BAITS, RODS, baitById, rodById } from './tackle-catalog.js';
import {
  beginCharge, releaseCast, strikeHook, updateBiteWindow, updateCastFlight,
  updateCharge, updateEffects, updateFight, updateWaiting,
  spawnRipple, spawnSplash,
} from './cast-and-fight.js';
import {
  VIEW, paintDockAndAngler, paintFishBody, paintFishShadow, paintForeground,
  paintHills, paintLineAndBobber, paintParticles, paintRipples, paintSky,
  paintWater, paintZoneMarks, paletteAt,
} from './lake-painting.js';
import {
  paintCatchCard, paintDayEnd, paintHud, paintLedgerShop, paintMessage,
  paintPowerMeter, paintPrompt, paintTensionMeter, paintTitle,
} from './panels-and-hud.js';
import { lakeSounds, toggleMute, wakeAudio } from './lake-sounds.js';
import { applyShotScene } from './shot-scenes.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || (Date.now() % 100000);

const state = {
  ledger: new DayLedger(),
  coins: 40,
  baitId: 'worms',
  baitStock: { worms: 12, corn: 0, 'glow-lure': 0 },
  rodId: 'bamboo-rod',
  ownedRods: new Set(['bamboo-rod']),
  mode: 'title',
  panel: null,
  power: 0,
  castT: 0,
  bobber: null,
  castFrom: null,
  castTarget: null,
  zone: 'open',
  pendingFish: null,
  approachFish: null,
  hooked: null,
  lastCatch: null,
  shadowFish: [],
  particles: [],
  ripples: [],
  message: { title: '', sub: '', t: 0 },
  time: 0,
  holding: false,
  shotMode: false,
  freezeEffects: false,
  clickRegions: [],
  rng: mulberry32(seed),
  say(title, sub) {
    this.message = { title, sub, t: title || sub ? 3.4 : 0 };
  },
  spendBait() {
    this.baitStock[this.baitId] = Math.max(0, (this.baitStock[this.baitId] ?? 0) - 1);
  },
};
Object.defineProperty(state, 'baitCount', {
  get() { return this.baitStock[this.baitId] ?? 0; },
});

// Ambient shadows drifting under the surface, common species mostly.
function stockShadows() {
  const common = ['glass-minnow', 'sunperch', 'amber-trout', 'moon-carp', 'sunperch', 'glass-minnow'];
  state.shadowFish = common.map((id, i) => ({
    species: SPECIES.find((s) => s.id === id),
    x: 520 + i * 118 + state.rng() * 60,
    y: 540 + state.rng() * 96,
    dir: i % 2 ? -1 : 1,
    size: 38 + state.rng() * 40,
    speed: 13 + state.rng() * 18,
  }));
}
stockShadows();

const shotName = params.get('shot');
if (shotName) {
  state.shadowFish = [];
  applyShotScene(state, shotName);
}

// --- settling ------------------------------------------------------------

function settleCatch() {
  const fish = state.hooked;
  const coins = priceCoins(fish.species, fish.kg);
  state.lastCatch = state.ledger.recordCatch(fish.species, fish.kg, coins, state.zone);
  state.coins += coins;
  state.hooked = null;
  state.bobber = null;
  state.approachFish = null;
  state.mode = 'caught';
  lakeSounds.splash();
  lakeSounds.catchChime();
  spawnSplash(state, 452, 540, 26);
  spawnRipple(state, 452, 548, 70, 1.6);
  state.ledger.advance(6);
  state.say('', '');
}

function maybeEndDay() {
  if (state.ledger.dayOver && ['idle', 'caught'].includes(state.mode)) {
    state.mode = 'dayend';
    lakeSounds.dayBell();
    return true;
  }
  return false;
}

function startNextDay() {
  state.ledger.rollToNextDay();
  state.mode = 'idle';
  state.lastCatch = null;
  state.say(`Day ${state.ledger.day}`, `Target: ${state.ledger.target} coins before dusk.`);
}

// --- shop ----------------------------------------------------------------

function shopAction(action) {
  if (action.kind === 'bait') {
    const bait = baitById(action.id);
    const owned = state.baitStock[bait.id] ?? 0;
    if (owned > 0 && state.baitId !== bait.id) {
      state.baitId = bait.id;
      lakeSounds.uiClick();
    } else if (state.coins >= bait.price) {
      state.coins -= bait.price;
      state.baitStock[bait.id] = owned + bait.pack;
      state.baitId = bait.id;
      lakeSounds.coinClink();
    } else {
      lakeSounds.deniedBuzz();
    }
  } else if (action.kind === 'rod') {
    const rod = rodById(action.id);
    if (state.ownedRods.has(rod.id)) {
      state.rodId = rod.id;
      lakeSounds.uiClick();
    } else if (state.coins >= rod.price) {
      state.coins -= rod.price;
      state.ownedRods.add(rod.id);
      state.rodId = rod.id;
      lakeSounds.coinClink();
    } else {
      lakeSounds.deniedBuzz();
    }
  }
}

// --- input ---------------------------------------------------------------

function pressAction() {
  wakeAudio();
  if (state.shotMode) return;
  if (state.mode === 'title') {
    state.mode = 'idle';
    state.say('Day 1', `Target: ${state.ledger.target} coins before dusk.`);
    return;
  }
  if (state.mode === 'panel') return;
  if (state.mode === 'dayend') {
    startNextDay();
    return;
  }
  if (state.mode === 'caught') {
    state.mode = 'idle';
    if (!maybeEndDay()) state.say('', '');
    return;
  }
  if (state.mode === 'bite') {
    strikeHook(state);
    state.approachFish = null;
    return;
  }
  if (state.mode === 'idle') {
    if (state.baitCount <= 0) {
      const fallback = BAITS.find((b) => (state.baitStock[b.id] ?? 0) > 0);
      if (fallback) {
        state.baitId = fallback.id;
        state.say(`Switched to ${fallback.name}`, 'Hold to charge a cast.');
      } else {
        state.mode = 'panel';
        state.panel = 'book';
        state.say('Out of bait', 'The dock bucket refills worms for free.');
      }
      return;
    }
    beginCharge(state);
  }
}

function releaseAction() {
  if (state.shotMode) return;
  if (state.mode === 'charging') releaseCast(state);
}

function toggleBook() {
  if (state.shotMode) return;
  if (state.mode === 'panel') {
    state.mode = state.lastCatch && state.panelReturn === 'caught' ? 'caught' : 'idle';
    state.panel = null;
    lakeSounds.uiClick();
    maybeEndDay();
  } else if (state.mode === 'idle' || state.mode === 'caught') {
    state.panelReturn = state.mode;
    state.mode = 'panel';
    state.panel = 'book';
    lakeSounds.uiClick();
  }
}

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === ' ' || key.startsWith('arrow')) event.preventDefault();
  if (key === ' ') {
    state.holding = true;
    pressAction();
  } else if (key === 'b' || key === 'l') {
    wakeAudio();
    toggleBook();
  } else if (key === 'escape' && state.mode === 'panel') {
    toggleBook();
  } else if (key === 'm') {
    wakeAudio();
    state.say(toggleMute() ? 'Sound off' : 'Sound on', '');
  } else if (state.mode === 'panel' && /^[1-6]$/.test(key)) {
    const index = Number(key) - 1;
    const action = index < 3
      ? { kind: 'bait', id: BAITS[index].id }
      : { kind: 'rod', id: RODS[index - 3].id };
    shopAction(action);
  }
});

window.addEventListener('keyup', (event) => {
  if (event.key === ' ') {
    state.holding = false;
    releaseAction();
  }
});

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW.w / rect.width),
    y: (event.clientY - rect.top) * (VIEW.h / rect.height),
  };
}

canvas.addEventListener('pointerdown', (event) => {
  wakeAudio();
  if (state.mode === 'panel' && !state.shotMode) {
    const point = canvasPoint(event);
    const hit = state.clickRegions.find((r) =>
      point.x >= r.x && point.x <= r.x + r.w && point.y >= r.y && point.y <= r.y + r.h);
    if (hit) shopAction(hit.action);
    return;
  }
  state.holding = true;
  pressAction();
});

window.addEventListener('pointerup', () => {
  if (state.holding) {
    state.holding = false;
    releaseAction();
  }
});

// --- the loop --------------------------------------------------------------

function update(dt) {
  state.time += dt;
  if (state.message.t > 0 && !state.shotMode) state.message.t -= dt;
  if (!state.freezeEffects) updateEffects(state, dt);

  for (const shadow of state.shadowFish) {
    shadow.x += shadow.dir * shadow.speed * dt;
    if (shadow.x > 1260) shadow.dir = -1;
    if (shadow.x < 470) shadow.dir = 1;
  }

  if (state.shotMode) return;

  const fishing = ['idle', 'charging', 'casting', 'waiting', 'bite', 'fighting'];
  if (fishing.includes(state.mode)) {
    state.ledger.advance(dt * 1.82);
  }

  if (state.mode === 'charging') updateCharge(state, dt);
  else if (state.mode === 'casting') updateCastFlight(state, dt);
  else if (state.mode === 'waiting') {
    updateWaiting(state, dt);
    trackApproachFish(dt);
  } else if (state.mode === 'bite') {
    updateBiteWindow(state, dt);
    if (state.mode === 'idle') {
      state.approachFish = null;
      maybeEndDay();
    }
  } else if (state.mode === 'fighting') {
    const outcome = updateFight(state, dt, state.holding);
    if (outcome === 'caught') settleCatch();
    else if (outcome === 'snapped') maybeEndDay();
  } else if (state.mode === 'idle') {
    maybeEndDay();
  }
}

// The drawn fish circles in toward the bobber while the angler waits.
function trackApproachFish(dt) {
  if (!state.pendingFish || !state.bobber) return;
  if (!state.approachFish) {
    const fromLeft = state.rng() < 0.5;
    state.approachFish = {
      species: state.pendingFish.species,
      x: state.bobber.x + (fromLeft ? -230 : 230),
      y: state.bobber.y + 34,
      dir: fromLeft ? 1 : -1,
      size: 62 + Math.min(70, state.pendingFish.kg * 20),
    };
  }
  const fish = state.approachFish;
  const dx = state.bobber.x - fish.x;
  fish.dir = dx >= 0 ? 1 : -1;
  fish.x += Math.sign(dx) * Math.min(Math.abs(dx), 52 * dt);
  fish.y += ((state.bobber.y + 26) - fish.y) * dt * 1.6;
}

function paint() {
  const pal = paletteAt(state.ledger.clockMin);
  paintSky(ctx, pal, state.ledger.clockMin, state.time);
  paintHills(ctx, pal);
  paintWater(ctx, pal, state.ledger.clockMin, state.time);
  paintZoneMarks(ctx, state.time);

  for (const shadow of state.shadowFish) {
    paintFishShadow(ctx, shadow.species, shadow.x, shadow.y, shadow.size, shadow.dir, state.time);
  }
  if (state.approachFish && (state.mode === 'waiting' || state.mode === 'bite')) {
    const fish = state.approachFish;
    paintFishShadow(ctx, fish.species, fish.x, fish.y, fish.size, fish.dir, state.time);
  }

  paintRipples(ctx, state.ripples);
  const pose = paintDockAndAngler(ctx, state, state.time);

  if (state.mode === 'fighting' && state.hooked) {
    const fish = state.hooked;
    const size = 78 + Math.min(112, fish.kg * 30);
    ctx.save();
    ctx.translate(fish.x, fish.y);
    ctx.rotate(fish.leapT > 0 ? -0.5 : Math.sin(state.time * 7) * 0.08);
    ctx.translate(-fish.x, -fish.y);
    paintFishBody(ctx, fish.species, fish.x, fish.y, size, -1,
      Math.sin(state.time * 11) * 1.1);
    ctx.restore();
  }

  paintLineAndBobber(ctx, state, pose, state.time);
  paintParticles(ctx, state.particles);
  paintForeground(ctx, state.time);

  if (state.mode !== 'title') paintHud(ctx, state);
  paintPowerMeter(ctx, state);
  paintTensionMeter(ctx, state);
  if (state.mode !== 'panel') paintPrompt(ctx, state);
  paintMessage(ctx, state);
  if (state.mode === 'caught') paintCatchCard(ctx, state);
  if (state.mode === 'panel') paintLedgerShop(ctx, state);
  if (state.mode === 'dayend') paintDayEnd(ctx, state);
  if (state.mode === 'title') paintTitle(ctx, state);
}

let lastStamp = performance.now();
function frame(stamp) {
  const dt = Math.min(0.05, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  update(dt);
  paint();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
