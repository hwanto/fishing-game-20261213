// The ledger's paper face: HUD, meters, cards and the open book.
//
// Everything the angler reads is styled as ink on cream paper with brass
// rules — the HUD strip, the catch card that stamps each fish into the
// book, and the two-page spread where the day's ledger faces the tackle
// shop. Meters live at the bottom centre, large enough to read at a
// glance: cast power while charging, line tension and fish stamina
// while fighting.

import { SPECIES, speciesById } from './species-table.js';
import { BAITS, RODS, baitById, rodById } from './tackle-catalog.js';
import { clockText } from './day-ledger.js';
import { VIEW, ZONE_LABELS, paintFishBody } from './lake-painting.js';

const INK = '#2c2620';
const PAPER = '#f7efdb';
const PAPER_EDGE = '#d9c69a';
const BRASS = '#b9852f';
const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Segoe UI", Helvetica, Arial, sans-serif';

function paperPanel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(20,16,10,0.35)';
  ctx.beginPath();
  ctx.roundRect(x + 5, y + 7, w, h, 14);
  ctx.fill();
  ctx.fillStyle = PAPER;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = PAPER_EDGE;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(185,133,47,0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(x + 9, y + 9, w - 18, h - 18, 9);
  ctx.stroke();
}

function coinIcon(ctx, x, y, r) {
  ctx.fillStyle = '#e8b53a';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a8761c';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#8a5f10';
  ctx.font = `700 ${r * 1.15}px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('c', x, y + 1);
  ctx.textBaseline = 'alphabetic';
}

function heading(ctx, text, x, y, size, color = INK) {
  ctx.fillStyle = color;
  ctx.font = `700 ${size}px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y);
}

function ruleLine(ctx, x, y, w) {
  ctx.strokeStyle = 'rgba(185,133,47,0.7)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.stroke();
}

export function paintHud(ctx, state) {
  const ledger = state.ledger;
  ctx.fillStyle = 'rgba(16,24,36,0.72)';
  ctx.fillRect(0, 0, VIEW.w, 58);
  ctx.fillStyle = 'rgba(232,181,58,0.85)';
  ctx.fillRect(0, 58, VIEW.w, 2.5);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f7efdb';
  ctx.font = `700 25px ${SERIF}`;
  ctx.fillText('DAWN LEDGER', 22, 38);
  ctx.font = `600 16px ${SANS}`;
  ctx.fillStyle = '#cfe0ea';
  ctx.fillText(`Day ${ledger.day}`, 238, 37);

  // Clock and phase, centre.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f7efdb';
  ctx.font = `700 26px ${SERIF}`;
  ctx.fillText(clockText(ledger.clockMin), 560, 38);
  ctx.font = `600 15px ${SANS}`;
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText(ledger.phase, 640, 37);

  // Today's target as a filling bar.
  const barX = 712;
  const barW = 196;
  ctx.fillStyle = 'rgba(247,239,219,0.22)';
  ctx.beginPath();
  ctx.roundRect(barX, 20, barW, 15, 7);
  ctx.fill();
  const fill = Math.min(1, ledger.coinsToday / ledger.target);
  ctx.fillStyle = fill >= 1 ? '#7fc46a' : '#e8b53a';
  if (fill > 0) {
    ctx.beginPath();
    ctx.roundRect(barX, 20, Math.max(14, barW * fill), 15, 7);
    ctx.fill();
  }
  ctx.fillStyle = '#f7efdb';
  ctx.font = `700 15px ${SANS}`;
  ctx.fillText(`today ${ledger.coinsToday} / ${ledger.target}`, barX + barW / 2, 52);

  // Purse, bait and rod on the right.
  coinIcon(ctx, 946, 29, 11);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f7efdb';
  ctx.font = `700 21px ${SANS}`;
  ctx.fillText(String(state.coins), 964, 37);
  ctx.font = `600 15px ${SANS}`;
  ctx.fillStyle = '#cfe0ea';
  const bait = baitById(state.baitId);
  ctx.fillText(`${bait.name} ×${state.baitCount}`, 1030, 26);
  ctx.fillText(rodById(state.rodId).name, 1030, 47);
}

const PROMPTS = {
  idle: 'Hold SPACE or mouse to charge a cast · B shop · L ledger',
  charging: 'Release to cast — soft for the reeds, full for the deep',
  casting: '',
  waiting: 'Watch the bobber…',
  bite: 'STRIKE! SPACE or click!',
  fighting: 'Hold to reel · release when it surges',
  caught: 'SPACE to fish on · B shop · L ledger',
};

export function paintPrompt(ctx, state) {
  const text = PROMPTS[state.mode] ?? '';
  if (!text) return;
  ctx.font = `600 18px ${SANS}`;
  const w = ctx.measureText(text).width + 44;
  const x = (VIEW.w - w) / 2;
  const y = VIEW.h - 46;
  ctx.fillStyle = state.mode === 'bite' ? 'rgba(178,44,28,0.92)' : 'rgba(16,24,36,0.78)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 34, 17);
  ctx.fill();
  ctx.fillStyle = '#f7efdb';
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW.w / 2, y + 23);
}

export function paintPowerMeter(ctx, state) {
  if (state.mode !== 'charging') return;
  const w = 460;
  const x = (VIEW.w - w) / 2;
  const y = VIEW.h - 104;
  ctx.fillStyle = 'rgba(16,24,36,0.78)';
  ctx.beginPath();
  ctx.roundRect(x - 14, y - 30, w + 28, 62, 12);
  ctx.fill();
  ctx.fillStyle = '#f7efdb';
  ctx.font = `700 15px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('CAST POWER', x, y - 10);
  ctx.textAlign = 'right';
  const rod = rodById(state.rodId);
  const reach = state.power * rod.castReach;
  const zoneName = reach < 0.268 ? 'the reeds' : reach < 0.655 ? 'open water' : 'deep channel';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText(zoneName, x + w, y - 10);

  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fc46a');
  grad.addColorStop(0.55, '#e8b53a');
  grad.addColorStop(1, '#d2543a');
  ctx.fillStyle = 'rgba(247,239,219,0.20)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 17, 8);
  ctx.fill();
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(17, w * state.power), 17, 8);
  ctx.fill();
  // Zone ticks: where the reeds end and the deep begins, for this rod.
  ctx.fillStyle = 'rgba(247,239,219,0.85)';
  for (const edge of [0.268, 0.655]) {
    const tickX = x + (w * edge) / rod.castReach;
    if (tickX < x + w) ctx.fillRect(tickX - 1, y - 4, 2.4, 25);
  }
}

export function paintTensionMeter(ctx, state) {
  if (state.mode !== 'fighting' || !state.hooked) return;
  const fish = state.hooked;
  const w = 520;
  const x = (VIEW.w - w) / 2;
  const y = VIEW.h - 122;
  ctx.fillStyle = 'rgba(16,24,36,0.80)';
  ctx.beginPath();
  ctx.roundRect(x - 16, y - 34, w + 32, 96, 12);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f7efdb';
  ctx.font = `700 15px ${SANS}`;
  ctx.fillText('LINE TENSION', x, y - 13);
  ctx.textAlign = 'right';
  const warn = fish.surgePhase === 'warning' ? 'IT SURGES — EASE OFF!'
    : fish.surgePhase === 'surging' ? 'SURGING!'
    : fish.tension > 78 ? 'NEARLY SNAPPING!' : '';
  ctx.fillStyle = '#ff9a7a';
  ctx.font = `800 16px ${SANS}`;
  ctx.fillText(warn, x + w, y - 13);

  // Tension bar with safe, strained and snapping bands.
  const bands = [[0, 0.55, '#7fc46a'], [0.55, 0.8, '#e8b53a'], [0.8, 1, '#d2543a']];
  for (const [from, to, color] of bands) {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.32;
    ctx.fillRect(x + w * from, y, w * (to - from), 17);
    ctx.globalAlpha = 1;
  }
  const t = Math.min(1, fish.tension / 100);
  ctx.fillStyle = t > 0.8 ? '#ff6a4a' : t > 0.55 ? '#f2c14e' : '#9ed67e';
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(17, w * t), 17, 8);
  ctx.fill();

  // Fish stamina beneath: the fight ends when this empties and the
  // fish is close, so the angler can see the catch coming.
  const stamina = Math.max(0, fish.stamina / fish.maxStamina);
  ctx.fillStyle = 'rgba(247,239,219,0.20)';
  ctx.beginPath();
  ctx.roundRect(x, y + 25, w, 9, 4);
  ctx.fill();
  ctx.fillStyle = '#7fb3c8';
  if (stamina > 0) {
    ctx.beginPath();
    ctx.roundRect(x, y + 25, Math.max(9, w * stamina), 9, 4);
    ctx.fill();
  }
  ctx.fillStyle = '#cfe0ea';
  ctx.font = `600 12px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('fish stamina', x, y + 50);
  ctx.textAlign = 'right';
  ctx.fillText(`${fish.species.name} · ${fish.kg.toFixed(2)} kg`, x + w, y + 50);
}

export function paintMessage(ctx, state) {
  const msg = state.message;
  if (!msg || msg.t <= 0) return;
  const alpha = Math.min(1, msg.t / 0.5);
  ctx.globalAlpha = alpha;
  if (msg.title) {
    ctx.font = `700 44px ${SERIF}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(16,24,36,0.55)';
    ctx.fillText(msg.title, VIEW.w / 2 + 2, 152);
    ctx.fillStyle = '#fdf6e0';
    ctx.fillText(msg.title, VIEW.w / 2, 150);
  }
  if (msg.sub) {
    ctx.font = `600 19px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(16,24,36,0.55)';
    ctx.fillText(msg.sub, VIEW.w / 2 + 1.5, 184);
    ctx.fillStyle = '#f2e8ce';
    ctx.fillText(msg.sub, VIEW.w / 2, 182);
  }
  ctx.globalAlpha = 1;
}

export function paintCatchCard(ctx, state) {
  const entry = state.lastCatch;
  if (!entry) return;
  const species = speciesById(entry.speciesId);
  const w = 520;
  const h = 400;
  const x = (VIEW.w - w) / 2;
  const y = 128;
  paperPanel(ctx, x, y, w, h);

  heading(ctx, 'CAUGHT & COUNTED', VIEW.w / 2, y + 52, 30);
  ruleLine(ctx, x + 60, y + 68, w - 120);

  // The fish itself, large, over a wash of lake colour.
  ctx.fillStyle = 'rgba(95,150,170,0.20)';
  ctx.beginPath();
  ctx.ellipse(VIEW.w / 2, y + 152, 196, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  const size = Math.min(168, 118 + entry.kg * 15);
  paintFishBody(ctx, species, VIEW.w / 2, y + 156, size, 1,
    Math.sin(state.time * 3.2) * 0.6);

  heading(ctx, species.name, VIEW.w / 2, y + 248, 34);
  ctx.fillStyle = INK;
  ctx.font = `600 21px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText(`${entry.kg.toFixed(2)} kg · ${ZONE_LABELS[entry.zone]} · ${entry.at}`, VIEW.w / 2, y + 280);

  coinIcon(ctx, VIEW.w / 2 - 64, y + 316, 14);
  ctx.fillStyle = INK;
  ctx.font = `800 30px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText(`+${entry.coins} coins`, VIEW.w / 2 - 42, y + 327);

  ctx.font = `italic 600 17px ${SERIF}`;
  ctx.fillStyle = '#6b5a3e';
  ctx.textAlign = 'center';
  ctx.fillText(`“${species.blurb}”`, VIEW.w / 2, y + 358);

  const ledger = state.ledger;
  ctx.font = `700 16px ${SANS}`;
  ctx.fillStyle = ledger.targetMet ? '#4a7d34' : '#8a6a2a';
  ctx.fillText(
    ledger.targetMet
      ? `Day target met: ${ledger.coinsToday} / ${ledger.target} coins`
      : `Written in the ledger — today ${ledger.coinsToday} / ${ledger.target} coins`,
    VIEW.w / 2, y + 384);
}

// The open book: today's ledger on the left page, the tackle shop on the
// right. Clickable rows are recorded on state.clickRegions for the input
// handler; number keys buy the same rows.
export function paintLedgerShop(ctx, state) {
  const ledger = state.ledger;
  state.clickRegions = [];
  ctx.fillStyle = 'rgba(10,16,26,0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  const bookW = 1010;
  const bookH = 548;
  const bx = (VIEW.w - bookW) / 2;
  const by = 96;
  paperPanel(ctx, bx, by, bookW, bookH);
  ctx.strokeStyle = 'rgba(140,110,64,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(VIEW.w / 2, by + 16);
  ctx.lineTo(VIEW.w / 2, by + bookH - 16);
  ctx.stroke();

  // Left page: the day's ledger.
  const lx = bx + 44;
  const pageW = bookW / 2 - 88;
  heading(ctx, `Ledger — Day ${ledger.day}`, bx + bookW / 4, by + 54, 28);
  ruleLine(ctx, lx, by + 70, pageW);
  const entries = ledger.todaysEntries();
  ctx.font = `600 16.5px ${SANS}`;
  if (entries.length === 0) {
    ctx.fillStyle = '#8a7a5c';
    ctx.textAlign = 'center';
    ctx.fillText('No catches written yet today.', bx + bookW / 4, by + 118);
    ctx.fillText('The lake is waiting.', bx + bookW / 4, by + 144);
  }
  const shown = entries.slice(-9);
  shown.forEach((e, i) => {
    const ry = by + 104 + i * 30;
    const species = speciesById(e.speciesId);
    paintFishBody(ctx, species, lx + 32, ry - 6, 40, 1, 0);
    ctx.fillStyle = INK;
    ctx.textAlign = 'left';
    ctx.fillText(e.name, lx + 68, ry);
    ctx.textAlign = 'right';
    ctx.fillText(`${e.kg.toFixed(2)} kg`, lx + pageW - 86, ry);
    ctx.fillStyle = '#8a6a2a';
    ctx.font = `700 16.5px ${SANS}`;
    ctx.fillText(`${e.coins}c`, lx + pageW, ry);
    ctx.font = `600 16.5px ${SANS}`;
    ctx.fillStyle = 'rgba(140,110,64,0.35)';
    ctx.fillRect(lx, ry + 8, pageW, 1);
  });

  const totalsY = by + 392;
  ctx.fillStyle = '#8a7a5c';
  ctx.font = `italic 600 15.5px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText('Every fish weighed, priced and written — the book is kept honestly.',
    bx + bookW / 4, totalsY - 44);
  ruleLine(ctx, lx, totalsY - 16, pageW);
  ctx.fillStyle = INK;
  ctx.font = `700 18px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(`Caught today: ${ledger.caughtToday}`, lx, totalsY + 12);
  ctx.textAlign = 'right';
  ctx.fillText(`${ledger.coinsToday} / ${ledger.target} coins`, lx + pageW, totalsY + 12);
  if (ledger.bestToday) {
    ctx.textAlign = 'left';
    ctx.font = `600 16px ${SANS}`;
    ctx.fillStyle = '#6b5a3e';
    ctx.fillText(`Best: ${ledger.bestToday.name}, ${ledger.bestToday.kg.toFixed(2)} kg`, lx, totalsY + 40);
  }

  // Species checklist: silhouettes until caught.
  ctx.fillStyle = '#6b5a3e';
  ctx.font = `700 14px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('SPECIES IN THE BOOK', lx, by + 492);
  SPECIES.forEach((species, i) => {
    const cx = lx + 26 + i * 52;
    const seen = ledger.speciesSeen.has(species.id);
    const shownSpecies = seen ? species : {
      ...species,
      paint: { back: '#b8ab90', belly: '#cfc3a6', fin: '#b8ab90', stripe: '#b8ab90' },
    };
    paintFishBody(ctx, shownSpecies, cx, by + 516, 38, 1, 0, seen ? 1 : 0.8);
  });

  // Right page: the tackle shop.
  const rx = VIEW.w / 2 + 44;
  heading(ctx, 'Tackle Shop', bx + (bookW * 3) / 4, by + 54, 28);
  ruleLine(ctx, rx, by + 70, pageW);
  coinIcon(ctx, rx + 12, by + 96, 11);
  ctx.fillStyle = INK;
  ctx.font = `700 19px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(`${state.coins} coins in the purse`, rx + 32, by + 103);

  let rowY = by + 128;
  ctx.fillStyle = '#6b5a3e';
  ctx.font = `700 14px ${SANS}`;
  ctx.fillText('BAIT — ONE PIECE PER CAST', rx, rowY);
  rowY += 12;
  BAITS.forEach((bait, i) => {
    const owned = state.baitStock[bait.id] ?? 0;
    const equipped = state.baitId === bait.id;
    const affordable = state.coins >= bait.price;
    shopRow(ctx, state, rx, rowY, pageW, {
      key: String(i + 1),
      title: `${bait.name} ×${bait.pack}`,
      detail: bait.note,
      right: bait.price === 0 ? 'free' : `${bait.price}c`,
      badge: equipped ? `equipped · ${owned} left` : owned > 0 ? `${owned} in box` : '',
      dim: !affordable && !equipped,
      action: { kind: 'bait', id: bait.id },
    });
    rowY += 64;
  });

  rowY += 8;
  ctx.fillStyle = '#6b5a3e';
  ctx.font = `700 14px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('RODS — KEPT FOR GOOD', rx, rowY);
  rowY += 12;
  RODS.forEach((rod, i) => {
    const owned = state.ownedRods.has(rod.id);
    const equipped = state.rodId === rod.id;
    shopRow(ctx, state, rx, rowY, pageW, {
      key: String(i + 4),
      title: rod.name,
      detail: rod.note,
      right: owned ? 'owned' : `${rod.price}c`,
      badge: equipped ? 'in hand' : '',
      dim: !owned && state.coins < rod.price,
      action: { kind: 'rod', id: rod.id },
    });
    rowY += 64;
  });

  ctx.fillStyle = '#6b5a3e';
  ctx.font = `600 15px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText('Click a row or press its number · B / L / ESC to close the book',
    VIEW.w / 2, by + bookH + 34);
}

function shopRow(ctx, state, x, y, w, row) {
  const h = 56;
  ctx.fillStyle = row.badge.startsWith('equipped') || row.badge === 'in hand'
    ? 'rgba(127,196,106,0.20)' : 'rgba(185,133,47,0.10)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(185,133,47,0.45)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = BRASS;
  ctx.beginPath();
  ctx.arc(x + 22, y + h / 2, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.font = `800 15px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText(row.key, x + 22, y + h / 2 + 5.5);

  ctx.textAlign = 'left';
  ctx.fillStyle = row.dim ? '#9a8a6c' : INK;
  ctx.font = `700 18px ${SERIF}`;
  ctx.fillText(row.title, x + 46, y + 24);
  ctx.font = `600 13.5px ${SANS}`;
  ctx.fillStyle = row.dim ? '#b0a184' : '#6b5a3e';
  ctx.fillText(row.detail, x + 46, y + 44);

  ctx.textAlign = 'right';
  ctx.fillStyle = row.dim ? '#b0a184' : '#8a6a2a';
  ctx.font = `800 18px ${SANS}`;
  ctx.fillText(row.right, x + w - 14, y + 24);
  if (row.badge) {
    ctx.fillStyle = '#4a7d34';
    ctx.font = `700 13.5px ${SANS}`;
    ctx.fillText(row.badge, x + w - 14, y + 44);
  }
  state.clickRegions.push({ x, y, w, h, action: row.action });
}

export function paintDayEnd(ctx, state) {
  const ledger = state.ledger;
  ctx.fillStyle = 'rgba(10,16,26,0.5)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 560;
  const h = 392;
  const x = (VIEW.w - w) / 2;
  const y = 140;
  paperPanel(ctx, x, y, w, h);

  heading(ctx, `Day ${ledger.day} — the book closes`, VIEW.w / 2, y + 58, 30);
  ruleLine(ctx, x + 60, y + 74, w - 120);

  ctx.fillStyle = INK;
  ctx.font = `600 21px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText(`Caught ${ledger.caughtToday} fish for ${ledger.coinsToday} coins`, VIEW.w / 2, y + 122);
  ctx.fillText(`Target was ${ledger.target} coins`, VIEW.w / 2, y + 154);

  const met = ledger.targetMet;
  ctx.save();
  ctx.translate(VIEW.w / 2, y + 216);
  ctx.rotate(-0.06);
  ctx.strokeStyle = met ? '#4a7d34' : '#b04a34';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-150, -30, 300, 58, 8);
  ctx.stroke();
  ctx.fillStyle = met ? '#4a7d34' : '#b04a34';
  ctx.font = `800 30px ${SERIF}`;
  ctx.fillText(met ? 'TARGET MET' : 'SHORT OF TARGET', 0, 11);
  ctx.restore();

  if (ledger.bestToday) {
    ctx.fillStyle = '#6b5a3e';
    ctx.font = `italic 600 18px ${SERIF}`;
    ctx.fillText(
      `Best of the day: ${ledger.bestToday.name}, ${ledger.bestToday.kg.toFixed(2)} kg`,
      VIEW.w / 2, y + 292);
  }
  ctx.fillStyle = INK;
  ctx.font = `700 18px ${SANS}`;
  ctx.fillText(`Tomorrow's target: ${ledger.target + 45} coins · SPACE to sleep`, VIEW.w / 2, y + 340);
}

export function paintTitle(ctx, state) {
  ctx.fillStyle = 'rgba(10,16,26,0.34)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(16,24,36,0.6)';
  ctx.font = `700 92px ${SERIF}`;
  ctx.fillText('Dawn Ledger', VIEW.w / 2 + 3, 213);
  ctx.fillStyle = '#fdf6e0';
  ctx.fillText('Dawn Ledger', VIEW.w / 2, 210);
  ctx.font = `italic 600 24px ${SERIF}`;
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText('a fishing day, kept in ink', VIEW.w / 2, 252);

  const lines = [
    'Hold SPACE or the mouse to charge a cast, release to throw.',
    'Soft casts land in the reeds; full casts reach the deep channel.',
    'Strike when the bobber plunges. Reel gently — ease off on a surge,',
    'or the line snaps. Every catch is weighed, priced and written down.',
    'Meet the day\'s coin target before dusk. B opens the tackle shop.',
  ];
  ctx.font = `600 19px ${SANS}`;
  ctx.fillStyle = '#f2e8ce';
  lines.forEach((line, i) => ctx.fillText(line, VIEW.w / 2, 316 + i * 30));

  const pulse = 0.72 + 0.28 * Math.sin(state.time * 3);
  ctx.globalAlpha = pulse;
  ctx.font = `800 24px ${SANS}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Press SPACE to begin the day', VIEW.w / 2, 512);
  ctx.globalAlpha = 1;
}
