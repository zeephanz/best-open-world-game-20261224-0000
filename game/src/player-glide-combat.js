// The cartographer: weighted movement, a glider that rides the wind, a sword,
// a gale-shot, and an airship called the Dawn Ledger.
import { islandAt, onBridge, WORLD } from './world-sky-islands.js';

export function createPlayer() {
  return { x: 700, y: 2180, vx: 0, vy: 0, face: -0.6, aim: -0.6, hp: 100, maxHp: 100,
    stamina: 100, level: 1, xp: 0, xpNext: 120, gold: 85, shards: 0,
    mode: 'foot', // foot | glide | ship | fall
    alt: 0, swing: 0, swingCd: 0, hurtT: 0, speedT: 0, walkPhase: 0, dead: 0 };
}
export function createAirship() {
  return { x: 1010, y: 2260, vx: 0, vy: 0, angle: -0.5, docked: true, bob: 0 };
}
export function updatePlayerMovement(G, dt) {
  const p = G.player, k = G.keys;
  let ix = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0);
  let iy = (k.s || k.arrowdown ? 1 : 0) - (k.w || k.arrowup ? 1 : 0);
  const len = Math.hypot(ix, iy) || 1; ix /= len; iy /= len;
  const moving = ix !== 0 || iy !== 0;
  if (p.mode === 'ship') return updateAirshipFlight(G, dt, ix, iy, moving);
  const sprint = (k.shift) && p.stamina > 1 && moving;
  const base = p.mode === 'glide' ? 330 : sprint ? 335 : 225;
  const speed = base * (p.speedT > 0 ? 1.35 : 1);
  const accel = p.mode === 'glide' ? 2.2 : 9;
  p.vx += (ix * speed - p.vx) * Math.min(1, accel * dt);
  p.vy += (iy * speed - p.vy) * Math.min(1, accel * dt);
  if (p.mode === 'glide') { // wind is a character too
    p.vx += G.weather.windX * 55 * dt; p.vy += G.weather.windY * 55 * dt;
    p.alt -= dt * (moving ? 7 : 13);
    p.stamina = Math.max(0, p.stamina - dt * 4);
    if (p.alt <= 0) landGlider(G);
  } else {
    p.stamina = sprint ? Math.max(0, p.stamina - dt * 22) : Math.min(100, p.stamina + dt * 16);
  }
  p.x += p.vx * dt; p.y += p.vy * dt;
  p.x = Math.max(30, Math.min(WORLD.w - 30, p.x));
  p.y = Math.max(30, Math.min(WORLD.h - 30, p.y));
  if (moving) { p.face = Math.atan2(iy, ix); p.walkPhase += dt * (sprint ? 13 : 9); }
  p.aim = Math.atan2(G.mouse.wy - p.y, G.mouse.wx - p.x);
  // Stepping off the edge of the world: glide if you can, fall if you must.
  if (p.mode === 'foot' && !islandAt(p.x, p.y, -4) && !onBridge(p.x, p.y)) {
    if (p.stamina > 12) { p.mode = 'glide'; p.alt = 46; G.toast('Glider out! Steer with WASD — land on any isle'); G.sfx('glide'); }
    else startFalling(G);
  }
}
function landGlider(G) {
  const p = G.player;
  if (islandAt(p.x, p.y, 10) || onBridge(p.x, p.y)) {
    p.mode = 'foot'; p.alt = 0; G.burst(p.x, p.y, '#ffffff', 10, 60); G.sfx('land');
  } else startFalling(G);
}
export function startFalling(G) {
  const p = G.player;
  if (p.mode === 'fall') return;
  p.mode = 'fall'; p.alt = 60;
  G.toast('The cloud sea catches you… barely. (−15 HP)');
}
export function updateFalling(G, dt) {
  const p = G.player;
  p.alt -= dt * 55; p.y += dt * 30;
  if (p.alt <= 0) {
    const home = G.lastGround || { x: 700, y: 2180 };
    p.x = home.x; p.y = home.y; p.vx = p.vy = 0; p.mode = 'foot'; p.alt = 0;
    damagePlayer(G, 15, 'the long way down');
  }
}
export function updateAirshipFlight(G, dt, ix, iy, moving) {
  const p = G.player, s = G.ship;
  const speed = G.keys.shift ? 470 : 330;
  s.vx += (ix * speed - s.vx) * Math.min(1, 1.6 * dt);
  s.vy += (iy * speed - s.vy) * Math.min(1, 1.6 * dt);
  s.vx += G.weather.windX * 26 * dt; s.vy += G.weather.windY * 26 * dt;
  s.x = Math.max(60, Math.min(WORLD.w - 60, s.x + s.vx * dt));
  s.y = Math.max(60, Math.min(WORLD.h - 60, s.y + s.vy * dt));
  if (moving) s.angle = Math.atan2(s.vy, s.vx);
  s.bob += dt;
  p.x = s.x; p.y = s.y - 6; p.face = s.angle; p.alt = 90;
  if (Math.hypot(s.vx, s.vy) > 60 && Math.random() < dt * 14)
    G.particles.push({ x: s.x - Math.cos(s.angle) * 70, y: s.y - Math.sin(s.angle) * 40, vx: -s.vx * 0.15, vy: 14, life: 0.9, max: 0.9, color: '#ffffff', size: 5 + Math.random() * 6 });
}
export function boardOrLeaveAirship(G) {
  const p = G.player, s = G.ship;
  if (p.mode === 'ship') {
    const isl = islandAt(s.x, s.y, 130);
    if (!isl && !onBridge(s.x, s.y)) { G.toast('No land below — sail over an isle to step off'); return; }
    p.mode = 'foot'; p.alt = 0;
    p.x = s.x + 40; p.y = s.y + 55;
    if (!islandAt(p.x, p.y, 0)) { p.x = isl ? isl.x : s.x; p.y = isl ? isl.y + 60 : s.y; }
    s.docked = true; G.toast('Stepped off the Dawn Ledger'); G.sfx('land');
  } else if (Math.hypot(p.x - s.x, p.y - s.y) < 150) {
    p.mode = 'ship'; s.docked = false;
    G.toast('Aboard the Dawn Ledger — WASD sail, Shift full canvas, E step off over land');
    G.sfx('bell');
  }
}
export function swordAttack(G) {
  const p = G.player;
  if (p.swingCd > 0 || p.mode === 'ship' || p.mode === 'fall') return;
  p.swing = 0.22; p.swingCd = 0.34; p.face = p.aim;
  G.sfx('swing');
  let hit = false;
  for (const e of G.enemies) {
    if (e.hp <= 0) continue;
    const d = Math.hypot(e.x - p.x, e.y - p.y);
    const ang = Math.abs(((Math.atan2(e.y - p.y, e.x - p.x) - p.aim + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    if (d < 105 + e.r && ang < 1.15) { G.hitEnemy(e, 16 + p.level * 3 + Math.random() * 8, p.aim); hit = true; }
  }
  if (!hit && G.boss.active && G.boss.hp > 0 && Math.hypot(G.boss.x - p.x, G.boss.y - p.y) < 175)
    G.hitEnemy(G.boss, 15 + p.level * 3, p.aim);
}
export function castGaleShot(G) {
  const p = G.player;
  if ((G.inv.arrow || 0) <= 0) { G.toast('No gale arrows — craft some (I) or buy at Driftmarket'); return; }
  if (p.swingCd > 0) return;
  G.inv.arrow--; p.swingCd = 0.3; p.face = p.aim; G.sfx('shot');
  G.projectiles.push({ x: p.x, y: p.y - 18, vx: Math.cos(p.aim) * 720, vy: Math.sin(p.aim) * 720, life: 0.85, friendly: true, dmg: 20 + p.level * 3, color: '#aef3ff' });
}
export function damagePlayer(G, dmg, from) {
  const p = G.player;
  if (p.hurtT > 0.25 && dmg < 15) return;
  p.hp -= dmg; p.hurtT = 0.45; G.shake = Math.min(14, G.shake + 6);
  G.floatText(p.x, p.y - 46, '-' + Math.round(dmg), '#ff6b6b');
  G.burst(p.x, p.y - 16, '#ff8a8a', 8, 90); G.sfx('hurt');
  if (p.hp <= 0) {
    p.dead = 2.6; p.hp = Math.round(p.maxHp * 0.6);
    const home = G.lastGround || { x: 700, y: 2180 };
    p.x = home.x; p.y = home.y; p.mode = 'foot'; p.alt = 0;
    G.toast('Knocked out by ' + (from || 'the sky') + ' — you wake where your feet last knew ground');
  }
}
export function useConsumable(G, id) {
  const p = G.player;
  if ((G.inv[id] || 0) <= 0) { G.toast('None left — gather, craft (I) or trade'); return; }
  if (id === 'potion') { if (p.hp >= p.maxHp) return G.toast('HP already full'); G.inv.potion--; p.hp = Math.min(p.maxHp, p.hp + 60); G.floatText(p.x, p.y - 50, '+60 HP', '#7dff8a'); }
  if (id === 'tonic') { G.inv.tonic--; p.stamina = 100; p.speedT = 14; G.floatText(p.x, p.y - 50, 'STORM SPEED', '#ffe66d'); }
  if (id === 'feast') { G.inv.feast--; p.hp = p.maxHp; p.stamina = 100; G.floatText(p.x, p.y - 50, 'FULLY RESTORED', '#7dff8a'); }
  G.sfx('drink'); G.burst(p.x, p.y - 20, '#b8ffb8', 12, 70);
}
