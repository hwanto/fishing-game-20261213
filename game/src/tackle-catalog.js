// The tackle shop's shelves: three baits and three rods.
//
// Bait is spent one piece per cast and tilts which species find it (see
// species-table.js). Rods are kept for good: a better rod casts farther,
// which opens the deep channel, and forgives more tension before the line
// snaps. Prices are in coins, the same coins the ledger counts.

export const BAITS = [
  {
    id: 'worms',
    name: 'Garden Worms',
    price: 0,
    pack: 10,
    biteSpeed: 1.0,
    tilt: {},
    note: 'Free from the bucket by the dock.',
  },
  {
    id: 'corn',
    name: 'Sweet Corn',
    price: 18,
    pack: 8,
    biteSpeed: 1.15,
    tilt: { 'moon-carp': 2.6, 'sunperch': 1.8, 'glass-minnow': 0.4 },
    note: 'Carp and perch cannot leave it alone.',
  },
  {
    id: 'glow-lure',
    name: 'Glow Lure',
    price: 45,
    pack: 5,
    biteSpeed: 1.3,
    tilt: {
      'velvet-catfish': 2.4, 'dusk-eel': 2.6, 'ledger-koi': 2.0,
      'glass-minnow': 0.2, 'sunperch': 0.5,
    },
    note: 'A small green moon. The deep comes up to look.',
  },
];

export const RODS = [
  {
    id: 'bamboo-rod',
    name: 'Bamboo Rod',
    price: 0,
    castReach: 0.62,
    tensionGrace: 1.0,
    note: 'Grandfather\'s. Honest, springy, short.',
  },
  {
    id: 'carbon-rod',
    name: 'Carbon Rod',
    price: 120,
    castReach: 0.85,
    tensionGrace: 1.35,
    note: 'Reaches the deep; forgives a hard pull.',
  },
  {
    id: 'ledger-rod',
    name: 'Ledger Rod',
    price: 320,
    castReach: 1.0,
    tensionGrace: 1.7,
    note: 'Ink-black, brass-bound. The line obeys it.',
  },
];

export function baitById(id) {
  return BAITS.find((b) => b.id === id);
}

export function rodById(id) {
  return RODS.find((r) => r.id === id);
}
