// Painting the lake: sky, hills, water, dock, angler, line and fish.
//
// Everything is drawn with canvas shapes each frame — no image assets —
// and the palette is keyed to the ledger clock, so dawn peach gives way
// to midday blue and then to dusk violet while the sun walks its arc and
// drags a column of light across the water. The three casting zones are
// readable in the water itself: pale shallows with reeds and lily pads,
// open water, and the dark deep channel between two buoys.

export const VIEW = { w: 1280, h: 720, horizon: 392 };
export const DOCK = { deckY: 482, startX: 96, endX: 438, anglerX: 396 };
export const ZONE_BANDS = {
  reeds: [472, 648],
  open: [664, 946],
  deep: [962, 1216],
};
export const ZONE_LABELS = { reeds: 'the reeds', open: 'open water', deep: 'deep channel' };

// Palette keyframes by clock minute: first light to last.
const PALETTE_STOPS = [
  { at: 330, skyTop: '#2c3a63', skyMid: '#7d6a9e', skyLow: '#f2a56b', sun: '#ffd9a0',
    hillFar: '#4a5578', hillNear: '#2f3d55', waterTop: '#5d7d96', waterDeep: '#1d3448',
    mist: 0.35, stars: 0.55 },
  { at: 480, skyTop: '#4a7fb5', skyMid: '#93b8d4', skyLow: '#f7d9a8', sun: '#fff0c4',
    hillFar: '#5d7d8c', hillNear: '#37505c', waterTop: '#6fa3b8', waterDeep: '#24506b',
    mist: 0.16, stars: 0 },
  { at: 750, skyTop: '#3f8fd2', skyMid: '#8ec9e8', skyLow: '#dff2f2', sun: '#fffbe8',
    hillFar: '#6d9a8a', hillNear: '#3f6b58', waterTop: '#5fb2c4', waterDeep: '#1f5f78',
    mist: 0.05, stars: 0 },
  { at: 990, skyTop: '#4a86c4', skyMid: '#a8c4dc', skyLow: '#f2dcae', sun: '#ffedb8',
    hillFar: '#5f7f8c', hillNear: '#38545a', waterTop: '#65a4b4', waterDeep: '#23536b',
    mist: 0.08, stars: 0 },
  { at: 1110, skyTop: '#3a3f6e', skyMid: '#9e6a8c', skyLow: '#f28c5a', sun: '#ffc98a',
    hillFar: '#4f4a6e', hillNear: '#2c2f4a', waterTop: '#5d7296', waterDeep: '#1c2c48',
    mist: 0.22, stars: 0.25 },
  { at: 1170, skyTop: '#232a4e', skyMid: '#5d4a72', skyLow: '#c96a5e', sun: '#ffab7a',
    hillFar: '#3a3a5c', hillNear: '#22263e', waterTop: '#44597e', waterDeep: '#16233c',
    mist: 0.3, stars: 0.7 },
];

function mixHex(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const mixed = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${mixed[0]},${mixed[1]},${mixed[2]})`;
}

export function paletteAt(clockMin) {
  const stops = PALETTE_STOPS;
  if (clockMin <= stops[0].at) return { ...stops[0] };
  for (let i = 1; i < stops.length; i++) {
    if (clockMin <= stops[i].at) {
      const a = stops[i - 1];
      const b = stops[i];
      const t = (clockMin - a.at) / (b.at - a.at);
      const out = { at: clockMin };
      for (const key of ['skyTop', 'skyMid', 'skyLow', 'sun', 'hillFar', 'hillNear', 'waterTop', 'waterDeep']) {
        out[key] = mixHex(a[key], b[key], t);
      }
      out.mist = a.mist + (b.mist - a.mist) * t;
      out.stars = a.stars + (b.stars - a.stars) * t;
      return out;
    }
  }
  return { ...stops[stops.length - 1] };
}

// The sun walks an arc: low in the east at dawn, high at midday, low in
// the west at dusk. Returns its centre and radius for sky and reflection.
export function sunSpot(clockMin) {
  const t = Math.max(0, Math.min(1, (clockMin - 330) / (1170 - 330)));
  const angle = Math.PI * (1 - t);
  return {
    x: 640 + Math.cos(angle) * 470,
    y: VIEW.horizon - 26 - Math.sin(angle) * 268,
    r: 30 + Math.sin(angle) * 6,
    t,
  };
}

export function paintSky(ctx, pal, clockMin, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 30);
  grad.addColorStop(0, pal.skyTop);
  grad.addColorStop(0.55, pal.skyMid);
  grad.addColorStop(1, pal.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, VIEW.horizon + 30);

  if (pal.stars > 0.02) {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 90; i++) {
      const sx = (i * 173.3) % VIEW.w;
      const sy = (i * 97.7) % 210;
      const twinkle = 0.5 + 0.5 * Math.sin(time * 1.7 + i * 2.3);
      ctx.globalAlpha = pal.stars * (0.25 + 0.75 * twinkle) * (1 - sy / 260);
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  const sun = sunSpot(clockMin);
  const glow = ctx.createRadialGradient(sun.x, sun.y, 0, sun.x, sun.y, 190);
  glow.addColorStop(0, 'rgba(255,214,150,0.55)');
  glow.addColorStop(1, 'rgba(255,214,150,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sun.x - 200, sun.y - 200, 400, 400);
  ctx.beginPath();
  ctx.arc(sun.x, sun.y, sun.r, 0, Math.PI * 2);
  ctx.fillStyle = pal.sun;
  ctx.fill();

  // Slow cloud bands, warm underneath at the day's edges.
  ctx.fillStyle = 'rgba(255,240,225,0.5)';
  const clouds = [[210, 128, 150], [560, 104, 190], [930, 142, 170], [1150, 96, 120]];
  for (const [cx, cy, cw] of clouds) {
    const drift = ((time * 4 + cx) % (VIEW.w + 320)) - 160;
    for (const [ox, oy, r] of [[0, 0, 0.32], [-0.3, 6, 0.24], [0.3, 7, 0.26], [0.05, -12, 0.22]]) {
      ctx.beginPath();
      ctx.ellipse(drift + ox * cw, cy + oy, r * cw, r * cw * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function pineTree(ctx, x, baseY, height, color) {
  ctx.fillStyle = color;
  const w = height * 0.34;
  for (let tier = 0; tier < 3; tier++) {
    const ty = baseY - height * (0.32 + tier * 0.26);
    const tw = w * (1 - tier * 0.24);
    ctx.beginPath();
    ctx.moveTo(x - tw / 2, ty);
    ctx.lineTo(x + tw / 2, ty);
    ctx.lineTo(x, ty - height * 0.42);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(x - 2, baseY - height * 0.3, 4, height * 0.3);
}

export function paintHills(ctx, pal) {
  // Far ridge.
  ctx.fillStyle = pal.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.horizon);
  ctx.quadraticCurveTo(240, VIEW.horizon - 118, 520, VIEW.horizon - 64);
  ctx.quadraticCurveTo(800, VIEW.horizon - 128, 1060, VIEW.horizon - 70);
  ctx.quadraticCurveTo(1200, VIEW.horizon - 44, VIEW.w, VIEW.horizon - 58);
  ctx.lineTo(VIEW.w, VIEW.horizon);
  ctx.closePath();
  ctx.fill();

  // Near shore with its pine line.
  ctx.fillStyle = pal.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.horizon + 6);
  ctx.quadraticCurveTo(320, VIEW.horizon - 46, 660, VIEW.horizon - 22);
  ctx.quadraticCurveTo(980, VIEW.horizon - 52, VIEW.w, VIEW.horizon - 18);
  ctx.lineTo(VIEW.w, VIEW.horizon + 6);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 46; i++) {
    const x = 14 + i * 28 + ((i * 37) % 13);
    const shoreY = VIEW.horizon - 14 - Math.sin(i * 0.7) * 10;
    pineTree(ctx, x, shoreY + 8, 34 + ((i * 53) % 30), pal.hillNear);
  }

  // Mist lying on the waterline.
  if (pal.mist > 0.02) {
    const mist = ctx.createLinearGradient(0, VIEW.horizon - 26, 0, VIEW.horizon + 44);
    mist.addColorStop(0, 'rgba(240,244,248,0)');
    mist.addColorStop(0.5, `rgba(240,244,248,${pal.mist})`);
    mist.addColorStop(1, 'rgba(240,244,248,0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, VIEW.horizon - 26, VIEW.w, 70);
  }
}

export function paintWater(ctx, pal, clockMin, time) {
  const grad = ctx.createLinearGradient(0, VIEW.horizon, 0, VIEW.h);
  grad.addColorStop(0, pal.waterTop);
  grad.addColorStop(0.35, mixHex('#3d6a86', pal.waterDeep.startsWith('#') ? pal.waterDeep : '#1d3448', 0.4));
  grad.addColorStop(1, pal.waterDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.horizon, VIEW.w, VIEW.h - VIEW.horizon);

  // Zone tints: pale shallows by the reeds, a dark lane for the channel,
  // each fading in and out so the water never shows a hard edge.
  const tintBand = (x0, x1, rgba) => {
    const fade = 90;
    const grad = ctx.createLinearGradient(x0 - fade, 0, x1 + fade, 0);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(fade / (x1 - x0 + fade * 2), rgba);
    grad.addColorStop(1 - fade / (x1 - x0 + fade * 2), rgba);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x0 - fade, VIEW.horizon, x1 - x0 + fade * 2, VIEW.h - VIEW.horizon);
  };
  tintBand(ZONE_BANDS.reeds[0], ZONE_BANDS.reeds[1], 'rgba(190,230,205,0.13)');
  tintBand(ZONE_BANDS.deep[0], ZONE_BANDS.deep[1] + 40, 'rgba(8,20,44,0.30)');

  // The sun's reflection: a shimmering column of dashes.
  const sun = sunSpot(clockMin);
  ctx.fillStyle = 'rgba(255,216,150,0.5)';
  for (let row = 0; row < 26; row++) {
    const y = VIEW.horizon + 8 + row * 12.4;
    const spread = 26 + row * 4.6;
    for (let k = 0; k < 5; k++) {
      const wobble = Math.sin(time * 2.2 + row * 1.7 + k * 2.9) * spread * 0.55;
      const dashW = 9 + ((row * 31 + k * 17) % 20);
      ctx.globalAlpha = 0.26 - row * 0.007;
      ctx.fillRect(sun.x + wobble - dashW / 2, y, dashW, 2.6);
    }
  }
  ctx.globalAlpha = 1;

  // Gentle wave strokes drifting across the whole lake.
  ctx.strokeStyle = 'rgba(235,248,250,0.20)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 44; i++) {
    const y = VIEW.horizon + 16 + ((i * 61) % 300);
    const x = ((i * 211 + time * (7 + (i % 5) * 2)) % (VIEW.w + 90)) - 45;
    const len = 22 + (i % 4) * 13;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 2.4, x + len, y);
    ctx.stroke();
  }
}

export function paintZoneMarks(ctx, time) {
  // Lily pads and reed tufts in the shallows.
  const pads = [[512, 566, 26], [586, 606, 32], [540, 648, 22], [626, 556, 20], [492, 622, 18]];
  for (const [x, y, r] of pads) {
    ctx.fillStyle = '#3e7d52';
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.34, 0, 0.35, Math.PI * 2 - 0.35);
    ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.3, y - 2, r * 0.4, r * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e88bb0';
  ctx.beginPath();
  ctx.ellipse(586, 598, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  for (const baseX of [486, 512, 606, 632]) {
    for (let s = 0; s < 6; s++) {
      const x = baseX + s * 5 - 12;
      const sway = Math.sin(time * 1.3 + s * 1.1 + baseX) * 3;
      ctx.strokeStyle = s % 2 ? '#2f6b46' : '#3c8455';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x, 596);
      ctx.quadraticCurveTo(x + sway * 0.4, 548, x + sway, 508 - (s % 3) * 14);
      ctx.stroke();
      if (s % 3 === 0) {
        ctx.fillStyle = '#6b4a2a';
        ctx.fillRect(x + sway - 2.4, 496 - (s % 3) * 14, 4.8, 20);
      }
    }
  }

  // Channel buoys, bobbing.
  for (const bx of [ZONE_BANDS.deep[0] - 6, ZONE_BANDS.deep[1] + 18]) {
    const by = 512 + Math.sin(time * 1.6 + bx) * 3;
    ctx.fillStyle = '#c94f38';
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + 8);
    ctx.lineTo(bx + 11, by + 8);
    ctx.lineTo(bx + 6, by - 12);
    ctx.lineTo(bx - 6, by - 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4e9d8';
    ctx.fillRect(bx - 8, by - 3, 16, 5);
    ctx.strokeStyle = 'rgba(240,250,250,0.35)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(bx, by + 11, 22 + Math.sin(time * 1.6 + bx) * 3, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Zone names, written small on the water.
  ctx.font = '600 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(240,248,244,0.62)';
  ctx.fillText('the reeds', 560, 668);
  ctx.fillText('open water', 805, 668);
  ctx.fillText('deep channel', 1089, 668);
}

// Where the rod is and how it bends, for painting and for the line.
// angle: radians above horizontal; bend: 0 straight to 1 fully loaded.
export function rodPose(state) {
  const handX = DOCK.anglerX + 26;
  const handY = DOCK.deckY - 86;
  let angle = -0.72;
  let bend = 0.06;
  if (state.mode === 'charging') {
    angle = -0.72 - state.power * 0.55;
    bend = 0.1 + state.power * 0.5;
  } else if (state.mode === 'casting') {
    const t = Math.min(1, state.castT / 0.32);
    angle = -1.25 + t * 1.05;
    bend = 0.55 * (1 - t) + 0.05;
  } else if (state.mode === 'fighting' && state.hooked) {
    angle = -0.5 - state.hooked.tension * 0.004;
    bend = 0.25 + state.hooked.tension * 0.0075;
  } else if (state.mode === 'waiting' || state.mode === 'bite') {
    angle = -0.62;
    bend = state.mode === 'bite' ? 0.3 : 0.1;
  }
  const length = 208;
  const tipX = handX + Math.cos(angle) * length;
  const tipY = handY + Math.sin(angle) * length - bend * 26;
  return { handX, handY, tipX, tipY, angle, bend, length };
}

export function paintDockAndAngler(ctx, state, time) {
  // Grassy bank at the left edge.
  ctx.fillStyle = '#2c4a38';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.h);
  ctx.lineTo(0, 452);
  ctx.quadraticCurveTo(90, 430, 168, 470);
  ctx.quadraticCurveTo(210, 520, 196, VIEW.h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#38604a';
  ctx.beginPath();
  ctx.ellipse(70, 458, 96, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  pineTree(ctx, 52, 452, 128, '#22402f');
  pineTree(ctx, 118, 466, 92, '#2a4d38');

  // Pier posts, then planks.
  ctx.fillStyle = '#4a3826';
  for (const px of [150, 248, 346, 424]) {
    ctx.fillRect(px, DOCK.deckY + 6, 11, 96);
  }
  ctx.fillStyle = '#7a5c3d';
  ctx.fillRect(DOCK.startX, DOCK.deckY, DOCK.endX - DOCK.startX, 13);
  ctx.fillStyle = '#8d6c48';
  for (let x = DOCK.startX + 4; x < DOCK.endX - 8; x += 26) {
    ctx.fillRect(x, DOCK.deckY + 1.5, 21, 4);
  }
  ctx.fillStyle = 'rgba(30,20,12,0.35)';
  ctx.fillRect(DOCK.startX, DOCK.deckY + 13, DOCK.endX - DOCK.startX, 5);

  // Tackle box and bucket on the pier.
  ctx.fillStyle = '#a8432f';
  ctx.fillRect(300, DOCK.deckY - 22, 46, 22);
  ctx.fillStyle = '#c4553c';
  ctx.fillRect(300, DOCK.deckY - 28, 46, 8);
  ctx.strokeStyle = '#5e2a1e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(323, DOCK.deckY - 28, 11, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#54626e';
  ctx.beginPath();
  ctx.moveTo(356, DOCK.deckY - 24);
  ctx.lineTo(382, DOCK.deckY - 24);
  ctx.lineTo(378, DOCK.deckY);
  ctx.lineTo(360, DOCK.deckY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7d94a6';
  ctx.beginPath();
  ctx.ellipse(369, DOCK.deckY - 24, 13, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // The angler: mustard coat, teal hat, boots planted at the pier's end.
  const ax = DOCK.anglerX;
  const feetY = DOCK.deckY;
  const bob = Math.sin(time * 1.4) * 1.1;
  ctx.strokeStyle = '#33404f';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ax - 4, feetY - 52 + bob);
  ctx.lineTo(ax - 9, feetY - 4);
  ctx.moveTo(ax + 6, feetY - 52 + bob);
  ctx.lineTo(ax + 13, feetY - 4);
  ctx.stroke();
  ctx.fillStyle = '#26313d';
  ctx.fillRect(ax - 17, feetY - 7, 17, 7);
  ctx.fillRect(ax + 7, feetY - 7, 17, 7);

  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(ax - 17, feetY - 108 + bob);
  ctx.quadraticCurveTo(ax + 2, feetY - 120 + bob, ax + 18, feetY - 106 + bob);
  ctx.lineTo(ax + 15, feetY - 48 + bob);
  ctx.quadraticCurveTo(ax, feetY - 40 + bob, ax - 15, feetY - 48 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b9852f';
  ctx.fillRect(ax - 15, feetY - 66 + bob, 31, 6);

  ctx.fillStyle = '#e8b48c';
  ctx.beginPath();
  ctx.arc(ax + 3, feetY - 124 + bob, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e6b6b';
  ctx.beginPath();
  ctx.ellipse(ax + 3, feetY - 133 + bob, 21, 6, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ax + 3, feetY - 134 + bob, 12.5, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#c4553c';
  ctx.fillRect(ax - 9, feetY - 137 + bob, 24, 4.5);

  // Arms reaching to the rod grip, then the rod itself, bent by its load.
  const pose = rodPose(state);
  ctx.strokeStyle = '#c99334';
  ctx.lineWidth = 9.5;
  ctx.beginPath();
  ctx.moveTo(ax + 12, feetY - 100 + bob);
  ctx.quadraticCurveTo(ax + 26, feetY - 92 + bob, pose.handX, pose.handY);
  ctx.stroke();
  ctx.strokeStyle = '#a87c2a';
  ctx.beginPath();
  ctx.moveTo(ax + 10, feetY - 92 + bob);
  ctx.quadraticCurveTo(ax + 20, feetY - 80 + bob, pose.handX - 9, pose.handY + 7);
  ctx.stroke();

  const midX = pose.handX + Math.cos(pose.angle) * pose.length * 0.55;
  const midY = pose.handY + Math.sin(pose.angle) * pose.length * 0.55 + pose.bend * 30;
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(pose.handX - Math.cos(pose.angle) * 34, pose.handY - Math.sin(pose.angle) * 34);
  ctx.quadraticCurveTo(midX, midY, pose.tipX, pose.tipY);
  ctx.stroke();
  ctx.strokeStyle = '#7d6444';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(pose.handX, pose.handY);
  ctx.quadraticCurveTo(midX, midY, pose.tipX, pose.tipY);
  ctx.stroke();
  // Reel drum under the grip.
  ctx.fillStyle = '#39434e';
  ctx.beginPath();
  ctx.arc(pose.handX - 4, pose.handY + 13, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8b280';
  ctx.beginPath();
  ctx.arc(pose.handX - 4, pose.handY + 13, 3.4, 0, Math.PI * 2);
  ctx.fill();
  return pose;
}

// One fish, drawn from its species paint and shape. `size` is body length
// in pixels; `facing` is 1 (right) or -1 (left); `wiggle` bends the tail.
export function paintFishBody(ctx, species, x, y, size, facing, wiggle, alpha = 1) {
  const depth = size * species.shape.depth;
  const tailLen = size * 0.30 * species.shape.tail + size * 0.08;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.globalAlpha = alpha;

  // Tail fin, forked, sweeping with the wiggle.
  ctx.fillStyle = species.paint.fin;
  ctx.beginPath();
  ctx.moveTo(-size * 0.42, 0);
  ctx.quadraticCurveTo(-size * 0.42 - tailLen * 0.7, -depth * 0.72 + wiggle * 6,
    -size * 0.42 - tailLen, -depth * 0.86 + wiggle * 9);
  ctx.quadraticCurveTo(-size * 0.42 - tailLen * 0.55, wiggle * 4,
    -size * 0.42 - tailLen, depth * 0.86 + wiggle * 9);
  ctx.quadraticCurveTo(-size * 0.42 - tailLen * 0.7, depth * 0.72 + wiggle * 6,
    -size * 0.42, 0);
  ctx.closePath();
  ctx.fill();

  // Body: a pointed oval, back colour over belly colour.
  const bodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(size * 0.52, 0);
    ctx.quadraticCurveTo(size * 0.18, -depth * 0.95, -size * 0.30, -depth * 0.52);
    ctx.quadraticCurveTo(-size * 0.48, -depth * 0.18, -size * 0.46, 0);
    ctx.quadraticCurveTo(-size * 0.48, depth * 0.18, -size * 0.30, depth * 0.52);
    ctx.quadraticCurveTo(size * 0.18, depth * 0.95, size * 0.52, 0);
    ctx.closePath();
  };
  bodyPath();
  ctx.fillStyle = species.paint.belly;
  ctx.fill();
  ctx.save();
  bodyPath();
  ctx.clip();
  ctx.fillStyle = species.paint.back;
  ctx.fillRect(-size * 0.55, -depth, size * 1.1, depth * 0.98);
  ctx.fillStyle = species.paint.stripe;
  ctx.globalAlpha = alpha * 0.45;
  ctx.fillRect(-size * 0.5, -depth * 0.07, size * 1.02, depth * 0.14);
  ctx.globalAlpha = alpha;
  // Scale arcs along the flank.
  ctx.strokeStyle = 'rgba(255,255,255,0.13)';
  ctx.lineWidth = Math.max(1, size * 0.012);
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(size * (0.24 - i * 0.15), depth * 0.1, depth * 0.34, -0.9, 0.9);
    ctx.stroke();
  }
  ctx.restore();

  // Dorsal and pectoral fins.
  ctx.fillStyle = species.paint.fin;
  ctx.beginPath();
  ctx.moveTo(size * 0.10, -depth * 0.80);
  ctx.quadraticCurveTo(-size * 0.06, -depth * 1.14, -size * 0.28, -depth * 0.56);
  ctx.quadraticCurveTo(-size * 0.04, -depth * 0.68, size * 0.10, -depth * 0.80);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(size * 0.14, depth * 0.30);
  ctx.quadraticCurveTo(size * 0.03, depth * 0.72 + wiggle * 3, -size * 0.07, depth * 0.66);
  ctx.quadraticCurveTo(size * 0.03, depth * 0.38, size * 0.14, depth * 0.30);
  ctx.closePath();
  ctx.fill();

  // Gill curve and eye.
  ctx.strokeStyle = 'rgba(20,30,40,0.28)';
  ctx.lineWidth = Math.max(1.2, size * 0.014);
  ctx.beginPath();
  ctx.arc(size * 0.28, 0, depth * 0.40, -1.0, 1.0);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(size * 0.36, -depth * 0.22, Math.max(2.2, size * 0.045), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#14202c';
  ctx.beginPath();
  ctx.arc(size * 0.375, -depth * 0.22, Math.max(1.2, size * 0.024), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// A fish seen through the surface: dark, soft, mostly silhouette.
export function paintFishShadow(ctx, species, x, y, size, facing, time) {
  const wiggle = Math.sin(time * 5 + x * 0.05);
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.translate(x, y);
  ctx.scale(facing, 0.72);
  ctx.fillStyle = '#10283c';
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.52, size * species.shape.depth * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-size * 0.46, 0);
  ctx.lineTo(-size * 0.78, -size * 0.24 + wiggle * 5);
  ctx.lineTo(-size * 0.78, size * 0.24 + wiggle * 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function paintRipples(ctx, ripples) {
  for (const r of ripples) {
    const t = r.age / r.life;
    ctx.strokeStyle = `rgba(240,250,250,${0.5 * (1 - t)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, 6 + t * r.radius, (6 + t * r.radius) * 0.30, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function paintLineAndBobber(ctx, state, pose, time) {
  const mode = state.mode;
  if (!['casting', 'waiting', 'bite', 'fighting'].includes(mode)) return;
  const target = mode === 'fighting' && state.hooked
    ? { x: state.hooked.x, y: state.hooked.y - 6 }
    : state.bobber;
  if (!target) return;

  const tension = mode === 'fighting' && state.hooked ? state.hooked.tension / 100 : 0.12;
  const sag = (1 - tension) * Math.min(90, Math.abs(target.x - pose.tipX) * 0.16);
  ctx.strokeStyle = tension > 0.75 ? 'rgba(255,236,200,0.95)' : 'rgba(245,248,240,0.82)';
  ctx.lineWidth = 1.4 + tension * 1.1;
  ctx.beginPath();
  ctx.moveTo(pose.tipX, pose.tipY);
  ctx.quadraticCurveTo(
    (pose.tipX + target.x) / 2,
    (pose.tipY + target.y) / 2 + sag,
    target.x, target.y,
  );
  ctx.stroke();

  if (mode !== 'fighting') {
    // The bobber: red cap, white belly, riding the ripple.
    const dip = mode === 'bite' ? 7 : Math.sin(time * 2.4 + target.x) * 2.2;
    const bx = target.x;
    const by = target.y + dip;
    ctx.fillStyle = '#f4f1e6';
    ctx.beginPath();
    ctx.arc(bx, by, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d23c2a';
    ctx.beginPath();
    ctx.arc(bx, by, 7.5, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(bx - 1.4, by - 15, 2.8, 8);
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(bx, by - 16, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function paintParticles(ctx, particles) {
  for (const p of particles) {
    const t = p.age / p.life;
    ctx.globalAlpha = Math.max(0, 1 - t);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (1 - t * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Dark reed silhouettes framing the bottom corners.
export function paintForeground(ctx, time) {
  ctx.strokeStyle = 'rgba(16,34,30,0.85)';
  for (const [baseX, lean] of [[26, 1], [58, 1], [92, 1], [1196, -1], [1230, -1], [1262, -1]]) {
    for (let s = 0; s < 4; s++) {
      const x = baseX + s * 9 * lean;
      const sway = Math.sin(time * 1.1 + s * 1.7 + baseX) * 5;
      ctx.lineWidth = 4.4 - s * 0.7;
      ctx.beginPath();
      ctx.moveTo(x, VIEW.h + 6);
      ctx.quadraticCurveTo(x + sway * 0.4, VIEW.h - 90, x + sway + lean * 14, VIEW.h - 150 - s * 26);
      ctx.stroke();
    }
  }
}
