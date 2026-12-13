// The day itself, and the book that keeps it.
//
// A day runs from first light (05:30) to last (19:30). The clock moves
// while you fish and jumps a little with every cast, so dawn species give
// way to dusk species whether you are ready or not. Each day has a target
// in coins; every catch is written into the ledger with its species,
// weight, price, zone and the hour it was caught, and the ledger is what
// the shop panel shows when the day is weighed.

export const DAY_START_MIN = 5 * 60 + 30;
export const DAY_END_MIN = 19 * 60 + 30;

// Phase boundaries in minutes from midnight.
const PHASE_EDGES = [
  ['dawn', 7 * 60 + 30],
  ['morning', 11 * 60],
  ['midday', 14 * 60 + 30],
  ['afternoon', 17 * 60 + 30],
  ['dusk', DAY_END_MIN],
];

export function phaseAt(clockMin) {
  for (const [name, until] of PHASE_EDGES) {
    if (clockMin < until) return name;
  }
  return 'dusk';
}

export function clockText(clockMin) {
  const m = Math.max(0, Math.min(24 * 60 - 1, Math.floor(clockMin)));
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function targetForDay(day) {
  return 90 + (day - 1) * 45;
}

export class DayLedger {
  constructor() {
    this.day = 1;
    this.clockMin = DAY_START_MIN;
    this.entries = [];        // every catch, all days, oldest first
    this.coinsToday = 0;
    this.caughtToday = 0;
    this.bestToday = null;    // heaviest entry of the day
    this.speciesSeen = new Set();
    this.daysMet = 0;         // days the target was reached
  }

  get phase() {
    return phaseAt(this.clockMin);
  }

  get target() {
    return targetForDay(this.day);
  }

  get dayOver() {
    return this.clockMin >= DAY_END_MIN;
  }

  get targetMet() {
    return this.coinsToday >= this.target;
  }

  // Let time pass. Returns true when the light runs out.
  advance(minutes) {
    this.clockMin = Math.min(DAY_END_MIN, this.clockMin + minutes);
    return this.dayOver;
  }

  // Write a catch into the book and return the entry as written.
  recordCatch(species, kg, coins, zone) {
    const entry = {
      day: this.day,
      speciesId: species.id,
      name: species.name,
      kg,
      coins,
      zone,
      at: clockText(this.clockMin),
    };
    this.entries.push(entry);
    this.coinsToday += coins;
    this.caughtToday += 1;
    this.speciesSeen.add(species.id);
    if (!this.bestToday || kg > this.bestToday.kg) this.bestToday = entry;
    return entry;
  }

  // Close the day: settle whether the target was met, then open the next
  // page at first light. Coins and tackle are the angler's to keep.
  rollToNextDay() {
    if (this.targetMet) this.daysMet += 1;
    this.day += 1;
    this.clockMin = DAY_START_MIN;
    this.coinsToday = 0;
    this.caughtToday = 0;
    this.bestToday = null;
  }

  todaysEntries() {
    return this.entries.filter((e) => e.day === this.day);
  }
}
