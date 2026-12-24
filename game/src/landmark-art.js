// Landmark architecture: lighthouse, windmill, observatory, ruins, waterfall, bridge, arch, town.
import { TAU, softEllipse } from './draw-utils.js';

function groundShadow(ctx, x, y, rx) { softEllipse(ctx, x + rx * 0.3, y + 6, rx, rx * 0.26, 'rgba(30,55,40,0.30)'); }

export function drawLighthouse(ctx, x, y, s, t) {
  groundShadow(ctx, x, y, 58 * s);
  // light beam sweeping the bay
  const beamA = -0.5 + Math.sin(t * 0.35) * 0.55;
  const grad = ctx.createLinearGradient(x, y - 232 * s, x + Math.cos(beamA) * 430 * s, y - 232 * s + Math.sin(beamA) * 160 * s);
  grad.addColorStop(0, 'rgba(255,236,160,0.55)');
  grad.addColorStop(1, 'rgba(255,236,160,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x, y - 232 * s);
  ctx.lineTo(x + Math.cos(beamA - 0.13) * 440 * s, y - 232 * s + Math.sin(beamA - 0.13) * 440 * s * 0.42);
  ctx.lineTo(x + Math.cos(beamA + 0.13) * 440 * s, y - 232 * s + Math.sin(beamA + 0.13) * 440 * s * 0.42);
  ctx.closePath(); ctx.fill();
  // tapered striped tower
  for (let i = 0; i < 5; i++) {
    const y0 = y - i * 42 * s, y1 = y - (i + 1) * 42 * s;
    const w0 = (46 - i * 4.4) * s, w1 = (46 - (i + 1) * 4.4) * s;
    ctx.fillStyle = i % 2 ? '#e4573d' : '#fdf6e3';
    ctx.beginPath();
    ctx.moveTo(x - w0, y0); ctx.lineTo(x + w0, y0); ctx.lineTo(x + w1, y1); ctx.lineTo(x - w1, y1);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#31456e';
  ctx.fillRect(x - 13 * s, y - 44 * s, 26 * s, 44 * s); // door
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x, y - 44 * s, 3 * s, 0, TAU); ctx.fill();
  for (const wy of [-96, -158]) {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.roundRect(x - 9 * s, y + wy * s, 18 * s, 24 * s, 8 * s); ctx.fill();
    ctx.strokeStyle = '#31456e'; ctx.lineWidth = 2.4 * s; ctx.stroke();
  }
  // gallery + lamp room + roof
  ctx.fillStyle = '#31456e';
  ctx.beginPath(); ctx.roundRect(x - 40 * s, y - 222 * s, 80 * s, 13 * s, 5 * s); ctx.fill();
  const lamp = ctx.createRadialGradient(x, y - 238 * s, 2, x, y - 238 * s, 52 * s);
  lamp.addColorStop(0, 'rgba(255,244,180,0.95)');
  lamp.addColorStop(0.35, 'rgba(255,214,110,0.75)');
  lamp.addColorStop(1, 'rgba(255,214,110,0)');
  ctx.fillStyle = lamp;
  ctx.beginPath(); ctx.arc(x, y - 238 * s, 52 * s, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.fillRect(x - 21 * s, y - 254 * s, 42 * s, 32 * s);
  ctx.strokeStyle = '#31456e'; ctx.lineWidth = 3 * s;
  ctx.strokeRect(x - 21 * s, y - 254 * s, 42 * s, 32 * s);
  ctx.beginPath(); ctx.moveTo(x, y - 254 * s); ctx.lineTo(x, y - 222 * s); ctx.stroke();
  ctx.fillStyle = '#c94f38';
  ctx.beginPath(); ctx.moveTo(x - 32 * s, y - 254 * s); ctx.lineTo(x, y - 292 * s); ctx.lineTo(x + 32 * s, y - 254 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x, y - 296 * s, 5 * s, 0, TAU); ctx.fill();
}

export function drawWindmill(ctx, x, y, s, t) {
  groundShadow(ctx, x, y, 66 * s);
  ctx.fillStyle = '#f3e2c2';
  ctx.beginPath();
  ctx.moveTo(x - 52 * s, y); ctx.lineTo(x - 30 * s, y - 168 * s); ctx.lineTo(x + 30 * s, y - 168 * s); ctx.lineTo(x + 52 * s, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(180,140,90,0.35)';
  ctx.beginPath(); ctx.moveTo(x, y - 168 * s); ctx.lineTo(x + 30 * s, y - 168 * s); ctx.lineTo(x + 52 * s, y); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(140,105,65,0.5)'; ctx.lineWidth = 2 * s;
  for (const yy of [-46, -92, -138]) { ctx.beginPath(); ctx.moveTo(x - (52 + yy * 0.13) * s, y + yy * s); ctx.lineTo(x + (52 + yy * 0.13) * s, y + yy * s); ctx.stroke(); }
  ctx.fillStyle = '#7a4a2e';
  ctx.beginPath(); ctx.roundRect(x - 15 * s, y - 52 * s, 30 * s, 52 * s, 12 * s); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.roundRect(x - 11 * s, y - 128 * s, 22 * s, 26 * s, 9 * s); ctx.fill();
  ctx.strokeStyle = '#7a4a2e'; ctx.lineWidth = 2.6 * s; ctx.stroke();
  ctx.fillStyle = '#b5522f';
  ctx.beginPath(); ctx.moveTo(x - 46 * s, y - 166 * s); ctx.lineTo(x, y - 216 * s); ctx.lineTo(x + 46 * s, y - 166 * s); ctx.closePath(); ctx.fill();
  // rotating sails
  const hubX = x, hubY = y - 188 * s, rot = t * 0.55 + 0.6;
  for (let i = 0; i < 4; i++) {
    const a = rot + i * Math.PI / 2;
    ctx.save();
    ctx.translate(hubX, hubY); ctx.rotate(a);
    ctx.strokeStyle = '#6b4630'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -118 * s); ctx.stroke();
    ctx.fillStyle = 'rgba(253,246,227,0.96)';
    ctx.beginPath();
    ctx.moveTo(4 * s, -34 * s); ctx.lineTo(38 * s, -44 * s); ctx.lineTo(38 * s, -112 * s); ctx.lineTo(4 * s, -116 * s);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(140,105,65,0.65)'; ctx.lineWidth = 2 * s; ctx.stroke();
    ctx.strokeStyle = 'rgba(201,79,56,0.8)';
    ctx.beginPath(); ctx.moveTo(4 * s, -74 * s); ctx.lineTo(38 * s, -80 * s); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#31456e';
  ctx.beginPath(); ctx.arc(hubX, hubY, 11 * s, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(hubX, hubY, 5 * s, 0, TAU); ctx.fill();
  // grain sacks + fence
  ctx.fillStyle = '#d9b878';
  for (const dx of [-78, -58, 66]) { ctx.beginPath(); ctx.ellipse(x + dx * s, y - 12 * s, 15 * s, 17 * s, 0, 0, TAU); ctx.fill(); }
}

export function drawObservatory(ctx, x, y, s, t) {
  groundShadow(ctx, x, y, 92 * s);
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath(); ctx.roundRect(x - 78 * s, y - 96 * s, 156 * s, 96 * s, 8 * s); ctx.fill();
  ctx.fillStyle = 'rgba(120,130,160,0.28)';
  ctx.fillRect(x, y - 96 * s, 78 * s, 96 * s);
  for (const dx of [-52, 0, 52]) {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.roundRect(x + (dx - 13) * s, y - 72 * s, 26 * s, 38 * s, 12 * s); ctx.fill();
    ctx.strokeStyle = '#5a6a8c'; ctx.lineWidth = 2.6 * s; ctx.stroke();
  }
  ctx.fillStyle = '#31456e';
  ctx.beginPath(); ctx.roundRect(x - 17 * s, y - 56 * s, 34 * s, 56 * s, 14 * s); ctx.fill();
  // copper dome with slit + telescope
  const dome = ctx.createLinearGradient(x - 80 * s, y - 190 * s, x + 80 * s, y - 90 * s);
  dome.addColorStop(0, '#7fd1c0'); dome.addColorStop(0.55, '#3f9e8c'); dome.addColorStop(1, '#2b7a6e');
  ctx.fillStyle = dome;
  ctx.beginPath(); ctx.arc(x, y - 96 * s, 82 * s, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(20,70,60,0.45)'; ctx.lineWidth = 2.4 * s;
  for (const f of [-0.62, -0.3, 0.3, 0.62]) {
    ctx.beginPath(); ctx.ellipse(x, y - 96 * s, Math.abs(f) * 82 * s + 8 * s, 82 * s, 0, Math.PI, 0); ctx.stroke();
  }
  ctx.fillStyle = '#17324a';
  ctx.save();
  ctx.translate(x + 26 * s, y - 150 * s); ctx.rotate(-0.62);
  ctx.beginPath(); ctx.roundRect(-13 * s, -78 * s, 26 * s, 86 * s, 9 * s); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(x + 58 * s, y - 196 * s); ctx.rotate(-0.62);
  ctx.fillStyle = '#c98a3d';
  ctx.beginPath(); ctx.roundRect(-17 * s, -16 * s, 34 * s, 30 * s, 7 * s); ctx.fill();
  ctx.fillStyle = '#bfe8ff';
  ctx.beginPath(); ctx.ellipse(0, -15 * s, 13 * s, 6 * s, 0, 0, TAU); ctx.fill();
  ctx.restore();
  // twinkling star chart sparkles
  ctx.fillStyle = '#fff3b0';
  for (let i = 0; i < 6; i++) {
    const sx = x + Math.sin(i * 2.7 + t * 0.4) * 110 * s, sy = y - (190 + (i % 3) * 34) * s;
    const r = (3 + Math.sin(t * 3 + i * 2) * 1.6) * s;
    ctx.beginPath();
    ctx.moveTo(sx, sy - r * 2); ctx.lineTo(sx + r * 0.6, sy - r * 0.6); ctx.lineTo(sx + r * 2, sy);
    ctx.lineTo(sx + r * 0.6, sy + r * 0.6); ctx.lineTo(sx, sy + r * 2); ctx.lineTo(sx - r * 0.6, sy + r * 0.6);
    ctx.lineTo(sx - r * 2, sy); ctx.lineTo(sx - r * 0.6, sy - r * 0.6);
    ctx.closePath(); ctx.fill();
  }
}

export function drawRuins(ctx, x, y, s, t) {
  groundShadow(ctx, x, y, 110 * s);
  softEllipse(ctx, x, y + 10 * s, 130 * s, 30 * s, 'rgba(70,140,150,0.45)');
  const pillar = (dx, h, broken) => {
    ctx.fillStyle = '#cfc4ae';
    ctx.beginPath(); ctx.roundRect(x + (dx - 17) * s, y - h * s, 34 * s, h * s, 5 * s); ctx.fill();
    ctx.fillStyle = 'rgba(120,110,90,0.4)';
    ctx.fillRect(x + (dx + 4) * s, y - h * s, 13 * s, h * s);
    ctx.fillStyle = '#b8ab90';
    ctx.fillRect(x + (dx - 22) * s, y - (h + 12) * s, 44 * s, 13 * s);
    if (broken) {
      ctx.fillStyle = '#cfc4ae';
      ctx.beginPath(); ctx.moveTo(x + (dx - 17) * s, y - h * s); ctx.lineTo(x + (dx + 2) * s, y - (h + 22) * s); ctx.lineTo(x + (dx + 17) * s, y - h * s); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(80,150,90,0.75)';
    ctx.beginPath(); ctx.ellipse(x + (dx - 8) * s, y - (h - 18) * s, 12 * s, 20 * s, 0.3, 0, TAU); ctx.fill();
  };
  pillar(-96, 118, false); pillar(-48, 74, true); pillar(52, 92, true); pillar(100, 132, false);
  // architrave + hanging bell
  ctx.fillStyle = '#b8ab90';
  ctx.beginPath(); ctx.roundRect(x - 122 * s, y - 152 * s, 244 * s, 22 * s, 6 * s); ctx.fill();
  ctx.strokeStyle = '#6b5a40'; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(x, y - 130 * s); ctx.lineTo(x + Math.sin(t * 0.9) * 8 * s, y - 96 * s); ctx.stroke();
  const bx = x + Math.sin(t * 0.9) * 10 * s;
  const bellGrad = ctx.createLinearGradient(bx - 34 * s, 0, bx + 34 * s, 0);
  bellGrad.addColorStop(0, '#a87c2a'); bellGrad.addColorStop(0.45, '#f2c14e'); bellGrad.addColorStop(1, '#96702a');
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.moveTo(bx - 14 * s, y - 100 * s);
  ctx.quadraticCurveTo(bx - 36 * s, y - 72 * s, bx - 40 * s, y - 46 * s);
  ctx.lineTo(bx + 40 * s, y - 46 * s);
  ctx.quadraticCurveTo(bx + 36 * s, y - 72 * s, bx + 14 * s, y - 100 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a5c1e';
  ctx.beginPath(); ctx.ellipse(bx, y - 45 * s, 40 * s, 8 * s, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5e4716';
  ctx.beginPath(); ctx.arc(bx, y - 36 * s, 8 * s, 0, TAU); ctx.fill();
  // fallen column drums in the marsh water
  ctx.fillStyle = '#bfb298';
  for (const [dx, dy, r] of [[-140, 26, 20], [138, 30, 24], [-60, 44, 15]]) {
    ctx.beginPath(); ctx.ellipse(x + dx * s, y + dy * s, r * s, r * 0.55 * s, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.ellipse(x + dx * s, y + dy * s, (r + 9 + Math.sin(t * 2 + dx) * 3) * s, (r * 0.55 + 5) * s, 0, 0, TAU); ctx.stroke();
  }
}

export function drawWaterfall(ctx, x, y, s, t) {
  // cliff face
  groundShadow(ctx, x, y + 70 * s, 170 * s);
  const cliff = ctx.createLinearGradient(x - 190 * s, y - 260 * s, x + 190 * s, y + 60 * s);
  cliff.addColorStop(0, '#8d8578'); cliff.addColorStop(0.5, '#a3967f'); cliff.addColorStop(1, '#776d5e');
  ctx.fillStyle = cliff;
  ctx.beginPath();
  ctx.moveTo(x - 212 * s, y + 66 * s); ctx.lineTo(x - 186 * s, y - 96 * s); ctx.lineTo(x - 152 * s, y - 196 * s);
  ctx.lineTo(x - 84 * s, y - 246 * s); ctx.lineTo(x + 88 * s, y - 252 * s); ctx.lineTo(x + 150 * s, y - 202 * s);
  ctx.lineTo(x + 188 * s, y - 104 * s); ctx.lineTo(x + 214 * s, y + 66 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(70,60,48,0.35)';
  for (const [dx, dy, w, h] of [[-150, -120, 54, 150], [118, -96, 62, 150], [-72, -210, 36, 100], [76, -196, 34, 96]]) {
    ctx.beginPath(); ctx.moveTo(x + dx * s, y + dy * s); ctx.lineTo(x + (dx + w) * s, y + (dy - 26) * s);
    ctx.lineTo(x + (dx + w - 12) * s, y + (dy + h) * s); ctx.lineTo(x + (dx + 8) * s, y + (dy + h) * s); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(90,76,58,0.45)'; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
  for (const yy of [-168, -112, -52]) {
    ctx.beginPath();
    ctx.moveTo(x - 172 * s, y + yy * s);
    ctx.quadraticCurveTo(x - 90 * s, y + (yy - 14) * s, x - 58 * s, y + yy * s);
    ctx.moveTo(x + 62 * s, y + (yy - 8) * s);
    ctx.quadraticCurveTo(x + 122 * s, y + (yy - 20) * s, x + 178 * s, y + (yy + 4) * s);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(91,169,94,0.8)';
  for (const [dx, dy, rx] of [[-138, -176, 34], [132, -150, 30], [-168, -64, 26], [166, -40, 28]]) {
    ctx.beginPath(); ctx.ellipse(x + dx * s, y + dy * s, rx * s, rx * 0.42 * s, 0.2, 0, TAU); ctx.fill();
  }
  // mossy brow + pines on top
  ctx.fillStyle = '#4b9c5e';
  ctx.beginPath(); ctx.ellipse(x, y - 246 * s, 150 * s, 30 * s, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5cb56e';
  ctx.beginPath(); ctx.ellipse(x - 40 * s, y - 256 * s, 96 * s, 24 * s, 0, 0, TAU); ctx.fill();
  // the falls themselves: layered translucent ribbons with moving foam
  for (let i = 0; i < 5; i++) {
    const fx = x + (-52 + i * 26) * s;
    const w = (i === 2 ? 30 : 20) * s;
    const grad = ctx.createLinearGradient(0, y - 240 * s, 0, y + 66 * s);
    grad.addColorStop(0, 'rgba(190,240,255,0.95)');
    grad.addColorStop(0.6, 'rgba(110,205,240,0.85)');
    grad.addColorStop(1, 'rgba(230,250,255,0.95)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(fx - w / 2, y - 238 * s);
    ctx.quadraticCurveTo(fx - w * 0.72, y - 80 * s, fx - w * 0.95, y + 64 * s);
    ctx.lineTo(fx + w * 0.95, y + 64 * s);
    ctx.quadraticCurveTo(fx + w * 0.72, y - 80 * s, fx + w / 2, y - 238 * s);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) {
      const yy = y - 220 * s + ((t * 260 + k * 82 + i * 31) % 290) * s;
      ctx.beginPath(); ctx.moveTo(fx - w * 0.22, yy); ctx.lineTo(fx - w * 0.3, yy + 34 * s); ctx.stroke();
    }
  }
  // plunge pool foam + mist + rainbow
  softEllipse(ctx, x, y + 76 * s, 138 * s, 28 * s, 'rgba(190,240,255,0.6)');
  for (let i = 0; i < 9; i++) {
    const mx = x + Math.sin(i * 2.4 + t * 0.7) * 88 * s;
    const my = y + (50 + (i % 3) * 13 - Math.sin(t * 1.6 + i) * 6) * s;
    softEllipse(ctx, mx, my, (24 + (i % 4) * 7) * s, 11 * s, 'rgba(255,255,255,0.42)');
  }
  const rainbow = ['rgba(255,90,90,0.5)', 'rgba(255,170,60,0.5)', 'rgba(255,230,90,0.5)', 'rgba(110,220,130,0.45)', 'rgba(90,170,255,0.45)'];
  rainbow.forEach((c, i) => {
    ctx.strokeStyle = c; ctx.lineWidth = 9 * s;
    ctx.beginPath(); ctx.arc(x + 30 * s, y + 70 * s, (196 - i * 10) * s, Math.PI * 1.08, Math.PI * 1.72); ctx.stroke();
  });
}

export function drawArch(ctx, x, y, s) {
  groundShadow(ctx, x, y, 120 * s);
  const grad = ctx.createLinearGradient(x - 130 * s, y - 230 * s, x + 130 * s, y);
  grad.addColorStop(0, '#e0a458'); grad.addColorStop(0.55, '#c97e3d'); grad.addColorStop(1, '#a85f2c');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x - 128 * s, y);
  ctx.quadraticCurveTo(x - 118 * s, y - 196 * s, x - 30 * s, y - 232 * s);
  ctx.quadraticCurveTo(x + 70 * s, y - 252 * s, x + 116 * s, y - 168 * s);
  ctx.quadraticCurveTo(x + 132 * s, y - 80 * s, x + 126 * s, y);
  ctx.lineTo(x + 62 * s, y);
  ctx.quadraticCurveTo(x + 58 * s, y - 128 * s, x, y - 142 * s);
  ctx.quadraticCurveTo(x - 58 * s, y - 128 * s, x - 64 * s, y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,64,28,0.5)'; ctx.lineWidth = 3 * s;
  for (const yy of [-60, -116, -172]) {
    ctx.beginPath(); ctx.moveTo(x - 118 * s, y + yy * s);
    ctx.quadraticCurveTo(x, y + (yy - 26) * s, x + 118 * s, y + (yy + 8) * s); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,220,160,0.55)';
  ctx.beginPath(); ctx.ellipse(x - 52 * s, y - 206 * s, 58 * s, 16 * s, -0.35, 0, TAU); ctx.fill();
}

export function drawHouse(ctx, x, y, s, house, t) {
  const w = house.w * s, h = house.w * 0.78 * s;
  groundShadow(ctx, x, y, w * 0.62);
  ctx.fillStyle = house.wall;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h, w, h, 5 * s); ctx.fill();
  ctx.fillStyle = 'rgba(150,110,70,0.22)';
  ctx.fillRect(x, y - h, w / 2, h);
  // timber beams
  ctx.strokeStyle = 'rgba(122,84,50,0.65)'; ctx.lineWidth = 3.4 * s;
  ctx.strokeRect(x - w / 2 + 3 * s, y - h + 3 * s, w - 6 * s, h - 6 * s);
  ctx.beginPath(); ctx.moveTo(x - w / 2, y - h * 0.52); ctx.lineTo(x + w / 2, y - h * 0.52); ctx.stroke();
  // roof with ridge + chimney smoke
  ctx.fillStyle = house.roof;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.62, y - h + 6 * s); ctx.lineTo(x, y - h - w * 0.44); ctx.lineTo(x + w * 0.62, y - h + 6 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  ctx.beginPath(); ctx.moveTo(x - w * 0.62, y - h + 6 * s); ctx.lineTo(x, y - h - w * 0.44); ctx.lineTo(x, y - h + 6 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9b8f83';
  ctx.fillRect(x + w * 0.24, y - h - w * 0.4, 15 * s, 34 * s);
  for (let i = 0; i < 3; i++) {
    const p = (t * 0.24 + i / 3 + (x % 97) / 97) % 1;
    softEllipse(ctx, x + w * 0.24 + 8 * s + p * 26 * s, y - h - w * 0.42 - p * 52 * s, (7 + p * 13) * s, (5 + p * 9) * s, `rgba(255,255,255,${0.5 * (1 - p)})`);
  }
  // door + glowing windows + flower box
  ctx.fillStyle = '#6b4630';
  ctx.beginPath(); ctx.roundRect(x - 14 * s, y - 52 * s, 28 * s, 52 * s, 12 * s); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x + 7 * s, y - 26 * s, 3 * s, 0, TAU); ctx.fill();
  for (const dx of [-w * 0.3, w * 0.3]) {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.roundRect(x + dx - 13 * s, y - h * 0.72, 26 * s, 30 * s, 6 * s); ctx.fill();
    ctx.strokeStyle = '#6b4630'; ctx.lineWidth = 2.6 * s; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + dx, y - h * 0.72); ctx.lineTo(x + dx, y - h * 0.72 + 30 * s); ctx.stroke();
    ctx.fillStyle = '#ff8fab';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + dx - 10 * s + i * 7 * s, y - h * 0.72 + 34 * s, 3.6 * s, 0, TAU); ctx.fill(); }
  }
  if (house.guild) {
    // chart-runners banner over the guild hall door
    ctx.fillStyle = '#31456e';
    ctx.beginPath(); ctx.roundRect(x - 44 * s, y - h - 4 * s, 88 * s, 30 * s, 6 * s); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.font = `700 ${17 * s}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('✦ CHART GUILD', x, y - h + 12 * s);
  }
}

export function drawMarketStall(ctx, x, y, s, colorA, colorB) {
  groundShadow(ctx, x, y, 52 * s);
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(x - 46 * s, y - 34 * s, 92 * s, 34 * s);
  ctx.fillStyle = '#a87c48';
  ctx.fillRect(x - 46 * s, y - 40 * s, 92 * s, 10 * s);
  const goods = ['#ff7b54', '#ffd166', '#7ac74f', '#ff8fab', '#c39bff'];
  goods.forEach((c, i) => {
    ctx.fillStyle = c;
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x - 32 * s + i * 17 * s, y - 44 * s - (k === 1 ? 8 * s : 0), 7 * s, 0, TAU); ctx.fill(); }
  });
  ctx.strokeStyle = '#6b4630'; ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.moveTo(x - 44 * s, y - 34 * s); ctx.lineTo(x - 44 * s, y - 92 * s);
  ctx.moveTo(x + 44 * s, y - 34 * s); ctx.lineTo(x + 44 * s, y - 92 * s); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? colorA : colorB;
    ctx.beginPath();
    ctx.moveTo(x - 56 * s + i * 18.6 * s, y - 84 * s);
    ctx.lineTo(x - 46 * s + i * 18.6 * s, y - 108 * s);
    ctx.lineTo(x - 28 * s + i * 18.6 * s, y - 108 * s);
    ctx.lineTo(x - 37 * s + i * 18.6 * s, y - 84 * s);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(x - 46.5 * s + i * 18.6 * s, y - 84 * s, 9.3 * s, 0, Math.PI); ctx.fill();
  }
}

export function drawBoat(ctx, x, y, s, t, seed = 0, sail = '#fdf6e3') {
  const bob = Math.sin(t * 1.6 + seed) * 4 * s;
  const tilt = Math.sin(t * 1.3 + seed) * 0.045;
  ctx.save();
  ctx.translate(x, y + bob); ctx.rotate(tilt);
  softEllipse(ctx, 0, 16 * s, 62 * s, 13 * s, 'rgba(20,80,105,0.35)');
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.moveTo(-58 * s, 0); ctx.quadraticCurveTo(-40 * s, 26 * s, 0, 28 * s);
  ctx.quadraticCurveTo(44 * s, 26 * s, 60 * s, -6 * s); ctx.lineTo(46 * s, -8 * s);
  ctx.quadraticCurveTo(0, 4 * s, -46 * s, -8 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c94f38';
  ctx.fillRect(-52 * s, -10 * s, 106 * s, 7 * s);
  ctx.strokeStyle = '#6b4630'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -4 * s); ctx.lineTo(0, -104 * s); ctx.stroke();
  ctx.fillStyle = sail;
  ctx.beginPath();
  ctx.moveTo(4 * s, -100 * s);
  ctx.quadraticCurveTo(46 * s, -62 * s, 40 * s, -14 * s);
  ctx.lineTo(4 * s, -14 * s); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(150,120,80,0.6)'; ctx.lineWidth = 2 * s; ctx.stroke();
  ctx.fillStyle = '#e4573d';
  ctx.beginPath(); ctx.moveTo(0, -104 * s); ctx.lineTo(26 * s, -96 * s); ctx.lineTo(0, -88 * s); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawSignpost(ctx, x, y, s, lines) {
  groundShadow(ctx, x, y, 18 * s);
  ctx.fillStyle = '#6b4630';
  ctx.fillRect(x - 4 * s, y - 92 * s, 8 * s, 92 * s);
  lines.forEach((line, i) => {
    const dir = i % 2 ? -1 : 1;
    const yy = y - (84 - i * 24) * s;
    ctx.fillStyle = '#a87c48';
    ctx.beginPath();
    ctx.moveTo(x, yy - 10 * s);
    ctx.lineTo(x + dir * 74 * s, yy - 10 * s);
    ctx.lineTo(x + dir * 88 * s, yy);
    ctx.lineTo(x + dir * 74 * s, yy + 10 * s);
    ctx.lineTo(x, yy + 10 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff6df';
    ctx.font = `700 ${13 * s}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(line, x + dir * 40 * s, yy + 1);
  });
}

export function drawLandmark(ctx, lm, x, y, s, t) {
  switch (lm.kind) {
    case 'lighthouse': drawLighthouse(ctx, x, y, s, t); break;
    case 'windmill': drawWindmill(ctx, x, y, s, t); break;
    case 'observatory': drawObservatory(ctx, x, y, s, t); break;
    case 'ruins': drawRuins(ctx, x, y, s, t); break;
    case 'waterfall': drawWaterfall(ctx, x, y, s, t); break;
    case 'arch': drawArch(ctx, x, y, s); break;
    default: break; // town and bridge are drawn with the ground layer
  }
}
