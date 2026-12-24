// Painting the sky-continent: cloud sea, floating isles with cliff undersides,
// tall named landmarks, rope bridges, towns, the Dawn Ledger and everyone on it.
import { ISLANDS, BRIDGES, BIOMES, islandById, LANDMARK_POS, seededRandom } from './world-sky-islands.js';
import { skyPalette } from './weather-daynight-audio.js';
import { NPCS } from './quests-factions-npcs.js';

const TAU = Math.PI * 2;
export function drawSkyAndCloudSea(ctx, G, W, H) {
  const pal = skyPalette(G.weather);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, pal.top); g.addColorStop(0.55, pal.mid); g.addColorStop(1, pal.low);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (pal.night > 0.35) { // stars
    ctx.fillStyle = `rgba(255,255,255,${(pal.night - 0.3) * 0.9})`;
    const rnd = seededRandom(4242);
    for (let i = 0; i < 160; i++) { const x = rnd() * W, y = rnd() * H * 0.7; ctx.fillRect(x, y, rnd() < 0.12 ? 2.4 : 1.4, 1.4); }
  }
  // sun / moon on its arc
  const dayT = G.weather.dayT, ang = (dayT - 0.02) * TAU;
  const sx = W * 0.5 + Math.cos(ang - Math.PI / 2) * W * 0.42, sy = H * 0.62 + Math.sin(ang - Math.PI / 2) * H * 0.55;
  const isDay = pal.d > 0.25;
  const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 150);
  glow.addColorStop(0, isDay ? 'rgba(255,240,190,0.95)' : 'rgba(220,230,255,0.8)');
  glow.addColorStop(0.25, isDay ? 'rgba(255,214,120,0.35)' : 'rgba(180,200,255,0.18)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy, 150, 0, TAU); ctx.fill();
  ctx.fillStyle = isDay ? '#fff3c4' : '#eef2ff';
  ctx.beginPath(); ctx.arc(sx, sy, isDay ? 34 : 26, 0, TAU); ctx.fill();
  if (!isDay) { ctx.fillStyle = pal.top; ctx.beginPath(); ctx.arc(sx + 13, sy - 7, 22, 0, TAU); ctx.fill(); }
  // distant drifting islets (parallax silhouettes)
  const rnd = seededRandom(777);
  for (let i = 0; i < 22; i++) {
    const bx = ((rnd() * 5200 - G.cam.x * 0.22) % (W + 420) + W + 420) % (W + 420) - 210;
    const by = rnd() * H * 0.85 + Math.sin(G.time * 0.2 + i) * 6;
    const s = 26 + rnd() * 80;
    ctx.fillStyle = `rgba(38,64,110,${0.16 + rnd() * 0.16})`;
    ctx.beginPath(); ctx.ellipse(bx, by, s, s * 0.30, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(bx - s * 0.8, by + 2); ctx.lineTo(bx + s * 0.8, by + 2); ctx.lineTo(bx, by + s * 0.85); ctx.closePath(); ctx.fill();
    ctx.fillRect(bx - 2, by - s * 0.42, 4, s * 0.42);
  }
  // cloud sea: layered puffs scrolling slower than the world
  for (const [par, alpha, size, seed] of [[0.35, 0.35, 150, 11], [0.55, 0.5, 105, 23], [0.78, 0.72, 72, 37]]) {
    const r2 = seededRandom(seed);
    ctx.fillStyle = pal.d > 0.3 ? `rgba(255,255,255,${alpha})` : `rgba(150,170,220,${alpha})`;
    for (let i = 0; i < 46; i++) {
      const wx = r2() * 5600, wy = r2() * 4200;
      const x = ((wx - G.cam.x * par) % (W + 460) + W + 460) % (W + 460) - 230;
      const y = ((wy - G.cam.y * par) % (H + 320) + H + 320) % (H + 320) - 160;
      const s = size * (0.6 + r2() * 0.9);
      ctx.beginPath();
      ctx.ellipse(x, y, s, s * 0.34, 0, 0, TAU);
      ctx.ellipse(x - s * 0.45, y + s * 0.1, s * 0.55, s * 0.26, 0, 0, TAU);
      ctx.ellipse(x + s * 0.48, y + s * 0.08, s * 0.6, s * 0.28, 0, 0, TAU);
      ctx.fill();
    }
  }
  // birds
  ctx.strokeStyle = `rgba(20,34,60,${0.35 + pal.d * 0.4})`; ctx.lineWidth = 2;
  for (const b of G.weather.birds) {
    const x = (b.x - G.cam.x * 0.85) * G.cam.zoom + W / 2, y = (b.y - G.cam.y * 0.85) * G.cam.zoom + H / 2;
    if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue;
    const flap = Math.sin(G.time * 9 + b.p) * 5;
    ctx.beginPath(); ctx.moveTo(x - 9, y - flap); ctx.quadraticCurveTo(x, y + 3, x, y);
    ctx.quadraticCurveTo(x, y + 3, x + 9, y - flap); ctx.stroke();
  }
}
export function drawIslandCliffsAndTops(ctx, G) {
  const pal = skyPalette(G.weather);
  for (const isl of ISLANDS) {
    const b = BIOMES[isl.biome];
    // shadow cast on the cloud sea far below
    ctx.fillStyle = 'rgba(18,38,80,0.20)';
    ctx.beginPath(); ctx.ellipse(isl.x + isl.h * 0.9, isl.y + isl.h * 1.5, isl.rx * 0.92, isl.ry * 0.8, 0, 0, TAU); ctx.fill();
    // rocky underside tapering to a point
    const tipY = isl.y + isl.ry * 0.55 + isl.h * 1.65;
    const grad = ctx.createLinearGradient(isl.x, isl.y, isl.x, tipY);
    grad.addColorStop(0, b.cliff); grad.addColorStop(1, b.cliff2);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(isl.x - isl.rx, isl.y);
    ctx.quadraticCurveTo(isl.x - isl.rx * 0.72, isl.y + isl.ry * 0.85, isl.x - isl.rx * 0.16, tipY - isl.h * 0.4);
    ctx.lineTo(isl.x + isl.rx * 0.05, tipY);
    ctx.quadraticCurveTo(isl.x + isl.rx * 0.55, isl.y + isl.ry * 0.8, isl.x + isl.rx, isl.y);
    ctx.closePath(); ctx.fill();
    // strata bands + hanging crystals / roots
    ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 7;
    for (let k = 1; k <= 3; k++) {
      ctx.beginPath();
      ctx.ellipse(isl.x, isl.y + isl.ry * 0.18 * k, isl.rx * (1 - k * 0.21), isl.ry * (0.52 - k * 0.1), 0, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
    const rnd = seededRandom(isl.x | 0);
    for (let k = 0; k < 7; k++) {
      const x = isl.x + (rnd() - 0.5) * isl.rx * 1.1, y = isl.y + isl.ry * (0.35 + rnd() * 0.5);
      ctx.fillStyle = b.accent; ctx.globalAlpha = 0.75;
      ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 17 + rnd() * 14); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
    }
    // waterfall spilling off one edge into the sky
    if (['aurelia','galeheart','frostveil','choir','firstchart'].includes(isl.id)) {
      const wx = isl.x + isl.rx * 0.78, wy = isl.y + isl.ry * 0.42;
      const wg = ctx.createLinearGradient(wx, wy, wx, wy + 300);
      wg.addColorStop(0, 'rgba(170,225,255,0.85)'); wg.addColorStop(1, 'rgba(170,225,255,0)');
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.moveTo(wx - 13, wy); ctx.lineTo(wx + 13, wy);
      ctx.lineTo(wx + 22, wy + 300); ctx.lineTo(wx - 4, wy + 300); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      for (let k = 0; k < 9; k++) ctx.fillRect(wx - 8 + ((k * 37 + G.time * 130) % 20), wy + ((k * 53 + G.time * 260) % 290), 2.4, 15);
    }
    // grassy top with rim light
    const tg = ctx.createRadialGradient(isl.x - isl.rx * 0.3, isl.y - isl.ry * 0.4, 40, isl.x, isl.y, isl.rx);
    tg.addColorStop(0, b.top); tg.addColorStop(1, b.top2);
    ctx.fillStyle = tg;
    ctx.beginPath(); ctx.ellipse(isl.x, isl.y, isl.rx, isl.ry, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,240,0.5)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(isl.x, isl.y, isl.rx - 2, isl.ry - 2, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    // mottled ground patches
    const r3 = seededRandom((isl.y | 0) + 5);
    for (let k = 0; k < 22; k++) {
      const a = r3() * TAU, r = Math.sqrt(r3()) * 0.88;
      ctx.fillStyle = k % 3 ? 'rgba(255,255,255,0.07)' : 'rgba(0,60,20,0.10)';
      ctx.beginPath(); ctx.ellipse(isl.x + Math.cos(a) * isl.rx * r, isl.y + Math.sin(a) * isl.ry * r, 34 + r3() * 70, 16 + r3() * 30, a, 0, TAU); ctx.fill();
    }
    // worn paths: centre plaza to landmark, beacon and dock
    ctx.strokeStyle = isl.biome === 'desert' ? 'rgba(160,110,60,0.55)' : 'rgba(214,192,150,0.75)';
    ctx.lineWidth = 17; ctx.lineCap = 'round';
    const lm = LANDMARK_POS(isl);
    ctx.beginPath(); ctx.moveTo(isl.x, isl.y + isl.ry * 0.35);
    ctx.quadraticCurveTo(isl.x + 40, isl.y, lm.x, lm.y + 26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(isl.x, isl.y + isl.ry * 0.35);
    ctx.quadraticCurveTo(isl.x + isl.rx * 0.4, isl.y + isl.ry * 0.2, isl.x + isl.rx * 0.42, isl.y - isl.ry * 0.4 + 20); ctx.stroke();
    if (isl.town) { // plaza
      ctx.fillStyle = 'rgba(226,208,170,0.9)';
      ctx.beginPath(); ctx.ellipse(isl.x, isl.y + isl.ry * 0.35, 92, 52, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(150,120,80,0.6)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(isl.x, isl.y + isl.ry * 0.35, 62, 34, 0, 0, TAU); ctx.stroke();
      // fountain
      ctx.fillStyle = '#9fd8f2'; ctx.beginPath(); ctx.ellipse(isl.x, isl.y + isl.ry * 0.35, 26, 15, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#e8f6ff'; ctx.beginPath(); ctx.ellipse(isl.x, isl.y + isl.ry * 0.35 - 12, 7, 12 + Math.sin(G.time * 5) * 2, 0, 0, TAU); ctx.fill();
    }
    if (isl.biome === 'ember') { // lava cracks
      ctx.strokeStyle = `rgba(255,${110 + Math.sin(G.time * 3) * 40 | 0},40,0.9)`; ctx.lineWidth = 3.5;
      const r4 = seededRandom(99);
      for (let k = 0; k < 8; k++) {
        let x = isl.x + (r4() - 0.5) * isl.rx * 1.3, y = isl.y + (r4() - 0.5) * isl.ry * 1.2;
        ctx.beginPath(); ctx.moveTo(x, y);
        for (let s = 0; s < 4; s++) { x += (r4() - 0.5) * 130; y += (r4() - 0.5) * 70; ctx.lineTo(x, y); }
        ctx.stroke();
      }
    }
    void pal;
  }
}
export function drawBridgesAndRoutes(ctx, G) {
  for (const [a, b] of BRIDGES) {
    const A = islandById(a), B = islandById(b);
    const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2 + 46; // sag
    ctx.strokeStyle = 'rgba(90,64,40,0.9)'; ctx.lineWidth = 15; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(mx, my, B.x, B.y); ctx.stroke();
    ctx.strokeStyle = '#c9a06a'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(mx, my, B.x, B.y); ctx.stroke();
    // planks + rope rails
    for (let t = 0.04; t < 0.97; t += 0.035) {
      const x = (1-t)*(1-t)*A.x + 2*(1-t)*t*mx + t*t*B.x;
      const y = (1-t)*(1-t)*A.y + 2*(1-t)*t*my + t*t*B.y;
      const dx = 2*(1-t)*(mx-A.x) + 2*t*(B.x-mx), dy = 2*(1-t)*(my-A.y) + 2*t*(B.y-my);
      const L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      ctx.strokeStyle = 'rgba(110,78,46,0.85)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + nx * 8, y + ny * 8); ctx.lineTo(x - nx * 8, y - ny * 8); ctx.stroke();
      if ((t * 100 | 0) % 12 === 0) {
        ctx.fillStyle = '#7a5a38'; ctx.fillRect(x + nx * 11 - 2.5, y + ny * 11 - 13, 5, 14);
        ctx.fillRect(x - nx * 11 - 2.5, y - ny * 11 - 13, 5, 14);
        ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(x + nx * 11, y + ny * 11 - 16, 3.6, 0, TAU); ctx.fill();
      }
    }
  }
  // the gold chart-route to the current quest objective
  const target = G.questTargetPos && G.questTargetPos();
  if (target && G.state === 'play') {
    const p = G.player;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,209,102,0.9)'; ctx.lineWidth = 4; ctx.setLineDash([2, 15]); ctx.lineCap = 'round';
    ctx.lineDashOffset = -G.time * 46;
    ctx.beginPath(); ctx.moveTo(p.x, p.y - 10);
    ctx.quadraticCurveTo((p.x + target.x) / 2, Math.min(p.y, target.y) - 130, target.x, target.y - 30);
    ctx.stroke(); ctx.restore();
    const bob = Math.sin(G.time * 3.2) * 7;
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.moveTo(target.x, target.y - 66 + bob); ctx.lineTo(target.x - 13, target.y - 92 + bob);
    ctx.lineTo(target.x + 13, target.y - 92 + bob); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.65)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(target.x, target.y, 34 + Math.sin(G.time * 3.2) * 6, 16, 0, 0, TAU); ctx.stroke();
  }
}
function labelPill(ctx, x, y, text, sub, scale = 1) {
  ctx.font = `bold ${17 * scale}px Georgia, serif`;
  const w = Math.max(ctx.measureText(text).width, sub ? ctx.measureText(sub).width * 0.82 : 0) + 26;
  ctx.fillStyle = 'rgba(10,24,48,0.72)';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 17 * scale, w, sub ? 44 * scale : 30 * scale, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.55)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = '#ffe9b0'; ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 3 * scale);
  if (sub) { ctx.font = `italic ${12.5 * scale}px Georgia, serif`; ctx.fillStyle = '#cfe2ff'; ctx.fillText(sub, x, y + 20 * scale); }
}
export function drawIslandLabels(ctx, G) {
  for (const isl of ISLANDS) {
    const d = Math.hypot(isl.x - G.cam.x, isl.y - G.cam.y);
    if (d > 1750) continue;
    const known = G.discovered.has(isl.id);
    labelPill(ctx, isl.x, isl.y - isl.ry - 34, known ? isl.name : '✦ Uncharted Isle', known ? isl.sub : 'sail or glide closer to chart it', d < 900 ? 1.12 : 0.92);
  }
}
export function drawDecorAndLandmarks(ctx, G) {
  const items = [];
  for (const d of G.world.decor) items.push({ y: d.y, draw: () => drawDecor(ctx, G, d) });
  for (const isl of ISLANDS) { const lm = LANDMARK_POS(isl); items.push({ y: lm.y + 30, draw: () => drawLandmark(ctx, G, isl, lm.x, lm.y) }); }
  for (const bc of G.world.beacons) items.push({ y: bc.y, draw: () => drawBeacon(ctx, G, bc) });
  for (const n of G.world.nodes) if (!n.taken || G.time - n.taken > 50) items.push({ y: n.y, draw: () => drawGatherNode(ctx, G, n) });
  for (const s of G.world.shards) if (!s.got) items.push({ y: s.y, draw: () => drawShard(ctx, G, s) });
  for (const npc of NPCS) {
    const isl = islandById(npc.island);
    items.push({ y: isl.y + npc.dy, draw: () => drawNpc(ctx, G, npc, isl.x + npc.dx, isl.y + isl.ry * 0.35 + npc.dy - 40) });
  }
  for (const e of G.enemies) if (e.hp > 0) items.push({ y: e.y, draw: () => drawEnemy(ctx, G, e) });
  if (!G.boss.defeated) items.push({ y: G.boss.y, draw: () => drawStormWarden(ctx, G) });
  items.push({ y: G.ship.y + (G.player.mode === 'ship' ? 4 : 0), draw: () => drawAirship(ctx, G) });
  if (G.player.mode !== 'ship') items.push({ y: G.player.y + G.player.alt, draw: () => drawPlayerCharacter(ctx, G) });
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.draw();
}
const ROOFS = ['#c84b4b', '#2f7a8a', '#e8a13a', '#7b4ba8', '#3d8a5a'];
function drawDecor(ctx, G, d) {
  const isl = ISLANDS.find(i => Math.abs(i.x - d.x) < i.rx + 60 && Math.abs(i.y - d.y) < i.ry + 60);
  const b = BIOMES[isl ? isl.biome : 'meadow'];
  if (d.kind === 'house') {
    const w = 58 * d.s, h = 40 * d.s;
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(d.x + 6, d.y + 4, w * 0.62, 13 * d.s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = ['#fdf3dd','#f7e3c0','#eef2e4','#fde8e0','#e4ecfa'][d.hue];
    ctx.fillRect(d.x - w / 2, d.y - h, w, h);
    ctx.fillStyle = ROOFS[d.hue];
    ctx.beginPath(); ctx.moveTo(d.x - w / 2 - 8, d.y - h); ctx.lineTo(d.x, d.y - h - 30 * d.s); ctx.lineTo(d.x + w / 2 + 8, d.y - h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6b4a2e'; ctx.fillRect(d.x - 7 * d.s, d.y - 22 * d.s, 14 * d.s, 22 * d.s);
    const lit = skyPalette(G.weather).night > 0.3;
    ctx.fillStyle = lit ? '#ffe29a' : '#9fc8e8';
    ctx.fillRect(d.x - w / 2 + 8 * d.s, d.y - h + 12 * d.s, 11 * d.s, 12 * d.s);
    ctx.fillRect(d.x + w / 2 - 19 * d.s, d.y - h + 12 * d.s, 11 * d.s, 12 * d.s);
    if (lit) { const gl = ctx.createRadialGradient(d.x, d.y - h / 2, 4, d.x, d.y - h / 2, 54 * d.s);
      gl.addColorStop(0, 'rgba(255,214,120,0.30)'); gl.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(d.x, d.y - h / 2, 54 * d.s, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#8a8a8a'; ctx.fillRect(d.x + w * 0.26, d.y - h - 24 * d.s, 9 * d.s, 18 * d.s);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let k = 0; k < 3; k++) { const t = (G.time * 0.35 + d.seed + k / 3) % 1;
      ctx.beginPath(); ctx.arc(d.x + w * 0.26 + 4 + t * 16, d.y - h - 28 * d.s - t * 34, 4 + t * 7, 0, TAU); ctx.fill(); }
  } else if (d.kind === 'pine' || d.kind === 'deadpine') {
    const h = 62 * d.s;
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.beginPath(); ctx.ellipse(d.x + 5, d.y + 3, 17 * d.s, 6 * d.s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#6b4a2e'; ctx.fillRect(d.x - 3 * d.s, d.y - 14 * d.s, 6 * d.s, 14 * d.s);
    if (d.kind === 'deadpine') {
      ctx.strokeStyle = '#2b2320'; ctx.lineWidth = 4 * d.s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(d.x, d.y - 8); ctx.lineTo(d.x + Math.sin(d.seed) * 10, d.y - h); ctx.stroke();
      for (let k = 0; k < 4; k++) { ctx.beginPath(); const yy = d.y - h * (0.45 + k * 0.14);
        ctx.moveTo(d.x, yy); ctx.lineTo(d.x + (k % 2 ? 1 : -1) * 20 * d.s, yy - 13 * d.s); ctx.stroke(); }
    } else for (let k = 0; k < 3; k++) {
      const w = (40 - k * 10) * d.s, yy = d.y - 12 * d.s - k * 19 * d.s;
      ctx.fillStyle = k === 2 ? b.tree : shade(b.tree, -14 + k * 8);
      ctx.beginPath(); ctx.moveTo(d.x - w / 2, yy); ctx.lineTo(d.x, yy - 34 * d.s); ctx.lineTo(d.x + w / 2, yy); ctx.closePath(); ctx.fill();
    }
  } else if (d.kind === 'palm') {
    ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 6 * d.s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.quadraticCurveTo(d.x + 12 * d.s, d.y - 34 * d.s, d.x + 22 * d.s, d.y - 56 * d.s); ctx.stroke();
    ctx.strokeStyle = '#4e9a4e'; ctx.lineWidth = 4.5 * d.s;
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + d.seed;
      ctx.beginPath(); ctx.moveTo(d.x + 22 * d.s, d.y - 56 * d.s);
      ctx.quadraticCurveTo(d.x + 22 * d.s + Math.cos(a) * 30 * d.s, d.y - 66 * d.s + Math.sin(a) * 8,
        d.x + 22 * d.s + Math.cos(a) * 44 * d.s, d.y - 46 * d.s + Math.sin(a) * 16); ctx.stroke(); }
  } else if (d.kind === 'crystal') {
    const h = 44 * d.s;
    ctx.fillStyle = 'rgba(111,242,255,0.85)';
    ctx.beginPath(); ctx.moveTo(d.x - 11 * d.s, d.y); ctx.lineTo(d.x - 3 * d.s, d.y - h); ctx.lineTo(d.x + 6 * d.s, d.y - h * 0.6); ctx.lineTo(d.x + 11 * d.s, d.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(184,140,255,0.8)';
    ctx.beginPath(); ctx.moveTo(d.x + 4 * d.s, d.y); ctx.lineTo(d.x + 15 * d.s, d.y - h * 0.55); ctx.lineTo(d.x + 20 * d.s, d.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(d.x - 3.5 * d.s, d.y - h + 4, 2.4, h * 0.5);
  } else if (d.kind === 'flower') {
    const cols = ['#ff8fab','#ffd166','#c8a2ff','#ffffff','#ff9f5a'];
    for (let k = 0; k < 6; k++) { const a = d.seed + k * 1.13;
      ctx.fillStyle = cols[(k + (d.seed * 7 | 0)) % 5];
      ctx.beginPath(); ctx.arc(d.x + Math.cos(a) * 13 * d.s, d.y + Math.sin(a) * 7 * d.s, 3.6 * d.s, 0, TAU); ctx.fill(); }
  } else if (d.kind === 'rock') {
    ctx.fillStyle = '#93a0ae';
    ctx.beginPath(); ctx.moveTo(d.x - 16 * d.s, d.y); ctx.lineTo(d.x - 6 * d.s, d.y - 17 * d.s);
    ctx.lineTo(d.x + 9 * d.s, d.y - 13 * d.s); ctx.lineTo(d.x + 17 * d.s, d.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.moveTo(d.x - 6 * d.s, d.y - 17 * d.s); ctx.lineTo(d.x + 2 * d.s, d.y - 8 * d.s); ctx.lineTo(d.x - 12 * d.s, d.y - 4 * d.s); ctx.closePath(); ctx.fill();
  } else if (d.kind === 'grass') {
    ctx.strokeStyle = shade(b.top2, -26); ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(d.x + k * 5, d.y);
      ctx.quadraticCurveTo(d.x + k * 7, d.y - 12 * d.s, d.x + k * 9 + Math.sin(G.time * 2 + d.seed) * 3, d.y - 19 * d.s); ctx.stroke(); }
  } else if (d.kind === 'lamp') {
    ctx.fillStyle = '#4a3a28'; ctx.fillRect(d.x - 2, d.y - 34 * d.s, 4, 34 * d.s);
    const on = skyPalette(G.weather).night > 0.22;
    ctx.fillStyle = on ? '#ffe29a' : '#d8e4ee';
    ctx.beginPath(); ctx.arc(d.x, d.y - 39 * d.s, 6.5 * d.s, 0, TAU); ctx.fill();
    if (on) { const gl = ctx.createRadialGradient(d.x, d.y - 39 * d.s, 3, d.x, d.y - 39 * d.s, 58);
      gl.addColorStop(0, 'rgba(255,214,120,0.4)'); gl.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(d.x, d.y - 39 * d.s, 58, 0, TAU); ctx.fill(); }
  } else if (d.kind === 'mushroom') {
    ctx.fillStyle = '#f2e8d8'; ctx.fillRect(d.x - 3 * d.s, d.y - 11 * d.s, 6 * d.s, 11 * d.s);
    ctx.fillStyle = b.accent; ctx.beginPath(); ctx.ellipse(d.x, d.y - 12 * d.s, 13 * d.s, 8 * d.s, 0, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(d.x - 5 * d.s, d.y - 15 * d.s, 2.2, 0, TAU); ctx.arc(d.x + 4 * d.s, d.y - 13 * d.s, 1.8, 0, TAU); ctx.fill();
  }
}
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt)), g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt)), b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}
function drawLandmark(ctx, G, isl, x, y) {
  const t = G.time, night = skyPalette(G.weather).night;
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(x + 8, y + 6, 62, 17, 0, 0, TAU); ctx.fill();
  const stone = '#cfd6de', stoneD = '#9aa6b4';
  switch (isl.landmark) {
    case 'lighthouse': {
      for (let k = 0; k < 5; k++) { ctx.fillStyle = k % 2 ? '#e8eef4' : '#c84b4b';
        const w = 46 - k * 4; ctx.fillRect(x - w / 2, y - 34 - k * 34, w, 34); }
      ctx.fillStyle = '#33415e'; ctx.fillRect(x - 17, y - 216, 34, 22);
      ctx.fillStyle = '#ffe29a'; ctx.beginPath(); ctx.arc(x, y - 205, 10, 0, TAU); ctx.fill();
      ctx.fillStyle = '#c84b4b'; ctx.beginPath(); ctx.moveTo(x - 24, y - 216); ctx.lineTo(x, y - 244); ctx.lineTo(x + 24, y - 216); ctx.closePath(); ctx.fill();
      if (night > 0.15) for (const s of [-1, 1]) {
        const a = t * 0.5 + (s > 0 ? 0 : Math.PI);
        const bg = ctx.createLinearGradient(x, y - 205, x + Math.cos(a) * 430, y - 205 + Math.sin(a) * 90);
        bg.addColorStop(0, 'rgba(255,226,154,0.4)'); bg.addColorStop(1, 'rgba(255,226,154,0)');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(x, y - 205);
        ctx.lineTo(x + Math.cos(a) * 430, y - 235 + Math.sin(a) * 90);
        ctx.lineTo(x + Math.cos(a) * 430, y - 175 + Math.sin(a) * 90); ctx.closePath(); ctx.fill();
      }
      break; }
    case 'windmill': {
      ctx.fillStyle = '#f2e3c8'; ctx.beginPath(); ctx.moveTo(x - 34, y); ctx.lineTo(x - 20, y - 132); ctx.lineTo(x + 20, y - 132); ctx.lineTo(x + 34, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b85c38'; ctx.beginPath(); ctx.moveTo(x - 28, y - 130); ctx.lineTo(x, y - 168); ctx.lineTo(x + 28, y - 130); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6b4a2e'; ctx.fillRect(x - 9, y - 36, 18, 36);
      ctx.save(); ctx.translate(x, y - 138); ctx.rotate(t * 0.55);
      for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2);
        ctx.fillStyle = '#fff6e0'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(13, -16); ctx.lineTo(13, -92); ctx.lineTo(-3, -92); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#a8845a'; ctx.lineWidth = 2.4; ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = '#8a5a30'; ctx.beginPath(); ctx.arc(x, y - 138, 8, 0, TAU); ctx.fill();
      break; }
    case 'watchtower': {
      ctx.fillStyle = '#8a6a48'; ctx.fillRect(x - 30, y - 128, 60, 128);
      ctx.strokeStyle = 'rgba(70,48,28,0.7)'; ctx.lineWidth = 5;
      for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - 30, y - 20 - k * 30); ctx.lineTo(x + 30, y - 44 - k * 30); ctx.stroke(); }
      ctx.fillStyle = '#6b4a2e'; ctx.fillRect(x - 42, y - 152, 84, 26);
      ctx.fillStyle = '#3d6b4f'; ctx.beginPath(); ctx.moveTo(x - 50, y - 150); ctx.lineTo(x, y - 196); ctx.lineTo(x + 50, y - 150); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - 196); ctx.lineTo(x, y - 228); ctx.stroke();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(x, y - 228);
      ctx.quadraticCurveTo(x + 22 + Math.sin(t * 4) * 4, y - 220, x + 34, y - 214); ctx.lineTo(x, y - 208); ctx.closePath(); ctx.fill();
      break; }
    case 'obelisk': {
      ctx.fillStyle = '#e3c491'; ctx.beginPath(); ctx.moveTo(x - 24, y); ctx.lineTo(x - 13, y - 178); ctx.lineTo(x, y - 208); ctx.lineTo(x + 13, y - 178); ctx.lineTo(x + 24, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c8a468'; ctx.beginPath(); ctx.moveTo(x, y - 208); ctx.lineTo(x + 13, y - 178); ctx.lineTo(x + 24, y); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff9f5a'; ctx.beginPath(); ctx.arc(x, y - 150, 9 + Math.sin(t * 2.4) * 2, 0, TAU); ctx.fill();
      ctx.font = 'bold 19px Georgia'; ctx.fillStyle = 'rgba(120,80,40,0.85)'; ctx.textAlign = 'center';
      for (let k = 0; k < 4; k++) ctx.fillText('✦☀☾✧'[k], x, y - 104 + k * 27);
      for (const s of [-1, 1]) { ctx.fillStyle = '#d8b078'; ctx.fillRect(x + s * 52 - 8, y - 66, 16, 66);
        ctx.fillStyle = '#ff9f5a'; ctx.beginPath(); ctx.arc(x + s * 52, y - 76, 8, 0, TAU); ctx.fill(); }
      break; }
    case 'shrine': {
      ctx.fillStyle = '#7a4a3a';
      ctx.fillRect(x - 58, y - 104, 13, 104); ctx.fillRect(x + 45, y - 104, 13, 104);
      ctx.beginPath(); ctx.moveTo(x - 84, y - 118); ctx.quadraticCurveTo(x, y - 142, x + 84, y - 118);
      ctx.lineTo(x + 84, y - 100); ctx.quadraticCurveTo(x, y - 122, x - 84, y - 100); ctx.closePath(); ctx.fill();
      ctx.fillRect(x - 64, y - 78, 128, 10);
      const gl = ctx.createRadialGradient(x, y - 44, 4, x, y - 44, 74);
      gl.addColorStop(0, 'rgba(200,255,122,0.75)'); gl.addColorStop(1, 'rgba(200,255,122,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y - 44, 74, 0, TAU); ctx.fill();
      ctx.fillStyle = '#eaffb0'; ctx.beginPath(); ctx.arc(x, y - 44 + Math.sin(t * 2) * 4, 12, 0, TAU); ctx.fill();
      for (let k = 0; k < 16; k++) { const a = t * 0.7 + k * 2.4;
        ctx.fillStyle = `rgba(220,255,150,${0.5 + Math.sin(t * 3 + k) * 0.4})`;
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * (50 + k * 4), y - 40 + Math.sin(a * 1.3) * 34, 2.6, 0, TAU); ctx.fill(); }
      break; }
    case 'castle': {
      ctx.fillStyle = stone; ctx.fillRect(x - 92, y - 118, 184, 118);
      ctx.fillStyle = stoneD; for (let k = 0; k < 7; k++) ctx.fillRect(x - 92 + k * 27, y - 136, 17, 20);
      for (const s of [-1, 1]) {
        ctx.fillStyle = stone; ctx.fillRect(x + s * 108 - 27, y - 176, 54, 176);
        ctx.fillStyle = '#8a2f4b'; ctx.beginPath(); ctx.moveTo(x + s * 108 - 36, y - 174); ctx.lineTo(x + s * 108, y - 232); ctx.lineTo(x + s * 108 + 36, y - 174); ctx.closePath(); ctx.fill();
        ctx.fillStyle = night > 0.2 ? '#ffe29a' : '#7fa8c8'; ctx.fillRect(x + s * 108 - 7, y - 140, 14, 22);
        ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x + s * 108, y - 232); ctx.lineTo(x + s * 108, y - 264); ctx.stroke();
        ctx.fillStyle = '#ffd700'; ctx.beginPath(); ctx.moveTo(x + s * 108, y - 264);
        ctx.quadraticCurveTo(x + s * 108 + 24, y - 258 + Math.sin(t * 4 + s) * 3, x + s * 108 + 36, y - 250);
        ctx.lineTo(x + s * 108, y - 244); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = stone; ctx.fillRect(x - 34, y - 196, 68, 196);
      ctx.fillStyle = '#8a2f4b'; ctx.beginPath(); ctx.moveTo(x - 46, y - 194); ctx.lineTo(x, y - 262); ctx.lineTo(x + 46, y - 194); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd700'; ctx.beginPath(); ctx.arc(x, y - 160, 17, 0, TAU); ctx.fill();
      ctx.fillStyle = '#8a2f4b'; ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center'; ctx.fillText('♛', x, y - 153);
      ctx.fillStyle = '#4a3428'; ctx.beginPath(); ctx.moveTo(x - 24, y); ctx.lineTo(x - 24, y - 52);
      ctx.quadraticCurveTo(x, y - 78, x + 24, y - 52); ctx.lineTo(x + 24, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = night > 0.2 ? '#ffe29a' : '#7fa8c8';
      for (const wx of [-64, -40, 40, 64]) ctx.fillRect(x + wx - 6, y - 92, 12, 20);
      break; }
    case 'bellspire': {
      ctx.fillStyle = '#dfeaf4'; ctx.beginPath(); ctx.moveTo(x - 40, y); ctx.lineTo(x - 24, y - 168); ctx.lineTo(x + 24, y - 168); ctx.lineTo(x + 40, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5a7a9a'; ctx.beginPath(); ctx.moveTo(x - 34, y - 166); ctx.lineTo(x, y - 226); ctx.lineTo(x + 34, y - 166); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.translate(x, y - 168); ctx.rotate(Math.sin(t * 0.8) * 0.05);
      ctx.fillStyle = '#e8c85a'; ctx.beginPath(); ctx.moveTo(-17, 26); ctx.quadraticCurveTo(-19, -8, 0, -14);
      ctx.quadraticCurveTo(19, -8, 17, 26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b8963a'; ctx.beginPath(); ctx.arc(0, 30, 6, 0, TAU); ctx.fill(); ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(x - 30 + k * 15, y - 4, 16, 7, 0, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#7fe7ff'; ctx.beginPath(); ctx.arc(x, y - 238, 7 + Math.sin(t * 2) * 1.6, 0, TAU); ctx.fill();
      break; }
    case 'crystals': {
      const cols = ['#6ff2ff', '#b88cff', '#ff8fd8', '#8affd8'];
      [[-52,120],[-16,196],[24,150],[58,96],[2,110]].forEach(([dx, h], k) => {
        ctx.fillStyle = cols[k % 4]; ctx.globalAlpha = 0.92;
        ctx.beginPath(); ctx.moveTo(x + dx - 17, y); ctx.lineTo(x + dx - 4, y - h); ctx.lineTo(x + dx + 10, y - h * 0.62); ctx.lineTo(x + dx + 17, y); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(x + dx - 5, y - h + 8, 3, h * 0.55);
      });
      const gl = ctx.createRadialGradient(x, y - 90, 6, x, y - 90, 150);
      gl.addColorStop(0, `rgba(150,220,255,${0.22 + Math.sin(t * 1.8) * 0.07})`); gl.addColorStop(1, 'rgba(150,220,255,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y - 90, 150, 0, TAU); ctx.fill();
      break; }
    case 'forge': {
      ctx.fillStyle = '#5a4038'; ctx.fillRect(x - 66, y - 84, 132, 84);
      ctx.fillStyle = '#3a2a24'; ctx.beginPath(); ctx.moveTo(x - 78, y - 82); ctx.lineTo(x, y - 130); ctx.lineTo(x + 78, y - 82); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6e5548'; ctx.fillRect(x + 34, y - 176, 26, 96);
      for (let k = 0; k < 5; k++) { const tt = (t * 0.3 + k / 5) % 1;
        ctx.fillStyle = `rgba(90,80,80,${0.5 - tt * 0.4})`;
        ctx.beginPath(); ctx.arc(x + 47 + tt * 44, y - 182 - tt * 74, 9 + tt * 17, 0, TAU); ctx.fill(); }
      const fg = ctx.createRadialGradient(x - 12, y - 30, 4, x - 12, y - 30, 62);
      fg.addColorStop(0, 'rgba(255,190,80,0.95)'); fg.addColorStop(0.5, 'rgba(255,110,40,0.55)'); fg.addColorStop(1, 'rgba(255,80,20,0)');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(x - 12, y - 30, 62, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.ellipse(x - 12, y - 26, 17, 21 + Math.sin(t * 9) * 4, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#2b2b2b'; ctx.fillRect(x + 22, y - 22, 34, 10); ctx.fillRect(x + 32, y - 34, 15, 13); // anvil
      break; }
    case 'stormgate': {
      for (const s of [-1, 1]) {
        ctx.fillStyle = '#4c5570'; ctx.beginPath();
        ctx.moveTo(x + s * 86 - 24, y); ctx.lineTo(x + s * 74 - 14, y - 188); ctx.lineTo(x + s * 74 + 16, y - 172); ctx.lineTo(x + s * 86 + 24, y); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#b8c8ff'; ctx.beginPath(); ctx.arc(x + s * 74, y - 196, 9 + Math.sin(t * 3 + s) * 2, 0, TAU); ctx.fill();
      }
      ctx.strokeStyle = `rgba(184,200,255,${0.55 + Math.sin(t * 5) * 0.3})`; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x - 74, y - 196);
      for (let k = 1; k <= 6; k++) ctx.lineTo(x - 74 + k * 24.6, y - 196 - Math.sin(k / 6 * Math.PI) * 44 + (k % 2 ? 7 : -7));
      ctx.stroke();
      ctx.fillStyle = '#39415a'; ctx.beginPath(); ctx.ellipse(x, y - 6, 74, 18, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(184,200,255,0.7)'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(x, y - 6, 52, 12, 0, 0, TAU); ctx.stroke();
      break; }
    case 'market': {
      for (let k = -1; k <= 1; k++) {
        const sx = x + k * 86;
        ctx.fillStyle = '#8a6a48'; ctx.fillRect(sx - 36, y - 40, 72, 40);
        for (let s2 = 0; s2 < 5; s2++) { ctx.fillStyle = s2 % 2 ? '#fff6e0' : ROOFS[(k + 4) % 5];
          ctx.beginPath(); ctx.moveTo(sx - 44 + s2 * 17.6, y - 42); ctx.lineTo(sx - 30 + s2 * 17.6, y - 82);
          ctx.lineTo(sx - 12 + s2 * 17.6, y - 82); ctx.lineTo(sx - 26 + s2 * 17.6, y - 42); ctx.closePath(); ctx.fill(); }
        const goods = ['#ff8fab','#ffd166','#8affd8','#c8a2ff'];
        for (let gi = 0; gi < 5; gi++) { ctx.fillStyle = goods[(gi + k + 4) % 4];
          ctx.beginPath(); ctx.arc(sx - 24 + gi * 12, y - 46, 6, 0, TAU); ctx.fill(); }
      }
      ctx.strokeStyle = 'rgba(90,64,40,0.8)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(x - 150, y - 96); ctx.quadraticCurveTo(x, y - 64, x + 150, y - 96); ctx.stroke();
      for (let k = 0; k < 11; k++) { const tt = k / 10;
        const bx = x - 150 + tt * 300, by = y - 96 + Math.sin(tt * Math.PI) * 30;
        ctx.fillStyle = ROOFS[k % 5]; ctx.beginPath(); ctx.moveTo(bx - 7, by); ctx.lineTo(bx + 7, by); ctx.lineTo(bx, by + 15); ctx.closePath(); ctx.fill(); }
      break; }
    case 'astrolabe': {
      ctx.fillStyle = stoneD; ctx.fillRect(x - 12, y - 66, 24, 66);
      ctx.save(); ctx.translate(x, y - 128);
      for (const [r, rot, col] of [[62, t * 0.24, '#e8c85a'], [46, -t * 0.37, '#b88cff'], [30, t * 0.55, '#6ff2ff']]) {
        ctx.save(); ctx.rotate(rot); ctx.strokeStyle = col; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.42, 0, 0, TAU); ctx.stroke();
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(r, 0, 6, 0, TAU); ctx.fill(); ctx.restore();
      }
      ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(0, 0, 13, 0, TAU); ctx.fill();
      ctx.restore();
      break; }
  }
}
function drawBeacon(ctx, G, bc) {
  const isl = islandById(bc.island);
  ctx.fillStyle = '#8d99ae'; ctx.beginPath(); ctx.moveTo(bc.x - 15, bc.y); ctx.lineTo(bc.x - 8, bc.y - 58);
  ctx.lineTo(bc.x + 8, bc.y - 58); ctx.lineTo(bc.x + 15, bc.y); ctx.closePath(); ctx.fill();
  if (bc.lit) {
    const gl = ctx.createRadialGradient(bc.x, bc.y - 70, 3, bc.x, bc.y - 70, 76);
    gl.addColorStop(0, 'rgba(255,214,120,0.65)'); gl.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(bc.x, bc.y - 70, 76, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffe29a'; ctx.beginPath(); ctx.arc(bc.x, bc.y - 70 + Math.sin(G.time * 2.6) * 3, 10, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.35)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(bc.x, bc.y - 80); ctx.lineTo(bc.x, bc.y - 340); ctx.stroke();
  } else {
    ctx.fillStyle = '#5a6a7a'; ctx.beginPath(); ctx.arc(bc.x, bc.y - 68, 9, 0, TAU); ctx.fill();
    ctx.font = 'bold 15px Georgia'; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.fillText('E', bc.x, bc.y - 88 + Math.sin(G.time * 3) * 3);
  }
  void isl;
}
function drawGatherNode(ctx, G, n) {
  const bob = Math.sin(G.time * 2.4 + n.x) * 2.5;
  if (n.kind === 'herb') {
    ctx.strokeStyle = '#3d9a4e'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(n.x + k * 6, n.y);
      ctx.quadraticCurveTo(n.x + k * 9, n.y - 20, n.x + k * 12, n.y - 30 + Math.abs(k) * 4); ctx.stroke(); }
    ctx.fillStyle = '#aef2b0'; ctx.beginPath(); ctx.arc(n.x, n.y - 34 + bob, 6, 0, TAU); ctx.fill();
  } else if (n.kind === 'wood') {
    ctx.fillStyle = '#8a6a48'; ctx.beginPath(); ctx.ellipse(n.x, n.y - 8, 26, 12, -0.3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d8b98a'; ctx.beginPath(); ctx.ellipse(n.x - 20, n.y - 13, 9, 8, -0.3, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#a8845a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(n.x - 20, n.y - 13, 5, 4, -0.3, 0, TAU); ctx.stroke();
  } else if (n.kind === 'ore') {
    ctx.fillStyle = '#7a7f8a'; ctx.beginPath(); ctx.moveTo(n.x - 22, n.y); ctx.lineTo(n.x - 8, n.y - 26);
    ctx.lineTo(n.x + 12, n.y - 20); ctx.lineTo(n.x + 22, n.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd166';
    for (const [dx, dy] of [[-8,-14],[4,-18],[10,-8]]) { ctx.beginPath(); ctx.arc(n.x + dx, n.y + dy, 4, 0, TAU); ctx.fill(); }
  } else {
    ctx.fillStyle = 'rgba(111,242,255,0.9)';
    ctx.beginPath(); ctx.moveTo(n.x - 12, n.y); ctx.lineTo(n.x - 2, n.y - 40 + bob); ctx.lineTo(n.x + 9, n.y - 24); ctx.lineTo(n.x + 13, n.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(n.x - 3.4, n.y - 36 + bob, 2.6, 22);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = '13px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('✦', n.x + 16, n.y - 30 + bob * 2);
}
function drawShard(ctx, G, s) {
  const bob = Math.sin(G.time * 2.8 + s.x * 0.01) * 6, y = s.y - 30 + bob;
  const gl = ctx.createRadialGradient(s.x, y, 2, s.x, y, 40);
  gl.addColorStop(0, 'rgba(255,230,150,0.8)'); gl.addColorStop(1, 'rgba(255,230,150,0)');
  ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(s.x, y, 40, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(s.x, y); ctx.rotate(Math.sin(G.time * 2 + s.x) * 0.35);
  ctx.fillStyle = '#ffe66d';
  ctx.beginPath(); ctx.moveTo(0, -19); ctx.lineTo(6, -5); ctx.lineTo(19, 0); ctx.lineTo(6, 5);
  ctx.lineTo(0, 19); ctx.lineTo(-6, 5); ctx.lineTo(-19, 0); ctx.lineTo(-6, -5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, TAU); ctx.fill();
  ctx.restore();
}
export function drawPerson(ctx, x, y, opts) {
  const { color, hat, face = 0, walk = 0, scale = 1, ghost = false, scarf = null, sword = false, swing = 0, aim = 0 } = opts;
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  if (ghost) ctx.globalAlpha = 0.72;
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(2, 2, 17, 6, 0, 0, TAU); ctx.fill();
  const bob = Math.abs(Math.sin(walk)) * 3.4, legSwing = Math.sin(walk) * 9;
  ctx.strokeStyle = '#3a3f52'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -16 - bob); ctx.lineTo(-4 + legSwing * 0.7, -1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, -16 - bob); ctx.lineTo(5 - legSwing * 0.7, -1); ctx.stroke();
  // cloak
  const cg = ctx.createLinearGradient(0, -52, 0, -8);
  cg.addColorStop(0, shade(color, 26)); cg.addColorStop(1, shade(color, -22));
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.moveTo(-15, -10 - bob);
  ctx.quadraticCurveTo(-17, -40 - bob, -8, -50 - bob);
  ctx.lineTo(9, -50 - bob); ctx.quadraticCurveTo(17, -38 - bob, 15, -10 - bob);
  ctx.quadraticCurveTo(0, -4 - bob + Math.sin(walk * 0.5) * 2, -15, -10 - bob); ctx.fill();
  ctx.fillStyle = 'rgba(255,209,102,0.95)'; ctx.fillRect(-10, -34 - bob, 20, 4.4); // belt sash
  // map tube on the back
  ctx.save(); ctx.rotate(0.5); ctx.fillStyle = '#e8d8b0'; ctx.fillRect(-4, -52 - bob, 8, 30);
  ctx.fillStyle = '#c84b4b'; ctx.fillRect(-4, -52 - bob, 8, 6); ctx.restore();
  // head + hood/hat
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(1, -59 - bob, 10.5, 0, TAU); ctx.fill();
  ctx.fillStyle = hat;
  ctx.beginPath(); ctx.ellipse(0, -65 - bob, 15, 6.4, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-10, -65 - bob); ctx.quadraticCurveTo(0, -86 - bob, 11, -65 - bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2b2b3a';
  const ex = Math.cos(face) * 3.4;
  ctx.beginPath(); ctx.arc(1 + ex - 3.6, -59 - bob, 1.7, 0, TAU); ctx.arc(1 + ex + 3.8, -59 - bob, 1.7, 0, TAU); ctx.fill();
  if (scarf) {
    ctx.strokeStyle = scarf; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-6, -50 - bob);
    ctx.quadraticCurveTo(-24 - Math.sin(walk * 0.8) * 5, -44 - bob, -34 - Math.cos(walk * 0.6) * 6, -30 - bob + Math.sin(walk) * 4);
    ctx.stroke();
  }
  if (sword) {
    ctx.save(); ctx.translate(13, -36 - bob); ctx.rotate(aim + (swing > 0 ? (0.22 - swing) * 9 - 1.1 : 0.55));
    ctx.fillStyle = '#dfe8f2'; ctx.beginPath(); ctx.moveTo(6, -2.6); ctx.lineTo(38, 0); ctx.lineTo(6, 2.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd166'; ctx.fillRect(2, -6, 4.4, 12);
    ctx.fillStyle = '#6b4a2e'; ctx.fillRect(-6, -2.4, 9, 4.8);
    ctx.restore();
    if (swing > 0) {
      ctx.strokeStyle = `rgba(220,245,255,${swing * 3.2})`; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(4, -34 - bob, 52, aim - 1.15 + (0.22 - swing) * 6, aim - 0.25 + (0.22 - swing) * 6); ctx.stroke();
    }
  }
  ctx.restore();
}
function drawNpc(ctx, G, npc, x, y) {
  const near = Math.hypot(G.player.x - x, G.player.y - y) < 560;
  drawPerson(ctx, x, y, { color: npc.color, hat: npc.hat, face: Math.sin(G.time * 0.6 + x) * 0.8,
    walk: G.time * 1.6 + x * 0.01, scale: 1.02, ghost: npc.ghost });
  if (near) {
    const questHere = G.questNpcId && G.questNpcId() === npc.id;
    ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
    const w = ctx.measureText(npc.name).width + 20;
    ctx.fillStyle = 'rgba(10,24,48,0.66)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 112, w, 24, 7); ctx.fill();
    ctx.fillStyle = '#fff3d6'; ctx.fillText(npc.name, x, y - 95);
    if (questHere) {
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 30px Georgia';
      ctx.fillText('!', x, y - 122 + Math.sin(G.time * 4) * 4);
    }
  }
}
export function drawPlayerCharacter(ctx, G) {
  const p = G.player;
  const y = p.y - p.alt;
  if (p.alt > 4) { ctx.fillStyle = 'rgba(0,0,0,0.20)'; ctx.beginPath();
    ctx.ellipse(p.x + p.alt * 0.35, p.y + 6, 17, 6, 0, 0, TAU); ctx.fill(); }
  if (p.mode === 'glide' || p.mode === 'fall') {
    // great canvas glider wings
    const flap = Math.sin(G.time * 3.4) * 7;
    for (const s of [-1, 1]) {
      const wg = ctx.createLinearGradient(p.x, y - 56, p.x + s * 96, y - 30);
      wg.addColorStop(0, '#2f8a8a'); wg.addColorStop(1, '#ffd166');
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.moveTo(p.x, y - 58);
      ctx.quadraticCurveTo(p.x + s * 58, y - 84 - flap, p.x + s * 102, y - 52 - flap);
      ctx.quadraticCurveTo(p.x + s * 58, y - 44, p.x + s * 14, y - 36);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(90,64,40,0.85)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
      for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(p.x + s * 8, y - 54);
        ctx.quadraticCurveTo(p.x + s * (30 + k * 18), y - 66 - flap, p.x + s * (44 + k * 19), y - 50 - flap + k * 2); ctx.stroke(); }
    }
  }
  if (p.hurtT > 0 && Math.floor(G.time * 18) % 2 === 0) ctx.globalAlpha = 0.45;
  drawPerson(ctx, p.x, y, { color:'#1f7a7a', hat:'#e8a13a', face:p.face, walk:p.walkPhase, scale:1.16,
    scarf:'#e84b5a', sword:true, swing:p.swing, aim:p.aim });
  ctx.globalAlpha = 1;
  // nameplate so the hero reads at thumbnail size
  ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
  const label = '✦ You — Sky Cartographer Lv.' + p.level;
  const w = ctx.measureText(label).width + 22;
  ctx.fillStyle = 'rgba(10,24,48,0.62)'; ctx.beginPath(); ctx.roundRect(p.x - w / 2, y - 126, w, 25, 8); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.fillText(label, p.x, y - 108);
}
export function drawAirship(ctx, G) {
  const s = G.ship, bobY = Math.sin(G.time * 1.15) * 6 - 46;
  const x = s.x, y = s.y + bobY;
  ctx.fillStyle = 'rgba(10,30,70,0.22)'; ctx.beginPath(); ctx.ellipse(s.x + 26, s.y + 34, 104, 26, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(x, y);
  const flip = Math.cos(s.angle) < -0.15 ? -1 : 1;
  ctx.scale(flip, 1); ctx.rotate(Math.sin(G.time * 0.9) * 0.016);
  // balloon with painted stripes
  const bg = ctx.createLinearGradient(0, -168, 0, -58);
  bg.addColorStop(0, '#ffdf9e'); bg.addColorStop(0.5, '#e85a4b'); bg.addColorStop(1, '#b83a3a');
  ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, -112, 118, 56, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -112, 118, 56, 0, 0, TAU); ctx.clip();
  ctx.fillStyle = 'rgba(255,246,224,0.9)';
  for (let k = -2; k <= 2; k += 2) ctx.fillRect(k * 34 - 13, -172, 26, 124);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-38, -140, 52, 17, -0.35, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(90,40,30,0.6)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(0, -112, 118, 56, 0, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 21px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('✦ DAWN LEDGER ✦', 0, -104);
  // fins + propeller
  ctx.fillStyle = '#2f7a8a';
  ctx.beginPath(); ctx.moveTo(-104, -112); ctx.lineTo(-148, -152); ctx.lineTo(-138, -104); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-104, -100); ctx.lineTo(-146, -66); ctx.lineTo(-134, -104); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.translate(-140, -106); ctx.rotate(G.time * (G.player.mode === 'ship' ? 22 : 3));
  ctx.fillStyle = 'rgba(240,240,240,0.85)';
  ctx.beginPath(); ctx.ellipse(0, -24, 6, 25, 0, 0, TAU); ctx.ellipse(0, 24, 6, 25, 0, 0, TAU); ctx.fill(); ctx.restore();
  // rigging
  ctx.strokeStyle = 'rgba(70,50,30,0.85)'; ctx.lineWidth = 2.6;
  for (const [bx, hx] of [[-86,-62],[-30,-30],[34,26],[88,64]]) {
    ctx.beginPath(); ctx.moveTo(bx, -72); ctx.lineTo(hx, -18); ctx.stroke();
  }
  // wooden hull with brass trim, cabin, lanterns
  const hg = ctx.createLinearGradient(0, -26, 0, 30);
  hg.addColorStop(0, '#a87448'); hg.addColorStop(1, '#6e4a2c');
  ctx.fillStyle = hg;
  ctx.beginPath(); ctx.moveTo(-84, -24); ctx.lineTo(88, -24);
  ctx.quadraticCurveTo(76, 22, 34, 32); ctx.lineTo(-38, 32);
  ctx.quadraticCurveTo(-78, 20, -84, -24); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.fillRect(-84, -27, 172, 6);
  ctx.strokeStyle = 'rgba(60,38,20,0.55)'; ctx.lineWidth = 2.2;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-78 + k * 6, -8 + k * 12); ctx.lineTo(80 - k * 8, -8 + k * 12); ctx.stroke(); }
  ctx.fillStyle = '#fdf3dd'; ctx.fillRect(-44, -58, 62, 34);
  ctx.fillStyle = '#2f7a8a'; ctx.beginPath(); ctx.moveTo(-52, -56); ctx.lineTo(-13, -80); ctx.lineTo(26, -56); ctx.closePath(); ctx.fill();
  const lit = skyPalette(G.weather).night > 0.2;
  ctx.fillStyle = lit ? '#ffe29a' : '#9fd8f2';
  for (let k = 0; k < 3; k++) ctx.fillRect(-36 + k * 19, -48, 12, 14);
  for (const lx of [-80, 84]) {
    ctx.fillStyle = '#ffe29a'; ctx.beginPath(); ctx.arc(lx, -6, 6.4, 0, TAU); ctx.fill();
    const gl = ctx.createRadialGradient(lx, -6, 2, lx, -6, 34);
    gl.addColorStop(0, 'rgba(255,214,120,0.5)'); gl.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(lx, -6, 34, 0, TAU); ctx.fill();
  }
  // mast sail + flag
  ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.moveTo(46, -24); ctx.lineTo(46, -104); ctx.stroke();
  ctx.fillStyle = 'rgba(255,246,224,0.96)';
  ctx.beginPath(); ctx.moveTo(48, -102); ctx.quadraticCurveTo(96, -78 + Math.sin(G.time * 2.2) * 4, 50, -34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e84b5a'; ctx.beginPath(); ctx.moveTo(46, -104);
  ctx.quadraticCurveTo(72, -100 + Math.sin(G.time * 5) * 3, 84, -94); ctx.lineTo(46, -90); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (G.player.mode === 'ship') drawPerson(ctx, x + 58, y - 16, { color:'#1f7a7a', hat:'#e8a13a',
    face:G.ship.angle, walk:0, scale:1.1, scarf:'#e84b5a', sword:true, aim:G.player.aim });
}
function drawEnemy(ctx, G, e) {
  const fly = e.type === 'imp' || e.type === 'wisp';
  const y = e.y - (fly ? 34 + Math.sin(G.time * 4 + e.phase) * 7 : 0);
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(e.x + 3, e.y + 3, e.r * 0.9, 6, 0, 0, TAU); ctx.fill();
  if (e.hurtT > 0) ctx.globalAlpha = 0.55;
  if (e.type === 'imp') {
    for (const s of [-1, 1]) { ctx.fillStyle = 'rgba(140,90,200,0.75)';
      ctx.beginPath(); ctx.moveTo(e.x, y - 22);
      ctx.quadraticCurveTo(e.x + s * 34, y - 48 - Math.sin(G.time * 16 + e.phase) * 9, e.x + s * 42, y - 18);
      ctx.quadraticCurveTo(e.x + s * 18, y - 16, e.x, y - 10); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#b565d8'; ctx.beginPath(); ctx.ellipse(e.x, y - 16, 16, 19, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8a3fb0';
    ctx.beginPath(); ctx.moveTo(e.x - 12, y - 32); ctx.lineTo(e.x - 20, y - 50); ctx.lineTo(e.x - 4, y - 38); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(e.x + 12, y - 32); ctx.lineTo(e.x + 20, y - 50); ctx.lineTo(e.x + 4, y - 38); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe66d'; ctx.beginPath(); ctx.arc(e.x - 6, y - 22, 3.2, 0, TAU); ctx.arc(e.x + 6, y - 22, 3.2, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#5a2a7a'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(e.x, y - 10, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  } else if (e.type === 'wisp') {
    const gl = ctx.createRadialGradient(e.x, y - 18, 3, e.x, y - 18, 46);
    gl.addColorStop(0, 'rgba(255,200,110,0.9)'); gl.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(e.x, y - 18, 46, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ff8c42';
    ctx.beginPath(); ctx.moveTo(e.x, y - 52 - Math.sin(G.time * 7 + e.phase) * 5);
    ctx.quadraticCurveTo(e.x + 19, y - 22, e.x + 12, y - 2);
    ctx.quadraticCurveTo(e.x, y + 6, e.x - 12, y - 2);
    ctx.quadraticCurveTo(e.x - 19, y - 22, e.x, y - 52); ctx.fill();
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.ellipse(e.x, y - 18, 8, 13, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7a2a10'; ctx.beginPath(); ctx.arc(e.x - 4, y - 22, 2.2, 0, TAU); ctx.arc(e.x + 4, y - 22, 2.2, 0, TAU); ctx.fill();
  } else if (e.type === 'sentinel') {
    ctx.fillStyle = '#8d99ae'; ctx.fillRect(e.x - 21, y - 62, 42, 52);
    ctx.fillStyle = '#74829a'; ctx.fillRect(e.x - 21, y - 62, 42, 10);
    ctx.fillStyle = '#a8b6c8'; ctx.fillRect(e.x - 15, y - 92, 30, 32);
    ctx.fillStyle = e.aggro ? '#ff5a5a' : '#ffd166';
    ctx.beginPath(); ctx.arc(e.x - 7, y - 78, 3.6, 0, TAU); ctx.arc(e.x + 7, y - 78, 3.6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#6ff2ff'; ctx.beginPath(); ctx.moveTo(e.x, y - 46); ctx.lineTo(e.x + 8, y - 34);
    ctx.lineTo(e.x, y - 22); ctx.lineTo(e.x - 8, y - 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#74829a';
    ctx.fillRect(e.x - 34, y - 56 + Math.sin(e.phase) * 4, 13, 42);
    ctx.fillRect(e.x + 21, y - 56 - Math.sin(e.phase) * 4, 13, 42);
    ctx.fillRect(e.x - 17, y - 12, 13, 12); ctx.fillRect(e.x + 5, y - 12, 13, 12);
    ctx.strokeStyle = 'rgba(60,80,60,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(e.x - 15, y - 92); ctx.quadraticCurveTo(e.x - 22, y - 70, e.x - 18, y - 52); ctx.stroke();
  } else if (e.type === 'hound') {
    const dir = e.vx < 0 ? -1 : 1;
    ctx.save(); ctx.translate(e.x, y); ctx.scale(dir, 1);
    ctx.fillStyle = '#dff2ff'; ctx.beginPath(); ctx.ellipse(0, -22, 27, 15, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(26, -32, 14, 11, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#bfe9ff';
    ctx.beginPath(); ctx.moveTo(16, -42); ctx.lineTo(22, -58); ctx.lineTo(28, -42); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-24, -30); ctx.quadraticCurveTo(-42, -46, -38, -24); ctx.quadraticCurveTo(-30, -20, -24, -22); ctx.fill();
    ctx.strokeStyle = '#c8e4f4'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const [lx, ph] of [[-16, 0], [-8, 2], [14, 2], [21, 0]]) {
      ctx.beginPath(); ctx.moveTo(lx, -12); ctx.lineTo(lx + Math.sin(e.phase * 2 + ph) * 9, 0); ctx.stroke();
    }
    ctx.fillStyle = '#2a6a9a'; ctx.beginPath(); ctx.arc(31, -35, 2.8, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7fe7ff';
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-14 + k * 11, -36);
      ctx.lineTo(-9 + k * 11, -50 - (k % 2) * 6); ctx.lineTo(-4 + k * 11, -36); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  } else { // pirate
    drawPerson(ctx, e.x, y, { color:'#c84b4b', hat:'#2b2b3a', face: Math.atan2(G.player.y - e.y, G.player.x - e.x),
      walk: e.phase, scale: 1.04, scarf:'#2b2b3a', sword:true, aim: Math.atan2(G.player.y - e.y, G.player.x - e.x) });
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('☠', e.x, y - 74);
  }
  ctx.globalAlpha = 1;
  if (e.hp < e.maxHp || e.aggro) {
    ctx.fillStyle = 'rgba(10,20,40,0.7)'; ctx.beginPath(); ctx.roundRect(e.x - 27, y - 86, 54, 9, 4); ctx.fill();
    ctx.fillStyle = e.hp / e.maxHp > 0.35 ? '#ff8a5a' : '#ff4b4b';
    ctx.beginPath(); ctx.roundRect(e.x - 25, y - 84, 50 * Math.max(0, e.hp / e.maxHp), 5, 3); ctx.fill();
    ctx.font = 'bold 12.5px Georgia'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9d6';
    ctx.fillText(e.name, e.x, y - 92);
  }
}
export function drawStormWarden(ctx, G) {
  const b = G.boss, hover = Math.sin(G.time * 1.4) * 8, y = b.y - 26 + hover;
  ctx.fillStyle = 'rgba(8,16,40,0.3)'; ctx.beginPath(); ctx.ellipse(b.x + 10, b.y + 16, 78, 20, 0, 0, TAU); ctx.fill();
  if (b.hurtT > 0) ctx.globalAlpha = 0.6;
  // storm cloak of cloud
  ctx.fillStyle = 'rgba(70,84,120,0.92)';
  for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + G.time * 0.4;
    ctx.beginPath(); ctx.ellipse(b.x + Math.cos(a) * 52, y - 58 + Math.sin(a) * 20, 40, 24, 0, 0, TAU); ctx.fill(); }
  // stone torso + arms
  const tg = ctx.createLinearGradient(b.x, y - 150, b.x, y);
  tg.addColorStop(0, '#7d8aa8'); tg.addColorStop(1, '#4c5570');
  ctx.fillStyle = tg;
  ctx.beginPath(); ctx.moveTo(b.x - 52, y - 8); ctx.lineTo(b.x - 40, y - 118); ctx.lineTo(b.x + 40, y - 118);
  ctx.lineTo(b.x + 52, y - 8); ctx.quadraticCurveTo(b.x, y + 12, b.x - 52, y - 8); ctx.fill();
  for (const s of [-1, 1]) {
    const swingA = Math.sin(G.time * 1.7 + s * 2) * 16;
    ctx.fillStyle = '#5f6c8f';
    ctx.save(); ctx.translate(b.x + s * 46, y - 108); ctx.rotate(s * 0.5 + swingA * 0.008);
    ctx.fillRect(-13, 0, 26, 86);
    ctx.fillStyle = '#8d99c8'; ctx.beginPath(); ctx.arc(0, 96, 21, 0, TAU); ctx.fill();
    ctx.fillStyle = '#b8c8ff';
    for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(k * 13 - 5, 108); ctx.lineTo(k * 13, 132); ctx.lineTo(k * 13 + 5, 108); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    // horned pauldrons
    ctx.fillStyle = '#39415a'; ctx.beginPath(); ctx.ellipse(b.x + s * 48, y - 116, 27, 19, s * 0.4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#cfd8f2'; ctx.beginPath(); ctx.moveTo(b.x + s * 62, y - 128);
    ctx.quadraticCurveTo(b.x + s * 96, y - 152, b.x + s * 88, y - 182);
    ctx.quadraticCurveTo(b.x + s * 72, y - 150, b.x + s * 50, y - 136); ctx.closePath(); ctx.fill();
  }
  // head with crown of lightning
  ctx.fillStyle = '#8d99c8'; ctx.beginPath(); ctx.ellipse(b.x, y - 142, 30, 34, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = b.enraged ? '#ff5a5a' : '#cfe0ff';
  ctx.beginPath(); ctx.arc(b.x - 11, y - 148, 5, 0, TAU); ctx.arc(b.x + 11, y - 148, 5, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#39415a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(b.x - 13, y - 122); ctx.lineTo(b.x + 13, y - 122); ctx.stroke();
  ctx.strokeStyle = `rgba(207,224,255,${0.75 + Math.sin(G.time * 9) * 0.25})`; ctx.lineWidth = 3.4;
  for (let k = -2; k <= 2; k++) {
    ctx.beginPath(); let px = b.x + k * 15, py = y - 172; ctx.moveTo(px, py);
    for (let s2 = 0; s2 < 3; s2++) { px += (k * 4) + (s2 % 2 ? 7 : -7); py -= 15; ctx.lineTo(px, py); }
    ctx.stroke();
  }
  // the weather-heart
  const pulse = 1 + Math.sin(G.time * 4.4) * 0.13;
  const gl = ctx.createRadialGradient(b.x, y - 74, 4, b.x, y - 74, 74 * pulse);
  gl.addColorStop(0, 'rgba(190,225,255,0.95)'); gl.addColorStop(0.4, 'rgba(120,170,255,0.45)'); gl.addColorStop(1, 'rgba(120,170,255,0)');
  ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(b.x, y - 74, 74 * pulse, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(b.x, y - 74); ctx.rotate(G.time * 0.9); ctx.scale(pulse, pulse);
  ctx.fillStyle = '#eaf4ff';
  ctx.beginPath(); ctx.moveTo(0, -27); ctx.lineTo(9, -8); ctx.lineTo(27, 0); ctx.lineTo(9, 8);
  ctx.lineTo(0, 27); ctx.lineTo(-9, 8); ctx.lineTo(-27, 0); ctx.lineTo(-9, -8); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
}
export function drawEffects(ctx, G) {
  for (const r of G.rings) {
    ctx.strokeStyle = r.color; ctx.globalAlpha = Math.max(0, 1 - r.r / r.max);
    ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.45, 0, 0, TAU); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  for (const pr of G.projectiles) {
    ctx.fillStyle = pr.color; ctx.beginPath(); ctx.arc(pr.x, pr.y, 5.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = pr.color; ctx.globalAlpha = 0.55; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(pr.x, pr.y); ctx.lineTo(pr.x - pr.vx * 0.045, pr.y - pr.vy * 0.045); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  for (const pt of G.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.max);
    ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  for (const f of G.floats) {
    ctx.globalAlpha = Math.min(1, f.life * 1.6);
    ctx.font = `bold ${f.size || 19}px Georgia`;
    ctx.strokeStyle = 'rgba(8,18,38,0.85)'; ctx.lineWidth = 4;
    ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}
export function drawWeatherOverlay(ctx, G, W, H) {
  const pal = skyPalette(G.weather);
  if (pal.night > 0.04) { ctx.fillStyle = `rgba(8,14,44,${pal.night * 0.30})`; ctx.fillRect(0, 0, W, H); }
  if (G.weather.kind === 'rain' || G.weather.kind === 'storm') {
    ctx.strokeStyle = 'rgba(190,220,255,0.5)'; ctx.lineWidth = 1.7; ctx.lineCap = 'round';
    const n = G.weather.kind === 'storm' ? 190 : 110, rnd = seededRandom(31);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const x = ((rnd() * (W + 200) + G.time * (140 + G.weather.windX * 160)) % (W + 200)) - 100;
      const y = (rnd() * H + G.time * 640) % H;
      ctx.moveTo(x, y); ctx.lineTo(x - 7 - G.weather.windX * 12, y + 19);
    }
    ctx.stroke();
    if (G.weather.kind === 'storm' && Math.sin(G.time * 0.9) > 0.996) {
      ctx.fillStyle = 'rgba(230,240,255,0.35)'; ctx.fillRect(0, 0, W, H);
    }
  }
  // soft vignette
  const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.max(W, H) * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(6,12,34,0.34)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}
