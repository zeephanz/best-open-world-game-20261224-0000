// The chart: corner minimap and the full-screen parchment map, drawn from the same terrain data.
import { LANDMARKS, ROADS, WORLD } from './world-data.js';
import { biomeAt, BIOME_COLORS } from './terrain.js';
import { TAU, clamp, panel, roundRectPath } from './draw-utils.js';

const MAP_COLORS = {
  ocean: '#2b8fb5', lake: '#3aa8c4', river: '#3aa8c4', beach: '#f2d492', meadow: '#79c25c',
  forest: '#44955a', town: '#b5cf7d', marsh: '#6fae7d', desert: '#eec26e', rock: '#a89a87', snow: '#f2f7fc',
};

// Paint the whole vale once into an offscreen canvas; both maps blit from it.
export function makeMapCanvas() {
  const w = 720, h = 540;
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const cell = 6;
  for (let py = 0; py < h; py += cell) {
    for (let px = 0; px < w; px += cell) {
      // gently jittered sampling softens the straight biome borders into a hand-inked edge
      const jx = (Math.sin(px * 12.9898 + py * 78.233) * 43758.5453) % 1;
      const jy = (Math.sin(px * 26.651 + py * 41.313) * 28001.8384) % 1;
      const wx = px / w * WORLD.width + jx * 52, wy = py / h * WORLD.height + jy * 52;
      ctx.fillStyle = MAP_COLORS[biomeAt(wx, wy)] || BIOME_COLORS.meadow[0];
      ctx.fillRect(px, py, cell + 1, cell + 1);
    }
  }
  // roads inked over the terrain
  ctx.strokeStyle = 'rgba(255,244,214,0.9)';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const road of ROADS) {
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    road.forEach(([x, y], i) => {
      const px = x / WORLD.width * w, py = y / WORLD.height * h;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(146,104,58,0.55)';
  ctx.lineWidth = 1.2;
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => {
      const px = x / WORLD.width * w, py = y / WORLD.height * h;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }
  return canvas;
}

function drawRoute(ctx, route, project, t, width = 4) {
  if (!route || route.length < 2) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(120,72,10,0.85)';
  ctx.lineWidth = width + 2.6;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.setLineDash([1, width * 3.1]);
  ctx.lineDashOffset = -t * 26;
  ctx.beginPath();
  route.forEach(([x, y], i) => {
    const [px, py] = project(x, y);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.stroke();
  ctx.strokeStyle = '#ffd23e';
  ctx.lineWidth = width;
  ctx.beginPath();
  route.forEach(([x, y], i) => {
    const [px, py] = project(x, y);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.stroke();
  ctx.restore();
}

function landmarkGlyph(ctx, kind, x, y, s, discovered) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = discovered ? '#fff6df' : 'rgba(255,246,223,0.55)';
  ctx.strokeStyle = 'rgba(60,44,24,0.85)';
  ctx.lineWidth = 1.6 * s;
  const dot = (r) => { ctx.beginPath(); ctx.arc(0, 0, r * s, 0, TAU); ctx.fill(); ctx.stroke(); };
  if (kind === 'lighthouse') {
    ctx.beginPath(); ctx.moveTo(-5 * s, 8 * s); ctx.lineTo(-3 * s, -9 * s); ctx.lineTo(3 * s, -9 * s); ctx.lineTo(5 * s, 8 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd23e'; ctx.beginPath(); ctx.arc(0, -11 * s, 3.4 * s, 0, TAU); ctx.fill();
  } else if (kind === 'windmill') {
    ctx.strokeStyle = discovered ? '#fff6df' : 'rgba(255,246,223,0.6)';
    ctx.lineWidth = 2.6 * s;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 10 * s, Math.sin(a) * 10 * s); ctx.stroke();
    }
    dot(2.6);
  } else if (kind === 'observatory') {
    ctx.beginPath(); ctx.arc(0, 4 * s, 9 * s, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.arc(7 * s, -8 * s, 2.8 * s, 0, TAU); ctx.fill();
  } else if (kind === 'waterfall') {
    ctx.strokeStyle = '#bfefff'; ctx.lineWidth = 3 * s;
    for (const dx of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(dx * s, -9 * s); ctx.lineTo(dx * s, 8 * s); ctx.stroke(); }
  } else if (kind === 'town') {
    ctx.beginPath(); ctx.moveTo(-8 * s, 7 * s); ctx.lineTo(-8 * s, -2 * s); ctx.lineTo(0, -9 * s); ctx.lineTo(8 * s, -2 * s); ctx.lineTo(8 * s, 7 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (kind === 'bridge') {
    ctx.strokeStyle = discovered ? '#fff6df' : 'rgba(255,246,223,0.6)'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.arc(0, 7 * s, 10 * s, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-11 * s, 7 * s); ctx.lineTo(11 * s, 7 * s); ctx.stroke();
  } else if (kind === 'arch') {
    ctx.lineWidth = 3.6 * s; ctx.strokeStyle = discovered ? '#ffcf8a' : 'rgba(255,207,138,0.6)';
    ctx.beginPath(); ctx.arc(0, 8 * s, 9 * s, Math.PI, 0); ctx.stroke();
  } else {
    ctx.fillRect(-7 * s, -8 * s, 3.4 * s, 15 * s); ctx.fillRect(4 * s, -8 * s, 3.4 * s, 15 * s);
    ctx.fillRect(-9 * s, -11 * s, 18 * s, 4 * s);
  }
  ctx.restore();
}

function playerArrow(ctx, x, y, angle, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#17324a';
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.moveTo(11 * s, 0); ctx.lineTo(-8 * s, 7 * s); ctx.lineTo(-4.5 * s, 0); ctx.lineTo(-8 * s, -7 * s);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e4573d';
  ctx.beginPath(); ctx.arc(1 * s, 0, 3 * s, 0, TAU); ctx.fill();
  ctx.restore();
}

export function drawMinimap(ctx, state, x, y, w, h) {
  const { mapCanvas, player, route, progress, t, target } = state;
  panel(ctx, x - 6, y - 6, w + 12, h + 34);
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.clip();
  ctx.drawImage(mapCanvas, x, y, w, h);
  const project = (wx, wy) => [x + wx / WORLD.width * w, y + wy / WORLD.height * h];
  drawRoute(ctx, route, project, t, 4.6);
  for (const lm of LANDMARKS) {
    const [px, py] = project(lm.x, lm.y);
    landmarkGlyph(ctx, lm.kind, px, py, 1.1, progress.discovered.has(lm.id));
  }
  if (target) {
    const [tx, ty] = project(target.x, target.y);
    const pulse = 1 + Math.sin(t * 4) * 0.22;
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(tx, ty, 13 * pulse, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.arc(tx, ty, 4.4, 0, TAU); ctx.fill();
  }
  const [cx, cy] = project(state.cart.x, state.cart.y);
  if (player.mode !== 'cart') {
    ctx.fillStyle = '#25a3a8'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy, 5.4, 0, TAU); ctx.fill(); ctx.stroke();
  }
  const [px, py] = project(player.x, player.y);
  playerArrow(ctx, px, py, player.face, 1.05);
  ctx.restore();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('✦ SUNCHART VALE', x + 2, y + h + 15);
  ctx.fillStyle = '#cfe8ef';
  ctx.textAlign = 'right';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('M — full chart', x + w - 2, y + h + 15);
}

export function drawFullMap(ctx, state, W, H) {
  const { mapCanvas, player, route, progress, t, target } = state;
  ctx.save();
  ctx.fillStyle = 'rgba(10,24,36,0.72)';
  ctx.fillRect(0, 0, W, H);
  const mw = Math.min(W - 90, (H - 150) * 4 / 3);
  const mh = mw * 3 / 4;
  const mx = (W - mw) / 2, my = (H - mh) / 2 + 26;
  // parchment frame
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
  roundRectPath(ctx, mx - 18, my - 58, mw + 36, mh + 92, 18);
  ctx.fillStyle = '#f3e2c2'; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#a87c48'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#5a4020';
  ctx.font = '700 30px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('✦  THE SUNCHART OF THE VALE  ✦', W / 2, my - 30);
  ctx.save();
  roundRectPath(ctx, mx, my, mw, mh, 10);
  ctx.clip();
  ctx.drawImage(mapCanvas, mx, my, mw, mh);
  const project = (wx, wy) => [mx + wx / WORLD.width * mw, my + wy / WORLD.height * mh];
  drawRoute(ctx, route, project, t, 5);
  for (const lm of LANDMARKS) {
    const [px, py] = project(lm.x, lm.y);
    const found = progress.discovered.has(lm.id);
    landmarkGlyph(ctx, lm.kind, px, py, 1.5, found);
    ctx.font = '700 17px Georgia, serif';
    ctx.textAlign = 'center';
    const label = found || (target && target.id === lm.id) ? lm.name : '? ? ?';
    const tw = ctx.measureText(label).width + 16;
    const ly = clamp(py - 30, my + 16, my + mh - 16);
    roundRectPath(ctx, px - tw / 2, ly - 13, tw, 26, 13);
    ctx.fillStyle = 'rgba(20,38,52,0.82)'; ctx.fill();
    ctx.strokeStyle = target && target.id === lm.id ? '#ffd23e' : 'rgba(255,217,138,0.6)';
    ctx.lineWidth = target && target.id === lm.id ? 2.4 : 1.2;
    ctx.stroke();
    ctx.fillStyle = '#fff6df';
    ctx.fillText(label, px, ly + 1);
  }
  if (target) {
    const [tx, ty] = project(target.x, target.y);
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(tx, ty, 22 + Math.sin(t * 4) * 4, 0, TAU); ctx.stroke();
  }
  const [cx, cy] = project(state.cart.x, state.cart.y);
  if (player.mode !== 'cart') {
    ctx.fillStyle = '#25a3a8'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(cx, cy, 8, 0, TAU); ctx.fill(); ctx.stroke();
  }
  const [px, py] = project(player.x, player.y);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(px, py, 17 + Math.sin(t * 4) * 2.4, 0, TAU); ctx.stroke();
  playerArrow(ctx, px, py, player.face, 1.5);
  ctx.fillStyle = '#17324a'; ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Wren — you', px, py + 34);
  // compass rose
  const rx = mx + mw - 54, ry = my + mh - 56;
  ctx.save();
  ctx.translate(rx, ry);
  ctx.fillStyle = 'rgba(20,38,52,0.75)';
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.save(); ctx.rotate(i * Math.PI / 2);
    ctx.fillStyle = i === 0 ? '#e4573d' : '#ffd98a';
    ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(6, 0); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#ffffff'; ctx.font = '700 16px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('N', 0, -40);
  ctx.restore();
  ctx.restore();
  ctx.fillStyle = '#5a4020';
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'center';
  const found = progress.discovered.size;
  ctx.fillText(`Landmarks discovered ${found} / ${LANDMARKS.length}   ·   gold route = current task   ·   M or Esc to close`, W / 2, my + mh + 22);
  ctx.restore();
}
