// HUD: hearts, stamina, coins, quest tracker, minimap, dialogue and the
// full parchment map. Text is sized to stay readable in a shrunk screenshot.
import { WORLD, LANDMARKS, ROADS, QUEST, riverCenterX } from "./world-data.js";

const PANEL = "rgba(20,28,40,0.82)";
const GOLD = "#ffcf4d";

function panel(ctx, x, y, w, h, r = 14, fill = PANEL) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = "rgba(255,207,77,0.45)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.stroke();
}
function text(ctx, s, x, y, size, color = "#ffffff", weight = 700, align = "left") {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "alphabetic";
  ctx.fillText(s, x, y); ctx.textAlign = "left";
}

export function drawHud(ctx, state, time) {
  const W = ctx.canvas.width;
  // Hearts, stamina and purse — top left over the sky.
  panel(ctx, 14, 12, 252, 62);
  for (let i = 0; i < 5; i++) {
    const x = 38 + i * 30, y = 36;
    ctx.fillStyle = i < state.health ? "#ff5a6e" : "rgba(255,255,255,0.25)";
    ctx.beginPath();
    ctx.moveTo(x, y + 10);
    ctx.bezierCurveTo(x - 15, y - 4, x - 7, y - 15, x, y - 6);
    ctx.bezierCurveTo(x + 7, y - 15, x + 15, y - 4, x, y + 10);
    ctx.fill();
  }
  text(ctx, `◉ ${state.coins}`, 196, 40, 19, GOLD, 800);
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.beginPath(); ctx.roundRect(28, 54, 152, 9, 5); ctx.fill();
  ctx.fillStyle = "#7ee08a";
  ctx.beginPath(); ctx.roundRect(28, 54, 152 * Math.max(0, Math.min(1, state.stamina)), 9, 5); ctx.fill();
  text(ctx, `◆ ${state.shards}`, 196, 64, 16, "#ffe9a8", 800);
  // Day and time of day, top centre.
  const modeName = { dawn: "Dawn", day: "Day", sunset: "Sunset", night: "☾ Night" }[state.mode];
  panel(ctx, W / 2 - 104, 12, 208, 40, 20);
  text(ctx, `Day ${state.day}  •  ${modeName}`, W / 2, 39, 18, "#ffffff", 800, "center");
  if (state.location) {
    ctx.font = "800 21px system-ui, sans-serif";
    const w = ctx.measureText(state.location).width + 44;
    panel(ctx, W / 2 - w / 2, 60, w, 38, 19, "rgba(58,42,8,0.78)");
    text(ctx, `✦ ${state.location}`, W / 2, 86, 21, "#ffe9a8", 800, "center");
  }
  drawQuestTracker(ctx, state);
  drawMinimap(ctx, state, time);
  // Bottom centre: vehicle speed or the controls hint, plus interact prompt.
  const hint = state.player.vehicle === "cart" ? "🛒 Horse cart — 3× speed  •  E hop off  •  Shift gallop"
    : state.player.vehicle === "boat" ? "⛵ Sailboat — sea road  •  E dock"
    : "WASD / click move  •  E talk & ride  •  Shift sprint  •  M map";
  ctx.font = "700 15.5px system-ui, sans-serif";
  const hw = ctx.measureText(hint).width + 36;
  panel(ctx, W / 2 - hw / 2, ctx.canvas.height - 44, hw, 32, 16, "rgba(20,28,40,0.68)");
  text(ctx, hint, W / 2, ctx.canvas.height - 23, 15.5, "#eaf2ff", 700, "center");
  if (state.prompt) {
    ctx.font = "800 18px system-ui, sans-serif";
    const pw = ctx.measureText(state.prompt).width + 40;
    panel(ctx, W / 2 - pw / 2, ctx.canvas.height - 92, pw, 38, 12, "rgba(58,42,8,0.9)");
    text(ctx, state.prompt, W / 2, ctx.canvas.height - 67, 18, GOLD, 800, "center");
  }
  if (state.toast) {
    ctx.font = "800 20px system-ui, sans-serif";
    const tw = ctx.measureText(state.toast).width + 52;
    panel(ctx, W / 2 - tw / 2, 108, tw, 44, 14, "rgba(31,90,52,0.92)");
    text(ctx, state.toast, W / 2, 137, 20, "#eaffea", 800, "center");
  }
  if (state.dialogue) drawDialogue(ctx, state.dialogue);
}

function drawQuestTracker(ctx, state) {
  const x = 14, y = 86, w = 354;
  const rows = QUEST.steps.length;
  panel(ctx, x, y, w, 64 + rows * 27 + 30);
  text(ctx, "LANTERN VALE", x + 16, y + 24, 13, "#9fd4ef", 800);
  text(ctx, `★ Quest: ${QUEST.title}`, x + 16, y + 50, 20, GOLD, 800);
  QUEST.steps.forEach((step, i) => {
    const ry = y + 78 + i * 27;
    const done = state.questDone || i < state.questStep;
    const active = !state.questDone && i === state.questStep;
    ctx.fillStyle = done ? "#7ee08a" : active ? GOLD : "rgba(255,255,255,0.35)";
    ctx.beginPath(); ctx.arc(x + 24, ry - 6, 9, 0, Math.PI * 2); ctx.fill();
    text(ctx, done ? "✓" : active ? "★" : `${i + 1}`, x + 24, ry - 1, 12, "#1c2733", 900, "center");
    text(ctx, step.label, x + 42, ry, 15, done ? "#a9c8ae" : active ? "#ffffff" : "#b9c6d4", active ? 800 : 600);
  });
  text(ctx, state.questDone ? "✓ Beacon lit — the vale shines!" : QUEST.reward, x + 16, y + 64 + rows * 27 + 20, 14.5, "#ffe9a8", 700);
}

function worldToMap(mx, my, mw, mh) {
  return (x, y) => [mx + (x / WORLD.w) * mw, my + (y / WORLD.h) * mh];
}

function drawMapTerrain(ctx, mx, my, mw, mh, parchment) {
  const P = worldToMap(mx, my, mw, mh);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 12); ctx.clip();
  ctx.fillStyle = parchment ? "#a8c686" : "#5f9e57";
  ctx.fillRect(mx, my, mw, mh);
  const blob = (x, y, rx, ry, c) => {
    const [px, py] = P(x, y);
    ctx.fillStyle = c; ctx.beginPath();
    ctx.ellipse(px, py, (rx / WORLD.w) * mw, (ry / WORLD.h) * mh, 0, 0, Math.PI * 2); ctx.fill();
  };
  blob(1150, 430, 1050, 430, "rgba(38,94,58,0.65)");
  blob(3300, 900, 760, 900, "rgba(217,164,65,0.55)");
  blob(1150, 2380, 900, 520, "rgba(242,193,78,0.55)");
  blob(3350, 2250, 620, 520, "rgba(79,163,165,0.5)");
  blob(3480, 2380, 330, 240, "#3fa7c9");
  // Sea and river.
  ctx.fillStyle = "#2e8fc0";
  ctx.beginPath(); ctx.moveTo(mx, my);
  for (let y = 0; y <= WORLD.h; y += 140) { const [px, py] = P(465 + Math.sin(y / 430) * 55, y); ctx.lineTo(px, py); }
  ctx.lineTo(mx, my + mh); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#2e8fc0"; ctx.lineCap = "round";
  ctx.lineWidth = Math.max(4, mw * 0.045);
  ctx.beginPath();
  for (let y = 0; y <= WORLD.h; y += 90) { const [px, py] = P(riverCenterX(y), y); y ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.stroke();
  // Roads, then the gold Dawn Road route over them.
  for (const road of ROADS) {
    ctx.strokeStyle = parchment ? "#c8a76a" : "#e3c493";
    ctx.lineWidth = Math.max(2.4, mw * 0.011); ctx.lineJoin = "round";
    ctx.beginPath();
    road.pts.forEach(([x, y], i) => { const [px, py] = P(x, y); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
    ctx.stroke();
  }
  ctx.strokeStyle = GOLD; ctx.lineWidth = Math.max(2.6, mw * 0.008);
  ctx.setLineDash([9, 7]); ctx.lineDashOffset = -performance.now() / 60;
  ctx.beginPath();
  ROADS[0].pts.forEach(([x, y], i) => { const [px, py] = P(x, y); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
  ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  return P;
}

function drawMinimap(ctx, state, time) {
  const W = ctx.canvas.width;
  const mx = W - 262, my = 12, mw = 248, mh = 184;
  panel(ctx, mx - 6, my - 6, mw + 12, mh + 34, 16);
  const P = drawMapTerrain(ctx, mx, my, mw, mh, false);
  for (const lm of LANDMARKS) {
    const [px, py] = P(lm.x, lm.y);
    ctx.fillStyle = lm.color; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  const step = QUEST.steps[state.questStep];
  if (step && !state.questDone) {
    const [px, py] = P(step.x, step.y);
    const r = 10 + Math.sin(time * 4) * 2.4;
    ctx.fillStyle = GOLD; ctx.strokeStyle = "#8a5a12"; ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.45 : r, a = -Math.PI / 2 + i * Math.PI / 5;
      ctx[i ? "lineTo" : "moveTo"](px + Math.cos(a) * rr, py + Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  const [px, py] = P(state.player.x, state.player.y);
  ctx.save(); ctx.translate(px, py); ctx.rotate(Math.atan2(state.player.vy, state.player.vx || 0.001) + (state.player.face < 0 && !state.player.vx ? Math.PI : 0));
  ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#1c2733"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-7, -7); ctx.lineTo(-3, 0); ctx.lineTo(-7, 7); ctx.closePath();
  ctx.fill(); ctx.stroke(); ctx.restore();
  text(ctx, "LANTERN VALE", mx + 4, my + mh + 22, 14.5, "#eaf2ff", 800);
  text(ctx, "N ↑", mx + mw - 4, my + mh + 22, 14.5, GOLD, 800, "right");
}

function drawDialogue(ctx, d) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const w = Math.min(880, W - 80), x = (W - w) / 2, y = H - 178;
  panel(ctx, x, y, w, 118, 16, "rgba(24,30,46,0.94)");
  ctx.fillStyle = d.coat || "#e2603f";
  ctx.beginPath(); ctx.arc(x + 52, y + 52, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f2c49b"; ctx.beginPath(); ctx.arc(x + 52, y + 44, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = d.hat || "#ffd166";
  ctx.beginPath(); ctx.ellipse(x + 52, y + 28, 27, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 36, y + 28); ctx.quadraticCurveTo(x + 52, y - 2, x + 68, y + 28); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#2b2118";
  ctx.beginPath(); ctx.arc(x + 45, y + 46, 2.6, 0, Math.PI * 2); ctx.arc(x + 60, y + 46, 2.6, 0, Math.PI * 2); ctx.fill();
  text(ctx, `${d.name} — ${d.role}`, x + 104, y + 38, 20, GOLD, 800);
  // Wrap the spoken line to the box.
  ctx.font = "600 17.5px system-ui, sans-serif"; ctx.fillStyle = "#f2f6ff";
  const words = d.line.split(" ");
  let line = "", ly = y + 66;
  for (const word of words) {
    if (ctx.measureText(line + word).width > w - 136) { ctx.fillText(line, x + 104, ly); ly += 24; line = ""; }
    line += word + " ";
  }
  ctx.fillText(line, x + 104, ly);
  text(ctx, "E ▸", x + w - 44, y + 104, 16, GOLD, 800);
}

export function drawMapOverlay(ctx, state, time) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  ctx.fillStyle = "rgba(10,16,28,0.55)"; ctx.fillRect(0, 0, W, H);
  const x = 52, y = 40, w = W - 104, h = H - 80;
  ctx.fillStyle = "#f2e3c0";
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = "#8a6844"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 20); ctx.stroke();
  text(ctx, "Map of Lantern Vale", x + 34, y + 50, 32, "#4a3418", 900);
  text(ctx, "Gold dashes: the Dawn Road quest route  •  ★ objective  •  ▲ you", x + w - 34, y + 50, 17, "#6e5133", 700, "right");
  const mx = x + 30, my = y + 70, mw = w - 60, mh = h - 150;
  const P = drawMapTerrain(ctx, mx, my, mw, mh, true);
  ctx.strokeStyle = "#8a6844"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 12); ctx.stroke();
  // Every landmark named on the parchment, offset to avoid its neighbours.
  const labelSide = { harbor: 1, market: -1, tower: 1, pinewatch: 1, mill: -1, bridge: -1, station: 1, observatory: -1, farm: 1, shrine: -1 };
  for (const lm of LANDMARKS) {
    const [px, py] = P(lm.x, lm.y);
    ctx.fillStyle = lm.color; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(px, py, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    text(ctx, lm.icon, px, py + 6, 15, "#ffffff", 900, "center");
    const above = labelSide[lm.id] < 0;
    const label = lm.name;
    ctx.font = "800 16.5px system-ui, sans-serif";
    const lw = ctx.measureText(label).width + 18;
    const labelDx = { market: -88, tower: 6, bridge: 52, mill: -24, observatory: -34, harbor: 24, pinewatch: 34 }[lm.id] || 0;
    const lx = Math.max(mx + lw / 2 + 4, Math.min(mx + mw - lw / 2 - 4, px + labelDx));
    const ly = above ? py - 34 : py + 40;
    ctx.fillStyle = "rgba(255,248,230,0.92)";
    ctx.beginPath(); ctx.roundRect(lx - lw / 2, ly - 17, lw, 25, 8); ctx.fill();
    ctx.strokeStyle = "rgba(138,104,68,0.7)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(lx - lw / 2, ly - 17, lw, 25, 8); ctx.stroke();
    text(ctx, label, lx, ly + 1, 16.5, "#4a3418", 800, "center");
  }
  const step = QUEST.steps[state.questStep];
  if (step && !state.questDone) {
    const [px, py] = P(step.x, step.y);
    const r = 20 + Math.sin(time * 4) * 3;
    ctx.fillStyle = GOLD; ctx.strokeStyle = "#8a5a12"; ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.45 : r, a = -Math.PI / 2 + i * Math.PI / 5;
      ctx[i ? "lineTo" : "moveTo"](px + Math.cos(a) * rr, py + Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  const [px, py] = P(state.player.x, state.player.y);
  ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#1c2733"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(px, py - 17); ctx.lineTo(px + 12, py + 12); ctx.lineTo(px, py + 5); ctx.lineTo(px - 12, py + 12); ctx.closePath();
  ctx.fill(); ctx.stroke();
  text(ctx, "YOU", px, py + 34, 14, "#1c2733", 900, "center");
  text(ctx, `★ ${QUEST.title} — step ${Math.min(state.questStep + 1, QUEST.steps.length)} of ${QUEST.steps.length}: ${state.questDone ? "beacon lit!" : QUEST.steps[state.questStep].label}`, x + 34, y + h - 32, 18, "#4a3418", 800);
  text(ctx, "M / Esc close", x + w - 34, y + h - 32, 16, "#6e5133", 700, "right");
}

export function drawTitle(ctx, state) {
  panel(ctx, 34, 150, 470, 392, 22, "rgba(18,26,42,0.88)");
  text(ctx, "🏮 LANTERN VALE", 64, 222, 44, GOLD, 900);
  text(ctx, "Light the Dawn Road", 64, 262, 26, "#ffffff", 800);
  const lines = [
    "Cross a living vale on foot, by horse cart",
    "and by sailboat — harbor, market, clocktower,",
    "Stonebridge and the Amber Observatory.",
    "",
    "★ Follow the gold route and light every lamp.",
    "◆ Gather lantern shards along the road.",
    "🗺 Press M for the map of the whole vale.",
  ];
  lines.forEach((line, i) => text(ctx, line, 64, 302 + i * 27, 17.5, "#dbe8f5", 600));
  ctx.fillStyle = "#e2603f";
  ctx.beginPath(); ctx.roundRect(64, 468, 300, 52, 14); ctx.fill();
  text(ctx, "▶  Click or press Enter to explore", 214, 501, 18, "#ffffff", 800, "center");
  text(ctx, "WASD / click move • E talk & ride • Shift sprint • M map", 64, 532, 14.5, "#9fd4ef", 700);
}
