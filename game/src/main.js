// Lantern Vale — main loop: input, movement, vehicles, quest and rendering.
// Cross the vale on foot, by horse cart or by sailboat, lighting the Dawn Road.
import { WORLD, LANDMARKS, QUEST, NPCS, buildProps, buildShards, isWater } from "./world-data.js";
import { makeView, drawSky, drawGround, drawObjectiveBeacon, TINTS } from "./render-terrain.js";
import { drawProp, drawLandmark, drawCharacter, drawCart, drawBoat, drawShard, drawBirds } from "./render-props.js";
import { drawHud, drawMapOverlay, drawTitle } from "./hud.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

const props = buildProps();
const shards = buildShards();
const colliders = props
  .filter((p) => p.kind === "house" || p.kind === "stall")
  .map((p) => ({ x: p.x, y: p.y - 10, r: p.kind === "house" ? 62 : 52 }));
colliders.push({ x: 1500, y: 1360, r: 74 }, { x: 1900, y: 1120, r: 58 }, { x: 3300, y: 620, r: 104 });

const state = {
  started: Boolean(shot),
  showMap: false,
  mode: "day",
  day: 1,
  health: 5,
  stamina: 1,
  coins: 24,
  shards: 0,
  questStep: 0,
  questDone: false,
  location: "",
  prompt: "",
  dialogue: null,
  toast: "",
  toastUntil: 0,
  player: { x: 850, y: 1580, vx: 0, vy: 0, face: 1, walk: 0, speed: 0, vehicle: null, target: null },
  cart: { x: 930, y: 1585, face: 1 },
  boat: { x: 425, y: 1630, face: 1 },
  cam: { x: 1050, y: 1350 },
  npcs: NPCS.map((n) => ({ ...n, homeX: n.x, homeY: n.y, phase: NPCS.indexOf(n) * 1.37 })),
  bursts: [],
  time: 0,
};

// Screenshot presets: deterministic scenes that each prove a different system —
// hero town + route, the full map, cart over Stonebridge at sunset, night harbor.
const SHOTS = {
  1: () => {
    Object.assign(state.player, { x: 1490, y: 1620, face: 1, vehicle: null, walk: 2.2 });
    Object.assign(state.cart, { x: 1310, y: 1535, face: 1 });
    Object.assign(state.cam, { x: 1620, y: 1245 });
    state.questStep = 2; state.coins = 86; state.shards = 7; state.mode = "day";
    state.location = "Sunmarket • Dawn Road";
    state.prompt = "E — ride the horse cart";
    state.time = 14.2;
  },
  2: () => {
    Object.assign(state.player, { x: 1500, y: 1450, face: 1, vehicle: null });
    Object.assign(state.cam, { x: 1600, y: 1300 });
    state.questStep = 2; state.coins = 86; state.shards = 7; state.mode = "day";
    state.showMap = true; state.time = 9.4;
  },
  3: () => {
    Object.assign(state.player, { x: 2420, y: 1450, face: 1, vehicle: "cart", speed: 760 });
    Object.assign(state.cart, { x: 2420, y: 1450, face: 1 });
    Object.assign(state.cam, { x: 2520, y: 1240 });
    state.questStep = 4; state.coins = 132; state.shards = 15; state.mode = "sunset";
    state.location = "Stonebridge • Ember River";
    state.toast = "✓ Stonebridge crossed at a gallop!";
    state.toastUntil = 1e9; state.time = 21.7;
  },
  4: () => {
    Object.assign(state.player, { x: 800, y: 1460, face: -1, vehicle: null, walk: 1.1 });
    Object.assign(state.boat, { x: 420, y: 1600, face: 1 });
    Object.assign(state.cart, { x: 1030, y: 1565, face: 1 });
    Object.assign(state.cam, { x: 700, y: 1380 });
    state.questStep = 1; state.coins = 54; state.shards = 3; state.mode = "night";
    state.location = "Lantern Harbor";
    state.dialogue = state.npcs[0];
    state.time = 33.5;
  },
};
if (shot && SHOTS[shot]) SHOTS[shot]();

const keys = new Set();
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
  if (!state.started && (k === "enter" || k === " ")) { state.started = true; return; }
  if (k === "m") state.showMap = !state.showMap;
  if (k === "escape") { state.showMap = false; state.dialogue = null; }
  if (k === "e" && !e.repeat) interact();
  if (k === "q") focusObjective();
  keys.add(k);
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));

canvas.addEventListener("pointerdown", (e) => {
  if (!state.started) { state.started = true; return; }
  if (state.showMap) { state.showMap = false; return; }
  const rect = canvas.getBoundingClientRect();
  const px = ((e.clientX - rect.left) / rect.width) * canvas.width;
  const py = ((e.clientY - rect.top) / rect.height) * canvas.height;
  // Invert the oblique projection to get the clicked world point.
  const wx = state.cam.x + (px - canvas.width / 2) / 0.86;
  const wy = state.cam.y + (py - 408) / 0.62;
  state.player.target = { x: wx, y: wy };
  state.dialogue = null;
  burst(wx, wy, "#ffcf4d", 8);
});

function burst(x, y, color, n = 18) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
    state.bursts.push({ x, y, vx: Math.cos(a) * (60 + Math.random() * 130), vy: Math.sin(a) * 70 - 90, life: 0.9, color });
  }
}

function toast(msg) {
  state.toast = msg;
  state.toastUntil = state.time + 3.6;
}

function nearest(list, x, y, maxDist) {
  let best = null, bestD = maxDist;
  for (const item of list) {
    const d = Math.hypot(item.x - x, item.y - y);
    if (d < bestD) { best = item; bestD = d; }
  }
  return best;
}

function interact() {
  if (!state.started || state.showMap) return;
  const p = state.player;
  if (state.dialogue) { state.dialogue = null; return; }
  if (p.vehicle) {
    // Hop off beside the vehicle; a boat only docks near the shore.
    if (p.vehicle === "boat" && isWater(p.x + 150, p.y)) { toast("Sail closer to the dock to step ashore"); return; }
    if (p.vehicle === "cart") Object.assign(state.cart, { x: p.x, y: p.y, face: p.face });
    if (p.vehicle === "boat") Object.assign(state.boat, { x: p.x, y: p.y, face: p.face });
    p.vehicle = null;
    p.x += 90 * p.face; p.y += 55;
    toast("On foot again — the vale is yours to wander");
    return;
  }
  const npc = nearest(state.npcs, p.x, p.y, 185);
  if (npc) {
    state.dialogue = npc;
    p.face = npc.x >= p.x ? 1 : -1;
    return;
  }
  if (Math.hypot(state.cart.x - p.x, state.cart.y - p.y) < 210) {
    p.vehicle = "cart"; p.x = state.cart.x; p.y = state.cart.y; p.face = state.cart.face;
    toast("🛒 Horse cart — triple speed on the Dawn Road!");
    return;
  }
  if (Math.hypot(state.boat.x - p.x, state.boat.y - p.y) < 230) {
    p.vehicle = "boat"; p.x = state.boat.x; p.y = state.boat.y; p.face = state.boat.face;
    toast("⛵ Sailboat — the sea road is open!");
    return;
  }
  const step = QUEST.steps[state.questStep];
  if (step && Math.hypot(step.x - p.x, step.y - p.y) < 220) advanceQuest();
}

function focusObjective() {
  const step = QUEST.steps[state.questStep];
  if (!step || state.questDone) return;
  state.player.target = { x: step.x, y: step.y };
  toast(`★ Following the gold route — ${step.label}`);
}

function advanceQuest() {
  if (state.questDone) return;
  const step = QUEST.steps[state.questStep];
  burst(step.x, step.y - 40, "#ffcf4d", 30);
  state.questStep += 1;
  state.coins += 15;
  if (state.questStep >= QUEST.steps.length) {
    state.questDone = true;
    state.coins += 120;
    state.mode = "night";
    toast("★ Beacon lit! +120 coins — the whole vale shines");
    burst(state.player.x, state.player.y - 120, "#ffd166", 46);
  } else {
    toast(`✓ ${step.label}  •  Next: ${QUEST.steps[state.questStep].label}`);
  }
}

function tryMove(nx, ny) {
  const p = state.player;
  nx = Math.max(90, Math.min(WORLD.w - 90, nx));
  ny = Math.max(170, Math.min(WORLD.h - 90, ny));
  const water = isWater(nx, ny);
  if (p.vehicle === "boat") {
    if (!water && nx > 620) return; // boats stay on sea, river and lake
  } else if (water) {
    return; // feet and cart wheels stop at the shore and riverbank
  }
  if (p.vehicle !== "boat") {
    for (const c of colliders) {
      const d = Math.hypot(nx - c.x, (ny - c.y) * 1.35);
      if (d < c.r) {
        const push = (c.r - d) || 1;
        nx += ((nx - c.x) / (d || 1)) * push;
        ny += ((ny - c.y) / (d || 1)) * push * 0.6;
      }
    }
  }
  p.x = nx; p.y = ny;
}

function update(dt) {
  const p = state.player;
  if (state.toast && state.time > state.toastUntil) state.toast = "";
  // NPCs amble around their home spots, pausing to watch the road.
  for (const npc of state.npcs) {
    const t = state.time * 0.32 + npc.phase;
    npc.x = npc.homeX + Math.sin(t) * 66;
    npc.y = npc.homeY + Math.cos(t * 0.8) * 30;
    npc.face = Math.cos(t) >= 0 ? 1 : -1;
    npc.walk = state.time * 6 + npc.phase;
  }
  if (!state.started || state.showMap || shot) return;
  let dx = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
  let dy = (keys.has("s") || keys.has("arrowdown") ? 1 : 0) - (keys.has("w") || keys.has("arrowup") ? 1 : 0);
  if (dx || dy) p.target = null;
  else if (p.target) {
    const tx = p.target.x - p.x, ty = p.target.y - p.y;
    const d = Math.hypot(tx, ty);
    if (d < 26) p.target = null;
    else { dx = tx / d; dy = ty / d; }
  }
  const sprint = (keys.has("shift") || keys.has("shiftleft")) && state.stamina > 0.03;
  const base = p.vehicle === "cart" ? 780 : p.vehicle === "boat" ? 600 : 315;
  const speed = base * (sprint ? (p.vehicle === "cart" ? 1.35 : 1.62) : 1);
  const moving = Boolean(dx || dy);
  if (moving) {
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    p.vx = dx * speed; p.vy = dy * speed;
    if (dx) p.face = dx > 0 ? 1 : -1;
    tryMove(p.x + p.vx * dt, p.y);
    tryMove(p.x, p.y + p.vy * dt);
    p.walk += dt * (p.vehicle ? 4 : sprint ? 13 : 9.5);
    state.stamina = Math.max(0, state.stamina - dt * (sprint && !p.vehicle ? 0.24 : 0.015));
    if (p.vehicle === "cart" && Math.random() < 0.5) {
      state.bursts.push({ x: p.x - p.face * 90, y: p.y + 16, vx: -p.face * 40, vy: -26, life: 0.55, color: "rgba(227,196,147,0.8)", dust: true });
    }
  } else {
    p.vx = 0; p.vy = 0;
    state.stamina = Math.min(1, state.stamina + dt * 0.3);
  }
  p.speed = moving ? speed : 0;
  if (p.vehicle === "cart") Object.assign(state.cart, { x: p.x, y: p.y, face: p.face });
  if (p.vehicle === "boat") Object.assign(state.boat, { x: p.x, y: p.y, face: p.face });
  // Lantern shards sparkle up into the purse as you pass.
  for (const shard of shards) {
    if (!shard.taken && Math.hypot(shard.x - p.x, shard.y - p.y) < 78) {
      shard.taken = true; state.shards += 1; state.coins += 4;
      burst(shard.x, shard.y - 30, "#ffcf4d", 14);
      toast(`◆ Lantern shard gathered — ${state.shards} in your satchel (+4 coins)`);
    }
  }
  // Reaching the gold star completes the quest step.
  const step = QUEST.steps[state.questStep];
  if (step && !state.questDone && Math.hypot(step.x - p.x, step.y - p.y) < 165) advanceQuest();
  // Location banner names the nearest landmark; prompt names the E action.
  const lm = nearest(LANDMARKS, p.x, p.y, 430);
  state.location = lm ? lm.name : "";
  const npc = nearest(state.npcs, p.x, p.y, 185);
  state.prompt = state.dialogue ? ""
    : p.vehicle ? "E — hop off"
    : npc ? `E — talk to ${npc.name}, ${npc.role}`
    : Math.hypot(state.cart.x - p.x, state.cart.y - p.y) < 210 ? "E — ride the horse cart (3× speed)"
    : Math.hypot(state.boat.x - p.x, state.boat.y - p.y) < 230 ? "E — sail the boat"
    : "";
  // Camera glides after the hero, leaning toward the direction of travel.
  const camTx = Math.max(680, Math.min(3160, p.x + p.face * 90));
  const camTy = Math.max(430, Math.min(2380, p.y - 120));
  state.cam.x += (camTx - state.cam.x) * Math.min(1, dt * 3.4);
  state.cam.y += (camTy - state.cam.y) * Math.min(1, dt * 3.4);
}

function drawParticles(v, dt) {
  // Ambient petals by day, fireflies by night — the air itself feels alive.
  const night = state.mode === "night";
  for (let i = 0; i < 42; i++) {
    const seed = i * 137.5;
    const x = ((seed + state.time * (night ? 12 : 34)) % (canvas.width + 60)) - 30;
    const y = 130 + ((seed * 1.7 + Math.sin(state.time * 0.9 + i) * 46) % 540);
    ctx.fillStyle = night ? "rgba(255,230,140,0.9)" : "rgba(255,183,213,0.75)";
    ctx.globalAlpha = night ? 0.35 + 0.6 * Math.abs(Math.sin(state.time * 2 + i * 1.7)) : 0.8;
    ctx.beginPath(); ctx.ellipse(x, y, night ? 2.6 : 5, night ? 2.6 : 3, state.time + i, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  state.bursts = state.bursts.filter((b) => (b.life -= dt) > 0);
  for (const b of state.bursts) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.vy += (b.dust ? -30 : 260) * dt;
    ctx.globalAlpha = Math.max(0, Math.min(1, b.life));
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.arc(v.sx(b.x), v.sy(b.y), b.dust ? 9 : 4.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function render(dt) {
  const v = makeView(canvas.width, canvas.height, state.cam);
  drawSky(ctx, v, state.mode, state.time);
  drawGround(ctx, v, state.mode, state.time);
  drawObjectiveBeacon(ctx, v, state, state.time);
  if (state.player.target) {
    const tx = v.sx(state.player.target.x), ty = v.sy(state.player.target.y);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(tx, ty, 22 + Math.sin(state.time * 6) * 4, 10, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // One depth-sorted pass: trees, houses, landmarks, people and vehicles
  // overlap by their ground position, so the vale reads as a real place.
  const drawables = [];
  for (const p of props) if (v.visible(p.x, p.y, 260)) drawables.push({ y: p.y, draw: () => drawProp(ctx, v, p, state.mode, state.time) });
  for (const lm of LANDMARKS) drawables.push({ y: lm.y + (lm.kind === "market" ? -30 : 6), draw: () => drawLandmark(ctx, v, lm, state.mode, state.time) });
  shards.forEach((shard, i) => {
    if (!shard.taken && v.visible(shard.x, shard.y)) drawables.push({ y: shard.y, draw: () => drawShard(ctx, v.sx(shard.x), v.sy(shard.y), state.time, i) });
  });
  for (const npc of state.npcs) {
    if (!v.visible(npc.x, npc.y)) continue;
    const near = Math.hypot(npc.x - state.player.x, npc.y - state.player.y) < 430;
    drawables.push({
      y: npc.y,
      draw: () => drawCharacter(ctx, v.sx(npc.x), v.sy(npc.y), {
        face: npc.face || 1, walk: npc.walk || 0, moving: true, coat: npc.coat, hat: npc.hat,
        scale: 0.98, lantern: state.mode === "night", name: near ? `${npc.name} • ${npc.role}` : null,
      }),
    });
  }
  const p = state.player;
  if (p.vehicle !== "boat") drawables.push({ y: state.boat.y, draw: () => drawBoat(ctx, v.sx(state.boat.x), v.sy(state.boat.y), { face: state.boat.face, time: state.time }) });
  if (p.vehicle !== "cart") drawables.push({ y: state.cart.y, draw: () => drawCart(ctx, v.sx(state.cart.x), v.sy(state.cart.y), { face: state.cart.face, speed: 0, time: state.time }) });
  drawables.push({
    y: p.y + 2,
    draw: () => {
      if (p.vehicle === "cart") drawCart(ctx, v.sx(p.x), v.sy(p.y), { face: p.face, speed: Math.max(p.speed / 240, shot ? 3 : 0), time: state.time, driver: true });
      else if (p.vehicle === "boat") drawBoat(ctx, v.sx(p.x), v.sy(p.y), { face: p.face, time: state.time, driver: true });
      else drawCharacter(ctx, v.sx(p.x), v.sy(p.y), { face: p.face, walk: p.walk, moving: p.speed > 0 || Boolean(shot), scale: 1.14 });
    },
  });
  drawables.sort((a, b) => a.y - b.y).forEach((d) => d.draw());
  drawBirds(ctx, canvas.width, state.time, state.mode);
  drawParticles(v, shot ? 0 : dt);
  // Time-of-day tint and a soft vignette sit under the HUD, never over text.
  ctx.fillStyle = TINTS[state.mode];
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const vig = ctx.createRadialGradient(640, 380, 420, 640, 380, 860);
  vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(10,14,30,0.26)");
  ctx.fillStyle = vig; ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawHud(ctx, state, state.time);
  if (!state.started) drawTitle(ctx, state);
  if (state.showMap) drawMapOverlay(ctx, state, state.time);
  document.getElementById("status").textContent =
    `Lantern Vale. ${state.location || "Open country"}. Quest step ${Math.min(state.questStep + 1, QUEST.steps.length)} of ${QUEST.steps.length}. ${p.vehicle ? `Riding the ${p.vehicle}.` : "On foot."}`;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) state.time += dt;
  update(dt);
  render(dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
