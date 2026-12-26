// hud.js — courier HUD: quest tracker, contracts board, compass,
// minimap, the full canyon map, dialogue and toasts.

import { WORLD, TOWNS, LANDMARKS, COURIER_ROAD, RIVER, RAILROAD,
         CONTRACTS, FACTIONS, ACHIEVEMENTS, townById } from "./world-data.js";
import { VIEW } from "./render-terrain.js";
import { star } from "./render-props.js";

const INK = "#2e1a12";
const PAPER = "rgba(250,240,218,0.94)";
const GOLD = "#e8a33d";

export function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = "rgba(46,26,18,0.38)";
  roundRect(ctx, x + 3, y + 5, w, h, r); ctx.fill();
  ctx.fillStyle = PAPER;
  roundRect(ctx, x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 2.5;
  roundRect(ctx, x, y, w, h, r); ctx.stroke();
  ctx.strokeStyle = "rgba(201,111,59,0.55)"; ctx.lineWidth = 1.2;
  roundRect(ctx, x + 5, y + 5, w - 10, h - 10, r - 4); ctx.stroke();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawTitleBar(ctx, state) {
  panel(ctx, 18, 16, 386, 74);
  ctx.textAlign = "left";
  ctx.fillStyle = INK;
  ctx.font = "700 25px Georgia, serif";
  ctx.fillText("COPPER CANYON COURIER", 36, 50);
  ctx.font = "600 16px Georgia, serif";
  ctx.fillStyle = "#7a4a2a";
  const clock = state.clockLabel;
  ctx.fillText(`${state.placeName}  ·  ${clock}  ·  ${state.weather}`, 36, 76);
}

export function drawCompass(ctx, state) {
  const cx = VIEW.w / 2, y = 18, w = 360;
  panel(ctx, cx - w / 2, y, w, 44, 22);
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  ctx.textAlign = "center";
  for (let i = 0; i < 8; i++) {
    let rel = ((i * 45 - state.headingDeg) % 360 + 540) % 360 - 180;
    if (Math.abs(rel) > 82) continue;
    const x = cx + rel * 2.05;
    ctx.fillStyle = i === 0 ? "#b5522f" : INK;
    ctx.font = i % 2 ? "600 14px Georgia, serif" : "700 19px Georgia, serif";
    ctx.fillText(dirs[i], x, y + 29);
  }
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(cx - 7, y + 40); ctx.lineTo(cx + 7, y + 40); ctx.lineTo(cx, y + 30);
  ctx.closePath(); ctx.fill();
  if (state.objective) {
    const ang = Math.atan2(state.objective.y - state.hero.y,
                           state.objective.x - state.hero.x) * 180 / Math.PI + 90;
    let rel = ((ang - state.headingDeg) % 360 + 540) % 360 - 180;
    rel = Math.max(-82, Math.min(82, rel));
    star(ctx, cx + rel * 2.05, y + 14, 8, 3.6);
    ctx.fillStyle = GOLD; ctx.fill();
  }
}

export function drawQuestTracker(ctx, state) {
  const x = 18, y = 106, w = 386;
  panel(ctx, x, y, w, 196);
  ctx.textAlign = "left";
  ctx.fillStyle = "#b5522f";
  ctx.font = "700 17px Georgia, serif";
  ctx.fillText("COURIER CONTRACTS", x + 18, y + 30);
  ctx.fillStyle = INK;
  ctx.font = "600 15px Georgia, serif";
  ctx.fillText(`${state.delivered} of ${CONTRACTS.length} delivered`, x + 218, y + 30);
  CONTRACTS.forEach((c, i) => {
    const yy = y + 58 + i * 19;
    const done = i < state.contractIndex;
    const active = i === state.contractIndex;
    ctx.font = active ? "700 15.5px Georgia, serif" : "15px Georgia, serif";
    ctx.fillStyle = done ? "#7d9b57" : active ? INK : "rgba(46,26,18,0.55)";
    const mark = done ? "✓" : active ? "★" : "·";
    ctx.fillText(`${mark} ${c.title}`, x + 18, yy);
    ctx.textAlign = "right";
    ctx.fillText(`${c.reward}c`, x + w - 16, yy);
    ctx.textAlign = "left";
  });
}

export function drawStatusBar(ctx, state) {
  const x = 18, y = VIEW.h - 96;
  panel(ctx, x, y, 486, 78);
  ctx.textAlign = "left";
  // hearts
  for (let i = 0; i < 5; i++) {
    heart(ctx, x + 34 + i * 34, y + 30, 13,
          i < state.hearts ? "#d64541" : "rgba(46,26,18,0.22)");
  }
  ctx.fillStyle = INK;
  ctx.font = "700 18px Georgia, serif";
  ctx.fillText(`◉ ${state.coins} coins`, x + 216, y + 37);
  star(ctx, x + 340, y + 29, 11, 5);
  ctx.fillStyle = GOLD; ctx.fill();
  ctx.fillStyle = INK;
  ctx.fillText(`${state.stamps}/40 stamps`, x + 356, y + 37);
  // stamina and cargo
  bar(ctx, x + 20, y + 52, 180, 11, state.stamina, "#7d9b57", "stamina");
  ctx.font = "600 15px Georgia, serif";
  ctx.fillStyle = "#7a4a2a";
  ctx.fillText(state.cargo ? `Cargo: ${state.cargo}` : "Cargo: empty satchel",
               x + 216, y + 63);
}

function heart(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.85);
  ctx.bezierCurveTo(x - s * 1.25, y, x - s * 0.72, y - s, x, y - s * 0.34);
  ctx.bezierCurveTo(x + s * 0.72, y - s, x + s * 1.25, y, x, y + s * 0.85);
  ctx.fill();
}

export function bar(ctx, x, y, w, h, f, color) {
  ctx.fillStyle = "rgba(46,26,18,0.20)";
  roundRect(ctx, x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = color;
  roundRect(ctx, x, y, Math.max(h, w * Math.max(0, Math.min(1, f))), h, h / 2);
  ctx.fill();
}

export function drawMinimap(ctx, state) {
  const w = 252, h = 176, x = VIEW.w - w - 18, y = 16;
  panel(ctx, x - 8, y - 8, w + 16, h + 42);
  ctx.save();
  roundRect(ctx, x, y, w, h, 10); ctx.clip();
  ctx.fillStyle = "#e8c48f"; ctx.fillRect(x, y, w, h);
  const sx = v => x + v / WORLD.w * w, sy = v => y + v / WORLD.h * h;
  ctx.fillStyle = "#f6efdc";
  ctx.beginPath(); ctx.ellipse(sx(3700), sy(2250), 44, 30, 0, 0, 6.29); ctx.fill();
  path(ctx, RIVER, sx, sy, 7, "#3fa3ad");
  path(ctx, RAILROAD, sx, sy, 2.4, "#6e4a2f");
  path(ctx, COURIER_ROAD, sx, sy, 3.4, "#c98a3a");
  if (state.route && state.route.length > 1) {
    ctx.setLineDash([5, 5]);
    path(ctx, state.route, sx, sy, 3, GOLD);
    ctx.setLineDash([]);
  }
  for (const t of TOWNS) {
    ctx.fillStyle = t.hue;
    ctx.beginPath(); ctx.arc(sx(t.x), sy(t.y), 4.6, 0, 6.29); ctx.fill();
    ctx.strokeStyle = "#fff6e0"; ctx.lineWidth = 1.4; ctx.stroke();
  }
  if (state.objective) {
    star(ctx, sx(state.objective.x), sy(state.objective.y), 11, 5, state.tick * 2);
    ctx.fillStyle = GOLD; ctx.fill();
    ctx.strokeStyle = "#8a5a1e"; ctx.lineWidth = 1.6; ctx.stroke();
  }
  // hero arrow
  ctx.save();
  ctx.translate(sx(state.hero.x), sy(state.hero.y));
  ctx.rotate(state.hero.angle + Math.PI / 2);
  ctx.fillStyle = "#b5522f";
  ctx.beginPath();
  ctx.moveTo(0, -10); ctx.lineTo(7, 8); ctx.lineTo(0, 4); ctx.lineTo(-7, 8);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.restore();
  ctx.fillStyle = INK;
  ctx.font = "700 15px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText("CANYON MAP  ·  M", x + 2, y + h + 26);
  ctx.textAlign = "right";
  ctx.fillStyle = "#7a4a2a";
  ctx.fillText(state.objective
    ? `${Math.round(state.objectiveDist)}m to ★` : "all delivered",
    x + w - 2, y + h + 26);
}

function path(ctx, pts, sx, sy, width, style) {
  ctx.strokeStyle = style; ctx.lineWidth = width;
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath();
  pts.forEach(([px, py], i) => {
    if (i === 0) ctx.moveTo(sx(px), sy(py)); else ctx.lineTo(sx(px), sy(py));
  });
  ctx.stroke();
}

export function drawObjectiveBeacon(ctx, state) {
  if (!state.objective) return;
  const x = state.objective.x - state.cam.x;
  const y = state.objective.y - state.cam.y;
  const pulse = 1 + Math.sin(state.tick * 4) * 0.16;
  ctx.save();
  const bx = y < 250 ? Math.max(470, Math.min(820, x))
                     : Math.max(90, Math.min(VIEW.w - 90, x));
  ctx.translate(bx, Math.max(255, Math.min(VIEW.h - 110, y)));
  const beam = ctx.createLinearGradient(0, -190, 0, 0);
  beam.addColorStop(0, "rgba(255,205,90,0)");
  beam.addColorStop(1, "rgba(255,205,90,0.55)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(-13, 0); ctx.lineTo(-30, -190); ctx.lineTo(30, -190); ctx.lineTo(13, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,190,70,0.9)"; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.ellipse(0, 2, 44 * pulse, 15 * pulse, 0, 0, 6.29); ctx.stroke();
  star(ctx, 0, -72 + Math.sin(state.tick * 3) * 7, 24, 11, state.tick * 1.6);
  ctx.fillStyle = GOLD; ctx.fill();
  ctx.strokeStyle = "#8a5a1e"; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.font = "700 18px Georgia, serif"; ctx.textAlign = "center";
  ctx.lineWidth = 5; ctx.strokeStyle = "rgba(46,26,18,0.85)";
  const label = `${state.objective.name} · ${Math.round(state.objectiveDist)}m`;
  ctx.strokeText(label, 0, -112);
  ctx.fillStyle = "#fff6e0"; ctx.fillText(label, 0, -112);
  ctx.restore();
}

export function drawDialogue(ctx, state) {
  if (!state.dialogue) return;
  const w = 780, x = (VIEW.w - w) / 2, y = VIEW.h - 176;
  panel(ctx, x, y, w, 104);
  ctx.textAlign = "left";
  ctx.fillStyle = "#b5522f";
  ctx.font = "700 20px Georgia, serif";
  ctx.fillText(state.dialogue.name, x + 26, y + 36);
  ctx.fillStyle = INK;
  ctx.font = "19px Georgia, serif";
  wrapText(ctx, state.dialogue.line, x + 26, y + 66, w - 52, 25);
}

export function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(" ");
  let line = "", yy = y;
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy); line = word; yy += lineH;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

export function drawToast(ctx, state) {
  if (!state.toast) return;
  ctx.font = "700 21px Georgia, serif";
  const w = ctx.measureText(state.toast).width + 56;
  const x = (VIEW.w - w) / 2, y = 82;
  panel(ctx, x, y, w, 48, 24);
  ctx.textAlign = "center"; ctx.fillStyle = INK;
  ctx.fillText(state.toast, VIEW.w / 2, y + 32);
}

export function drawControlsHint(ctx, state) {
  const lines = state.mode === "cart"
    ? ["WASD drive the cart · Shift gallop", "E hop off · M map · B contracts"]
    : state.mode === "boat"
    ? ["WASD steer the flatboat · Shift row hard", "E step ashore · M map · B contracts"]
    : ["WASD walk · Shift sprint · Click to walk there",
       "E talk / ride · M map · B contracts · Q follow gold road"];
  ctx.font = "600 15.5px Georgia, serif"; ctx.textAlign = "right";
  lines.forEach((s, i) => {
    ctx.lineWidth = 4; ctx.strokeStyle = "rgba(46,26,18,0.75)";
    ctx.strokeText(s, VIEW.w - 22, VIEW.h - 44 + i * 23);
    ctx.fillStyle = "#fff6e0";
    ctx.fillText(s, VIEW.w - 22, VIEW.h - 44 + i * 23);
  });
}

export function drawContractsBoard(ctx, state) {
  ctx.fillStyle = "rgba(30,16,12,0.55)";
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const x = 190, y = 66, w = 900, h = 588;
  panel(ctx, x, y, w, h, 18);
  ctx.textAlign = "center";
  ctx.fillStyle = INK;
  ctx.font = "700 34px Georgia, serif";
  ctx.fillText("COURIER GUILD CONTRACTS", VIEW.w / 2, y + 52);
  ctx.font = "600 17px Georgia, serif"; ctx.fillStyle = "#7a4a2a";
  ctx.fillText("Twelve towns · one gold road · every letter delivered by hand",
               VIEW.w / 2, y + 80);
  CONTRACTS.forEach((c, i) => {
    const yy = y + 122 + i * 47;
    const done = i < state.contractIndex, active = i === state.contractIndex;
    if (active) {
      ctx.fillStyle = "rgba(232,163,61,0.28)";
      roundRect(ctx, x + 34, yy - 30, w - 68, 42, 10); ctx.fill();
    }
    ctx.textAlign = "left";
    ctx.font = active ? "700 20px Georgia, serif" : "19px Georgia, serif";
    ctx.fillStyle = done ? "#7d9b57" : INK;
    ctx.fillText(`${done ? "✓" : active ? "★" : "·"}  ${c.title}`, x + 52, yy);
    ctx.font = "16px Georgia, serif"; ctx.fillStyle = "#7a4a2a";
    ctx.fillText(`${townById(c.from).name} → ${townById(c.to).name} · ${c.cargo} · ${c.giver}`,
                 x + 84, yy + 21);
    ctx.textAlign = "right";
    ctx.font = "700 20px Georgia, serif"; ctx.fillStyle = "#b5522f";
    ctx.fillText(`${c.reward} coins`, x + w - 52, yy);
  });
  // faction reputation
  const fy = y + h - 92;
  ctx.textAlign = "left";
  ctx.fillStyle = INK; ctx.font = "700 17px Georgia, serif";
  ctx.fillText("REPUTATION", x + 52, fy);
  FACTIONS.forEach((f, i) => {
    const fx = x + 52 + (i % 2) * 430, fyy = fy + 16 + Math.floor(i / 2) * 30;
    ctx.font = "600 15.5px Georgia, serif"; ctx.fillStyle = INK;
    ctx.fillText(f.name, fx, fyy + 12);
    bar(ctx, fx + 150, fyy, 190, 12, state.reputation[i], f.color);
  });
}

export function drawFullMap(ctx, state) {
  ctx.fillStyle = "rgba(30,16,12,0.55)";
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const x = 92, y = 44, w = 1096, h = 632;
  panel(ctx, x, y, w, h, 18);
  const mx = x + 34, my = y + 74, mw = w - 68, mh = h - 162;
  ctx.save();
  roundRect(ctx, mx, my, mw, mh, 12); ctx.clip();
  const grad = ctx.createLinearGradient(mx, my, mx, my + mh);
  grad.addColorStop(0, "#dcb87e"); grad.addColorStop(1, "#e8c48f");
  ctx.fillStyle = grad; ctx.fillRect(mx, my, mw, mh);
  const sx = v => mx + v / WORLD.w * mw, sy = v => my + v / WORLD.h * mh;
  ctx.fillStyle = "#f6efdc";
  ctx.beginPath(); ctx.ellipse(sx(3700), sy(2250), 120, 82, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = "rgba(125,155,87,0.55)";
  ctx.beginPath(); ctx.ellipse(sx(1150), sy(1450), 105, 72, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(sx(2250), sy(1050), 98, 66, 0, 0, 6.29); ctx.fill();
  // mesa silhouettes on the parchment
  ctx.fillStyle = "rgba(181,82,47,0.75)";
  for (const [px, py, pw] of [[500, 300, 190], [1500, 420, 240], [3400, 420, 260],
                              [800, 2500, 220], [3900, 900, 200], [2100, 2600, 240]]) {
    ctx.beginPath();
    ctx.moveTo(sx(px), sy(py));
    ctx.lineTo(sx(px + pw * 0.18), sy(py - 190));
    ctx.lineTo(sx(px + pw * 0.82), sy(py - 190));
    ctx.lineTo(sx(px + pw), sy(py));
    ctx.closePath(); ctx.fill();
  }
  path(ctx, RIVER, sx, sy, 17, "#3fa3ad");
  path(ctx, RIVER, sx, sy, 7, "#7fc9cf");
  path(ctx, RAILROAD, sx, sy, 4, "#6e4a2f");
  path(ctx, COURIER_ROAD, sx, sy, 6, "#c98a3a");
  if (state.route && state.route.length > 1) {
    ctx.setLineDash([9, 8]);
    path(ctx, state.route, sx, sy, 5, GOLD);
    ctx.setLineDash([]);
  }
  ctx.textAlign = "center";
  for (const lm of LANDMARKS) {
    ctx.fillStyle = "#8a5a33";
    ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), 4, 0, 6.29); ctx.fill();
  }
  for (const t of TOWNS) {
    ctx.fillStyle = t.hue;
    ctx.beginPath(); ctx.arc(sx(t.x), sy(t.y), 9, 0, 6.29); ctx.fill();
    ctx.strokeStyle = "#fff6e0"; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.font = "700 19px Georgia, serif";
    ctx.lineWidth = 4.5; ctx.strokeStyle = "rgba(250,240,218,0.92)";
    ctx.strokeText(t.name, sx(t.x), sy(t.y) - 17);
    ctx.fillStyle = INK;
    ctx.fillText(t.name, sx(t.x), sy(t.y) - 17);
  }
  if (state.objective) {
    star(ctx, sx(state.objective.x), sy(state.objective.y), 19, 9, state.tick * 2);
    ctx.fillStyle = GOLD; ctx.fill();
    ctx.strokeStyle = "#8a5a1e"; ctx.lineWidth = 2.4; ctx.stroke();
  }
  ctx.save();
  ctx.translate(sx(state.hero.x), sy(state.hero.y));
  ctx.rotate(state.hero.angle + Math.PI / 2);
  ctx.fillStyle = "#b5522f";
  ctx.beginPath();
  ctx.moveTo(0, -15); ctx.lineTo(10, 12); ctx.lineTo(0, 6); ctx.lineTo(-10, 12);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.restore();
  ctx.textAlign = "center";
  ctx.fillStyle = INK;
  ctx.font = "700 32px Georgia, serif";
  ctx.fillText("MAP OF COPPER CANYON", VIEW.w / 2, y + 50);
  ctx.font = "600 17px Georgia, serif"; ctx.fillStyle = "#7a4a2a";
  const c = CONTRACTS[state.contractIndex];
  ctx.fillText(c
    ? `Gold road route: ${townById(c.from).name} → ${townById(c.to).name} · ${c.cargo} · ${c.reward} coins · M to close`
    : "Every contract delivered. The canyon is yours. · M to close",
    VIEW.w / 2, y + h - 24);
  // achievements strip
  ctx.textAlign = "left";
  ctx.font = "600 14.5px Georgia, serif";
  ACHIEVEMENTS.slice(0, 6).forEach((a, i) => {
    ctx.fillStyle = i < state.delivered + 1 ? "#7d9b57" : "rgba(46,26,18,0.45)";
    ctx.fillText(`${i < state.delivered + 1 ? "✓" : "·"} ${a}`, x + 44 + i * 168, y + h - 52);
  });
}
