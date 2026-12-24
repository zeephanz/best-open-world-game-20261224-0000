// Everything the cartographer reads: compass, minimap with the gold route,
// quest tracker, the full atlas, journal, satchel & crafting bench, dialogue
// and shops — all drawn in-world, no DOM, no network.
import { ISLANDS, BRIDGES, BIOMES, islandById, WORLD } from './world-sky-islands.js';
import { QUESTS, FACTIONS, SHOP_ITEMS, RECIPES, ITEM_NAMES, ITEM_ICONS } from './quests-factions-npcs.js';

const TAU = Math.PI * 2;
export function panelBox(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(9,20,44,0.965)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.75)'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 12); ctx.stroke();
  if (title) {
    ctx.font = 'bold 21px Georgia'; ctx.textAlign = 'left'; ctx.fillStyle = '#ffe9b0';
    ctx.fillText(title, x + 20, y + 34);
    ctx.strokeStyle = 'rgba(255,209,102,0.4)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x + 20, y + 46); ctx.lineTo(x + w - 20, y + 46); ctx.stroke();
  }
}
function bar(ctx, x, y, w, h, frac, color, label) {
  ctx.fillStyle = 'rgba(6,14,32,0.82)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  const fg = ctx.createLinearGradient(x, y, x + w, y);
  fg.addColorStop(0, color); fg.addColorStop(1, '#ffffff88');
  ctx.fillStyle = fg;
  if (frac > 0.01) { ctx.beginPath(); ctx.roundRect(x + 2, y + 2, Math.max(h - 4, (w - 4) * Math.min(1, frac)), h - 4, h / 2); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.stroke();
  if (label) { ctx.font = 'bold 12.5px Georgia'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 3; ctx.fillText(label, x + w / 2, y + h - 3.5); ctx.shadowBlur = 0; }
}
export function drawHudQuestTracker(ctx, G, W, H) {
  const p = G.player;
  // portrait + vitals, top-left
  panelBox(ctx, 16, 14, 308, 104);
  ctx.fillStyle = '#1f7a7a'; ctx.beginPath(); ctx.arc(58, 58, 31, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(58, 54, 17, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e8a13a'; ctx.beginPath(); ctx.ellipse(58, 43, 24, 9, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(43, 43); ctx.quadraticCurveTo(58, 18, 73, 43); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e84b5a'; ctx.fillRect(44, 70, 28, 7);
  ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'left'; ctx.fillStyle = '#ffe9b0';
  ctx.fillText('Sky Cartographer · Lv.' + p.level, 100, 42);
  bar(ctx, 100, 50, 204, 17, p.hp / p.maxHp, '#e84b5a', `♥ ${Math.ceil(p.hp)} / ${p.maxHp}`);
  bar(ctx, 100, 71, 204, 14, p.stamina / 100, '#3ec8a8', p.mode === 'glide' ? '🪽 GLIDING' : '⚡ stamina');
  bar(ctx, 100, 89, 204, 11, p.xp / p.xpNext, '#b88cff', `XP ${p.xp}/${p.xpNext}`);
  // compass strip, top-centre (hidden while a panel is open)
  const cw0 = Math.min(520, W - 760);
  const cw = G.panel ? 0 : cw0;
  if (cw > 220) {
    const cx = W / 2 - cw / 2;
    panelBox(ctx, cx, 14, cw, 44);
    const dirs = [['N', -Math.PI / 2], ['NE', -Math.PI / 4], ['E', 0], ['SE', Math.PI / 4], ['S', Math.PI / 2], ['SW', 3 * Math.PI / 4], ['W', Math.PI], ['NW', -3 * Math.PI / 4]];
    ctx.textAlign = 'center';
    for (const [name, ang] of dirs) {
      let rel = ((ang - p.face + Math.PI * 3) % TAU) - Math.PI;
      if (Math.abs(rel) > 1.25) continue;
      const x = W / 2 + rel / 1.25 * (cw / 2 - 26);
      ctx.font = name.length === 1 ? 'bold 19px Georgia' : 'bold 13px Georgia';
      ctx.fillStyle = name === 'N' ? '#ffd166' : '#cfe2ff';
      ctx.fillText(name, x, 42);
    }
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.moveTo(W / 2, 52); ctx.lineTo(W / 2 - 7, 40); ctx.lineTo(W / 2 + 7, 40); ctx.closePath(); ctx.fill();
    // quest + landmark ticks on the compass
    const target = G.questTargetPos && G.questTargetPos();
    if (target) {
      let rel = ((Math.atan2(target.y - p.y, target.x - p.x) - p.face + Math.PI * 3) % TAU) - Math.PI;
      rel = Math.max(-1.25, Math.min(1.25, rel));
      ctx.font = '17px Georgia'; ctx.fillStyle = '#ffe66d';
      ctx.fillText('◆', W / 2 + rel / 1.25 * (cw / 2 - 26), 42);
    }
  }
  if (!G.panel) drawMinimapRoute(ctx, G, W);
  // quest tracker, right under the minimap
  const q = QUESTS[G.questIndex];
  if (q && !G.panel) {
    const tw = 318, tx = W - tw - 16, ty = 252;
    panelBox(ctx, tx, ty, tw, 132);
    ctx.textAlign = 'left';
    ctx.font = 'bold 13px Georgia'; ctx.fillStyle = '#ffd166';
    ctx.fillText(`◆ MAIN QUEST ${G.questIndex + 1}/12 · ${q.faction.toUpperCase()}`, tx + 18, ty + 30);
    ctx.font = 'bold 20px Georgia'; ctx.fillStyle = '#ffffff';
    ctx.fillText(q.title, tx + 18, ty + 58);
    ctx.font = '15.5px Georgia'; ctx.fillStyle = '#cfe2ff';
    wrapText(ctx, q.step + (G.questProgressText ? '  ' + G.questProgressText() : ''), tx + 18, ty + 82, tw - 36, 20);
    const target = G.questTargetPos && G.questTargetPos();
    if (target) {
      const dist = Math.round(Math.hypot(target.x - p.x, target.y - p.y) / 10);
      ctx.font = 'bold 14px Georgia'; ctx.fillStyle = '#ffe66d';
      ctx.fillText(`➤ ${dist} m — follow the gold route`, tx + 18, ty + 118);
    }
  }
  // location + clock + weather, bottom-left above controls
  const isl = G.currentIsland;
  ctx.textAlign = 'left';
  if (isl) {
    ctx.font = 'bold 25px Georgia'; ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 6;
    ctx.fillText(isl.name, 22, H - 74);
    ctx.font = 'italic 15.5px Georgia'; ctx.fillStyle = '#ffe9b0';
    ctx.fillText(isl.sub + ' · ' + isl.faction, 22, H - 50);
    ctx.shadowBlur = 0;
  }
  const hour = Math.floor(((G.weather.dayT + 0.25) % 1) * 24), min = Math.floor((((G.weather.dayT + 0.25) % 1) * 24 % 1) * 60);
  const wIcon = { clear:'☀', breeze:'🍃', rain:'🌧', storm:'⛈' }[G.weather.kind];
  ctx.font = 'bold 15px Georgia'; ctx.fillStyle = '#eaf2ff';
  ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 4;
  ctx.fillText(`${wIcon} ${G.weather.kind} · ${String(hour).padStart(2,'0')}:${String(min).padStart(2,'0')} · charted ${G.discovered.size}/12 · ✦ ${p.shards}/42`, 22, H - 26);
  ctx.shadowBlur = 0;
  // hotbar, bottom-centre
  const slots = [
    ['1', '🧪', G.inv.potion || 0, 'Potion'], ['2', '⚡', G.inv.tonic || 0, 'Tonic'],
    ['3', '🍲', G.inv.feast || 0, 'Feast'], ['Q', '🏹', G.inv.arrow || 0, 'Gale-shot'],
    ['F', '🗡', '∞', 'Sword'], ['E', p.mode === 'ship' ? '⚓' : '✋', '', p.mode === 'ship' ? 'Step off' : 'Interact'],
  ];
  const sw = 76, total = slots.length * sw + (slots.length - 1) * 8, sx = W / 2 - total / 2, sy = H - 92;
  slots.forEach(([key, icon, count, name], i) => {
    const x = sx + i * (sw + 8);
    ctx.fillStyle = 'rgba(9,20,44,0.85)'; ctx.beginPath(); ctx.roundRect(x, sy, sw, 76, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.55)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.font = '29px Georgia'; ctx.textAlign = 'center'; ctx.fillText(icon, x + sw / 2, sy + 40);
    ctx.font = 'bold 12px Georgia'; ctx.fillStyle = '#ffe9b0'; ctx.fillText(name, x + sw / 2, sy + 62);
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.roundRect(x + 5, sy + 5, 21, 19, 5); ctx.fill();
    ctx.fillStyle = '#20304f'; ctx.font = 'bold 13px Georgia'; ctx.fillText(key, x + 15.5, sy + 19.5);
    if (count !== '') { ctx.fillStyle = '#fff'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'right';
      ctx.fillText(String(count), x + sw - 7, sy + 21); }
  });
  // gold + mode badge above hotbar
  ctx.font = 'bold 16px Georgia'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe66d';
  ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 5;
  ctx.fillText(`🪙 ${p.gold} gold   ·   ${p.mode === 'ship' ? '⛵ Sailing the Dawn Ledger' : p.mode === 'glide' ? '🪽 Gliding — WASD steer, land soft' : '🥾 On foot — Space jump-glide, Shift sprint'}`, W / 2, sy - 14);
  ctx.shadowBlur = 0;
  // controls hint, bottom-right
  ctx.font = '13.5px Georgia'; ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(234,242,255,0.92)';
  ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 4;
  ctx.fillText('WASD move · mouse aim · F sword · Q gale-shot', W - 18, H - 48);
  ctx.fillText('E interact · M atlas · I craft · Tab journal · H help', W - 18, H - 26);
  ctx.shadowBlur = 0;
  // boss bar
  if (G.boss.active && !G.boss.defeated) {
    const bw = Math.min(720, W - 200), bx = W / 2 - bw / 2;
    ctx.font = 'bold 21px Georgia'; ctx.textAlign = 'center'; ctx.fillStyle = '#eaf0ff';
    ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 6;
    ctx.fillText('⚡ THE STORM WARDEN — keeper of the ninth horizon ⚡', W / 2, H - 152);
    ctx.shadowBlur = 0;
    bar(ctx, bx, H - 142, bw, 21, G.boss.hp / G.boss.maxHp, '#7a9aff', `${Math.ceil(G.boss.hp)} / ${G.boss.maxHp}`);
  }
  // interaction prompt
  if (G.prompt) {
    ctx.font = 'bold 18px Georgia';
    const w = ctx.measureText(G.prompt).width + 44;
    ctx.fillStyle = 'rgba(9,20,44,0.88)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, H - 196, w, 42, 12); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff3d6'; ctx.textAlign = 'center'; ctx.fillText(G.prompt, W / 2, H - 168);
  }
  // toasts
  G.toasts.slice(-3).forEach((toast, i) => {
    ctx.globalAlpha = Math.min(1, toast.t);
    ctx.font = 'bold 17px Georgia';
    const w = ctx.measureText(toast.text).width + 40;
    const y = 138 + i * 46;
    ctx.fillStyle = 'rgba(9,20,44,0.88)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y, w, 38, 11); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#ffeec2'; ctx.textAlign = 'center'; ctx.fillText(toast.text, W / 2, y + 25);
    ctx.globalAlpha = 1;
  });
  if (G.banner && G.banner.t > 0) {
    ctx.globalAlpha = Math.min(1, G.banner.t);
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px Georgia'; ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 10;
    ctx.fillText(G.banner.title, W / 2, H * 0.24);
    ctx.font = 'italic 20px Georgia'; ctx.fillStyle = '#ffe9b0';
    ctx.fillText(G.banner.sub, W / 2, H * 0.24 + 34);
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  }
}
export function drawMinimapRoute(ctx, G, W) {
  const R = 104, cx = W - R - 22, cy = R + 22;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
  const grad = ctx.createLinearGradient(cx, cy - R, cx, cy + R);
  grad.addColorStop(0, '#7fb8e8'); grad.addColorStop(1, '#dcefff');
  ctx.fillStyle = grad; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  const scale = R / 1500; // shows ~1500 world units around the player
  const mx = x => cx + (x - G.player.x) * scale, my = y => cy + (y - G.player.y) * scale;
  ctx.strokeStyle = 'rgba(120,86,50,0.8)'; ctx.lineWidth = 2.4;
  for (const [a, b] of BRIDGES) { const A = islandById(a), B = islandById(b);
    ctx.beginPath(); ctx.moveTo(mx(A.x), my(A.y)); ctx.lineTo(mx(B.x), my(B.y)); ctx.stroke(); }
  for (const isl of ISLANDS) {
    ctx.fillStyle = G.discovered.has(isl.id) ? BIOMES[isl.biome].top : 'rgba(120,140,170,0.75)';
    ctx.beginPath(); ctx.ellipse(mx(isl.x), my(isl.y), isl.rx * scale, isl.ry * scale, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(60,80,50,0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  for (const bc of G.world.beacons) if (bc.lit) {
    ctx.fillStyle = '#ffb703'; ctx.beginPath(); ctx.arc(mx(bc.x), my(bc.y), 3.6, 0, TAU); ctx.fill();
  }
  const target = G.questTargetPos && G.questTargetPos();
  if (target) {
    ctx.strokeStyle = '#e8a13a'; ctx.lineWidth = 3; ctx.setLineDash([2, 7]); ctx.lineCap = 'round';
    ctx.lineDashOffset = -G.time * 22;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(mx(target.x), my(target.y)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#e8a13a'; ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('◆', mx(target.x), my(target.y) + 6);
  }
  // airship + player arrow
  ctx.font = '16px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('⛵', mx(G.ship.x), my(G.ship.y) + 5);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(G.player.face + Math.PI / 2);
  ctx.fillStyle = '#e84b5a'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(8.5, 9); ctx.lineTo(0, 4); ctx.lineTo(-8.5, 9); ctx.closePath();
  ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.restore();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(cx, cy, R - 6, 0, TAU); ctx.stroke();
  ctx.font = 'bold 16px Georgia'; ctx.textAlign = 'center'; ctx.fillStyle = '#20304f';
  ctx.fillStyle = 'rgba(9,20,44,0.8)'; ctx.beginPath(); ctx.roundRect(cx - 34, cy - R - 12, 68, 24, 8); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.fillText('N ↑ MAP', cx, cy - R + 5);
}
export function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) { ctx.fillText(line, x, yy); line = ''; yy += lh; }
    line += word + ' ';
  }
  ctx.fillText(line.trim(), x, yy);
  return yy + lh;
}
export function drawFullMapAtlas(ctx, G, W, H) {
  ctx.fillStyle = 'rgba(6,14,34,0.72)'; ctx.fillRect(0, 0, W, H);
  const pw = Math.min(1120, W - 60), ph = Math.min(760, H - 60);
  const px = W / 2 - pw / 2, py = H / 2 - ph / 2;
  // parchment
  const grad = ctx.createLinearGradient(px, py, px, py + ph);
  grad.addColorStop(0, '#f7ead0'); grad.addColorStop(1, '#ecd9ae');
  ctx.fillStyle = grad; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 18); ctx.fill();
  ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(138,106,66,0.55)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(px + 12, py + 12, pw - 24, ph - 24, 13); ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = '#4a3420';
  ctx.font = 'bold 34px Georgia';
  ctx.fillText('✦ THE NINTH HORIZON — ATLAS OF THE SHATTERED SKY ✦', W / 2, py + 52);
  ctx.font = 'italic 16.5px Georgia'; ctx.fillStyle = '#7a5a38';
  ctx.fillText(`Charted ${G.discovered.size} of 12 isles · beacons lit ${G.world.beacons.filter(b => b.lit).length}/12 · horizon shards ${G.player.shards}/42 — click a lit beacon to fast-travel · M / Esc close`, W / 2, py + 80);
  const mapX = px + 46, mapY = py + 100, mapW = pw - 92, mapH = ph - 196;
  const mx = x => mapX + x / WORLD.w * mapW, my = y => mapY + y / WORLD.h * mapH;
  // cloud-sea wash + compass rose
  ctx.fillStyle = 'rgba(140,190,235,0.35)';
  ctx.beginPath(); ctx.roundRect(mapX, mapY, mapW, mapH, 12); ctx.fill();
  ctx.save(); ctx.translate(px + pw - 108, py + 168);
  ctx.strokeStyle = 'rgba(122,90,56,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 44, 0, TAU); ctx.stroke();
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, L = k % 2 ? 30 : 44;
    ctx.fillStyle = k % 2 ? '#b89668' : '#8a6a42';
    ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.13) * 8, Math.sin(a - 0.13) * 8);
    ctx.lineTo(Math.cos(a) * L, Math.sin(a) * L); ctx.lineTo(Math.cos(a + 0.13) * 8, Math.sin(a + 0.13) * 8);
    ctx.closePath(); ctx.fill(); }
  ctx.font = 'bold 19px Georgia'; ctx.fillStyle = '#4a3420'; ctx.fillText('N', 0, -54);
  ctx.restore();
  // bridges then isles
  ctx.strokeStyle = 'rgba(122,90,56,0.85)'; ctx.lineWidth = 3.4; ctx.setLineDash([7, 5]);
  for (const [a, b] of BRIDGES) { const A = islandById(a), B = islandById(b);
    ctx.beginPath(); ctx.moveTo(mx(A.x), my(A.y)); ctx.quadraticCurveTo(mx((A.x+B.x)/2), my((A.y+B.y)/2 + 60), mx(B.x), my(B.y)); ctx.stroke(); }
  ctx.setLineDash([]);
  const target = G.questTargetPos && G.questTargetPos();
  if (target) {
    ctx.strokeStyle = '#d98a1a'; ctx.lineWidth = 4.4; ctx.setLineDash([2, 11]); ctx.lineCap = 'round';
    ctx.lineDashOffset = -G.time * 30;
    ctx.beginPath(); ctx.moveTo(mx(G.player.x), my(G.player.y));
    ctx.quadraticCurveTo(mx((G.player.x + target.x) / 2), my(Math.min(G.player.y, target.y) - 220), mx(target.x), my(target.y));
    ctx.stroke(); ctx.setLineDash([]);
  }
  for (const isl of ISLANDS) {
    const known = G.discovered.has(isl.id), b = BIOMES[isl.biome];
    ctx.fillStyle = 'rgba(90,64,40,0.35)';
    ctx.beginPath(); ctx.ellipse(mx(isl.x) + 4, my(isl.y) + 7, isl.rx / WORLD.w * mapW * 0.84, isl.ry / WORLD.h * mapH * 0.84, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = known ? b.top : '#c9b896';
    ctx.beginPath(); ctx.ellipse(mx(isl.x), my(isl.y), isl.rx / WORLD.w * mapW * 0.84, isl.ry / WORLD.h * mapH * 0.84, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = known ? b.cliff2 : '#8a7a5a'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.font = '19px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(known ? {lighthouse:'🗼',windmill:'🌾',watchtower:'🛡',obelisk:'☀',shrine:'🏮',castle:'🏰',bellspire:'🔔',crystals:'💎',forge:'🔥',stormgate:'⛈',market:'⛺',astrolabe:'🧭'}[isl.landmark] : '✦', mx(isl.x), my(isl.y) + 2);
    ctx.font = 'bold 16.5px Georgia'; ctx.fillStyle = '#3a2a18';
    ctx.fillText(known ? isl.name : '✦ Uncharted', mx(isl.x), my(isl.y) + isl.ry / WORLD.h * mapH * 0.84 + 20);
    ctx.font = 'italic 12.5px Georgia'; ctx.fillStyle = '#7a5a38';
    if (known) ctx.fillText(isl.faction, mx(isl.x), my(isl.y) + isl.ry / WORLD.h * mapH * 0.84 + 37);
  }
  for (const bc of G.world.beacons) {
    const x = mx(bc.x), y = my(bc.y);
    ctx.font = '17px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(bc.lit ? '🔥' : '·', x, y);
    if (bc.lit) G.clickZones.push({ x: x - 26, y: y - 26, w: 52, h: 52, action: () => G.fastTravel(bc.island) });
  }
  if (target) { ctx.font = 'bold 26px Georgia'; ctx.fillStyle = '#d98a1a'; ctx.textAlign = 'center';
    ctx.fillText('◆', mx(target.x), my(target.y) - 26 + Math.sin(G.time * 3.4) * 4); }
  ctx.font = '21px Georgia'; ctx.fillText('⛵', mx(G.ship.x), my(G.ship.y) + 7);
  ctx.save(); ctx.translate(mx(G.player.x), my(G.player.y)); ctx.rotate(G.player.face + Math.PI / 2);
  ctx.fillStyle = '#e84b5a'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(10, 11); ctx.lineTo(0, 5); ctx.lineTo(-10, 11); ctx.closePath();
  ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.font = 'bold 15px Georgia'; ctx.fillStyle = '#b83a4a'; ctx.textAlign = 'center';
  ctx.fillText('YOU', mx(G.player.x), my(G.player.y) - 22);
  // legend
  const ly = py + ph - 62;
  ctx.textAlign = 'left'; ctx.font = '15.5px Georgia'; ctx.fillStyle = '#4a3420';
  ctx.fillText('◆ gold route = current quest    🔥 lit beacon = fast-travel    ⛵ Dawn Ledger (your airship)    - - rope bridge    🪽 glide / sail anywhere else', px + 52, ly);
  ctx.fillText('Five factions hold the sky: Cartographers · Skyward Crown · Dune Runners · Bellwardens · Ember Pact. Chart all 12 isles, then face the Storm Warden.', px + 52, ly + 26);
}
export function drawSatchelCrafting(ctx, G, W, H) {
  ctx.fillStyle = 'rgba(6,14,34,0.66)'; ctx.fillRect(0, 0, W, H);
  const pw = Math.min(980, W - 60), ph = Math.min(640, H - 60);
  const px = W / 2 - pw / 2, py = H / 2 - ph / 2;
  panelBox(ctx, px, py, pw, ph, '🎒 SATCHEL & CRAFTING BENCH — click a recipe to craft · I / Esc close');
  const p = G.player;
  ctx.textAlign = 'left'; ctx.font = 'bold 16px Georgia'; ctx.fillStyle = '#ffe66d';
  ctx.fillText(`🪙 ${p.gold} gold · ✦ ${p.shards} horizon shards · Lv.${p.level} · ♥ ${Math.ceil(p.hp)}/${p.maxHp}`, px + 24, py + 76);
  // inventory grid
  const items = Object.keys(ITEM_NAMES);
  items.forEach((id, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = px + 24 + col * 196, y = py + 96 + row * 86;
    const count = id === 'shard' ? p.shards : (G.inv[id] || 0);
    ctx.fillStyle = count > 0 ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.04)';
    ctx.beginPath(); ctx.roundRect(x, y, 184, 76, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.35)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.font = '32px Georgia'; ctx.textAlign = 'left'; ctx.fillText(ITEM_ICONS[id], x + 14, y + 48);
    ctx.font = 'bold 15.5px Georgia'; ctx.fillStyle = '#fff'; ctx.fillText(ITEM_NAMES[id], x + 58, y + 34);
    ctx.font = 'bold 19px Georgia'; ctx.fillStyle = count > 0 ? '#ffe66d' : '#8a9ab8';
    ctx.fillText('× ' + count, x + 58, y + 60);
    if (['potion','tonic','feast'].includes(id) && count > 0)
      G.clickZones.push({ x, y, w: 184, h: 76, action: () => G.useItem(id) });
  });
  ctx.font = 'italic 14px Georgia'; ctx.fillStyle = '#a8c0e0';
  ctx.fillText('Click a potion / tonic / feast to use it. Gather 🌿 herbs, 🪵 driftwood, 🪨 ore, 💎 crystals at glowing nodes (E).', px + 24, py + 96 + 3 * 86 + 8);
  // recipes
  const rx = px + pw - 352;
  ctx.font = 'bold 19px Georgia'; ctx.fillStyle = '#ffe9b0'; ctx.textAlign = 'left';
  ctx.fillText('🔨 Crafting recipes', rx, py + 112);
  RECIPES.forEach((r, i) => {
    const y = py + 128 + i * 104;
    const can = Object.entries(r.needs).every(([k, v]) => (G.inv[k] || 0) >= v);
    ctx.fillStyle = can ? 'rgba(62,200,168,0.16)' : 'rgba(255,255,255,0.05)';
    ctx.beginPath(); ctx.roundRect(rx, y, 328, 92, 12); ctx.fill();
    ctx.strokeStyle = can ? '#3ec8a8' : 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.font = '34px Georgia'; ctx.fillText(r.icon, rx + 16, y + 56);
    ctx.font = 'bold 17.5px Georgia'; ctx.fillStyle = '#fff'; ctx.fillText(r.name, rx + 66, y + 34);
    ctx.font = '14.5px Georgia'; ctx.fillStyle = '#cfe2ff'; ctx.fillText(r.desc, rx + 66, y + 56);
    ctx.font = 'bold 14.5px Georgia';
    ctx.fillStyle = can ? '#8affd8' : '#ff9a8a';
    ctx.fillText(Object.entries(r.needs).map(([k, v]) => `${ITEM_ICONS[k]} ${G.inv[k] || 0}/${v}`).join('   ') + (can ? '   ▶ CRAFT' : ''), rx + 66, y + 80);
    if (can) G.clickZones.push({ x: rx, y, w: 328, h: 92, action: () => G.craft(r.id) });
  });
  // faction standing strip
  const fy = py + ph - 96;
  ctx.font = 'bold 16px Georgia'; ctx.fillStyle = '#ffe9b0';
  ctx.fillText('Faction standing', px + 24, fy);
  FACTIONS.forEach((f, i) => {
    const x = px + 24 + i * ((pw - 48) / 5), rep = G.rep[f] || 0;
    ctx.font = 'bold 13.5px Georgia'; ctx.fillStyle = '#cfe2ff'; ctx.fillText(f, x, fy + 24);
    bar(ctx, x, fy + 32, (pw - 48) / 5 - 14, 13, Math.min(1, rep / 300), '#ffd166', rep + ' rep');
  });
}
export function drawJournal(ctx, G, W, H) {
  ctx.fillStyle = 'rgba(6,14,34,0.66)'; ctx.fillRect(0, 0, W, H);
  const pw = Math.min(860, W - 60), ph = Math.min(680, H - 60);
  const px = W / 2 - pw / 2, py = H / 2 - ph / 2;
  panelBox(ctx, px, py, pw, ph, '📖 CARTOGRAPHER\'S JOURNAL — Tab / Esc close');
  ctx.textAlign = 'left';
  QUESTS.forEach((q, i) => {
    const y = py + 84 + i * 40, done = i < G.questIndex, cur = i === G.questIndex;
    ctx.font = cur ? 'bold 17.5px Georgia' : '16px Georgia';
    ctx.fillStyle = done ? '#8affb0' : cur ? '#ffe66d' : '#93a8c8';
    ctx.fillText(`${done ? '✓' : cur ? '◆' : '·'} ${i + 1}. ${q.title}`, px + 30, y);
    ctx.font = '14px Georgia'; ctx.fillStyle = done ? '#6a9a7a' : cur ? '#eaf2ff' : '#6a7f9f';
    ctx.fillText(cur ? q.step : q.faction, px + 330, y);
    ctx.textAlign = 'right'; ctx.fillStyle = '#c8b88a';
    ctx.fillText(`${q.reward.gold}🪙 ${q.reward.xp}xp`, px + pw - 30, y);
    ctx.textAlign = 'left';
  });
  const sy = py + ph - 92;
  ctx.font = 'bold 16px Georgia'; ctx.fillStyle = '#ffe9b0';
  ctx.fillText(`Isles charted ${G.discovered.size}/12 · beacons ${G.world.beacons.filter(b => b.lit).length}/12 · shards ${G.player.shards}/42 · foes bested ${G.stats.kills} · distance sailed & glided ${Math.round(G.stats.distance / 10)} m`, px + 30, sy);
  ctx.font = 'italic 15px Georgia'; ctx.fillStyle = '#a8c0e0';
  ctx.fillText(G.boss.defeated ? 'The map is finished, and signed small. The sky is yours to wander.' :
    'Finish the chart, then face the Storm Warden on the Storm Crown, far north-east above the weather.', px + 30, sy + 28);
}
export function drawDialogueShop(ctx, G, W, H) {
  const npc = G.dialogue.npc;
  const pw = Math.min(880, W - 80), ph = G.panel === 'shop' ? 520 : 300;
  const px = W / 2 - pw / 2, py = H - ph - 128;
  panelBox(ctx, px, py, pw, ph);
  // portrait
  ctx.fillStyle = npc.color; ctx.beginPath(); ctx.arc(px + 74, py + 84, 52, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(px + 74, py + 76, 29, 0, TAU); ctx.fill();
  ctx.fillStyle = npc.hat; ctx.beginPath(); ctx.ellipse(px + 74, py + 58, 40, 14, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(px + 48, py + 58); ctx.quadraticCurveTo(px + 74, py + 12, px + 100, py + 58); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2b2b3a';
  ctx.beginPath(); ctx.arc(px + 63, py + 78, 3.4, 0, TAU); ctx.arc(px + 85, py + 78, 3.4, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#8a5a42'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(px + 74, py + 88, 11, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = 'bold 25px Georgia'; ctx.fillStyle = '#ffe9b0';
  ctx.fillText(npc.name, px + 148, py + 58);
  ctx.font = 'italic 16px Georgia'; ctx.fillStyle = '#a8c8e8';
  ctx.fillText(npc.role + ' · ' + islandById(npc.island).name, px + 148, py + 84);
  if (G.panel === 'dialogue') {
    ctx.font = '20px Georgia'; ctx.fillStyle = '#ffffff';
    wrapText(ctx, '“' + npc.lines[G.dialogue.line % npc.lines.length] + '”', px + 148, py + 128, pw - 190, 28);
    ctx.font = 'bold 15.5px Georgia'; ctx.fillStyle = '#ffe66d';
    const shop = ['broker','tam','forge','zizi','bell'].includes(npc.id);
    ctx.fillText(`E / click — continue   ·   ${shop ? 'B — trade   ·   ' : ''}Esc — leave`, px + 148, py + ph - 28);
    G.clickZones.push({ x: px, y: py, w: pw, h: ph, action: () => G.advanceDialogue() });
  } else {
    ctx.font = 'bold 16px Georgia'; ctx.fillStyle = '#ffe66d';
    ctx.fillText(`🪙 ${G.player.gold} gold — click to buy · sell: shards 12🪙, herbs 6🪙, crystals 18🪙 (buttons right)`, px + 148, py + 112);
    SHOP_ITEMS.forEach((item, i) => {
      const y = py + 132 + i * 66, afford = G.player.gold >= item.price;
      ctx.fillStyle = afford ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.03)';
      ctx.beginPath(); ctx.roundRect(px + 36, y, pw - 300, 56, 11); ctx.fill();
      ctx.strokeStyle = afford ? 'rgba(255,209,102,0.6)' : 'rgba(255,255,255,0.15)'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.font = '29px Georgia'; ctx.fillText(item.icon, px + 54, y + 40);
      ctx.font = 'bold 17.5px Georgia'; ctx.fillStyle = '#fff'; ctx.fillText(item.name, px + 100, y + 26);
      ctx.font = '14px Georgia'; ctx.fillStyle = '#a8c8e8'; ctx.fillText(item.desc, px + 100, y + 47);
      ctx.font = 'bold 18px Georgia'; ctx.fillStyle = afford ? '#ffe66d' : '#ff9a8a'; ctx.textAlign = 'right';
      ctx.fillText(item.price + ' 🪙', px + pw - 286, y + 37); ctx.textAlign = 'left';
      if (afford) G.clickZones.push({ x: px + 36, y, w: pw - 300, h: 56, action: () => G.buy(item.id) });
    });
    [['shard', '✦ Sell shard · 12🪙', G.player.shards], ['herb', '🌿 Sell herb · 6🪙', G.inv.herb || 0],
     ['crystal', '💎 Sell crystal · 18🪙', G.inv.crystal || 0], ['ore', '🪨 Sell ore · 10🪙', G.inv.ore || 0]].forEach(([id, label, count], i) => {
      const x = px + pw - 248, y = py + 132 + i * 66;
      ctx.fillStyle = count > 0 ? 'rgba(62,200,168,0.18)' : 'rgba(255,255,255,0.04)';
      ctx.beginPath(); ctx.roundRect(x, y, 212, 56, 11); ctx.fill();
      ctx.strokeStyle = 'rgba(62,200,168,0.6)'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.font = 'bold 15.5px Georgia'; ctx.fillStyle = '#eafff6';
      ctx.fillText(label, x + 16, y + 26);
      ctx.font = '14px Georgia'; ctx.fillStyle = '#a8e8d8'; ctx.fillText('you hold × ' + count, x + 16, y + 47);
      if (count > 0) G.clickZones.push({ x, y, w: 212, h: 56, action: () => G.sell(id) });
    });
    ctx.font = 'bold 15.5px Georgia'; ctx.fillStyle = '#ffe66d';
    ctx.fillText('Esc / E — done trading', px + 36, py + ph - 22);
  }
}
export function drawTitleScreen(ctx, G, W, H) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, 'rgba(8,18,48,0.42)'); grad.addColorStop(0.6, 'rgba(8,18,48,0.08)'); grad.addColorStop(1, 'rgba(8,18,48,0.55)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 26px Georgia'; ctx.fillStyle = '#ffe9b0';
  ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 8;
  ctx.fillText('✦  A  S H A T T E R E D  S K Y - C O N T I N E N T  A W A I T S  ✦', W / 2, H * 0.17);
  ctx.font = 'bold 96px Georgia'; ctx.fillStyle = '#ffffff';
  ctx.fillText('THE NINTH', W / 2, H * 0.17 + 92);
  const hg = ctx.createLinearGradient(W / 2 - 320, 0, W / 2 + 320, 0);
  hg.addColorStop(0, '#ffd166'); hg.addColorStop(0.5, '#fff3c4'); hg.addColorStop(1, '#ff9f5a');
  ctx.fillStyle = hg; ctx.fillText('HORIZON', W / 2, H * 0.17 + 186);
  ctx.font = 'italic 23px Georgia'; ctx.fillStyle = '#eaf2ff';
  ctx.fillText('Glide, sail & climb 12 floating isles · chart every landmark · outfly the storm · face the Warden', W / 2, H * 0.17 + 232);
  ctx.shadowBlur = 0;
  const feats = ['🗺 12 isles, 5 factions, 12-chapter quest', '⛵ Your airship + glider + rope bridges', '⚔ Imps, sentinels, pirates & a storm boss', '🔨 Gather, craft, trade, light 12 beacons'];
  const fw = Math.min(1080, W - 80), fx = W / 2 - fw / 2, fy = H * 0.17 + 262;
  feats.forEach((f, i) => {
    const x = fx + i * (fw / 4);
    ctx.fillStyle = 'rgba(9,20,44,0.78)'; ctx.beginPath(); ctx.roundRect(x + 6, fy, fw / 4 - 12, 64, 13); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.6)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.font = 'bold 15.5px Georgia'; ctx.fillStyle = '#ffeec2';
    wrapTextCentered(ctx, f, x + fw / 8, fy + 27, fw / 4 - 30, 20);
  });
  const pulse = 1 + Math.sin(G.time * 3.4) * 0.03;
  ctx.save(); ctx.translate(W / 2, fy + 128); ctx.scale(pulse, pulse);
  ctx.fillStyle = '#e8a13a'; ctx.beginPath(); ctx.roundRect(-230, -34, 460, 68, 17); ctx.fill();
  ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 3; ctx.stroke();
  ctx.font = 'bold 27px Georgia'; ctx.fillStyle = '#2a1c08';
  ctx.fillText(G.hasSave ? '▶  CONTINUE CHARTING  (Enter)' : '▶  BEGIN THE CHART  (Enter)', 0, 10);
  ctx.restore();
  G.clickZones.push({ x: W / 2 - 240, y: fy + 90, w: 480, h: 76, action: () => G.startGame() });
  ctx.font = '16.5px Georgia'; ctx.fillStyle = '#eaf2ff';
  ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 5;
  ctx.fillText('WASD move · mouse aim · click/F sword · Q gale-shot · Space glide · E talk / board airship / gather · M atlas · I satchel & craft · Tab journal', W / 2, fy + 196);
  if (G.hasSave) ctx.fillText('Press R on this screen to start a brand-new chart (erases the saved one)', W / 2, fy + 224);
  ctx.shadowBlur = 0;
}
function wrapTextCentered(ctx, text, cx, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) { ctx.fillText(line.trim(), cx, yy); line = ''; yy += lh; }
    line += word + ' ';
  }
  ctx.fillText(line.trim(), cx, yy);
}
export function drawHelpAndEnding(ctx, G, W, H) {
  if (G.panel === 'help') {
    ctx.fillStyle = 'rgba(6,14,34,0.7)'; ctx.fillRect(0, 0, W, H);
    const pw = Math.min(820, W - 60), ph = 560, px = W / 2 - pw / 2, py = H / 2 - ph / 2;
    panelBox(ctx, px, py, pw, ph, '🧭 HOW TO CHART THE SKY — H / Esc close');
    const rows = [
      ['WASD / arrows', 'Walk, glide-steer and sail the airship'],
      ['Mouse + click / F', 'Aim and swing your sword (arc hits everything in front)'],
      ['Q', 'Gale-shot — spends a gale arrow, long range'],
      ['Space', 'Jump-glide from any edge; step off a cliff and the glider opens'],
      ['Shift', 'Sprint on foot · full canvas under sail (drains stamina)'],
      ['E', 'Talk · board / leave the Dawn Ledger · gather · light beacons'],
      ['M', 'Atlas map — gold route, factions, click lit beacons to fast-travel'],
      ['I', 'Satchel & crafting bench — potions, tonics, arrows, feasts'],
      ['Tab', 'Journal — the 12-chapter quest and your charting record'],
      ['1 / 2 / 3', 'Drink potion / storm tonic / skyfarer feast'],
      ['N', 'Mute the synthesized soundtrack'],
      ['Goal', 'Chart 12 isles, light their beacons, gather 42 horizon shards,'],
      ['', 'grow strong with five factions — then defeat the Storm Warden.'],
    ];
    ctx.textAlign = 'left';
    rows.forEach(([k, v], i) => {
      const y = py + 92 + i * 35;
      ctx.font = 'bold 16.5px Georgia'; ctx.fillStyle = '#ffe66d'; ctx.fillText(k, px + 36, y);
      ctx.font = '16.5px Georgia'; ctx.fillStyle = '#eaf2ff'; ctx.fillText(v, px + 250, y);
    });
  }
  if (G.ended) {
    ctx.fillStyle = 'rgba(8,16,44,0.62)'; ctx.fillRect(0, 0, W, H);
    const pw = Math.min(880, W - 60), ph = 430, px = W / 2 - pw / 2, py = H / 2 - ph / 2;
    panelBox(ctx, px, py, pw, ph);
    ctx.textAlign = 'center';
    ctx.font = 'bold 52px Georgia'; ctx.fillStyle = '#ffe9b0';
    ctx.fillText('✦ THE MAP IS FINISHED ✦', W / 2, py + 92);
    ctx.font = 'italic 20px Georgia'; ctx.fillStyle = '#eaf2ff';
    wrapTextCentered(ctx, 'Twelve isles charted, twelve beacons lit, and the Storm Warden\'s weather-heart beats calmly in your satchel. ' +
      'Guildmaster Sera signs the atlas in gold ink — your name, small, in the corner. The world is the signature.', W / 2, py + 140, pw - 110, 29);
    ctx.font = 'bold 19px Georgia'; ctx.fillStyle = '#ffe66d';
    ctx.fillText(`Level ${G.player.level} · ${G.player.shards}/42 horizon shards · ${G.stats.kills} foes bested · ${G.player.gold} gold · ${Math.round(G.stats.distance / 10)} m travelled`, W / 2, py + 262);
    ctx.font = '17px Georgia'; ctx.fillStyle = '#cfe2ff';
    ctx.fillText('The sky stays open: keep gliding, trading and shard-hunting as long as you like.', W / 2, py + 300);
    ctx.fillStyle = '#e8a13a'; ctx.beginPath(); ctx.roundRect(W / 2 - 190, py + 326, 380, 56, 14); ctx.fill();
    ctx.font = 'bold 21px Georgia'; ctx.fillStyle = '#2a1c08';
    ctx.fillText('▶  KEEP WANDERING  (Enter)', W / 2, py + 362);
    G.clickZones.push({ x: W / 2 - 190, y: py + 326, w: 380, h: 56, action: () => { G.ended = false; } });
  }
  if (G.paused) {
    ctx.fillStyle = 'rgba(6,14,34,0.55)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center'; ctx.font = 'bold 54px Georgia'; ctx.fillStyle = '#fff';
    ctx.fillText('⏸ PAUSED', W / 2, H / 2 - 10);
    ctx.font = '19px Georgia'; ctx.fillStyle = '#ffe9b0';
    ctx.fillText('P / Esc to resume · progress saves automatically in this browser', W / 2, H / 2 + 34);
  }
}
