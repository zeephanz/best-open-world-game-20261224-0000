// The wind-cart: a sail-rigged three-wheeler Wren drives between landmarks, faster than feet.
import { TAU, softEllipse } from './draw-utils.js';
import { drawHero } from './character-art.js';

export const CART = { name: 'wind-cart', topSpeed: 560, accel: 340, turnRate: 2.6, radius: 46 };

export function drawWindCart(ctx, x, y, s, opts = {}) {
  const { angle = 0, speed = 0, t = 0, occupied = false, wheelSpin = 0 } = opts;
  const flip = Math.cos(angle) < -0.12 ? -1 : 1;
  const lean = Math.sin(angle) * 0.05;
  softEllipse(ctx, x + 10 * s, y + 8 * s, 78 * s, 17 * s, 'rgba(30,55,40,0.35)');
  // speed streaks and dust when moving fast
  if (Math.abs(speed) > 140) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const yy = y - (14 + i * 17) * s;
      const len = (34 + (i % 3) * 22) * s * Math.min(1, Math.abs(speed) / 420);
      ctx.beginPath();
      ctx.moveTo(x - flip * (66 * s), yy);
      ctx.lineTo(x - flip * (66 * s + len), yy + Math.sin(t * 9 + i) * 3 * s);
      ctx.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const p = (t * 1.7 + i / 4) % 1;
      softEllipse(ctx, x - flip * (58 + p * 54) * s, y + (2 - p * 12) * s, (9 + p * 15) * s, (5 + p * 7) * s, `rgba(226,204,160,${0.4 * (1 - p)})`);
    }
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.rotate(lean * flip);
  const wheel = (wx, wy, r) => {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.fillStyle = '#3a3230';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fdf6e3';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3.4 * s;
    for (let i = 0; i < 4; i++) {
      const a = wheelSpin + i * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66);
      ctx.lineTo(-Math.cos(a) * r * 0.66, -Math.sin(a) * r * 0.66);
      ctx.stroke();
    }
    ctx.fillStyle = '#c94f38';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.13, 0, TAU); ctx.fill();
    ctx.restore();
  };
  wheel(-44 * s, -17 * s, 21 * s);
  wheel(46 * s, -14 * s, 17 * s);
  // hull: painted teal boat-body with a coral stripe and brass trim
  const hull = ctx.createLinearGradient(0, -62 * s, 0, -16 * s);
  hull.addColorStop(0, '#25a3a8'); hull.addColorStop(1, '#14666e');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-66 * s, -44 * s);
  ctx.quadraticCurveTo(-58 * s, -18 * s, -30 * s, -15 * s);
  ctx.lineTo(38 * s, -15 * s);
  ctx.quadraticCurveTo(66 * s, -20 * s, 74 * s, -46 * s);
  ctx.quadraticCurveTo(40 * s, -56 * s, 0, -56 * s);
  ctx.quadraticCurveTo(-44 * s, -56 * s, -66 * s, -44 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e4573d';
  ctx.beginPath();
  ctx.moveTo(-64 * s, -38 * s);
  ctx.quadraticCurveTo(0, -48 * s, 72 * s, -40 * s);
  ctx.lineTo(68 * s, -30 * s);
  ctx.quadraticCurveTo(0, -38 * s, -60 * s, -29 * s);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.6 * s;
  ctx.beginPath(); ctx.moveTo(-62 * s, -45 * s); ctx.quadraticCurveTo(0, -57 * s, 73 * s, -46 * s); ctx.stroke();
  // seat, cargo crate of charts, brass lantern at the prow
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath(); ctx.roundRect(-34 * s, -66 * s, 40 * s, 15 * s, 6 * s); ctx.fill();
  ctx.fillStyle = '#b5522f';
  ctx.beginPath(); ctx.roundRect(-62 * s, -70 * s, 26 * s, 24 * s, 4 * s); ctx.fill();
  ctx.strokeStyle = '#7a3a20'; ctx.lineWidth = 2.4 * s;
  ctx.strokeRect(-62 * s, -70 * s, 26 * s, 24 * s);
  ctx.beginPath(); ctx.moveTo(-62 * s, -58 * s); ctx.lineTo(-36 * s, -58 * s); ctx.stroke();
  ctx.fillStyle = '#f3e2c2';
  ctx.save(); ctx.translate(-49 * s, -76 * s); ctx.rotate(-0.5);
  ctx.beginPath(); ctx.roundRect(-5 * s, -16 * s, 10 * s, 30 * s, 5 * s); ctx.fill(); ctx.restore();
  const lampGlow = ctx.createRadialGradient(70 * s, -58 * s, 2, 70 * s, -58 * s, 34 * s);
  lampGlow.addColorStop(0, 'rgba(255,226,150,0.9)'); lampGlow.addColorStop(1, 'rgba(255,226,150,0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath(); ctx.arc(70 * s, -58 * s, 34 * s, 0, TAU); ctx.fill();
  ctx.fillStyle = '#31456e';
  ctx.beginPath(); ctx.roundRect(63 * s, -68 * s, 14 * s, 19 * s, 4 * s); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.roundRect(66 * s, -64 * s, 8 * s, 11 * s, 2 * s); ctx.fill();
  // mast and the big cream sail with a sun emblem, belly full of wind
  ctx.strokeStyle = '#6b4630'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(8 * s, -52 * s); ctx.lineTo(8 * s, -196 * s); ctx.stroke();
  ctx.lineWidth = 4.4 * s;
  ctx.beginPath(); ctx.moveTo(8 * s, -62 * s); ctx.lineTo(-56 * s, -50 * s); ctx.stroke();
  const belly = (10 + Math.min(26, Math.abs(speed) / 16) + Math.sin(t * 2.6) * 4) * s;
  const sailGrad = ctx.createLinearGradient(8 * s, -196 * s, -60 * s, -60 * s);
  sailGrad.addColorStop(0, '#fffaf0'); sailGrad.addColorStop(1, '#f3dfba');
  ctx.fillStyle = sailGrad;
  ctx.beginPath();
  ctx.moveTo(11 * s, -194 * s);
  ctx.quadraticCurveTo(-30 * s - belly, -140 * s, -54 * s, -54 * s);
  ctx.quadraticCurveTo(-20 * s, -66 * s, 11 * s, -64 * s);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(160,120,70,0.55)'; ctx.lineWidth = 2.2 * s; ctx.stroke();
  // sun emblem on the sail
  const ex = -16 * s - belly * 0.35, ey = -128 * s;
  ctx.strokeStyle = '#e08a2e'; ctx.lineWidth = 4 * s;
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU + t * 0.15;
    ctx.beginPath();
    ctx.moveTo(ex + Math.cos(a) * 17 * s, ey + Math.sin(a) * 17 * s);
    ctx.lineTo(ex + Math.cos(a) * 26 * s, ey + Math.sin(a) * 26 * s);
    ctx.stroke();
  }
  ctx.fillStyle = '#f2a03d';
  ctx.beginPath(); ctx.arc(ex, ey, 15 * s, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(ex, ey, 10 * s, 0, TAU); ctx.fill();
  // pennant
  ctx.fillStyle = '#e4573d';
  const wave = Math.sin(t * 7) * 4 * s;
  ctx.beginPath();
  ctx.moveTo(8 * s, -196 * s);
  ctx.quadraticCurveTo(28 * s, -192 * s + wave, 44 * s, -186 * s + wave * 1.5);
  ctx.quadraticCurveTo(26 * s, -182 * s, 8 * s, -180 * s);
  ctx.closePath(); ctx.fill();
  // tiller
  ctx.strokeStyle = '#6b4630'; ctx.lineWidth = 4.4 * s;
  ctx.beginPath(); ctx.moveTo(-30 * s, -58 * s); ctx.lineTo(-48 * s, -78 * s); ctx.stroke();
  ctx.restore();
  if (occupied) {
    drawHero(ctx, x - flip * 22 * s, y - 48 * s, s * 0.8, { face: angle, moving: Math.abs(speed) > 30, walkPhase: t * 2, t });
  }
}
