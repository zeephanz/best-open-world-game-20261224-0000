// People and animals: Wren the chart-runner, townsfolk, sheep, deer and gulls.
import { TAU, softEllipse } from './draw-utils.js';

// Wren, drawn big and readable: teal cloak, amber scarf, chart tube on the back, lantern in hand.
export function drawHero(ctx, x, y, s, opts = {}) {
  const { face = 0, walkPhase = 0, moving = false, swimming = false, t = 0 } = opts;
  const flip = Math.cos(face) < -0.15 ? -1 : 1;
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 5 * s : Math.sin(t * 2) * 1.6 * s;
  softEllipse(ctx, x + 6 * s, y + 5 * s, 26 * s, 8 * s, 'rgba(30,55,40,0.35)');
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(flip, 1);
  if (swimming) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3 * s;
    for (let i = 0; i < 2; i++) {
      ctx.beginPath(); ctx.ellipse(0, 2 * s, (26 + i * 13 + Math.sin(t * 3 + i) * 3) * s, (8 + i * 4) * s, 0, 0, TAU); ctx.stroke();
    }
  }
  const legSwing = moving && !swimming ? Math.sin(walkPhase) * 15 * s : 0;
  if (!swimming) {
    // boots and leggings
    ctx.strokeStyle = '#4a3a5c'; ctx.lineWidth = 10 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-5 * s, -34 * s); ctx.lineTo((-5 + legSwing / s * 0.7) * s, -6 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6 * s, -34 * s); ctx.lineTo((6 - legSwing / s * 0.7) * s, -6 * s); ctx.stroke();
    ctx.fillStyle = '#6b4630';
    ctx.beginPath(); ctx.ellipse((-3 + legSwing / s * 0.7) * s, -3 * s, 9 * s, 5 * s, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse((8 - legSwing / s * 0.7) * s, -3 * s, 9 * s, 5 * s, 0, 0, TAU); ctx.fill();
  }
  // cloak body, flaring with motion
  const flare = moving ? 7 * s : 2 * s;
  const cloak = ctx.createLinearGradient(0, -86 * s, 0, -26 * s);
  cloak.addColorStop(0, '#1f8a8c'); cloak.addColorStop(1, '#14666e');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(-13 * s, -84 * s);
  ctx.quadraticCurveTo(-24 * s - flare, -52 * s, -19 * s - flare, -28 * s);
  ctx.quadraticCurveTo(0, -20 * s, 19 * s, -28 * s);
  ctx.quadraticCurveTo(23 * s, -54 * s, 13 * s, -84 * s);
  ctx.closePath(); ctx.fill();
  // belt + satchel
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(-16 * s, -46 * s, 33 * s, 8 * s);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(-4 * s, -46 * s, 9 * s, 8 * s);
  ctx.fillStyle = '#b5522f';
  ctx.beginPath(); ctx.roundRect(-27 * s, -44 * s, 17 * s, 20 * s, 4 * s); ctx.fill();
  ctx.fillStyle = '#e08a2e'; ctx.fillRect(-27 * s, -44 * s, 17 * s, 7 * s);
  // chart tube slung across the back
  ctx.save();
  ctx.translate(-14 * s, -76 * s); ctx.rotate(0.7);
  ctx.fillStyle = '#f3e2c2';
  ctx.beginPath(); ctx.roundRect(-6 * s, -26 * s, 12 * s, 52 * s, 6 * s); ctx.fill();
  ctx.fillStyle = '#c94f38';
  ctx.fillRect(-6 * s, -26 * s, 12 * s, 8 * s); ctx.fillRect(-6 * s, 18 * s, 12 * s, 8 * s);
  ctx.restore();
  // arms: one swinging, one holding the lantern forward
  const armSwing = moving ? Math.sin(walkPhase) * 10 * s : 0;
  ctx.strokeStyle = '#17707a'; ctx.lineWidth = 10 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-13 * s, -78 * s); ctx.lineTo((-20 - armSwing / s * 0.5) * s, -52 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(13 * s, -78 * s); ctx.lineTo(27 * s, -58 * s); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc((-20 - armSwing / s * 0.5) * s, -50 * s, 6 * s, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(28 * s, -57 * s, 6 * s, 0, TAU); ctx.fill();
  // lantern with a warm glow
  const lx = 32 * s, ly = -44 * s + Math.sin(t * 3.2) * 2 * s;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 40 * s);
  glow.addColorStop(0, 'rgba(255,226,150,0.85)'); glow.addColorStop(1, 'rgba(255,226,150,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(lx, ly, 40 * s, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#31456e'; ctx.lineWidth = 2.6 * s;
  ctx.beginPath(); ctx.moveTo(28 * s, -57 * s); ctx.lineTo(lx, ly - 12 * s); ctx.stroke();
  ctx.fillStyle = '#31456e';
  ctx.beginPath(); ctx.roundRect(lx - 8 * s, ly - 12 * s, 16 * s, 22 * s, 4 * s); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.roundRect(lx - 5 * s, ly - 8 * s, 10 * s, 14 * s, 3 * s); ctx.fill();
  // head, hair, amber scarf streaming behind
  const scarfWave = Math.sin(t * 6 + walkPhase) * (moving ? 6 : 2.4) * s;
  ctx.fillStyle = '#f2a03d';
  ctx.beginPath();
  ctx.moveTo(-6 * s, -88 * s);
  ctx.quadraticCurveTo(-34 * s, -84 * s + scarfWave, -46 * s, -70 * s + scarfWave * 1.6);
  ctx.quadraticCurveTo(-30 * s, -64 * s, -8 * s, -74 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(2 * s, -98 * s, 16 * s, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5a3a26';
  ctx.beginPath(); ctx.arc(0, -104 * s, 16.5 * s, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-13 * s, -94 * s, 6 * s, 13 * s, 0.25, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(9 * s, -116 * s, 7 * s, 0, TAU); ctx.fill(); // topknot
  ctx.fillStyle = '#f2a03d';
  ctx.beginPath(); ctx.arc(9 * s, -116 * s, 3.4 * s, 0, TAU); ctx.fill();
  // face
  ctx.fillStyle = '#33302e';
  ctx.beginPath(); ctx.arc(9 * s, -98 * s, 2.3 * s, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#a8643c'; ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.arc(9 * s, -91 * s, 5 * s, 0.25, Math.PI * 0.75); ctx.stroke();
  ctx.fillStyle = 'rgba(255,140,120,0.55)';
  ctx.beginPath(); ctx.arc(14 * s, -92 * s, 4 * s, 0, TAU); ctx.fill();
  // scarf collar
  ctx.fillStyle = '#f2a03d';
  ctx.beginPath(); ctx.ellipse(1 * s, -84 * s, 15 * s, 7.5 * s, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#d9832b';
  ctx.beginPath(); ctx.ellipse(1 * s, -81 * s, 15 * s, 5 * s, 0, 0, Math.PI); ctx.fill();
  ctx.restore();
}

export function drawNpc(ctx, npc, x, y, s, t) {
  const moving = npc.moving;
  const bob = moving ? Math.abs(Math.sin(npc.phase)) * 4 * s : Math.sin(t * 1.8 + npc.phase) * 1.4 * s;
  softEllipse(ctx, x + 4 * s, y + 4 * s, 20 * s, 7 * s, 'rgba(30,55,40,0.32)');
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(npc.flip || 1, 1);
  const swing = moving ? Math.sin(npc.phase) * 10 * s : 0;
  ctx.strokeStyle = '#4a4038'; ctx.lineWidth = 8.5 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4 * s, -28 * s); ctx.lineTo((-4 + swing / s * 0.6) * s, -4 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5 * s, -28 * s); ctx.lineTo((5 - swing / s * 0.6) * s, -4 * s); ctx.stroke();
  ctx.fillStyle = npc.coat;
  ctx.beginPath();
  ctx.moveTo(-12 * s, -72 * s);
  ctx.quadraticCurveTo(-19 * s, -44 * s, -15 * s, -24 * s);
  ctx.quadraticCurveTo(0, -18 * s, 15 * s, -24 * s);
  ctx.quadraticCurveTo(19 * s, -44 * s, 12 * s, -72 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(-2.5 * s, -72 * s, 5 * s, 46 * s);
  ctx.strokeStyle = npc.coat; ctx.lineWidth = 8.5 * s;
  ctx.beginPath(); ctx.moveTo(-11 * s, -66 * s); ctx.lineTo((-17 - swing / s * 0.4) * s, -42 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(11 * s, -66 * s); ctx.lineTo((17 + swing / s * 0.4) * s, -42 * s); ctx.stroke();
  ctx.fillStyle = '#eec39c';
  ctx.beginPath(); ctx.arc(1 * s, -84 * s, 13.5 * s, 0, TAU); ctx.fill();
  ctx.fillStyle = '#33302e';
  ctx.beginPath(); ctx.arc(6.5 * s, -84 * s, 2 * s, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#a8643c'; ctx.lineWidth = 1.8 * s;
  ctx.beginPath(); ctx.arc(6 * s, -78 * s, 4.4 * s, 0.3, Math.PI * 0.7); ctx.stroke();
  // hat: wide brim + crown in the npc's colour
  ctx.fillStyle = npc.hat;
  ctx.beginPath(); ctx.ellipse(1 * s, -94 * s, 19 * s, 5.5 * s, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-10 * s, -108 * s, 22 * s, 15 * s, 6 * s); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(-10 * s, -97 * s, 22 * s, 4 * s);
  ctx.restore();
}

export function drawSheep(ctx, x, y, s, t, seed = 0) {
  const graze = Math.sin(t * 0.7 + seed) > 0.25;
  softEllipse(ctx, x + 4 * s, y + 3 * s, 24 * s, 7 * s, 'rgba(30,55,40,0.3)');
  ctx.strokeStyle = '#5a4a42'; ctx.lineWidth = 4.5 * s; ctx.lineCap = 'round';
  for (const dx of [-13, -5, 9, 16]) { ctx.beginPath(); ctx.moveTo(x + dx * s, y - 16 * s); ctx.lineTo(x + dx * s, y); ctx.stroke(); }
  ctx.fillStyle = '#fdf8ee';
  const puffs = [[-16, -30, 15], [0, -38, 19], [16, -31, 15], [-6, -24, 15], [9, -25, 14]];
  for (const [dx, dy, r] of puffs) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(210,195,170,0.6)';
  ctx.beginPath(); ctx.arc(x + 2 * s, y - 26 * s, 15 * s, 0, Math.PI); ctx.fill();
  const hx = x + 27 * s, hy = y + (graze ? -14 : -36) * s;
  ctx.fillStyle = '#5a4a42';
  ctx.beginPath(); ctx.ellipse(hx, hy, 10 * s, 8 * s, graze ? 0.7 : 0.2, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hx - 7 * s, hy - 6 * s, 6 * s, 3.4 * s, -0.6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fdf8ee';
  ctx.beginPath(); ctx.arc(hx - 3 * s, hy - 8 * s, 7 * s, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2c2622';
  ctx.beginPath(); ctx.arc(hx + 4 * s, hy - 2 * s, 1.9 * s, 0, TAU); ctx.fill();
}

export function drawDeer(ctx, x, y, s, t, seed = 0) {
  const lift = Math.sin(t * 0.9 + seed) > 0.1 ? 0 : 14;
  softEllipse(ctx, x + 5 * s, y + 3 * s, 30 * s, 8 * s, 'rgba(30,55,40,0.3)');
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
  for (const dx of [-18, -10, 14, 22]) { ctx.beginPath(); ctx.moveTo(x + dx * s, y - 30 * s); ctx.lineTo(x + (dx + (dx > 0 ? 3 : -3)) * s, y); ctx.stroke(); }
  ctx.fillStyle = '#c98a54';
  ctx.beginPath(); ctx.ellipse(x, y - 42 * s, 32 * s, 19 * s, -0.06, 0, TAU); ctx.fill();
  ctx.fillStyle = '#f3e2c2';
  ctx.beginPath(); ctx.ellipse(x + 2 * s, y - 34 * s, 24 * s, 11 * s, -0.05, 0, Math.PI); ctx.fill();
  ctx.fillStyle = 'rgba(255,246,225,0.85)';
  for (const [dx, dy] of [[-16, -50], [-2, -56], [12, -48], [-9, -42]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, 3.4 * s, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = '#c98a54'; ctx.lineWidth = 11 * s;
  ctx.beginPath(); ctx.moveTo(x + 26 * s, y - 50 * s); ctx.lineTo(x + 40 * s, y - (72 - lift) * s); ctx.stroke();
  const hx = x + 45 * s, hy = y - (76 - lift) * s;
  ctx.fillStyle = '#d69c62';
  ctx.beginPath(); ctx.ellipse(hx, hy, 13 * s, 9 * s, 0.35, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5a3a26';
  ctx.beginPath(); ctx.arc(hx + 11 * s, hy + 3 * s, 3.4 * s, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(hx + 2 * s, hy - 3 * s, 2.2 * s, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 3.4 * s;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(hx - 4 * s, hy - 8 * s);
    ctx.quadraticCurveTo(hx + dir * 6 * s, hy - 26 * s, hx + dir * 13 * s, hy - 36 * s);
    ctx.moveTo(hx + dir * 2 * s, hy - 20 * s); ctx.lineTo(hx + dir * 12 * s, hy - 24 * s);
    ctx.stroke();
  }
  ctx.fillStyle = '#fdf6e3';
  ctx.beginPath(); ctx.ellipse(x - 32 * s, y - 48 * s, 7 * s, 10 * s, 0.5, 0, TAU); ctx.fill();
}

export function drawGull(ctx, x, y, s, t, seed = 0) {
  const flap = Math.sin(t * 7 + seed * 9) * 9 * s;
  ctx.strokeStyle = 'rgba(250,252,255,0.95)'; ctx.lineWidth = 3.4 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 17 * s, y + flap);
  ctx.quadraticCurveTo(x - 7 * s, y - 6 * s, x, y);
  ctx.quadraticCurveTo(x + 7 * s, y - 6 * s, x + 17 * s, y + flap);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(x, y + 1 * s, 7 * s, 3.6 * s, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#f2a03d';
  ctx.beginPath(); ctx.moveTo(x + 7 * s, y); ctx.lineTo(x + 13 * s, y + 2 * s); ctx.lineTo(x + 7 * s, y + 3.4 * s); ctx.closePath(); ctx.fill();
}
