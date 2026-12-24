// Sunchart Vale — an open-world chart-run. Cross the vale on foot or by wind-cart,
// carry the dawn chart to all eight landmarks, discover places and gather sun shards.
import { HOUSES, LANDMARKS, NPCS, ROADS, WORLD, landmarkById, shardSpots } from './world-data.js';
import { groundColor, isWater, makeDecor } from './terrain.js';
import { drawDecorItem } from './nature-art.js';
import { drawBoat, drawHouse, drawLandmark, drawMarketStall, drawSignpost } from './landmark-art.js';
import { drawDeer, drawGull, drawHero, drawNpc, drawSheep } from './character-art.js';
import { CART, drawWindCart } from './vehicle-art.js';
import { checkDiscovery, checkQuestArrival, createProgress, currentQuest, questTarget, routeLength, routeToTarget } from './quests.js';
import { drawFullMap, drawMinimap, makeMapCanvas } from './map-view.js';
import { drawCompass, drawControlsHint, drawDialogue, drawHelp, drawPrompt, drawQuestPanel, drawStatusBars, drawTitleCard, drawToast } from './hud.js';
import { SoundEngine } from './audio.js';
import { TAU, angleLerp, clamp, dist, hash2, labelPill, lerp, mixColor, softEllipse } from './draw-utils.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let W = 1280, H = 720;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  canvas.style.width = `${W}px`;
  canvas.style.height = `${H}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const state = {
  t: 0,
  timeOfDay: 0.68,
  started: false,
  titleUntil: 9999,
  paused: false,
  showMap: false,
  showHelp: false,
  player: { x: 1240, y: 2340, vx: 0, vy: 0, face: -2.6, mode: 'foot', stamina: 100, exhausted: false, swimming: false, walkPhase: 0, moving: false },
  cart: { x: 1360, y: 2430, angle: -0.4, speed: 0, wheelSpin: 0 },
  cam: { x: 1240, y: 2240, zoom: 0.58, targetZoom: 0.58 },
  keys: new Set(),
  progress: createProgress(),
  route: [],
  routeMeters: 0,
  quest: null,
  target: null,
  toast: null,
  dialogue: null,
  prompt: '',
  waypoint: null,
  bursts: [],
  motes: Array.from({ length: 70 }, (_, i) => ({ x: hash2(i, 3), y: hash2(i, 7), s: 0.6 + hash2(i, 11) * 1.8, drift: 4 + hash2(i, 13) * 9 })),
  decor: makeDecor(),
  shards: shardSpots(),
  shardTotal: 0,
  npcs: NPCS.map((n, i) => ({ ...n, homeX: n.x, homeY: n.y, tx: n.x, ty: n.y, wait: i * 1.7, phase: i * 2.3, flip: 1, moving: false })),
  sheep: Array.from({ length: 6 }, (_, i) => ({ x: 1980 + hash2(i, 21) * 260, y: 2280 + hash2(i, 23) * 200, seed: i * 1.9 })),
  deer: [{ x: 1620, y: 1080, seed: 1 }, { x: 2280, y: 1320, seed: 4 }, { x: 1330, y: 3020, seed: 7 }, { x: 3050, y: 820, seed: 9 }],
  gulls: Array.from({ length: 8 }, (_, i) => ({ cx: i < 5 ? 420 : 3450, cy: i < 5 ? 1900 + i * 190 : 1250 + i * 60, r: 130 + i * 34, speed: 0.14 + i * 0.02, seed: i * 1.37 })),
  boats: [{ x: 500, y: 2260, seed: 1, sail: '#fdf6e3' }, { x: 575, y: 2580, seed: 4, sail: '#ffd9c9' }, { x: 430, y: 2440, seed: 8, sail: '#d9ecff' }],
  stalls: [{ x: 1015, y: 2445, a: '#e4573d', b: '#fdf6e3' }, { x: 1175, y: 2665, a: '#2e7d8c', b: '#fdf6e3' }],
  signposts: [
    { x: 1605, y: 2320, lines: ['Gale Windmill →', '← Lantern Light'] },
    { x: 2310, y: 1965, lines: ['Mistfall →', '← Port Lumen'] },
    { x: 2860, y: 1380, lines: ['Observatory →', '← Threadneedle'] },
  ],
  sound: new SoundEngine(),
  mapCanvas: null,
};
state.shardTotal = state.shards.length;
state.mapCanvas = makeMapCanvas();
window.SUNCHART_VALE = state;

function showToast(title, sub = '', seconds = 4.2) {
  state.toast = { title, sub, at: state.t, until: state.t + seconds };
}

function burst(x, y, color = '#ffd23e', n = 26) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + hash2(i, state.t) * 0.5;
    state.bursts.push({ x, y, vx: Math.cos(a) * (60 + hash2(i, 5) * 130), vy: Math.sin(a) * 90 - 90, life: 0, max: 0.9 + hash2(i, 9) * 0.5, color });
  }
}

// Deterministic screenshot compositions: real game state, posed for the camera.
function applyShot(name) {
  const p = state.player, prog = state.progress;
  state.started = true;
  state.t = 14.2;
  state.timeOfDay = 0.68;
  if (name === 'cover') {
    p.x = 1500; p.y = 2180; p.face = -0.55;
    state.cart.x = 1330; state.cart.y = 2075; state.cart.angle = -0.35;
    state.cam.x = 1380; state.cam.y = 1750; state.cam.zoom = state.cam.targetZoom = 0.5;
    prog.questIndex = 1; prog.xp = 260; prog.level = 2;
    prog.discovered = new Set(['lighthouse', 'port']);
    for (let i = 0; i < 7; i++) prog.shards.add(i);
  } else if (name === 'map') {
    p.x = 1250; p.y = 2450; p.face = -0.4;
    state.cart.x = 1345; state.cart.y = 2525; state.cart.angle = -0.3;
    state.cam.x = 1250; state.cam.y = 2370; state.cam.zoom = state.cam.targetZoom = 0.55;
    prog.questIndex = 2; prog.xp = 430; prog.level = 2;
    prog.discovered = new Set(LANDMARKS.map((l) => l.id));
    for (let i = 0; i < 11; i++) prog.shards.add(i);
    state.showMap = true;
  } else if (name === 'vehicle') {
    p.mode = 'cart'; p.x = 2430; p.y = 2080; p.face = 0;
    state.cart.x = 2430; state.cart.y = 2080; state.cart.angle = 0; state.cart.speed = 390;
    state.cam.x = 2520; state.cam.y = 1900; state.cam.zoom = state.cam.targetZoom = 0.55;
    prog.questIndex = 2; prog.xp = 430; prog.level = 2;
    prog.discovered = new Set(['lighthouse', 'port', 'windmill', 'bridge']);
    for (let i = 0; i < 11; i++) prog.shards.add(i);
    showToast('Threadneedle Bridge', 'Sailing the river road to Mistfall — follow the gold route', 999);
    state.toast.at = state.t - 1;
  } else if (name === 'falls') {
    p.x = 3050; p.y = 1400; p.face = -0.9;
    state.cart.x = 2925; state.cart.y = 1485; state.cart.angle = -0.7;
    state.cam.x = 3200; state.cam.y = 1080; state.cam.zoom = state.cam.targetZoom = 0.48;
    prog.questIndex = 3; prog.xp = 640; prog.level = 3;
    prog.discovered = new Set(['lighthouse', 'port', 'windmill', 'bridge', 'falls']);
    for (let i = 0; i < 14; i++) prog.shards.add(i);
    showToast('Quest complete!', 'Chart the Mistfall · +120 XP', 999);
    state.toast.at = state.t - 1;
    burst(3320, 1120, '#ffd23e', 30);
    for (const b of state.bursts) b.life = 0.35;
  }
  refreshQuest();
}
if (shot) applyShot(shot);

function refreshQuest() {
  state.quest = currentQuest(state.progress);
  state.target = questTarget(state.progress);
  state.route = routeToTarget(state.progress, state.player.x, state.player.y);
  state.routeMeters = Math.round(routeLength(state.route) / 10);
}
refreshQuest();

// ---------- input ----------
function begin() {
  if (!state.started) {
    state.started = true;
    state.titleUntil = state.t + 0.4;
    showToast('Port Lumen', 'Maren waits by the Chart Guild — press E to talk', 5);
  }
  state.sound.ensure();
  if (state.sound.ctx && state.sound.ctx.state === 'suspended') state.sound.ctx.resume();
}

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
  begin();
  if (e.repeat) return;
  state.keys.add(key);
  if (key === 'm') { state.showMap = !state.showMap; state.showHelp = false; }
  if (key === 'h') { state.showHelp = !state.showHelp; state.showMap = false; }
  if (key === 'escape') { state.showMap = false; state.showHelp = false; state.dialogue = null; }
  if (key === 'b') showToast(state.sound.toggleMute() ? 'The vale falls quiet' : 'The vale sings again', '', 1.8);
  if (key === 'p') state.paused = !state.paused;
  if (key === 'e') interact();
});
window.addEventListener('keyup', (e) => state.keys.delete(e.key.toLowerCase()));
window.addEventListener('wheel', (e) => {
  state.cam.targetZoom = clamp(state.cam.targetZoom - Math.sign(e.deltaY) * 0.055, 0.38, 0.85);
}, { passive: true });
canvas.addEventListener('pointerdown', (e) => {
  begin();
  if (state.showMap || state.showHelp || e.clientY < 150) return;
  const [wx, wy] = screenToWorld(e.clientX, e.clientY);
  if (wx > 60 && wx < WORLD.width - 60 && wy > 60 && wy < WORLD.height - 60) {
    state.waypoint = { x: wx, y: wy };
    burst(wx, wy, '#ffffff', 12);
  }
});

function interact() {
  const p = state.player;
  if (state.dialogue) {
    const d = state.dialogue;
    d.idx += 1;
    if (d.idx >= d.lines.length) state.dialogue = null;
    else d.line = d.lines[d.idx];
    state.sound.talk();
    return;
  }
  if (p.mode === 'cart') {
    p.mode = 'foot';
    p.x = state.cart.x + Math.cos(state.cart.angle + Math.PI / 2) * 74;
    p.y = state.cart.y + Math.sin(state.cart.angle + Math.PI / 2) * 74;
    state.cart.speed = 0;
    state.sound.cartBell();
    return;
  }
  const npc = state.npcs.find((n) => dist(p.x, p.y, n.x, n.y) < 105);
  if (npc) {
    state.dialogue = { name: npc.name, role: npc.role, lines: npc.lines, idx: 0, line: npc.lines[0] };
    state.sound.talk();
    return;
  }
  if (dist(p.x, p.y, state.cart.x, state.cart.y) < 125) {
    p.mode = 'cart';
    p.x = state.cart.x; p.y = state.cart.y;
    showToast('Wind-cart', 'W A S D to sail · Shift for a gust boost · E to hop out', 3.2);
    state.sound.cartBell();
    return;
  }
  const sign = state.signposts.find((s) => dist(p.x, p.y, s.x, s.y) < 100);
  if (sign) {
    state.dialogue = { name: 'Signpost', role: 'carved oak', lines: [sign.lines.join('   ·   ')], idx: 0, line: sign.lines.join('   ·   ') };
    state.sound.talk();
  }
}

// ---------- simulation ----------
function inputVector() {
  const k = state.keys;
  let x = 0, y = 0;
  if (k.has('a') || k.has('arrowleft')) x -= 1;
  if (k.has('d') || k.has('arrowright')) x += 1;
  if (k.has('w') || k.has('arrowup')) y -= 1;
  if (k.has('s') || k.has('arrowdown')) y += 1;
  const len = Math.hypot(x, y);
  return len ? { x: x / len, y: y / len } : { x: 0, y: 0 };
}

function onBridge(x, y) {
  return x > 2230 && x < 2640 && Math.abs(y - 2080) < 62;
}

function collide(x, y, radius, isCart) {
  x = clamp(x, 70, WORLD.width - 70);
  y = clamp(y, 70, WORLD.height - 70);
  if (isCart && isWater(x, y) && !onBridge(x, y)) return null;
  for (const house of HOUSES) {
    const d = dist(x, y, house.x, house.y - 20);
    const r = house.w * 0.44 + radius;
    if (d < r && d > 0.01) { x = house.x + (x - house.x) / d * r; y = house.y - 20 + (y - house.y + 20) / d * r; }
  }
  const solidLandmarks = [['lighthouse', 58], ['windmill', 62], ['observatory', 88], ['falls', 150]];
  for (const [id, r0] of solidLandmarks) {
    const lm = landmarkById(id);
    const cy = id === 'falls' ? lm.y - 110 : lm.y - 16;
    const d = dist(x, y, lm.x, cy);
    const r = r0 + radius;
    if (d < r && d > 0.01) { x = lm.x + (x - lm.x) / d * r; y = cy + (y - cy) / d * r; }
  }
  for (const item of state.decor) {
    if (!item.solid) continue;
    if (Math.abs(item.x - x) > 90 || Math.abs(item.y - y) > 90) continue;
    const d = dist(x, y, item.x, item.y - 8);
    const r = 20 * item.s + radius;
    if (d < r && d > 0.01) { x = item.x + (x - item.x) / d * r; y = item.y - 8 + (y - item.y + 8) / d * r; }
  }
  return { x, y };
}

function update(dt) {
  const p = state.player;
  state.timeOfDay = (state.timeOfDay + dt / 300) % 1;
  state.sound.ambientTick(dt);
  const frozen = state.showMap || state.showHelp || state.paused || state.dialogue || !state.started;
  const input = frozen ? { x: 0, y: 0 } : inputVector();
  const sprintKey = state.keys.has('shift');

  if (p.mode === 'cart') {
    const cart = state.cart;
    const wantAngle = (input.x || input.y) ? Math.atan2(input.y, input.x) : cart.angle;
    const boosting = sprintKey && p.stamina > 1 && (input.x || input.y);
    if (input.x || input.y) {
      cart.angle = angleLerp(cart.angle, wantAngle, clamp(dt * CART.turnRate, 0, 1));
      const alignment = Math.cos(wantAngle - cart.angle);
      cart.speed += CART.accel * Math.max(0.25, alignment) * dt * (boosting ? 1.55 : 1);
    } else {
      cart.speed -= cart.speed * 1.15 * dt;
    }
    if (boosting) p.stamina = Math.max(0, p.stamina - 26 * dt);
    else p.stamina = Math.min(100, p.stamina + 11 * dt);
    cart.speed = clamp(cart.speed, 0, CART.topSpeed * (boosting ? 1.35 : 1));
    const nx = cart.x + Math.cos(cart.angle) * cart.speed * dt;
    const ny = cart.y + Math.sin(cart.angle) * cart.speed * dt;
    const hit = collide(nx, ny, CART.radius, true);
    if (hit) { cart.x = hit.x; cart.y = hit.y; }
    else cart.speed *= 0.35;
    cart.wheelSpin += cart.speed * dt / 30;
    p.x = cart.x; p.y = cart.y; p.face = cart.angle; p.swimming = false; p.moving = cart.speed > 30;
    if (cart.speed > 260 && Math.random() < dt * 9) burst(cart.x - Math.cos(cart.angle) * 60, cart.y + 8, 'rgba(226,204,160,0.9)', 2);
  } else {
    const inWater = isWater(p.x, p.y) && !onBridge(p.x, p.y);
    if (inWater && !p.swimming) state.sound.splash();
    p.swimming = inWater;
    const wantSprint = sprintKey && !inWater && !p.exhausted && (input.x || input.y);
    if (wantSprint) {
      p.stamina -= 30 * dt;
      if (p.stamina <= 0) { p.stamina = 0; p.exhausted = true; }
    } else {
      p.stamina = Math.min(100, p.stamina + (input.x || input.y ? 13 : 22) * dt);
      if (p.exhausted && p.stamina > 32) p.exhausted = false;
    }
    const speed = inWater ? 128 : wantSprint ? 372 : 232;
    p.vx = lerp(p.vx, input.x * speed, clamp(dt * 9, 0, 1));
    p.vy = lerp(p.vy, input.y * speed, clamp(dt * 9, 0, 1));
    const hit = collide(p.x + p.vx * dt, p.y + p.vy * dt, 24, false);
    if (hit) { p.x = hit.x; p.y = hit.y; }
    const moving = Math.hypot(p.vx, p.vy) > 24;
    if (moving) {
      p.face = angleLerp(p.face, Math.atan2(p.vy, p.vx), clamp(dt * 12, 0, 1));
      p.walkPhase += dt * (wantSprint ? 13.5 : 9.5);
    }
    p.moving = moving;
  }

  // townsfolk wander their patch of the vale
  for (const npc of state.npcs) {
    npc.wait -= dt;
    const d = dist(npc.x, npc.y, npc.tx, npc.ty);
    if (d < 14) {
      npc.moving = false;
      if (npc.wait <= 0) {
        const a = Math.random() * TAU, r = Math.random() * npc.wander;
        npc.tx = npc.homeX + Math.cos(a) * r;
        npc.ty = npc.homeY + Math.sin(a) * r * 0.75;
        npc.wait = 2 + Math.random() * 4;
      }
    } else if (!state.dialogue || state.dialogue.name !== npc.name) {
      npc.moving = true;
      npc.phase += dt * 8;
      npc.x += (npc.tx - npc.x) / d * 52 * dt;
      npc.y += (npc.ty - npc.y) / d * 52 * dt;
      npc.flip = npc.tx >= npc.x ? 1 : -1;
    }
  }

  // camera glides after Wren, pulling back at cart speed
  const speedZoom = p.mode === 'cart' ? clamp(state.cart.speed / 2600, 0, 0.13) : 0;
  state.cam.zoom = lerp(state.cam.zoom, state.cam.targetZoom - speedZoom, clamp(dt * 3.2, 0, 1));
  const lookX = p.x + Math.cos(p.face) * (p.mode === 'cart' ? 130 : 56);
  const lookY = p.y + Math.sin(p.face) * 44 - 60;
  state.cam.x = lerp(state.cam.x, lookX, clamp(dt * 3.4, 0, 1));
  state.cam.y = lerp(state.cam.y, lookY, clamp(dt * 3.4, 0, 1));

  // shards, discovery, quest arrival (only once the run has begun)
  if (!state.started) { refreshQuest(); return; }
  state.shards.forEach((shard, i) => {
    if (state.progress.shards.has(i)) return;
    if (dist(p.x, p.y, shard.x, shard.y) < (p.mode === 'cart' ? 92 : 62)) {
      state.progress.shards.add(i);
      burst(shard.x, shard.y - 30, '#ffd23e', 18);
      state.sound.pickup();
      showToast(`Sun shard ${state.progress.shards.size} / ${state.shardTotal}`, 'It hums a note of the dawn chart', 2.2);
    }
  });
  const found = checkDiscovery(state.progress, p.x, p.y);
  if (found) {
    showToast(`Discovered: ${found.landmark.name}`, found.landmark.blurb, 4.6);
    burst(found.landmark.x, found.landmark.y - 120, '#ffe9a8', 30);
    state.sound.discover();
  }
  const done = checkQuestArrival(state.progress, p.x, p.y);
  if (done) {
    showToast(`Quest complete: ${done.quest.title}`, done.next ? `+${done.quest.xp} XP · Next: ${done.next.title}` : `+${done.quest.xp} XP · The dawn chart is whole again`, 5.2);
    burst(p.x, p.y - 70, '#ffd23e', 42);
    state.sound.questDone();
  }
  if (state.waypoint && dist(p.x, p.y, state.waypoint.x, state.waypoint.y) < 70) state.waypoint = null;

  for (const b of state.bursts) {
    b.life += dt;
    b.x += b.vx * dt; b.y += b.vy * dt;
    b.vy += 190 * dt; b.vx *= (1 - dt * 1.6);
  }
  state.bursts = state.bursts.filter((b) => b.life < b.max);

  // interaction prompt
  state.prompt = '';
  if (!state.dialogue && state.started && !state.showMap) {
    if (p.mode === 'cart') {
      if (state.cart.speed < 60) state.prompt = 'Hop out of the wind-cart';
    } else {
      const npc = state.npcs.find((n) => dist(p.x, p.y, n.x, n.y) < 105);
      if (npc) state.prompt = `Talk to ${npc.name}, ${npc.role}`;
      else if (dist(p.x, p.y, state.cart.x, state.cart.y) < 125) state.prompt = 'Ride the wind-cart — sail the vale';
      else if (state.signposts.some((s) => dist(p.x, p.y, s.x, s.y) < 100)) state.prompt = 'Read the signpost';
    }
  }
  refreshQuest();
}

// ---------- rendering ----------
function project(x, y) {
  const z = state.cam.zoom;
  return [(x - state.cam.x) * z + W / 2, (y - state.cam.y) * z * 0.8 + H / 2 + 34];
}
function screenToWorld(sx, sy) {
  const z = state.cam.zoom;
  return [(sx - W / 2) / z + state.cam.x, (sy - H / 2 - 34) / (z * 0.8) + state.cam.y];
}
const spriteScale = () => clamp(state.cam.zoom / 0.58, 0.72, 1.3);

function darkness() {
  const elev = Math.sin(clamp((state.timeOfDay - 0.22) / 0.56, 0, 1) * Math.PI);
  return clamp(0.62 - elev, 0, 0.55);
}

function drawSkyBand() {
  const bandH = 78;
  const dark = darkness();
  const grad = ctx.createLinearGradient(0, 0, 0, bandH + 46);
  grad.addColorStop(0, mixColor('#7ec8e8', '#1d2c52', dark));
  grad.addColorStop(0.55, mixColor('#f7c873', '#31456e', dark));
  grad.addColorStop(0.82, 'rgba(247,200,115,0.35)');
  grad.addColorStop(1, 'rgba(247,200,115,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, bandH + 46);
  const sunX = W * (0.08 + state.timeOfDay * 0.3), sunY = 30 + dark * 26;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 130);
  sunGlow.addColorStop(0, 'rgba(255,240,190,0.95)');
  sunGlow.addColorStop(0.25, 'rgba(255,205,110,0.55)');
  sunGlow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath(); ctx.arc(sunX, sunY, 130, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(sunX, sunY, 21, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,252,246,0.62)';
  for (let i = 0; i < 6; i++) {
    const cx = ((hash2(i, 31) * (W + 420) + state.t * (7 + i * 2.2) - state.cam.x * 0.03) % (W + 420)) - 210;
    const cy = 12 + hash2(i, 37) * 34;
    const s = 0.45 + hash2(i, 41) * 0.5;
    for (const [dx, dy, r] of [[0, 0, 26], [-30, 6, 19], [30, 6, 21], [8, -10, 20]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx * s, cy + dy * s, r * s * 1.5, r * s * 0.62, 0, 0, TAU); ctx.fill();
    }
  }
  // distant northern peaks on the horizon, parallax with the camera
  const base = bandH + 8;
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = mixColor('#5d7fa8', '#232f4d', dark);
  ctx.beginPath();
  ctx.moveTo(-20, base);
  const step = 150;
  const offset = -(state.cam.x * 0.06) % step;
  for (let x = offset - step; x < W + step; x += step) {
    const peakH = 20 + hash2(Math.round((x + state.cam.x * 0.06) / step), 53) * 30;
    ctx.lineTo(x + step * 0.5, base - peakH);
    ctx.lineTo(x + step, base);
  }
  ctx.lineTo(W + 20, base);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let x = offset - step; x < W + step; x += step) {
    const peakH = 20 + hash2(Math.round((x + state.cam.x * 0.06) / step), 53) * 30;
    if (peakH < 38) continue;
    ctx.beginPath();
    ctx.moveTo(x + step * 0.5 - 13, base - peakH + 15);
    ctx.lineTo(x + step * 0.5, base - peakH);
    ctx.lineTo(x + step * 0.5 + 13, base - peakH + 15);
    ctx.lineTo(x + step * 0.5 + 4, base - peakH + 10);
    ctx.lineTo(x + step * 0.5 - 4, base - peakH + 12);
    ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawGround() {
  const z = state.cam.zoom;
  const halfW = W / 2 / z + 160, halfH = (H / 2 + 90) / (z * 0.8) + 160;
  const cell = 120;
  const x0 = Math.max(0, Math.floor((state.cam.x - halfW) / cell) * cell);
  const x1 = Math.min(WORLD.width, state.cam.x + halfW);
  const y0 = Math.max(0, Math.floor((state.cam.y - halfH) / cell) * cell);
  const y1 = Math.min(WORLD.height, state.cam.y + halfH);
  ctx.fillStyle = '#1b7f9e';
  ctx.fillRect(0, 0, W, H);
  for (let wy = y0; wy < y1; wy += cell) {
    for (let wx = x0; wx < x1; wx += cell) {
      const g = groundColor(wx + cell / 2, wy + cell / 2);
      const [sx, sy] = project(wx, wy);
      ctx.fillStyle = mixColor(g.a, g.b, g.mix);
      ctx.fillRect(sx - 1, sy - 1, cell * z + 2, cell * z * 0.8 + 2);
      if (g.biome === 'ocean' || g.biome === 'lake' || g.biome === 'river') {
        ctx.strokeStyle = 'rgba(255,255,255,0.34)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 2; i++) {
          const hx = hash2(wx / cell, wy / cell + i * 9);
          const waveX = sx + hx * cell * z * 0.7;
          const waveY = sy + (0.3 + i * 0.38) * cell * z * 0.8 + Math.sin(state.t * 1.7 + wx * 0.01 + wy * 0.013 + i * 2) * 2.4;
          ctx.beginPath();
          ctx.moveTo(waveX, waveY);
          ctx.quadraticCurveTo(waveX + 13, waveY - 3.4, waveX + 27, waveY);
          ctx.stroke();
        }
      }
      if (g.biome === 'beach') {
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.beginPath();
        ctx.ellipse(sx + cell * z * 0.24, sy + cell * z * 0.4, cell * z * 0.3, 4.5, 0, 0, TAU);
        ctx.fill();
      }
    }
  }
  for (let i = 0; i < 26; i++) {
    const wx = state.cam.x - halfW + hash2(i, 61) * halfW * 2;
    const wy = state.cam.y - halfH + hash2(i, 67) * halfH * 2;
    if (isWater(wx, wy)) continue;
    const [sx, sy] = project(wx, wy);
    softEllipse(ctx, sx, sy, 90 + hash2(i, 71) * 130, 34 + hash2(i, 73) * 44, i % 2 ? 'rgba(255,244,180,0.10)' : 'rgba(40,110,60,0.10)');
  }
}

function strokeWorldPath(points, widthWorld, color, dash = null, offset = 0) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.4, widthWorld * state.cam.zoom);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (dash) { ctx.setLineDash(dash); ctx.lineDashOffset = offset; }
  ctx.beginPath();
  points.forEach(([x, y], i) => {
    const [sx, sy] = project(x, y);
    if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  });
  ctx.stroke();
  ctx.restore();
}

function drawRoadsAndRoute() {
  for (const road of ROADS) {
    strokeWorldPath(road, 62, 'rgba(160,122,72,0.85)');
    strokeWorldPath(road, 52, '#e9d29c');
    strokeWorldPath(road, 5, 'rgba(255,248,226,0.75)', [16, 22]);
  }
  // Port Lumen plaza + dock
  const [px, py] = project(1120, 2500);
  softEllipse(ctx, px, py, 205 * state.cam.zoom, 118 * state.cam.zoom, '#dcc491');
  softEllipse(ctx, px, py, 150 * state.cam.zoom, 84 * state.cam.zoom, '#e9d8a8');
  ctx.strokeStyle = 'rgba(160,122,72,0.5)';
  ctx.lineWidth = 2;
  for (let r = 0.35; r < 1; r += 0.22) {
    ctx.beginPath(); ctx.ellipse(px, py, 205 * state.cam.zoom * r, 118 * state.cam.zoom * r, 0, 0, TAU); ctx.stroke();
  }
  const s = spriteScale();
  const [dx0, dy0] = project(610, 2420);
  const [dx1] = project(905, 2420);
  ctx.fillStyle = '#a87c48';
  ctx.fillRect(dx0, dy0 - 17 * s, dx1 - dx0, 34 * s);
  ctx.strokeStyle = 'rgba(90,58,32,0.65)'; ctx.lineWidth = 2.2 * s;
  for (let x = dx0 + 12 * s; x < dx1; x += 24 * s) {
    ctx.beginPath(); ctx.moveTo(x, dy0 - 17 * s); ctx.lineTo(x, dy0 + 17 * s); ctx.stroke();
  }
  ctx.fillStyle = '#6b4630';
  for (const fx of [0.04, 0.36, 0.68, 0.97]) ctx.fillRect(dx0 + (dx1 - dx0) * fx - 4 * s, dy0 + 12 * s, 8 * s, 26 * s);
  // Threadneedle Bridge deck over the river
  const [bx0, by] = project(2225, 2080);
  const [bx1] = project(2645, 2080);
  const deckH = 118 * state.cam.zoom * 0.8;
  ctx.fillStyle = 'rgba(20,70,90,0.35)';
  ctx.fillRect(bx0, by + deckH / 2, bx1 - bx0, 14 * s);
  ctx.fillStyle = '#b0834e';
  ctx.beginPath(); ctx.roundRect(bx0, by - deckH / 2, bx1 - bx0, deckH, 10 * s); ctx.fill();
  ctx.strokeStyle = 'rgba(90,58,32,0.6)'; ctx.lineWidth = 2.4 * s;
  for (let x = bx0 + 16 * s; x < bx1 - 8; x += 30 * s) {
    ctx.beginPath(); ctx.moveTo(x, by - deckH / 2 + 4); ctx.lineTo(x, by + deckH / 2 - 4); ctx.stroke();
  }
  ctx.strokeStyle = '#7a5228'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(bx0, by - deckH / 2); ctx.lineTo(bx1, by - deckH / 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx0, by + deckH / 2); ctx.lineTo(bx1, by + deckH / 2); ctx.stroke();
  ctx.fillStyle = '#6b4630';
  for (let x = bx0 + 8 * s; x < bx1; x += 52 * s) {
    ctx.fillRect(x - 4 * s, by - deckH / 2 - 17 * s, 8 * s, 22 * s);
    ctx.fillRect(x - 4 * s, by + deckH / 2 - 5 * s, 8 * s, 22 * s);
  }
  // gold quest route, animated dashes marching toward the target
  if (state.route.length > 1) {
    strokeWorldPath(state.route, 16, 'rgba(120,72,10,0.55)', [0.1, 24], -state.t * 34);
    strokeWorldPath(state.route, 11, '#ffd23e', [0.1, 24], -state.t * 34);
  }
  if (state.waypoint) {
    strokeWorldPath([[state.player.x, state.player.y], [state.waypoint.x, state.waypoint.y]], 4.5, 'rgba(255,255,255,0.85)', [10, 13], -state.t * 22);
    const [wx, wy] = project(state.waypoint.x, state.waypoint.y);
    ctx.fillStyle = '#ffffff';
    ctx.font = `${30 * s}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('✦', wx, wy - 20 * s + Math.sin(state.t * 4) * 4);
  }
}

function drawShard(x, y, s) {
  const [sx, sy] = project(x, y);
  const bobY = sy - 34 * s + Math.sin(state.t * 2.6 + x * 0.01) * 6 * s;
  const glow = ctx.createRadialGradient(sx, bobY, 2, sx, bobY, 42 * s);
  glow.addColorStop(0, 'rgba(255,226,130,0.9)');
  glow.addColorStop(1, 'rgba(255,226,130,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(sx, bobY, 42 * s, 0, TAU); ctx.fill();
  softEllipse(ctx, sx, sy + 3 * s, 17 * s, 5.5 * s, 'rgba(30,55,40,0.3)');
  ctx.save();
  ctx.translate(sx, bobY);
  ctx.rotate(Math.sin(state.t * 2 + x) * 0.24);
  const grad = ctx.createLinearGradient(0, -22 * s, 0, 22 * s);
  grad.addColorStop(0, '#fff3b0'); grad.addColorStop(0.5, '#ffd23e'); grad.addColorStop(1, '#e08a2e');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -24 * s); ctx.lineTo(14 * s, 0); ctx.lineTo(0, 24 * s); ctx.lineTo(-14 * s, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(146,92,16,0.8)'; ctx.lineWidth = 2 * s; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.moveTo(0, -24 * s); ctx.lineTo(7 * s, -4 * s); ctx.lineTo(0, 4 * s); ctx.lineTo(-7 * s, -4 * s);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawEntities() {
  const s = spriteScale();
  const halfW = W / 2 / state.cam.zoom + 320;
  const halfH = H / 2 / (state.cam.zoom * 0.8) + 420;
  const inView = (x, y) => Math.abs(x - state.cam.x) < halfW && Math.abs(y - state.cam.y) < halfH;
  for (const item of state.decor) {
    if (item.solid || item.kind === 'bush' || item.kind === 'drybush') continue;
    if (!inView(item.x, item.y)) continue;
    const [sx, sy] = project(item.x, item.y);
    drawDecorItem(ctx, item, sx, sy, s, state.t);
  }
  const entities = [];
  for (const item of state.decor) {
    if (!(item.solid || item.kind === 'bush' || item.kind === 'drybush')) continue;
    if (!inView(item.x, item.y)) continue;
    entities.push({ y: item.y, draw: () => { const [sx, sy] = project(item.x, item.y); drawDecorItem(ctx, item, sx, sy, s, state.t); } });
  }
  for (const house of HOUSES) {
    if (!inView(house.x, house.y)) continue;
    entities.push({ y: house.y, draw: () => { const [sx, sy] = project(house.x, house.y); drawHouse(ctx, sx, sy, s, house, state.t); } });
  }
  for (const stall of state.stalls) {
    entities.push({ y: stall.y, draw: () => { const [sx, sy] = project(stall.x, stall.y); drawMarketStall(ctx, sx, sy, s, stall.a, stall.b); } });
  }
  for (const lm of LANDMARKS) {
    if (lm.kind === 'town' || lm.kind === 'bridge') continue;
    if (!inView(lm.x, lm.y)) continue;
    const ls = lm.kind === 'waterfall' ? s * 1.12 : s;
    entities.push({ y: lm.y + (lm.kind === 'waterfall' ? 130 : 6), draw: () => { const [sx, sy] = project(lm.x, lm.y); drawLandmark(ctx, lm, sx, sy, ls, state.t); } });
  }
  for (const sign of state.signposts) {
    if (!inView(sign.x, sign.y)) continue;
    entities.push({ y: sign.y, draw: () => { const [sx, sy] = project(sign.x, sign.y); drawSignpost(ctx, sx, sy, s, sign.lines); } });
  }
  for (const boat of state.boats) {
    if (!inView(boat.x, boat.y)) continue;
    entities.push({ y: boat.y, draw: () => { const [sx, sy] = project(boat.x, boat.y); drawBoat(ctx, sx, sy, s, state.t, boat.seed, boat.sail); } });
  }
  state.shards.forEach((shard, i) => {
    if (state.progress.shards.has(i) || !inView(shard.x, shard.y)) return;
    entities.push({ y: shard.y - 4, draw: () => drawShard(shard.x, shard.y, s) });
  });
  for (const sheep of state.sheep) {
    entities.push({ y: sheep.y, draw: () => { const [sx, sy] = project(sheep.x + Math.sin(state.t * 0.11 + sheep.seed) * 26, sheep.y); drawSheep(ctx, sx, sy, s, state.t, sheep.seed); } });
  }
  for (const deer of state.deer) {
    if (!inView(deer.x, deer.y)) continue;
    entities.push({ y: deer.y, draw: () => { const [sx, sy] = project(deer.x, deer.y); drawDeer(ctx, sx, sy, s, state.t, deer.seed); } });
  }
  for (const npc of state.npcs) {
    if (!inView(npc.x, npc.y)) continue;
    entities.push({
      y: npc.y,
      draw: () => {
        const [sx, sy] = project(npc.x, npc.y);
        drawNpc(ctx, npc, sx, sy, s * 1.06, state.t);
        if (dist(state.player.x, state.player.y, npc.x, npc.y) < 520) {
          ctx.fillStyle = 'rgba(255,246,223,0.95)';
          ctx.font = `700 ${14.5 * s + 3}px Georgia, serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.shadowColor = 'rgba(10,30,40,0.8)'; ctx.shadowBlur = 5;
          ctx.fillText(npc.name, sx, sy - 126 * s);
          ctx.shadowBlur = 0;
        }
      },
    });
  }
  entities.push({
    y: state.cart.y + 4,
    draw: () => {
      const [sx, sy] = project(state.cart.x, state.cart.y);
      drawWindCart(ctx, sx, sy, s * 1.12, {
        angle: state.cart.angle, speed: state.cart.speed, t: state.t,
        occupied: state.player.mode === 'cart', wheelSpin: state.cart.wheelSpin,
      });
    },
  });
  if (state.player.mode !== 'cart') {
    entities.push({
      y: state.player.y + 6,
      draw: () => {
        const [sx, sy] = project(state.player.x, state.player.y);
        drawHero(ctx, sx, sy, s * 1.18, {
          face: state.player.face, walkPhase: state.player.walkPhase,
          moving: state.player.moving, swimming: state.player.swimming, t: state.t,
        });
      },
    });
  }
  entities.sort((a, b) => a.y - b.y);
  for (const e of entities) e.draw();
  for (const gull of state.gulls) {
    const gx = gull.cx + Math.cos(state.t * gull.speed + gull.seed) * gull.r;
    const gy = gull.cy + Math.sin(state.t * gull.speed + gull.seed) * gull.r * 0.55;
    if (!inView(gx, gy)) continue;
    const [sx, sy] = project(gx, gy);
    drawGull(ctx, sx, sy - 150 * s + Math.sin(state.t * 1.8 + gull.seed) * 12, s, state.t, gull.seed);
  }
}

const LABEL_LIFT = { lighthouse: 322, windmill: 336, observatory: 262, waterfall: 330, ruins: 196, arch: 292, town: 196, bridge: 86 };

function drawBeaconAndLabels() {
  const s = spriteScale();
  for (const lm of LANDMARKS) {
    const [sx, sy] = project(lm.x, lm.y);
    if (sx < 30 || sx > W - 30 || sy < -120 || sy > H + 30) continue;
    const isTarget = state.target && state.target.id === lm.id;
    const ly = clamp(sy - LABEL_LIFT[lm.kind] * s, 92, H - 40);
    if (ly < 150 && (sx < 430 || sx > W - 280)) continue; // keep labels out from under the HUD panels
    labelPill(ctx, sx, ly,
      `${isTarget ? '◆ ' : ''}${lm.name}`, isTarget ? '#ffd23e' : 'rgba(255,217,138,0.75)');
  }
  if (!state.target) return;
  const [tx, ty] = project(state.target.x, state.target.y);
  if (tx > -60 && tx < W + 60 && ty > -60 && ty < H + 60) {
    const grad = ctx.createLinearGradient(0, ty - 330 * s, 0, ty);
    grad.addColorStop(0, 'rgba(255,210,62,0)');
    grad.addColorStop(1, 'rgba(255,210,62,0.42)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(tx - 26 * s, ty); ctx.lineTo(tx - 9 * s, ty - 330 * s);
    ctx.lineTo(tx + 9 * s, ty - 330 * s); ctx.lineTo(tx + 26 * s, ty);
    ctx.closePath(); ctx.fill();
    ctx.save();
    ctx.translate(tx, ty - 356 * s + Math.sin(state.t * 3.2) * 9);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#ffd23e';
    ctx.shadowColor = 'rgba(255,190,40,0.9)'; ctx.shadowBlur = 18;
    ctx.fillRect(-13, -13, 26, 26);
    ctx.restore();
  } else {
    const angle = Math.atan2(ty - H / 2, tx - W / 2);
    const ex = clamp(tx, 54, W - 54), ey = clamp(ty, 120, H - 120);
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(angle);
    ctx.fillStyle = '#ffd23e';
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(24, 0); ctx.lineTo(-14, 15); ctx.lineTo(-7, 0); ctx.lineTo(-14, -15);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#fff6df';
    ctx.font = '700 16px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(10,30,40,0.85)'; ctx.shadowBlur = 6;
    ctx.fillText(`${state.routeMeters} m`, ex, ey + 34);
    ctx.shadowBlur = 0;
  }
}

function drawAtmosphere() {
  const dark = darkness();
  if (dark > 0.02) {
    ctx.fillStyle = `rgba(18,30,66,${dark * 0.62})`;
    ctx.fillRect(0, 0, W, H);
  }
  const warm = clamp(1 - Math.abs(state.timeOfDay - 0.68) * 4.4, 0, 1);
  if (warm > 0.03) {
    const grad = ctx.createLinearGradient(0, 0, W * 0.4, H);
    grad.addColorStop(0, `rgba(255,176,84,${0.20 * warm})`);
    grad.addColorStop(0.55, 'rgba(255,176,84,0)');
    grad.addColorStop(1, `rgba(70,40,110,${0.13 * warm})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }
  for (const mote of state.motes) {
    const mx = ((mote.x * W + state.t * mote.drift) % (W + 30)) - 15;
    const my = mote.y * H + Math.sin(state.t * 0.9 + mote.x * 20) * 13;
    ctx.fillStyle = dark > 0.25 ? 'rgba(255,236,160,0.85)' : 'rgba(255,252,230,0.5)';
    ctx.beginPath(); ctx.arc(mx, my, mote.s * (dark > 0.25 ? 1.5 : 1), 0, TAU); ctx.fill();
  }
  const s = spriteScale();
  for (const b of state.bursts) {
    const [sx, sy] = project(b.x, b.y);
    ctx.globalAlpha = clamp(1 - b.life / b.max, 0, 1);
    ctx.fillStyle = b.color;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(b.life * 5);
    const r = 5.5 * s;
    ctx.fillRect(-r / 2, -r / 2, r, r);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  const vignette = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.max(W, H) * 0.78);
  vignette.addColorStop(0, 'rgba(10,24,36,0)');
  vignette.addColorStop(1, 'rgba(10,24,36,0.34)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);
}

function render() {
  drawGround();
  drawRoadsAndRoute();
  drawEntities();
  drawBeaconAndLabels();
  drawSkyBand();
  drawAtmosphere();
  drawQuestPanel(ctx, state, 16, 16);
  drawCompass(ctx, state, W);
  drawMinimap(ctx, state, W - 252, 16, 236, 177);
  drawStatusBars(ctx, state, 16, H - 122);
  drawControlsHint(ctx, state, W, H);
  drawToast(ctx, state.toast && state.t < state.toast.until ? state.toast : null, W, state.t);
  drawPrompt(ctx, state.dialogue ? '' : state.prompt, W, H);
  drawDialogue(ctx, state.dialogue, W, H);
  if (!shot) drawTitleCard(ctx, state, W, H);
  if (state.paused) {
    ctx.fillStyle = 'rgba(10,24,36,0.45)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff6df';
    ctx.font = '700 44px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Paused — P to resume', W / 2, H / 2);
  }
  if (state.showMap) drawFullMap(ctx, state, W, H);
  if (state.showHelp) drawHelp(ctx, W, H);
}

let last = performance.now();
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  if (!shot) {
    state.t += dt;
    update(dt);
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
