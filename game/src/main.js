// The Ninth Horizon — boot, input, quest engine and the main loop.
// Glide, sail & climb a shattered sky-continent: chart 12 floating isles,
// light their beacons, serve five factions, and face the Storm Warden.
import { ISLANDS, islandById, islandAt, generateSkyWorld, LANDMARK_POS } from './world-sky-islands.js';
import { QUESTS, NPCS, SHOP_ITEMS, RECIPES, ITEM_NAMES } from './quests-factions-npcs.js';
import { createPlayer, createAirship, updatePlayerMovement, updateFalling, boardOrLeaveAirship,
  swordAttack, castGaleShot, useConsumable } from './player-glide-combat.js';
import { spawnEnemies, createStormWarden, updateEnemyAI, updateStormWardenBoss, updateProjectiles } from './enemies-boss-ai.js';
import { createWeather, updateDayNightWeather, initAudio, playSfx, toggleMute } from './weather-daynight-audio.js';
import { drawSkyAndCloudSea, drawIslandCliffsAndTops, drawBridgesAndRoutes, drawIslandLabels,
  drawDecorAndLandmarks, drawEffects, drawWeatherOverlay } from './render-sky-world.js';
import { drawHudQuestTracker, drawFullMapAtlas, drawSatchelCrafting, drawJournal,
  drawDialogueShop, drawTitleScreen, drawHelpAndEnding } from './hud-map-journal.js';
import { gainXp, addReputation, discoverIsland, saveGame, loadGame, hasSave, clearSave } from './save-progression.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let W = 1280, H = 800, DPR = 1;
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = W * DPR; canvas.height = H * DPR;
}
window.addEventListener('resize', resize); resize();

const shotParam = new URLSearchParams(location.search).get('shot');
const G = {
  state: 'title', panel: null, paused: false, ended: false, shot: shotParam ? Number(shotParam) : 0,
  time: 0, shake: 0, keys: {}, mouse: { x: W / 2, y: H / 2, wx: 0, wy: 0, down: false },
  cam: { x: 900, y: 1950, zoom: 0.92 },
  player: createPlayer(), ship: createAirship(), weather: createWeather(),
  world: generateSkyWorld(), enemies: spawnEnemies(), boss: createStormWarden(),
  inv: { herb: 2, wood: 1, ore: 0, crystal: 0, potion: 2, tonic: 1, arrow: 8, feast: 0 },
  questIndex: 0, questBase: {}, counters: { gather: {}, kills: {}, trades: 0, crafts: {} },
  discovered: new Set(['aurelia']), rep: {}, stats: { kills: 0, distance: 0 },
  particles: [], floats: [], rings: [], projectiles: [], toasts: [], banner: null,
  prompt: '', dialogue: null, currentIsland: null, lastGround: { x: 700, y: 2180 },
  charm: false, hasSave: hasSave(), clickZones: [], saveT: 0, groundT: 0,
};
G.sfx = kind => playSfx(kind);
G.toast = text => { G.toasts.push({ text, t: 4.2 }); if (G.toasts.length > 4) G.toasts.shift(); };
G.floatText = (x, y, text, color, size) => G.floats.push({ x, y, text, color, size, life: 1.5 });
G.burst = (x, y, color, n, speed) => {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random() * 0.9);
    G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0.5 + Math.random() * 0.7, max: 1.1, color, size: 2.4 + Math.random() * 3.6 });
  }
};
const npcPos = npc => { const isl = islandById(npc.island);
  return { x: isl.x + npc.dx, y: isl.y + isl.ry * 0.35 + npc.dy - 40 }; };
G.questNpcId = () => { const q = QUESTS[G.questIndex]; return q && q.type === 'talk' ? q.target : null; };
G.questTargetPos = () => {
  const q = QUESTS[G.questIndex]; if (!q) return null;
  if (q.type === 'talk') { const npc = NPCS.find(n => n.id === q.target); return npc && npcPos(npc); }
  if (q.type === 'beacon') { const bc = G.world.beacons.find(b => b.island === q.target); return bc && { x: bc.x, y: bc.y }; }
  if (q.type === 'reach' || q.type === 'discover') { const isl = islandById(q.target === 'isles' ? 'galeheart' : q.target);
    return isl && LANDMARK_POS(isl); }
  if (q.type === 'trade') return LANDMARK_POS(islandById('driftmarket'));
  if (q.type === 'boss') return { x: G.boss.x, y: G.boss.y };
  if (q.type === 'collect') { const s = G.world.shards.find(s2 => !s2.got); return s && { x: s.x, y: s.y }; }
  if (q.type === 'gather') { const n = G.world.nodes.find(n2 => n2.kind === q.target && !n2.taken); return n && { x: n.x, y: n.y }; }
  if (q.type === 'defeat') { const e = G.enemies.find(e2 => e2.type === q.target && e2.hp > 0); return e && { x: e.x, y: e.y }; }
  if (q.type === 'craft') return { x: G.player.x, y: G.player.y };
  return null;
};
G.questProgressText = () => {
  const q = QUESTS[G.questIndex]; if (!q || !q.count) return '';
  let cur = 0;
  if (q.type === 'gather') cur = (G.counters.gather[q.target] || 0) - (G.questBase.gather || 0);
  if (q.type === 'defeat') cur = (G.counters.kills[q.target] || 0) - (G.questBase.kills || 0);
  if (q.type === 'collect') cur = G.player.shards;
  if (q.type === 'discover') cur = G.discovered.size;
  return `(${Math.min(cur, q.count)}/${q.count})`;
};
G.checkQuest = () => {
  const q = QUESTS[G.questIndex]; if (!q) return;
  let done = false;
  if (q.type === 'beacon') done = G.world.beacons.find(b => b.island === q.target)?.lit;
  if (q.type === 'reach') done = G.discovered.has(q.target) && G.currentIsland?.id === q.target;
  if (q.type === 'gather') done = (G.counters.gather[q.target] || 0) - (G.questBase.gather || 0) >= q.count;
  if (q.type === 'defeat') done = (G.counters.kills[q.target] || 0) - (G.questBase.kills || 0) >= q.count;
  if (q.type === 'trade') done = G.counters.trades > (G.questBase.trades || 0);
  if (q.type === 'collect') done = G.player.shards >= q.count;
  if (q.type === 'craft') done = (G.counters.crafts[q.target] || 0) > (G.questBase.crafts || 0);
  if (q.type === 'discover') done = G.discovered.size >= q.count;
  if (q.type === 'boss') done = G.boss.defeated;
  if (q.type === 'talk') done = G.counters.talked === q.target;
  if (!done) return;
  G.player.gold += q.reward.gold;
  addReputation(G, q.faction, 60);
  G.banner = { title: '◆ QUEST COMPLETE — ' + q.title + ' ◆',
    sub: `+${q.reward.gold} gold · +${q.reward.xp} XP · ${q.faction} standing rises`, t: 3.6 };
  G.sfx('quest'); G.burst(G.player.x, G.player.y - 44, '#ffd166', 36, 180);
  gainXp(G, q.reward.xp);
  G.questIndex++;
  G.questBase = { gather: G.counters.gather[QUESTS[G.questIndex]?.target] || 0,
    kills: G.counters.kills[QUESTS[G.questIndex]?.target] || 0,
    trades: G.counters.trades, crafts: G.counters.crafts[QUESTS[G.questIndex]?.target] || 0 };
  if (G.questIndex >= QUESTS.length) { G.ended = true; G.weather.kind = 'clear'; }
  else G.toast('Next: ' + QUESTS[G.questIndex].step);
  saveGame(G);
};
G.hitEnemy = (e, dmg, angle) => {
  e.hp -= dmg; e.hurtT = 0.18; e.aggro = true;
  e.vx += Math.cos(angle) * 190; e.vy += Math.sin(angle) * 190;
  G.floatText(e.x, e.y - e.r - 34, Math.round(dmg), '#ffe66d', 21);
  G.burst(e.x, e.y - 24, e.type === 'wisp' ? '#ffb35c' : '#ffd9a0', 9, 130);
  G.sfx('hit'); G.shake = Math.min(10, G.shake + 2.4);
  if (e.hp > 0) return;
  if (e === G.boss) {
    G.boss.defeated = true; G.boss.active = false;
    G.banner = { title: '⚡ THE STORM WARDEN FALLS ⚡', sub: 'The weather-heart beats calm. The ninth horizon is yours.', t: 4.4 };
    G.burst(e.x, e.y - 80, '#cfe0ff', 90, 320); G.burst(e.x, e.y - 80, '#ffd166', 60, 240);
    G.shake = 22; G.sfx('boss'); setTimeout(() => G.sfx('level'), 500);
    G.weather.kind = 'clear'; G.weather.t = 120;
    G.stats.kills++;
    G.checkQuest();
    return;
  }
  const lootGold = Math.round((e.type === 'pirate' ? 38 : e.type === 'sentinel' ? 22 : 12) * (0.7 + Math.random() * 0.7));
  G.player.gold += lootGold; G.stats.kills++;
  G.counters.kills[e.type] = (G.counters.kills[e.type] || 0) + 1;
  G.floatText(e.x, e.y - 70, '+' + lootGold + ' 🪙', '#ffe66d', 18);
  G.burst(e.x, e.y - 24, '#c8a2ff', 22, 170);
  gainXp(G, e.type === 'pirate' ? 55 : e.type === 'sentinel' ? 48 : 26);
  if (Math.random() < 0.4) { G.inv.potion = (G.inv.potion || 0) + 1; G.toast('Found a Skyberry Potion in the wreckage'); }
  e.respawn = 50;
  G.checkQuest();
};
G.useItem = id => useConsumable(G, id);
G.craft = id => {
  const r = RECIPES.find(r2 => r2.id === id); if (!r) return;
  if (!Object.entries(r.needs).every(([k, v]) => (G.inv[k] || 0) >= v)) return;
  for (const [k, v] of Object.entries(r.needs)) G.inv[k] -= v;
  G.inv[id] = (G.inv[id] || 0) + (r.gives || 1);
  G.counters.crafts[id] = (G.counters.crafts[id] || 0) + 1;
  G.toast('Crafted ' + r.name); G.sfx('coin'); gainXp(G, 14);
  G.checkQuest();
};
G.buy = id => {
  const item = SHOP_ITEMS.find(i => i.id === id); if (!item || G.player.gold < item.price) return;
  G.player.gold -= item.price; G.counters.trades++;
  if (id === 'charm') { if (G.charm) { G.player.gold += item.price; return G.toast('You already wear the charm'); } G.charm = true; }
  else if (id === 'plating') { G.player.maxHp += 20; G.player.hp += 20; }
  else if (id === 'arrow') G.inv.arrow = (G.inv.arrow || 0) + 5;
  else G.inv[id] = (G.inv[id] || 0) + 1;
  G.toast('Bought ' + item.name); G.sfx('coin'); G.checkQuest();
};
G.sell = id => {
  const price = { shard: 12, herb: 6, crystal: 18, ore: 10 }[id];
  if (id === 'shard') { if (G.player.shards <= 0) return; G.player.shards--; }
  else { if ((G.inv[id] || 0) <= 0) return; G.inv[id]--; }
  G.player.gold += price; G.counters.trades++;
  G.toast('Sold for ' + price + ' gold'); G.sfx('coin'); G.checkQuest();
};
G.fastTravel = islandId => {
  const isl = islandById(islandId);
  const bc = G.world.beacons.find(b => b.island === islandId);
  G.player.x = bc.x + 44; G.player.y = bc.y + 52; G.player.mode = 'foot'; G.player.alt = 0;
  G.panel = null; G.burst(G.player.x, G.player.y - 30, '#ffd166', 34, 170); G.sfx('bell');
  G.toast('Beacon-road to ' + isl.name);
  G.cam.x = G.player.x; G.cam.y = G.player.y;
};
G.advanceDialogue = () => {
  if (!G.dialogue) return;
  G.dialogue.line++;
  if (G.dialogue.line >= G.dialogue.npc.lines.length) { G.panel = null; G.dialogue = null; }
  G.sfx('drink');
};
G.startGame = () => {
  initAudio();
  if (G.state === 'title' && G.hasSave && !G.shot) loadGame(G);
  G.state = 'play';
  G.cam.x = G.player.x; G.cam.y = G.player.y;
  if (!G.shot) G.toast('Follow the gold route — ' + (QUESTS[G.questIndex]?.step || 'the sky is yours'));
  document.getElementById('status').textContent = 'The Ninth Horizon started. ' + (QUESTS[G.questIndex]?.step || '');
};
// ---- interaction --------------------------------------------------------
function nearestInteraction() {
  const p = G.player;
  if (p.mode === 'ship') return { prompt: 'E — step off the Dawn Ledger (over land)', act: () => boardOrLeaveAirship(G) };
  if (p.mode !== 'foot') return null;
  for (const npc of NPCS) {
    const pos = npcPos(npc);
    if (Math.hypot(p.x - pos.x, p.y - pos.y) < 86)
      return { prompt: `E — talk to ${npc.name} (${npc.role})`, act: () => {
        G.dialogue = { npc, line: 0 }; G.panel = 'dialogue';
        G.counters.talked = npc.id; G.sfx('bell'); G.checkQuest();
      } };
  }
  for (const bc of G.world.beacons) {
    if (!bc.lit && Math.hypot(p.x - bc.x, p.y - bc.y) < 84)
      return { prompt: `E — light the ${islandById(bc.island).name} beacon (fast-travel)`, act: () => {
        bc.lit = true; const isl = islandById(bc.island);
        G.banner = { title: '🔥 BEACON LIT — ' + isl.name.toUpperCase(), sub: 'Its light joins the chart. Fast-travel here from the atlas (M). +50 XP', t: 3.2 };
        G.burst(bc.x, bc.y - 70, '#ffd166', 40, 190); G.sfx('bell');
        gainXp(G, 50); addReputation(G, isl.faction, 30); G.checkQuest(); saveGame(G);
      } };
  }
  for (const n of G.world.nodes) {
    if ((!n.taken || G.time - n.taken > 50) && Math.hypot(p.x - n.x, p.y - n.y) < 78)
      return { prompt: `E — gather ${ITEM_NAMES[n.kind]}`, act: () => {
        n.taken = G.time; G.inv[n.kind] = (G.inv[n.kind] || 0) + 1;
        G.counters.gather[n.kind] = (G.counters.gather[n.kind] || 0) + 1;
        G.floatText(n.x, n.y - 52, '+1 ' + ITEM_NAMES[n.kind], '#aef2b0', 18);
        G.burst(n.x, n.y - 18, '#aef2b0', 12, 90); G.sfx('coin'); gainXp(G, 8); G.checkQuest();
      } };
  }
  if (Math.hypot(p.x - G.ship.x, p.y - G.ship.y) < 165)
    return { prompt: 'E — board the Dawn Ledger (your airship)', act: () => boardOrLeaveAirship(G) };
  return null;
}
// ---- input --------------------------------------------------------------
window.addEventListener('keydown', e => {
  const key = e.key.toLowerCase();
  if (['tab', ' ', 'arrowup', 'arrowdown'].includes(key)) e.preventDefault();
  G.keys[key === ' ' ? 'space' : key] = true;
  initAudio();
  if (G.state === 'title') {
    if (key === 'enter') G.startGame();
    if (key === 'r' && G.hasSave) { clearSave(); G.hasSave = false; G.toast('Old chart erased'); }
    return;
  }
  if (G.ended && key === 'enter') { G.ended = false; return; }
  if (key === 'escape') {
    if (G.panel) { G.panel = null; G.dialogue = null; }
    else G.paused = !G.paused;
    return;
  }
  if (key === 'p') { G.paused = !G.paused; return; }
  if (G.paused) return;
  if (key === 'm') G.panel = G.panel === 'map' ? null : 'map';
  else if (key === 'i') G.panel = G.panel === 'inv' ? null : 'inv';
  else if (key === 'tab') G.panel = G.panel === 'journal' ? null : 'journal';
  else if (key === 'h') G.panel = G.panel === 'help' ? null : 'help';
  else if (key === 'n') G.toast(toggleMute() ? '🔇 Music muted' : '🎵 Music on');
  else if (key === 'b' && G.panel === 'dialogue' && G.dialogue &&
    ['broker','tam','forge','zizi','bell'].includes(G.dialogue.npc.id)) G.panel = 'shop';
  else if (key === 'e') {
    if (G.panel === 'dialogue') G.advanceDialogue();
    else if (G.panel === 'shop') { G.panel = null; G.dialogue = null; }
    else if (!G.panel) { const it = nearestInteraction(); if (it) it.act(); }
  }
  else if (!G.panel) {
    if (key === 'f') swordAttack(G);
    else if (key === 'q') castGaleShot(G);
    else if (key === '1') useConsumable(G, 'potion');
    else if (key === '2') useConsumable(G, 'tonic');
    else if (key === '3') useConsumable(G, 'feast');
    else if (key === ' ' || key === 'space') {
      const p = G.player;
      if (p.mode === 'foot' && p.stamina > 10) {
        p.mode = 'glide'; p.alt = 52;
        p.vx += Math.cos(p.face) * 150; p.vy += Math.sin(p.face) * 150;
        G.sfx('glide'); G.toast('🪽 Gliding — steer with WASD, mind the wind, land on an isle');
      }
    }
  }
});
window.addEventListener('keyup', e => { G.keys[e.key.toLowerCase() === ' ' ? 'space' : e.key.toLowerCase()] = false; });
canvas.addEventListener('mousemove', e => { G.mouse.x = e.clientX; G.mouse.y = e.clientY; });
canvas.addEventListener('mousedown', e => {
  initAudio();
  const zone = [...G.clickZones].reverse().find(z => e.clientX >= z.x && e.clientX <= z.x + z.w && e.clientY >= z.y && e.clientY <= z.y + z.h);
  if (zone) { zone.action(); return; }
  if (G.state === 'play' && !G.panel && !G.paused && !G.ended) swordAttack(G);
});
canvas.addEventListener('touchstart', e => {
  const t = e.touches[0];
  canvas.dispatchEvent(new MouseEvent('mousedown', { clientX: t.clientX, clientY: t.clientY }));
}, { passive: true });
// ---- screenshot staging (real renders of the game's own code) -----------
function stageShot(n) {
  G.state = 'play'; G.hasSave = false;
  const p = G.player;
  if (n === 1) { // cover: hero, airship, town, lighthouse, bridge route, quest
    p.x = 905; p.y = 1848; p.face = -0.35; p.aim = -0.35; p.level = 4; p.hp = 92; p.maxHp = 112;
    p.xp = 150; p.xpNext = 260; p.gold = 214; p.shards = 7;
    G.ship.x = 1148; G.ship.y = 2078; G.ship.angle = -0.4;
    G.questIndex = 1; G.discovered = new Set(['aurelia', 'brindle', 'pinewatch', 'firstchart']);
    G.weather.dayT = 0.27; G.weather.kind = 'clear';
    G.cam = { x: 1045, y: 1895, zoom: 0.90 };
    const imp = G.enemies.find(e => e.type === 'imp');
    if (imp) { imp.x = 1175; imp.y = 1765; imp.hp = imp.maxHp * 0.6; imp.aggro = true; }
    G.floats.push({ x: 1175, y: 1695, text: '18', color: '#ffe66d', size: 22, life: 9 });
    G.banner = null;
  } else if (n === 2) { // the atlas
    p.x = 1500; p.y = 2380; p.level = 6; p.shards = 19; p.gold = 386;
    G.ship.x = 1620; G.ship.y = 2260;
    G.questIndex = 6;
    G.discovered = new Set(['aurelia','brindle','pinewatch','driftmarket','mirelight','sunspill','firstchart','galeheart','choir']);
    for (const bc of G.world.beacons) bc.lit = ['aurelia','brindle','pinewatch','driftmarket','mirelight','sunspill'].includes(bc.island);
    G.weather.dayT = 0.3; G.panel = 'map';
    G.cam = { x: 1500, y: 2380, zoom: 0.95 };
  } else if (n === 3) { // storm boss at dusk
    p.x = 3992; p.y = 1592; p.face = -0.9; p.aim = -0.9; p.level = 9; p.hp = 118; p.maxHp = 148;
    p.xp = 300; p.xpNext = 520; p.gold = 640; p.shards = 31; p.swing = 0.16;
    G.ship.x = 3620; G.ship.y = 1745; G.ship.angle = -0.7;
    G.questIndex = 11;
    G.discovered = new Set(ISLANDS.map(i => i.id));
    G.boss.active = true; G.boss.hp = 384;
    G.weather.dayT = 0.66; G.weather.kind = 'storm'; G.weather.windX = -0.9; G.weather.windY = 0.3;
    G.cam = { x: 4015, y: 1500, zoom: 0.82 };
    let placed = 0;
    for (const e of G.enemies) {
      if (placed < 3 && (e.type === 'imp' || e.type === 'wisp')) {
        const spots = [[3760,1260],[4280,1310],[3800,1620]]; e.x = spots[placed][0]; e.y = spots[placed][1]; e.hp = e.maxHp * 0.65; e.aggro = true; placed++;
      }
    }
    G.rings.push({ x: G.boss.x, y: G.boss.y, r: 150, max: 230, color: '#b8c8ff' });
    G.projectiles.push(
      { x: 3985, y: 1395, vx: -260, vy: 190, life: 9, friendly: false, dmg: 14, color: '#cfe0ff' },
      { x: 3945, y: 1495, vx: 520, vy: -330, life: 9, friendly: true, dmg: 20, color: '#aef3ff' });
    G.floats.push({ x: G.boss.x + 40, y: G.boss.y - 190, text: '27', color: '#ffe66d', size: 26, life: 9 },
      { x: p.x - 205, y: p.y - 118, text: '⚡ STORM TONIC', color: '#ffe66d', size: 18, life: 9 });
    for (let i = 0; i < 46; i++) G.particles.push({ x: 3850 + Math.random() * 340, y: 1300 + Math.random() * 300,
      vx: (Math.random() - 0.5) * 120, vy: -40 - Math.random() * 80, life: 9, max: 9,
      color: ['#cfe0ff', '#ffd166', '#ff9f5a'][i % 3], size: 2.6 + Math.random() * 3.4 });
  } else if (n === 4) { // trading at Driftmarket, castle-country behind
    const isl = islandById('driftmarket');
    p.x = isl.x + 30; p.y = isl.y + isl.ry * 0.35 + 40; p.level = 7; p.gold = 342; p.shards = 23;
    p.hp = 124; p.maxHp = 132; p.xp = 210; p.xpNext = 400;
    G.inv = { herb: 6, wood: 4, ore: 3, crystal: 5, potion: 3, tonic: 2, arrow: 14, feast: 1 };
    G.ship.x = isl.x + 330; G.ship.y = isl.y + 150; G.ship.angle = 0.4;
    G.questIndex = 8;
    G.discovered = new Set(['aurelia','brindle','pinewatch','driftmarket','galeheart','mirelight','sunspill','firstchart','frostveil','choir']);
    G.weather.dayT = 0.42; G.weather.kind = 'breeze';
    G.dialogue = { npc: NPCS.find(npc => npc.id === 'broker'), line: 0 };
    G.panel = 'shop';
    G.cam = { x: isl.x + 40, y: isl.y + 30, zoom: 0.98 };
  }
  G.currentIsland = islandAt(p.x, p.y, 60);
}
if (G.shot) stageShot(G.shot);
// ---- main loop ------------------------------------------------------------
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  G.time += dt;
  G.clickZones = [];
  const p = G.player;
  if (G.state === 'title') {
    // slow cinematic pan across the sky-continent behind the title
    const t = G.time * 0.045;
    G.cam.x = 1500 + Math.cos(t) * 780;
    G.cam.y = 1650 + Math.sin(t * 1.3) * 520;
    G.cam.zoom = 0.72;
    updateDayNightWeather(G, dt * 0.4);
  } else if (!G.paused && !G.panel) {
    const px0 = p.x, py0 = p.y;
    if (p.mode === 'fall') updateFalling(G, dt);
    else updatePlayerMovement(G, dt);
    G.stats.distance += Math.hypot(p.x - px0, p.y - py0);
    p.swing = Math.max(0, p.swing - dt);
    p.swingCd = Math.max(0, p.swingCd - dt);
    p.hurtT = Math.max(0, p.hurtT - dt);
    p.speedT = Math.max(0, p.speedT - dt);
    if (!G.shot) { // staged screenshot scenes stay exactly as composed
      updateEnemyAI(G, dt);
      updateStormWardenBoss(G, dt);
      updateProjectiles(G, dt);
    }
    updateDayNightWeather(G, dt);
    // where am I?
    G.currentIsland = islandAt(p.x, p.y, 40) ||
      ISLANDS.find(i => Math.hypot(p.x - i.x, p.y - i.y) < i.rx + 130) || null;
    if (G.currentIsland && Math.hypot(p.x - G.currentIsland.x, p.y - G.currentIsland.y) < G.currentIsland.rx + 150)
      discoverIsland(G, G.currentIsland);
    G.groundT -= dt;
    if (p.mode === 'foot' && islandAt(p.x, p.y, -10) && G.groundT <= 0) {
      G.lastGround = { x: p.x, y: p.y }; G.groundT = 0.6;
    }
    // shard pickup
    for (const s of G.world.shards) {
      if (!s.got && Math.hypot(p.x - s.x, p.y - s.y) < 52) {
        s.got = true; p.shards++;
        G.floatText(s.x, s.y - 56, '✦ HORIZON SHARD ' + p.shards + '/42', '#ffe66d', 20);
        G.burst(s.x, s.y - 30, '#ffe66d', 24, 150); G.sfx('coin');
        gainXp(G, 24); G.checkQuest();
      }
    }
    const it = nearestInteraction();
    G.prompt = it ? it.prompt : '';
    G.checkQuest();
    G.saveT -= dt;
    if (G.saveT <= 0 && !G.shot) { saveGame(G); G.saveT = 6; }
    // camera follows with a look-ahead toward the aim
    if (!G.shot) {
      const targetZoom = p.mode === 'ship' ? 0.76 : p.mode === 'glide' ? 0.88 : 1.0;
      G.cam.zoom += (targetZoom - G.cam.zoom) * Math.min(1, dt * 2.4);
      const tx = p.x + Math.cos(p.aim) * 46, ty = p.y + Math.sin(p.aim) * 30;
      G.cam.x += (tx - G.cam.x) * Math.min(1, dt * 4.2);
      G.cam.y += (ty - G.cam.y) * Math.min(1, dt * 4.2);
    }
  } else {
    G.prompt = '';
  }
  // effects always tick
  for (const pt of G.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 130 * dt; pt.life -= dt; }
  G.particles = G.particles.filter(pt => pt.life > 0);
  for (const f of G.floats) { f.y -= dt * 42; f.life -= dt; }
  G.floats = G.floats.filter(f => f.life > 0);
  for (const r of G.rings) r.r += dt * 330;
  G.rings = G.rings.filter(r => r.r < r.max);
  for (const toast of G.toasts) toast.t -= dt;
  G.toasts = G.toasts.filter(t => t.t > 0);
  if (G.banner) { G.banner.t -= dt; if (G.banner.t <= 0) G.banner = null; }
  G.shake = Math.max(0, G.shake - dt * 42);
  G.mouse.wx = G.cam.x + (G.mouse.x - W / 2) / G.cam.zoom;
  G.mouse.wy = G.cam.y + (G.mouse.y - H / 2) / G.cam.zoom;
  // ---- draw ----
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  drawSkyAndCloudSea(ctx, G, W, H);
  ctx.save();
  const shx = (Math.random() - 0.5) * G.shake, shy = (Math.random() - 0.5) * G.shake;
  ctx.translate(W / 2 + shx, H / 2 + shy);
  ctx.scale(G.cam.zoom, G.cam.zoom);
  ctx.translate(-G.cam.x, -G.cam.y);
  drawIslandCliffsAndTops(ctx, G);
  drawBridgesAndRoutes(ctx, G);
  drawDecorAndLandmarks(ctx, G);
  drawEffects(ctx, G);
  drawIslandLabels(ctx, G);
  ctx.restore();
  drawWeatherOverlay(ctx, G, W, H);
  if (G.state === 'title') drawTitleScreen(ctx, G, W, H);
  else {
    drawHudQuestTracker(ctx, G, W, H);
    if (G.panel === 'map') drawFullMapAtlas(ctx, G, W, H);
    if (G.panel === 'inv') drawSatchelCrafting(ctx, G, W, H);
    if (G.panel === 'journal') drawJournal(ctx, G, W, H);
    if ((G.panel === 'dialogue' || G.panel === 'shop') && G.dialogue) drawDialogueShop(ctx, G, W, H);
    drawHelpAndEnding(ctx, G, W, H);
  }
}
requestAnimationFrame(frame);
