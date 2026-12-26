// main.js — Copper Canyon Courier: an open-world delivery game.
// Walk, drive the horse cart, sail the flatboat or ride the railroad
// between twelve canyon towns, carrying contracts along the gold road.

import { WORLD, TOWNS, LANDMARKS, CONTRACTS, PEOPLE, buildScatter,
         townById, nearestTown } from "./world-data.js";
import { VIEW, drawSkyAndHorizon, drawGround, drawRiver, drawRoads,
         drawRailroad, riverDistance } from "./render-terrain.js";
import { BUILDINGS, drawBuilding, drawTownLabels, drawLandmark,
         drawScatter, drawStamps, drawPeople, drawPerson, drawHorseCart,
         drawFlatboat, drawTrain, drawStringLights, drawDustDevils }
  from "./render-props.js";
import { drawTitleBar, drawCompass, drawQuestTracker, drawStatusBar,
         drawMinimap, drawObjectiveBeacon, drawDialogue, drawToast,
         drawControlsHint, drawContractsBoard, drawFullMap } from "./hud.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = VIEW.w; canvas.height = VIEW.h;

const scatter = buildScatter();
const keys = new Set();
let clickTarget = null;

const state = {
  hero: { x: 620, y: 2120, angle: -Math.PI / 2, facing: 1, moving: false },
  cam: { x: 0, y: 0 },
  mode: "foot",            // foot | cart | boat
  cart: { x: 760, y: 2140 },
  boat: { x: 2620, y: 1960 },
  trainT: 0.32,
  time: 0.06,              // day fraction: 0 dawn … 0.75 night
  tick: 0,
  hearts: 5, stamina: 1, coins: 25, stamps: 0,
  contractIndex: 0, delivered: 0, cargo: null, carrying: false,
  reputation: [0.35, 0.2, 0.15, 0.25],
  dialogue: null, toast: null, toastUntil: 0,
  showMap: false, showContracts: false, started: false,
  placeName: "Copperwick", weather: "clear desert air",
  headingDeg: 0, objective: null, objectiveDist: 0, route: null,
  clockLabel: "dawn",
};

function currentObjective() {
  const c = CONTRACTS[state.contractIndex];
  if (!c) return null;
  const town = townById(state.carrying ? c.to : c.from);
  return { x: town.x, y: town.y, name: town.name, contract: c };
}

function refreshObjective() {
  state.objective = currentObjective();
  state.objectiveDist = state.objective
    ? Math.hypot(state.objective.x - state.hero.x,
                 state.objective.y - state.hero.y) / 10
    : 0;
  state.route = state.objective
    ? [[state.hero.x, state.hero.y], [state.objective.x, state.objective.y]]
    : null;
}

function toast(text, seconds = 4) {
  state.toast = text;
  state.toastUntil = state.tick + seconds;
}

function interact() {
  const h = state.hero;
  if (state.mode !== "foot") {
    state.mode = "foot";
    toast(state.mode === "cart" ? "You hop off the cart." : "You step ashore.");
    return;
  }
  // talk to the nearest townsfolk
  for (const p of PEOPLE) {
    const t = townById(p.town);
    if (Math.hypot(t.x + p.dx - h.x, t.y + p.dy - h.y) < 95) {
      state.dialogue = { name: p.name, line: p.line };
      return;
    }
  }
  if (Math.hypot(state.cart.x - h.x, state.cart.y - h.y) < 120) {
    state.mode = "cart"; toast("Driving the mail cart — Shift to gallop.");
    return;
  }
  if (Math.hypot(state.boat.x - h.x, state.boat.y - h.y) < 140) {
    state.mode = "boat"; toast("Sailing the Redwater flatboat.");
    return;
  }
  // contract pickup / delivery
  const c = CONTRACTS[state.contractIndex];
  if (c) {
    const from = townById(c.from), to = townById(c.to);
    if (!state.carrying && Math.hypot(from.x - h.x, from.y - h.y) < 190) {
      state.carrying = true; state.cargo = c.cargo;
      state.dialogue = { name: c.giver,
        line: `${c.cargo}, bound for ${to.name}. The gold road will guide you, courier.` };
      toast(`Picked up: ${c.cargo}`);
      refreshObjective();
      return;
    }
    if (state.carrying && Math.hypot(to.x - h.x, to.y - h.y) < 190) {
      state.carrying = false; state.cargo = null;
      state.coins += c.reward; state.delivered++;
      state.contractIndex++;
      state.reputation[state.contractIndex % 4] =
        Math.min(1, state.reputation[state.contractIndex % 4] + 0.16);
      toast(`Delivered to ${to.name}! +${c.reward} coins`);
      refreshObjective();
      return;
    }
  }
}

function update(dt) {
  state.tick += dt;
  state.time = (state.time + dt / 240) % 1;
  const h = state.hero;
  let dx = 0, dy = 0;
  if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
  if (keys.has("d") || keys.has("arrowright")) dx += 1;
  if (keys.has("w") || keys.has("arrowup")) dy -= 1;
  if (keys.has("s") || keys.has("arrowdown")) dy += 1;
  if ((dx || dy) && state.started) clickTarget = null;
  if (!dx && !dy && clickTarget) {
    const vx = clickTarget.x - h.x, vy = clickTarget.y - h.y;
    if (Math.hypot(vx, vy) < 14) clickTarget = null;
    else { dx = vx; dy = vy; }
  }
  const sprint = keys.has("shift");
  const baseSpeed = state.mode === "cart" ? 430 : state.mode === "boat" ? 380 : 265;
  const speed = baseSpeed * (sprint && state.stamina > 0.02 ? 1.65 : 1);
  h.moving = !!(dx || dy) && state.started && !state.showMap && !state.showContracts;
  if (h.moving) {
    const len = Math.hypot(dx, dy);
    const nx = h.x + dx / len * speed * dt;
    const ny = h.y + dy / len * speed * dt;
    const inRiver = riverDistance(nx, ny) < 58;
    if (state.mode === "boat" ? inRiver || riverDistance(nx, ny) < 95 : !inRiver) {
      h.x = Math.max(40, Math.min(WORLD.w - 40, nx));
      h.y = Math.max(40, Math.min(WORLD.h - 40, ny));
    } else if (state.mode !== "boat" && inRiver) {
      toast("The Redwater is too deep here — find the ferry or the Iron Bridge.", 2.5);
    }
    h.angle = Math.atan2(dy, dx);
    if (dx) h.facing = dx > 0 ? 1 : -1;
    state.headingDeg = (h.angle * 180 / Math.PI + 450) % 360;
    state.stamina = Math.max(0, state.stamina - (sprint ? dt * 0.16 : dt * 0.015));
    if (state.mode === "cart") { state.cart.x = h.x; state.cart.y = h.y; }
    if (state.mode === "boat") { state.boat.x = h.x; state.boat.y = h.y; }
  } else {
    state.stamina = Math.min(1, state.stamina + dt * 0.22);
  }

  // the canyon railroad runs its loop whether you ride or not
  state.trainT = (state.trainT + dt * 0.008) % 1;

  // brass stamp collectibles
  for (const s of scatter.stamps) {
    if (!s.taken && Math.hypot(s.x - h.x, s.y - h.y) < 46) {
      s.taken = true; state.stamps++;
      toast(`Brass stamp found — ${state.stamps} of 40`);
    }
  }

  const near = nearestTown(h.x, h.y);
  state.placeName = near.dist < 330 ? near.town.name : "Copper Canyon";
  const t = state.time;
  state.clockLabel = t < 0.12 ? "dawn" : t < 0.38 ? "morning"
    : t < 0.52 ? "golden hour" : t < 0.62 ? "dusk" : t < 0.92 ? "night" : "first light";
  state.weather = h.x > 3300 && h.y > 1700 ? "saltpan breeze"
    : near.town.id === "crown" ? "thin mesa air"
    : state.mode === "boat" ? "river mist" : "clear desert air";
  if (state.toast && state.tick > state.toastUntil) state.toast = null;
  refreshObjective();

  state.cam.x = Math.max(0, Math.min(WORLD.w - VIEW.w, h.x - VIEW.w / 2));
  state.cam.y = Math.max(-140, Math.min(WORLD.h - VIEW.h, h.y - VIEW.h / 2));
}

function trainPosition() {
  const pts = [[-80, 1180], [700, 1120], [1500, 1080], [2250, 1100],
               [2820, 1120], [3050, 1150], [3600, 1200], [4200, 1280], [4480, 1300]];
  let total = 0;
  const lens = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    lens.push(l); total += l;
  }
  let d = state.trainT * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i]) {
      const f = d / lens[i];
      return { x: pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f,
               y: pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f };
    }
    d -= lens[i];
  }
  return { x: pts.at(-1)[0], y: pts.at(-1)[1] };
}

function draw() {
  const cam = state.cam, night = state.time > 0.58 && state.time < 0.92;
  drawSkyAndHorizon(ctx, cam, state.time, state.tick);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 178, VIEW.w, VIEW.h - 178); ctx.clip();
  drawGround(ctx, cam, state.time);
  drawRiver(ctx, cam, state.tick);
  drawRoads(ctx, cam, state.route);
  drawRailroad(ctx, cam);
  ctx.restore();
  drawScatter(ctx, scatter, cam);
  drawStamps(ctx, scatter, cam, state.tick);
  drawStringLights(ctx, cam, state.tick);
  drawDustDevils(ctx, cam, state.tick);

  // depth-sorted world: buildings, landmarks, vehicles, people, hero
  const drawables = [];
  for (const b of BUILDINGS) drawables.push({ y: b.y, fn: () => drawBuilding(ctx, b, cam, night) });
  for (const lm of LANDMARKS) drawables.push({ y: lm.y, fn: () => drawLandmark(ctx, lm, cam, state.tick, night) });
  const tp = trainPosition();
  drawables.push({ y: tp.y + 30, fn: () => drawTrain(ctx, tp.x - cam.x, tp.y - cam.y - 6, state.tick) });
  if (state.mode !== "boat") {
    drawables.push({ y: state.boat.y, fn: () =>
      drawFlatboat(ctx, state.boat.x - cam.x, state.boat.y - cam.y, state.tick) });
  }
  if (state.mode !== "cart") {
    drawables.push({ y: state.cart.y, fn: () =>
      drawHorseCart(ctx, state.cart.x - cam.x, state.cart.y - cam.y, state.tick, false, 1) });
  }
  drawables.push({ y: state.hero.y + 4, fn: () => drawHero() });
  drawables.sort((a, b) => a.y - b.y).forEach(d => d.fn());
  drawPeople(ctx, cam, state.tick);
  drawTownLabels(ctx, cam);
  if (night) {
    ctx.fillStyle = "rgba(18,22,58,0.20)";
    ctx.fillRect(0, 200, VIEW.w, VIEW.h - 200);
  }

  drawObjectiveBeacon(ctx, state);
  drawTitleBar(ctx, state);
  drawCompass(ctx, state);
  drawQuestTracker(ctx, state);
  drawStatusBar(ctx, state);
  drawMinimap(ctx, state);
  drawControlsHint(ctx, state);
  drawToast(ctx, state);
  drawDialogue(ctx, state);
  if (!state.started) drawTitleScreen();
  if (state.showContracts) drawContractsBoard(ctx, state);
  if (state.showMap) drawFullMap(ctx, state);
}

function drawHero() {
  const h = state.hero, x = h.x - state.cam.x, y = h.y - state.cam.y;
  if (state.mode === "cart") {
    drawHorseCart(ctx, x, y, state.tick, h.moving, h.facing);
    drawPerson(ctx, x - 58 * h.facing, y - 34, "#b5522f", state.tick, true, h.facing);
  } else if (state.mode === "boat") {
    drawFlatboat(ctx, x, y, state.tick);
    drawPerson(ctx, x - 6, y - 26, "#b5522f", state.tick, true, h.facing);
  } else {
    drawPerson(ctx, x, y, "#b5522f", state.tick, true, h.facing);
  }
}

function drawTitleScreen() {
  ctx.fillStyle = "rgba(30,16,12,0.42)";
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = "center";
  ctx.font = "700 76px Georgia, serif";
  ctx.lineWidth = 10; ctx.strokeStyle = "rgba(46,26,18,0.9)";
  ctx.strokeText("COPPER CANYON", VIEW.w / 2, 252);
  ctx.fillStyle = "#fff6e0"; ctx.fillText("COPPER CANYON", VIEW.w / 2, 252);
  ctx.font = "700 44px Georgia, serif";
  ctx.strokeText("C O U R I E R", VIEW.w / 2, 312);
  ctx.fillStyle = "#ffd977"; ctx.fillText("C O U R I E R", VIEW.w / 2, 312);
  ctx.font = "600 22px Georgia, serif";
  ctx.lineWidth = 6;
  const sub = "Twelve towns · one gold road · every letter delivered by hand";
  ctx.strokeText(sub, VIEW.w / 2, 362);
  ctx.fillStyle = "#fff6e0"; ctx.fillText(sub, VIEW.w / 2, 362);
  ctx.font = "700 25px Georgia, serif";
  const prompt = "Press Enter to ride — WASD walk · E talk & ride · M map";
  ctx.strokeText(prompt, VIEW.w / 2, 440);
  ctx.fillStyle = "#ffd977"; ctx.fillText(prompt, VIEW.w / 2, 440);
}

// screenshot presets: real game states, posed for the dossier
function applyShot(n) {
  state.started = true;
  if (n === 1) {
    Object.assign(state.hero, { x: 880, y: 1960, facing: 1 });
    state.mode = "cart"; state.cart = { x: 880, y: 1960 };
    state.time = 0.47; state.contractIndex = 0; state.carrying = true;
    state.cargo = "Sealed letters"; state.coins = 65; state.stamps = 3;
    state.toast = "Contract accepted: Sealed letters for Juniper Flats";
    state.toastUntil = 1e9;
  } else if (n === 2) {
    Object.assign(state.hero, { x: 2250, y: 1250, facing: 1 });
    state.time = 0.3; state.contractIndex = 3; state.delivered = 3;
    state.carrying = true; state.cargo = "Agave honey";
    state.coins = 240; state.stamps = 11; state.showMap = true;
    state.reputation = [0.72, 0.45, 0.38, 0.5];
  } else if (n === 3) {
    Object.assign(state.hero, { x: 2430, y: 1260, facing: 1 });
    state.mode = "cart"; state.cart = { x: 2430, y: 1260 };
    state.time = 0.5; state.contractIndex = 4; state.delivered = 4;
    state.carrying = true; state.cargo = "Star charts";
    state.coins = 380; state.stamps = 17; state.trainT = 0.628;
    state.dialogue = { name: "Stationmaster Wen",
      line: "The canyon railroad crosses the Redwater on iron and stubbornness. Canyon Crown waits for its star charts." };
    state.toast = "Iron Bridge crossed — Canyon Crown ahead";
    state.toastUntil = 1e9;
  } else if (n === 4) {
    Object.assign(state.hero, { x: 3600, y: 2120, facing: 1 });
    state.time = 0.78; state.contractIndex = 6; state.delivered = 6;
    state.carrying = true; state.cargo = "Salt blocks";
    state.coins = 620; state.stamps = 26;
    state.mode = "cart"; state.cart = { x: 3600, y: 2120 };
    state.dialogue = { name: "Salt Queen Mira",
      line: "Salt for Dustfall Depot, feathers for the market, and string lights for everyone. Ride safe, courier." };
    state.toast = "Saltpan Market at night — final contract loaded";
    state.toastUntil = 1e9;
    state.reputation = [0.94, 0.68, 0.61, 0.74];
  }
  update(0.016);
}

addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  keys.add(k);
  if (k === "enter") state.started = true;
  if (k === "e" && state.started) interact();
  if (k === "m") { state.showMap = !state.showMap; state.showContracts = false; }
  if (k === "b") { state.showContracts = !state.showContracts; state.showMap = false; }
  if (k === "q" && state.objective) {
    clickTarget = { x: state.objective.x, y: state.objective.y };
    toast("Following the gold road…", 2.5);
  }
  if (k === "escape") { state.showMap = false; state.showContracts = false; state.dialogue = null; }
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
});
addEventListener("keyup", e => keys.delete(e.key.toLowerCase()));
canvas.addEventListener("click", e => {
  state.started = true;
  const r = canvas.getBoundingClientRect();
  clickTarget = {
    x: state.cam.x + (e.clientX - r.left) * VIEW.w / r.width,
    y: state.cam.y + (e.clientY - r.top) * VIEW.h / r.height,
  };
});

const shot = new URLSearchParams(location.search).get("shot");
if (shot) applyShot(Number(shot));
else update(0.016);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
