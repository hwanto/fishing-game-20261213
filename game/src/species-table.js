// The eight fish of the lake, and where and when each one feeds.
//
// Every species carries its own table of weights: how likely it is in each
// casting zone (the reeds, the open water, the deep channel) and in each
// phase of the day (dawn through dusk). A cast lands in a zone at a phase,
// the bait tilts the table, and one fish is drawn from it. Weight and price
// follow from the species: heavier fish pay more, and the rare Ledger Koi
// pays like a page of gold.

export const ZONES = ['reeds', 'open', 'deep'];
export const PHASES = ['dawn', 'morning', 'midday', 'afternoon', 'dusk'];

export const SPECIES = [
  {
    id: 'glass-minnow',
    name: 'Glass Minnow',
    minKg: 0.05, maxKg: 0.25, coinsPerKg: 36,
    zones: { reeds: 10, open: 3, deep: 0 },
    phases: { dawn: 6, morning: 8, midday: 10, afternoon: 8, dusk: 4 },
    paint: { back: '#7fb3c8', belly: '#e8f4f6', fin: '#a8cede', stripe: '#4d8296' },
    shape: { length: 0.55, depth: 0.30, tail: 0.5 },
    fight: { strength: 0.25, stamina: 14, surgeEvery: 3.4, surgePower: 0.3 },
    blurb: 'Nearly see-through, and proud of it.',
  },
  {
    id: 'sunperch',
    name: 'Sunperch',
    minKg: 0.2, maxKg: 0.7, coinsPerKg: 30,
    zones: { reeds: 8, open: 6, deep: 1 },
    phases: { dawn: 10, morning: 8, midday: 4, afternoon: 5, dusk: 3 },
    paint: { back: '#d98a2b', belly: '#f7dd9a', fin: '#b85f1e', stripe: '#8a4a12' },
    shape: { length: 0.8, depth: 0.52, tail: 0.6 },
    fight: { strength: 0.45, stamina: 26, surgeEvery: 2.8, surgePower: 0.5 },
    blurb: 'Wears the sunrise all day long.',
  },
  {
    id: 'amber-trout',
    name: 'Amber Trout',
    minKg: 0.6, maxKg: 1.8, coinsPerKg: 20,
    zones: { reeds: 2, open: 9, deep: 4 },
    phases: { dawn: 9, morning: 9, midday: 3, afternoon: 5, dusk: 6 },
    paint: { back: '#8a5a33', belly: '#f2d8ae', fin: '#c47b3a', stripe: '#5e3c1e' },
    shape: { length: 1.15, depth: 0.38, tail: 0.8 },
    fight: { strength: 0.7, stamina: 44, surgeEvery: 2.2, surgePower: 0.8 },
    blurb: 'Leaps first, thinks later.',
  },
  {
    id: 'slate-pike',
    name: 'Slate Pike',
    minKg: 0.8, maxKg: 2.6, coinsPerKg: 22,
    zones: { reeds: 7, open: 5, deep: 2 },
    phases: { dawn: 7, morning: 6, midday: 5, afternoon: 7, dusk: 8 },
    paint: { back: '#4a5d5a', belly: '#c9d4c2', fin: '#33423f', stripe: '#d8e2c8' },
    shape: { length: 1.5, depth: 0.30, tail: 0.7 },
    fight: { strength: 0.95, stamina: 58, surgeEvery: 1.9, surgePower: 1.15 },
    blurb: 'A grey argument with teeth.',
  },
  {
    id: 'moon-carp',
    name: 'Moon Carp',
    minKg: 1.0, maxKg: 3.4, coinsPerKg: 16,
    zones: { reeds: 3, open: 8, deep: 6 },
    phases: { dawn: 4, morning: 5, midday: 6, afternoon: 8, dusk: 10 },
    paint: { back: '#9a8fb0', belly: '#ece5f2', fin: '#7a6f96', stripe: '#cbbfdd' },
    shape: { length: 1.35, depth: 0.5, tail: 0.9 },
    fight: { strength: 0.85, stamina: 80, surgeEvery: 2.6, surgePower: 0.7 },
    blurb: 'Slow, round, and quietly expensive.',
  },
  {
    id: 'velvet-catfish',
    name: 'Velvet Catfish',
    minKg: 2.0, maxKg: 6.0, coinsPerKg: 15,
    zones: { reeds: 0, open: 3, deep: 10 },
    phases: { dawn: 3, morning: 2, midday: 2, afternoon: 5, dusk: 10 },
    paint: { back: '#3d3550', belly: '#8d84a8', fin: '#2c2640', stripe: '#5a5178' },
    shape: { length: 1.7, depth: 0.42, tail: 0.6 },
    fight: { strength: 1.25, stamina: 110, surgeEvery: 2.4, surgePower: 1.0 },
    blurb: 'The deep channel keeps its own ledger.',
  },
  {
    id: 'dusk-eel',
    name: 'Dusk Eel',
    minKg: 0.4, maxKg: 1.1, coinsPerKg: 34,
    zones: { reeds: 1, open: 2, deep: 9 },
    phases: { dawn: 0, morning: 0, midday: 0, afternoon: 2, dusk: 12 },
    paint: { back: '#2e4a3e', belly: '#9fc4a8', fin: '#1f352b', stripe: '#c8e6c0' },
    shape: { length: 1.9, depth: 0.20, tail: 0.3 },
    fight: { strength: 0.8, stamina: 50, surgeEvery: 1.5, surgePower: 1.3 },
    blurb: 'Only clocks in when the light clocks out.',
  },
  {
    id: 'ledger-koi',
    name: 'Ledger Koi',
    minKg: 0.8, maxKg: 2.0, coinsPerKg: 95,
    zones: { reeds: 1, open: 1, deep: 1 },
    phases: { dawn: 3, morning: 1, midday: 1, afternoon: 1, dusk: 3 },
    paint: { back: '#e8a81c', belly: '#fdf0c0', fin: '#f5c542', stripe: '#fff7dd' },
    shape: { length: 1.2, depth: 0.46, tail: 1.0 },
    fight: { strength: 1.0, stamina: 70, surgeEvery: 2.0, surgePower: 1.0 },
    blurb: 'One golden page in a book of silver.',
  },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}

// Draw the fish that will find the bait. The bait's `tilt` map multiplies
// species weights (corn calls carp, a glow lure calls the deep), so gear
// changes what a cast can meet, not just how fast.
export function drawSpecies(rng, zone, phase, tilt) {
  let total = 0;
  const weights = SPECIES.map((s) => {
    const w = (s.zones[zone] ?? 0) * (s.phases[phase] ?? 0) * (tilt?.[s.id] ?? 1);
    total += w;
    return w;
  });
  if (total <= 0) return SPECIES[0];
  let roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[SPECIES.length - 1];
}

// Weight skews small: most fish are ordinary, a few are the story you tell.
export function rollWeightKg(rng, species) {
  const t = Math.pow(rng(), 1.6);
  return species.minKg + t * (species.maxKg - species.minKg);
}

export function priceCoins(species, kg) {
  return Math.max(1, Math.round(kg * species.coinsPerKg));
}
