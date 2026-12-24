// Painted nature: trees, palms, cacti, rocks, reeds and flower drifts, all procedural canvas art.
import { TAU, softEllipse } from './draw-utils.js';

function shadow(ctx, x, y, rx) { softEllipse(ctx, x + rx * 0.35, y + 4, rx, rx * 0.3, 'rgba(30,60,35,0.28)'); }

export function drawPine(ctx, x, y, s, snow = false) {
  shadow(ctx, x, y, 26 * s);
  ctx.fillStyle = '#6b4630';
  ctx.fillRect(x - 4 * s, y - 26 * s, 8 * s, 26 * s);
  const greens = snow ? ['#2e6e5e', '#3a8570', '#4b9c80'] : ['#1f6e46', '#278557', '#35a068'];
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 11) * s, top = y - (96 - i * 26) * s, base = y - (34 - i * 22) * s;
    ctx.fillStyle = greens[i];
    ctx.beginPath();
    ctx.moveTo(x, top); ctx.lineTo(x + w, base); ctx.lineTo(x + w * 0.35, base - 6 * s);
    ctx.lineTo(x, base + 4 * s); ctx.lineTo(x - w * 0.35, base - 6 * s); ctx.lineTo(x - w, base);
    ctx.closePath(); ctx.fill();
    if (snow) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + w * 0.42, base - 14 * s); ctx.lineTo(x - w * 0.42, base - 14 * s); ctx.closePath(); ctx.fill(); }
  }
}

export function drawOak(ctx, x, y, s, seed = 0) {
  shadow(ctx, x, y, 34 * s);
  ctx.strokeStyle = '#6b4630'; ctx.lineCap = 'round';
  ctx.lineWidth = 11 * s;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 4 * s, y - 34 * s, x - 2 * s, y - 58 * s); ctx.stroke();
  ctx.lineWidth = 6 * s;
  ctx.beginPath(); ctx.moveTo(x, y - 40 * s); ctx.lineTo(x - 26 * s, y - 66 * s);
  ctx.moveTo(x, y - 44 * s); ctx.lineTo(x + 28 * s, y - 70 * s); ctx.stroke();
  const blobs = [[0, -92, 42], [-34, -72, 30], [34, -74, 32], [-14, -108, 30], [18, -106, 28]];
  const cols = ['#2f8f4e', '#3da75c', '#55bd6b', '#47b364', '#63c978'];
  blobs.forEach(([dx, dy, r], i) => {
    ctx.fillStyle = cols[(i + Math.floor(seed)) % cols.length];
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fill();
  });
  ctx.fillStyle = 'rgba(255,240,170,0.5)';
  for (let i = 0; i < 5; i++) {
    const a = seed + i * 1.7;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * 34 * s, y - 88 * s + Math.sin(a) * 20 * s, 4.5 * s, 0, TAU); ctx.fill();
  }
}

export function drawPalm(ctx, x, y, s, t = 0, seed = 0) {
  shadow(ctx, x, y, 26 * s);
  ctx.strokeStyle = '#8a6238'; ctx.lineCap = 'round'; ctx.lineWidth = 8 * s;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 10 * s, y - 52 * s, x + 24 * s, y - 92 * s); ctx.stroke();
  const tx = x + 24 * s, ty = y - 92 * s;
  ctx.strokeStyle = '#2f9e5f'; ctx.lineWidth = 6 * s;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.95 + i * 0.42 + Math.sin(t * 1.3 + seed + i) * 0.05;
    ctx.beginPath(); ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + Math.cos(a) * 34 * s, ty + Math.sin(a) * 30 * s - 12 * s,
      tx + Math.cos(a) * 56 * s, ty + Math.sin(a) * 44 * s + 16 * s);
    ctx.stroke();
  }
  ctx.fillStyle = '#c98a3d';
  ctx.beginPath(); ctx.arc(tx - 5 * s, ty + 5 * s, 6 * s, 0, TAU); ctx.arc(tx + 6 * s, ty + 6 * s, 6 * s, 0, TAU); ctx.fill();
}

export function drawCactus(ctx, x, y, s) {
  shadow(ctx, x, y, 20 * s);
  ctx.fillStyle = '#2e8f5b';
  const rr = (a, b, w, h, r) => { ctx.beginPath(); ctx.roundRect(a, b, w, h, r); ctx.fill(); };
  rr(x - 9 * s, y - 78 * s, 18 * s, 78 * s, 9 * s);
  rr(x - 30 * s, y - 58 * s, 13 * s, 34 * s, 6 * s); rr(x - 30 * s, y - 34 * s, 22 * s, 12 * s, 6 * s);
  rr(x + 17 * s, y - 66 * s, 13 * s, 40 * s, 6 * s); rr(x + 8 * s, y - 38 * s, 22 * s, 12 * s, 6 * s);
  ctx.fillStyle = '#ff8fab';
  ctx.beginPath(); ctx.arc(x, y - 82 * s, 7 * s, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x, y - 82 * s, 3 * s, 0, TAU); ctx.fill();
}

export function drawRock(ctx, x, y, s, seed = 0) {
  shadow(ctx, x, y, 26 * s);
  ctx.fillStyle = '#8d8578';
  ctx.beginPath();
  ctx.moveTo(x - 30 * s, y); ctx.lineTo(x - 20 * s, y - 26 * s); ctx.lineTo(x + 2 * s, y - 40 * s);
  ctx.lineTo(x + 26 * s, y - 22 * s); ctx.lineTo(x + 32 * s, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a89d8c';
  ctx.beginPath();
  ctx.moveTo(x - 20 * s, y - 26 * s); ctx.lineTo(x + 2 * s, y - 40 * s); ctx.lineTo(x + 10 * s, y - 12 * s); ctx.lineTo(x - 8 * s, y - 8 * s);
  ctx.closePath(); ctx.fill();
  if (seed % 3 < 1) { ctx.fillStyle = '#5da85e'; ctx.beginPath(); ctx.ellipse(x - 6 * s, y - 34 * s, 13 * s, 6 * s, -0.3, 0, TAU); ctx.fill(); }
}

export function drawBush(ctx, x, y, s, dry = false) {
  shadow(ctx, x, y, 22 * s);
  const cols = dry ? ['#c2a15a', '#d4b56e', '#b08d45'] : ['#2f8f4e', '#3da75c', '#55bd6b'];
  [[-16, -12, 17], [14, -14, 19], [0, -26, 21]].forEach(([dx, dy, r], i) => {
    ctx.fillStyle = cols[i];
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fill();
  });
  if (!dry) {
    ctx.fillStyle = '#ff8fab';
    [[-14, -24], [8, -34], [20, -16]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, 3.4 * s, 0, TAU); ctx.fill(); });
  }
}

export function drawFlowers(ctx, x, y, s, seed = 0) {
  const cols = ['#ff8fab', '#ffd166', '#ffffff', '#c39bff', '#ff7b54'];
  for (let i = 0; i < 9; i++) {
    const a = seed * 7 + i * 2.4, r = (6 + (i % 4) * 8) * s;
    const fx = x + Math.cos(a) * r, fy = y + Math.sin(a) * r * 0.45;
    ctx.strokeStyle = '#3d8f4e'; ctx.lineWidth = 1.6 * s;
    ctx.beginPath(); ctx.moveTo(fx, fy + 6 * s); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.fillStyle = cols[i % cols.length];
    for (let p = 0; p < 5; p++) {
      const pa = p / 5 * TAU;
      ctx.beginPath(); ctx.arc(fx + Math.cos(pa) * 3.4 * s, fy + Math.sin(pa) * 3.4 * s, 3 * s, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath(); ctx.arc(fx, fy, 2.4 * s, 0, TAU); ctx.fill();
  }
}

export function drawGrassTuft(ctx, x, y, s, seed = 0) {
  ctx.strokeStyle = 'rgba(46,125,60,0.75)'; ctx.lineWidth = 2 * s; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    const sway = Math.sin(seed + i) * 3 * s;
    ctx.beginPath(); ctx.moveTo(x + i * 4 * s, y);
    ctx.quadraticCurveTo(x + i * 5 * s, y - 10 * s, x + i * 7 * s + sway, y - 17 * s);
    ctx.stroke();
  }
}

export function drawReeds(ctx, x, y, s, seed = 0) {
  ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    const sway = Math.sin(seed * 3 + i * 1.3) * 4 * s;
    ctx.strokeStyle = '#3d8f6e'; ctx.lineWidth = 2.6 * s;
    ctx.beginPath(); ctx.moveTo(x + i * 6 * s, y);
    ctx.quadraticCurveTo(x + i * 7 * s, y - 26 * s, x + i * 8 * s + sway, y - 46 * s); ctx.stroke();
    if (i % 2 === 0) {
      ctx.fillStyle = '#8a5a33';
      ctx.beginPath(); ctx.ellipse(x + i * 8 * s + sway, y - 50 * s, 3.4 * s, 9 * s, 0.15, 0, TAU); ctx.fill();
    }
  }
}

export function drawDecorItem(ctx, item, sx, sy, s, t) {
  switch (item.kind) {
    case 'pine': drawPine(ctx, sx, sy, s * item.s * 0.85); break;
    case 'snowpine': drawPine(ctx, sx, sy, s * item.s * 0.85, true); break;
    case 'oak': drawOak(ctx, sx, sy, s * item.s * 0.8, item.seed); break;
    case 'palm': drawPalm(ctx, sx, sy, s * item.s * 0.9, t, item.seed); break;
    case 'cactus': drawCactus(ctx, sx, sy, s * item.s); break;
    case 'rock': drawRock(ctx, sx, sy, s * item.s, item.seed); break;
    case 'bush': drawBush(ctx, sx, sy, s * item.s); break;
    case 'drybush': drawBush(ctx, sx, sy, s * item.s, true); break;
    case 'flowers': drawFlowers(ctx, sx, sy, s * item.s, item.seed); break;
    case 'reed': drawReeds(ctx, sx, sy, s * item.s, item.seed); break;
    default: drawGrassTuft(ctx, sx, sy, s * item.s, item.seed);
  }
}
