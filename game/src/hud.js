// Heads-up display: compass ribbon, quest tracker, stamina, toasts, dialogue, title and help.
import { QUESTS } from './world-data.js';
import { TAU, clamp, panel, roundRectPath } from './draw-utils.js';

const SERIF = 'Georgia, "Times New Roman", serif';

export function drawCompass(ctx, state, W) {
  const { player, target } = state;
  const w = Math.min(460, W * 0.42), x = (W - w) / 2, y = 14, h = 40;
  panel(ctx, x, y, w, h, 'rgba(16,32,44,0.78)');
  const heading = Math.atan2(Math.sin(player.face), Math.cos(player.face)); // 0 = east
  const dirs = [['E', 0], ['SE', Math.PI / 4], ['S', Math.PI / 2], ['SW', 3 * Math.PI / 4],
    ['W', Math.PI], ['NW', -3 * Math.PI / 4], ['N', -Math.PI / 2], ['NE', -Math.PI / 4]];
  ctx.save();
  roundRectPath(ctx, x + 6, y + 4, w - 12, h - 8, 9);
  ctx.clip();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const [label, ang] of dirs) {
    let d = ang - heading;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    const px = W / 2 + d / (Math.PI * 0.72) * (w / 2);
    if (px < x + 14 || px > x + w - 14) continue;
    const cardinal = label.length === 1;
    ctx.fillStyle = label === 'N' ? '#ff8a70' : cardinal ? '#fff6df' : '#9fc6d4';
    ctx.font = `700 ${cardinal ? 21 : 15}px ${SERIF}`;
    ctx.fillText(label, px, y + h / 2 + 1);
  }
  for (let i = -8; i <= 8; i++) {
    const px = W / 2 + i * (w / 16);
    ctx.strokeStyle = 'rgba(255,246,223,0.4)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(px, y + h - 9); ctx.lineTo(px, y + h - (i % 2 ? 13 : 16)); ctx.stroke();
  }
  if (target) {
    const ta = Math.atan2(target.y - player.y, target.x - player.x);
    let d = ta - heading;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    const px = clamp(W / 2 + d / (Math.PI * 0.72) * (w / 2), x + 18, x + w - 18);
    ctx.fillStyle = '#ffd23e';
    ctx.save();
    ctx.translate(px, y + 11);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-5.5, -5.5, 11, 11);
    ctx.restore();
  }
  ctx.restore();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.moveTo(W / 2 - 7, y - 2); ctx.lineTo(W / 2 + 7, y - 2); ctx.lineTo(W / 2, y + 8);
  ctx.closePath(); ctx.fill();
}

export function drawQuestPanel(ctx, state, x, y) {
  const { quest, target, progress, routeMeters } = state;
  const w = 388, h = quest ? 124 : 92;
  panel(ctx, x, y, w, h);
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd98a';
  ctx.font = `700 14px ${SERIF}`;
  ctx.textAlign = 'left';
  if (!quest) {
    ctx.fillText('✦ THE DAWN CHART IS COMPLETE', x + 18, y + 26);
    ctx.fillStyle = '#fff6df';
    ctx.font = `700 21px ${SERIF}`;
    ctx.fillText('The vale is yours, Wren.', x + 18, y + 56);
    ctx.restore();
    return;
  }
  ctx.fillText(`TASK ${progress.questIndex + 1} / ${QUESTS.length}  ·  +${quest.xp} XP`, x + 18, y + 24);
  ctx.fillStyle = '#fff6df';
  ctx.font = `700 25px ${SERIF}`;
  ctx.fillText(quest.title, x + 18, y + 54);
  ctx.fillStyle = '#cfe8ef';
  ctx.font = `16px ${SERIF}`;
  wrapText(ctx, quest.text, x + 18, y + 82, w - 172, 19, 2);
  if (target) {
    ctx.fillStyle = '#ffd23e';
    ctx.font = `700 21px ${SERIF}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${routeMeters} m`, x + w - 16, y + 54);
    ctx.font = `700 11.5px ${SERIF}`;
    ctx.fillStyle = '#ffd98a';
    ctx.fillText(target.name.toUpperCase(), x + w - 16, y + 104);
    ctx.fillStyle = '#ffd23e';
    ctx.save();
    ctx.translate(x + w - 26, y + 28);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxW, lineH, maxLines) {
  const words = text.split(' ');
  let line = '', lines = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y + lines * lineH);
      lines++;
      if (lines >= maxLines) return;
      line = word;
    } else line = test;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineH);
}

export function drawStatusBars(ctx, state, x, y) {
  const { player, progress, shardTotal } = state;
  const w = 308, h = 106;
  panel(ctx, x, y, w, h);
  ctx.save();
  ctx.textBaseline = 'middle';
  // sun avatar + name + level
  const sun = ctx.createRadialGradient(x + 34, y + 34, 3, x + 34, y + 34, 30);
  sun.addColorStop(0, '#ffe9a8'); sun.addColorStop(1, '#f2a03d');
  ctx.fillStyle = sun;
  ctx.beginPath(); ctx.arc(x + 34, y + 34, 21, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#e08a2e'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU + state.t * 0.25;
    ctx.beginPath();
    ctx.moveTo(x + 34 + Math.cos(a) * 24, y + 34 + Math.sin(a) * 24);
    ctx.lineTo(x + 34 + Math.cos(a) * 30, y + 34 + Math.sin(a) * 30);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff6df';
  ctx.font = `700 20px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText('Wren, chart-runner', x + 68, y + 26);
  ctx.fillStyle = '#ffd98a';
  ctx.font = `700 14.5px ${SERIF}`;
  ctx.fillText(`Level ${progress.level}   ·   ${progress.xp} XP`, x + 68, y + 48);
  // stamina bar
  const bx = x + 18, by = y + 66, bw = 178;
  roundRectPath(ctx, bx, by, bw, 13, 6.5);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
  const frac = clamp(player.stamina / 100, 0, 1);
  if (frac > 0.02) {
    roundRectPath(ctx, bx, by, bw * frac, 13, 6.5);
    const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    grad.addColorStop(0, '#57d977'); grad.addColorStop(1, '#b8e356');
    ctx.fillStyle = player.exhausted ? '#e4573d' : grad;
    ctx.fill();
  }
  ctx.fillStyle = '#cfe8ef';
  ctx.font = `700 12.5px ${SERIF}`;
  ctx.fillText(player.mode === 'cart' ? 'WIND-CART' : player.swimming ? 'SWIMMING' : 'STAMINA', bx + 2, by + 24);
  // sun shards
  ctx.fillStyle = '#ffd23e';
  ctx.save();
  ctx.translate(x + w - 66, y + 72);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-8, -8, 16, 16);
  ctx.restore();
  ctx.fillStyle = '#fff6df';
  ctx.font = `700 20px ${SERIF}`;
  ctx.fillText(`${progress.shards.size} / ${shardTotal}`, x + w - 48, y + 73);
  ctx.restore();
}

export function drawControlsHint(ctx, state, W, H) {
  const lines = state.player.mode === 'cart'
    ? ['W A S D — sail the wind-cart', 'E — hop out   ·   Shift — gust boost', 'M — chart   ·   H — help']
    : ['W A S D — walk   ·   Shift — sprint', 'E — talk / ride   ·   M — chart', 'Mouse wheel — zoom   ·   H — help'];
  const w = 288, h = 84, x = W - w - 16, y = H - h - 16;
  panel(ctx, x, y, w, h, 'rgba(16,32,44,0.72)');
  ctx.save();
  ctx.font = `700 15.5px ${SERIF}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  lines.forEach((line, i) => {
    ctx.fillStyle = i === 0 ? '#fff6df' : '#cfe8ef';
    ctx.fillText(line, x + 18, y + 22 + i * 21);
  });
  ctx.restore();
}

export function drawToast(ctx, toast, W, t) {
  if (!toast) return;
  const age = t - toast.at;
  const alpha = clamp(Math.min(age * 4, (toast.until - t) * 2.2), 0, 1);
  if (alpha <= 0) return;
  const scale = 0.92 + Math.min(0.08, age * 0.35);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(W / 2, 128);
  ctx.scale(scale, scale);
  ctx.font = `700 34px ${SERIF}`;
  const titleW = ctx.measureText(toast.title).width;
  ctx.font = `italic 600 18px ${SERIF}`;
  const subW = toast.sub ? ctx.measureText(toast.sub).width : 0;
  ctx.font = `700 34px ${SERIF}`;
  const tw = Math.max(titleW, subW, 340) + 90;
  panel(ctx, -tw / 2, -44, tw, toast.sub ? 96 : 76, 'rgba(20,40,56,0.9)');
  ctx.fillStyle = '#ffd23e';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('✦', -tw / 2 + 34, toast.sub ? -8 : 0);
  ctx.fillText('✦', tw / 2 - 34, toast.sub ? -8 : 0);
  ctx.fillStyle = '#fff6df';
  ctx.fillText(toast.title, 0, toast.sub ? -14 : 0);
  if (toast.sub) {
    ctx.fillStyle = '#ffd98a';
    ctx.font = `italic 600 18px ${SERIF}`;
    ctx.fillText(toast.sub, 0, 22);
  }
  ctx.restore();
}

export function drawPrompt(ctx, text, W, H) {
  if (!text) return;
  ctx.save();
  ctx.font = `700 19px ${SERIF}`;
  const w = ctx.measureText(text).width + 52;
  panel(ctx, W / 2 - w / 2, H - 128, w, 46, 'rgba(20,40,56,0.88)');
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath(); ctx.arc(W / 2 - w / 2 + 26, H - 105, 13, 0, TAU); ctx.fill();
  ctx.fillStyle = '#17324a';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 17px ${SERIF}`;
  ctx.fillText('E', W / 2 - w / 2 + 26, H - 104);
  ctx.fillStyle = '#fff6df';
  ctx.font = `700 19px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText(text, W / 2 - w / 2 + 48, H - 104);
  ctx.restore();
}

export function drawDialogue(ctx, dialogue, W, H) {
  if (!dialogue) return;
  const w = Math.min(680, W - 80), h = 118, x = (W - w) / 2, y = H - h - 34;
  panel(ctx, x, y, w, h, 'rgba(18,36,50,0.94)');
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd98a';
  ctx.font = `700 16px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText(`${dialogue.name.toUpperCase()} · ${dialogue.role.toUpperCase()}`, x + 26, y + 28);
  ctx.fillStyle = '#fff6df';
  ctx.font = `italic 600 21px ${SERIF}`;
  wrapText(ctx, `“${dialogue.line}”`, x + 26, y + 62, w - 52, 27, 2);
  ctx.fillStyle = '#9fc6d4';
  ctx.font = `700 13.5px ${SERIF}`;
  ctx.textAlign = 'right';
  ctx.fillText('E — continue', x + w - 22, y + h - 18);
  ctx.restore();
}

export function drawTitleCard(ctx, state, W, H) {
  const a = clamp(1 - Math.max(0, state.t - state.titleUntil + 1.2) / 1.2, 0, 1);
  if (a <= 0 || state.started) return;
  ctx.save();
  ctx.globalAlpha = a;
  const cx = W / 2, cy = H * 0.34;
  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 520);
  grad.addColorStop(0, 'rgba(12,30,44,0.62)');
  grad.addColorStop(1, 'rgba(12,30,44,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd98a';
  ctx.font = `700 21px ${SERIF}`;
  ctx.fillText('✦  AN OPEN-WORLD CHART-RUN  ✦', cx, cy - 86);
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
  ctx.fillStyle = '#fff6df';
  ctx.font = `700 92px ${SERIF}`;
  ctx.fillText('SUNCHART VALE', cx, cy - 18);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(cx - 210, cy + 34, 420, 3);
  ctx.fillStyle = '#eaf6f8';
  ctx.font = `italic 600 23px ${SERIF}`;
  ctx.fillText('Carry the dawn chart to every landmark — on foot, or by wind-cart.', cx, cy + 66);
  const pulse = 0.72 + Math.sin(state.t * 3.4) * 0.28;
  ctx.globalAlpha = a * pulse;
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 22px ${SERIF}`;
  ctx.fillText('Press any key or click to begin', cx, cy + 118);
  ctx.restore();
}

export function drawHelp(ctx, W, H) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,24,36,0.66)';
  ctx.fillRect(0, 0, W, H);
  const w = 620, h = 470, x = (W - w) / 2, y = (H - h) / 2;
  panel(ctx, x, y, w, h, 'rgba(18,36,50,0.96)');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd98a';
  ctx.font = `700 17px ${SERIF}`;
  ctx.fillText('✦  HOW TO CROSS THE VALE  ✦', W / 2, y + 40);
  ctx.fillStyle = '#fff6df';
  ctx.font = `700 34px ${SERIF}`;
  ctx.fillText('Sunchart Vale', W / 2, y + 78);
  const rows = [
    ['W A S D / arrows', 'Walk, swim, or sail the wind-cart'],
    ['Shift', 'Sprint on foot · gust boost in the cart (stamina)'],
    ['E', 'Talk, read signposts, hop in / out of the wind-cart'],
    ['M', 'Open the full chart — landmarks, roads, gold route'],
    ['Mouse wheel', 'Zoom the camera in and out'],
    ['Click the world', 'Drop a waypoint star to wander toward'],
    ['H / Esc', 'This help · close panels'],
    ['B', 'Mute / unmute the vale'],
  ];
  ctx.font = `600 19px ${SERIF}`;
  rows.forEach(([key, what], i) => {
    const yy = y + 132 + i * 36;
    ctx.fillStyle = '#ffd23e';
    ctx.textAlign = 'right';
    ctx.fillText(key, x + 238, yy);
    ctx.fillStyle = '#eaf6f8';
    ctx.textAlign = 'left';
    ctx.fillText(what, x + 262, yy);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9fc6d4';
  ctx.font = `italic 600 17px ${SERIF}`;
  ctx.fillText('Follow the gold route, discover all 8 landmarks, gather sun shards.', W / 2, y + h - 34);
  ctx.restore();
}
