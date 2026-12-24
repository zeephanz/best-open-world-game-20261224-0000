// Things that object to being charted: bridge imps, stone sentinels, ember
// wisps, rime hounds, sky pirates — and the Storm Warden above the weather.
import { ISLANDS, islandById } from './world-sky-islands.js';
import { damagePlayer } from './player-glide-combat.js';

export const ENEMY_TYPES = {
  imp:      { name:'Sky Imp', hp:34, speed:128, dmg:7, r:17, xp:22, gold:9, color:'#b565d8', flying:true },
  sentinel: { name:'Stone Sentinel', hp:95, speed:62, dmg:15, r:26, xp:48, gold:22, color:'#8d99ae' },
  wisp:     { name:'Ember Wisp', hp:42, speed:105, dmg:11, r:16, xp:34, gold:14, color:'#ff8c42', flying:true, shoots:true },
  hound:    { name:'Rime Hound', hp:58, speed:168, dmg:12, r:20, xp:40, gold:16, color:'#bfe9ff' },
  pirate:   { name:'Sky Pirate', hp:72, speed:118, dmg:13, r:19, xp:55, gold:38, color:'#c84b4b', shoots:true },
};
const SPAWNS = { aurelia:[], brindle:['imp','imp'], pinewatch:['sentinel','imp'], sunspill:['pirate','imp'],
  mirelight:['wisp','imp','imp'], galeheart:['sentinel','pirate'], frostveil:['hound','hound','sentinel'],
  choir:['wisp','sentinel'], emberfall:['wisp','wisp','pirate'], stormcrown:['imp','wisp'],
  driftmarket:['pirate'], firstchart:['imp'] };
export function spawnEnemies() {
  const out = [];
  for (const isl of ISLANDS) (SPAWNS[isl.id] || []).forEach((type, k) => {
    const a = k * 2.2 + isl.x * 0.001;
    out.push(makeEnemy(type, isl.x + Math.cos(a) * isl.rx * 0.55, isl.y + Math.sin(a) * isl.ry * 0.55, isl.id));
  });
  return out;
}
export function makeEnemy(type, x, y, island) {
  const t = ENEMY_TYPES[type];
  return { type, name:t.name, x, y, homeX:x, homeY:y, island, hp:t.hp, maxHp:t.hp, r:t.r,
    vx:0, vy:0, atkCd:0, shootCd:1 + Math.random() * 2, hurtT:0, phase:Math.random() * 9, respawn:0, aggro:false };
}
export function createStormWarden() {
  const isl = islandById('stormcrown');
  return { type:'warden', name:'THE STORM WARDEN', x: isl.x, y: isl.y - 40, homeX: isl.x, homeY: isl.y - 40,
    hp: 620, maxHp: 620, r: 58, vx:0, vy:0, atkCd:0, shootCd:2, hurtT:0, phase:0, active:false, defeated:false, enraged:false };
}
export function updateEnemyAI(G, dt) {
  const p = G.player;
  for (const e of G.enemies) {
    if (e.hp <= 0) { e.respawn -= dt; if (e.respawn <= 0) Object.assign(e, makeEnemy(e.type, e.homeX, e.homeY, e.island)); continue; }
    const t = ENEMY_TYPES[e.type];
    const d = Math.hypot(p.x - e.x, p.y - e.y);
    e.aggro = d < (t.flying ? 430 : 360) && p.mode !== 'ship';
    e.atkCd -= dt; e.shootCd -= dt; e.hurtT = Math.max(0, e.hurtT - dt); e.phase += dt * 6;
    let tx = 0, ty = 0;
    if (e.aggro) {
      const want = t.shoots ? 230 : e.r + 26;
      const dir = d > want ? 1 : d < want - 60 ? -0.7 : 0;
      tx = (p.x - e.x) / (d || 1) * t.speed * dir;
      ty = (p.y - e.y) / (d || 1) * t.speed * dir;
      if (d < e.r + 34 && e.atkCd <= 0 && p.mode !== 'glide') {
        e.atkCd = 1.05; damagePlayer(G, t.dmg, 'a ' + t.name);
        e.vx -= (p.x - e.x) * 1.4; e.vy -= (p.y - e.y) * 1.4;
      }
      if (t.shoots && e.shootCd <= 0 && d < 460) {
        e.shootCd = 2.4 + Math.random();
        const a = Math.atan2(p.y - e.y, p.x - e.x);
        G.projectiles.push({ x:e.x, y:e.y - 20, vx:Math.cos(a) * 330, vy:Math.sin(a) * 330, life:1.6, friendly:false, dmg:t.dmg, color: e.type === 'wisp' ? '#ffb35c' : '#ffd166' });
        G.sfx('shot');
      }
    } else { // patrol a lazy circle around home
      tx = Math.cos(G.time * 0.35 + e.phase) * 26; ty = Math.sin(G.time * 0.3 + e.phase) * 20;
      tx += (e.homeX - e.x) * 0.25; ty += (e.homeY - e.y) * 0.25;
    }
    e.vx += (tx - e.vx) * Math.min(1, 4 * dt);
    e.vy += (ty - e.vy) * Math.min(1, 4 * dt);
    e.x += e.vx * dt; e.y += e.vy * dt;
  }
}
export function updateStormWardenBoss(G, dt) {
  const b = G.boss, p = G.player;
  if (b.defeated) return;
  const d = Math.hypot(p.x - b.x, p.y - b.y);
  if (!b.active && d < 520 && p.mode !== 'ship') {
    b.active = true; G.toast('⚡ THE STORM WARDEN wakes — break its weather-heart!');
    G.shake = 16; G.sfx('boss'); G.weather.kind = 'storm'; G.weather.t = 90;
  }
  if (!b.active) { b.phase += dt; return; }
  b.hurtT = Math.max(0, b.hurtT - dt); b.phase += dt * 3; b.atkCd -= dt; b.shootCd -= dt;
  b.enraged = b.hp < b.maxHp * 0.35;
  const speed = b.enraged ? 118 : 82;
  if (d > 130) { b.vx += ((p.x - b.x) / d * speed - b.vx) * dt * 2; b.vy += ((p.y - b.y) / d * speed - b.vy) * dt * 2; }
  else { b.vx *= 0.92; b.vy *= 0.92; }
  b.x += b.vx * dt; b.y += b.vy * dt;
  if (d < 150 && b.atkCd <= 0) { // ground-slam ring
    b.atkCd = b.enraged ? 1.7 : 2.4; G.shake = 18; G.sfx('slam');
    G.rings.push({ x:b.x, y:b.y, r:30, max:230, color:'#b8c8ff' });
    if (d < 215 && p.mode === 'foot') damagePlayer(G, 20, 'the Storm Warden');
  }
  if (b.shootCd <= 0) { // fan of lightning shards
    b.shootCd = b.enraged ? 2.0 : 3.0;
    const base = Math.atan2(p.y - b.y, p.x - b.x);
    for (let k = -2; k <= 2; k++)
      G.projectiles.push({ x:b.x, y:b.y - 70, vx:Math.cos(base + k * 0.16) * 380, vy:Math.sin(base + k * 0.16) * 380, life:1.7, friendly:false, dmg:14, color:'#cfe0ff' });
    G.sfx('zap');
  }
  if (b.enraged && Math.random() < dt * 0.25) // call imps
    G.enemies.push(makeEnemy('imp', b.x + (Math.random() - 0.5) * 320, b.y + (Math.random() - 0.5) * 240, 'stormcrown'));
}
export function updateProjectiles(G, dt) {
  const p = G.player;
  for (const pr of G.projectiles) {
    pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt;
    G.particles.push({ x:pr.x, y:pr.y, vx:0, vy:0, life:0.22, max:0.22, color:pr.color, size:3.5 });
    if (pr.friendly) {
      for (const e of [...G.enemies, ...(G.boss.active && !G.boss.defeated ? [G.boss] : [])]) {
        if (e.hp > 0 && Math.hypot(e.x - pr.x, e.y - 20 - pr.y) < e.r + 12) { G.hitEnemy(e, pr.dmg, Math.atan2(pr.vy, pr.vx)); pr.life = 0; break; }
      }
    } else if (p.mode !== 'ship' && Math.hypot(p.x - pr.x, p.y - 20 - pr.y) < 30) {
      damagePlayer(G, pr.dmg, 'incoming fire'); pr.life = 0;
    }
  }
  G.projectiles = G.projectiles.filter(pr => pr.life > 0);
}
