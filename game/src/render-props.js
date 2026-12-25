// Props and actors: houses, stalls, trees, landmarks, people, cart and boat.
// Every shape is drawn with canvas paths — no images, no library, all original.
import { labelPill } from "./render-terrain.js";

const lit = (mode) => mode === "night" || mode === "sunset" || mode === "dawn";
function shadow(ctx, x, y, rx, ry = rx * 0.32) {
  ctx.fillStyle = "rgba(24,48,28,0.30)";
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function glowDot(ctx, x, y, r, color = "255,205,90") {
  const g = ctx.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, `rgba(${color},0.95)`); g.addColorStop(0.35, `rgba(${color},0.45)`); g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

export function drawProp(ctx, v, p, mode, time) {
  const x = v.sx(p.x), y = v.sy(p.y);
  if (x < -190 || x > v.w + 190 || y < 40 || y > v.h + 120) return;
  const s = p.s || 1;
  switch (p.kind) {
    case "house": return drawHouse(ctx, x, y, p, mode, time);
    case "stall": return drawStall(ctx, x, y, p, mode);
    case "pine": return drawPine(ctx, x, y, s, p.seed);
    case "tree": return drawTree(ctx, x, y, s, p.amber, p.seed);
    case "lamp": {
      shadow(ctx, x, y, 13);
      ctx.strokeStyle = "#3c4654"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 62); ctx.stroke();
      if (lit(mode)) glowDot(ctx, x, y - 70, 52);
      ctx.fillStyle = "#2e3642"; ctx.fillRect(x - 9, y - 82, 18, 22);
      ctx.fillStyle = lit(mode) ? "#ffd166" : "#fff3c4"; ctx.fillRect(x - 6, y - 79, 12, 16);
      ctx.fillStyle = "#2e3642";
      ctx.beginPath(); ctx.moveTo(x - 13, y - 82); ctx.lineTo(x, y - 94); ctx.lineTo(x + 13, y - 82); ctx.closePath(); ctx.fill();
      return;
    }
    case "flowers": {
      const cols = ["#ff7fa5", "#ffd166", "#ffffff", "#b48ce8"];
      for (let i = 0; i < 9; i++) {
        const fx = x + Math.sin(p.seed * 40 + i * 2.4) * 30 * s, fy = y + Math.cos(p.seed * 31 + i * 1.7) * 11 * s;
        ctx.strokeStyle = "#3f7d3a"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - 9); ctx.stroke();
        ctx.fillStyle = cols[i % 4]; ctx.beginPath(); ctx.arc(fx, fy - 12, 4.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff3b0"; ctx.beginPath(); ctx.arc(fx, fy - 12, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      return;
    }
    case "sunflower": {
      ctx.strokeStyle = "#4c7d35"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 6, y - 34 * s, x + 2, y - 58 * s); ctx.stroke();
      ctx.fillStyle = "#5f9e3f";
      ctx.beginPath(); ctx.ellipse(x - 11, y - 30 * s, 13, 6, -0.6, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.fillStyle = "#f2c14e";
        ctx.beginPath(); ctx.ellipse(x + 2 + Math.cos(a) * 15 * s, y - 62 * s + Math.sin(a) * 15 * s, 9 * s, 5 * s, a, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#6e4a1f"; ctx.beginPath(); ctx.arc(x + 2, y - 62 * s, 11 * s, 0, Math.PI * 2); ctx.fill();
      return;
    }
    case "rock": {
      shadow(ctx, x, y, 30 * s);
      ctx.fillStyle = "#8d99a6";
      ctx.beginPath();
      ctx.moveTo(x - 30 * s, y); ctx.lineTo(x - 18 * s, y - 30 * s); ctx.lineTo(x + 8 * s, y - 42 * s);
      ctx.lineTo(x + 30 * s, y - 18 * s); ctx.lineTo(x + 26 * s, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#aeb9c4";
      ctx.beginPath(); ctx.moveTo(x - 18 * s, y - 30 * s); ctx.lineTo(x + 8 * s, y - 42 * s); ctx.lineTo(x + 12 * s, y - 8 * s); ctx.lineTo(x - 8 * s, y - 6 * s); ctx.closePath(); ctx.fill();
      return;
    }
    case "bush": {
      shadow(ctx, x, y, 30 * s);
      for (const [dx, dy, r, c] of [[-18, -14, 20, "#3f7d3a"], [16, -16, 22, "#4c8f43"], [0, -28, 24, "#5aa24e"]]) {
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#ff7fa5";
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(x + Math.sin(p.seed * 50 + i * 2.1) * 24 * s, y - 20 * s + Math.cos(i * 1.9) * 12 * s, 3.4, 0, Math.PI * 2); ctx.fill(); }
      return;
    }
    case "crate": case "barrel": {
      shadow(ctx, x, y, 24);
      if (p.kind === "crate") {
        ctx.fillStyle = "#b0834f"; ctx.fillRect(x - 20, y - 38, 40, 38);
        ctx.strokeStyle = "#7d5a33"; ctx.lineWidth = 4; ctx.strokeRect(x - 20, y - 38, 40, 38);
        ctx.beginPath(); ctx.moveTo(x - 20, y - 38); ctx.lineTo(x + 20, y); ctx.moveTo(x + 20, y - 38); ctx.lineTo(x - 20, y); ctx.stroke();
      } else {
        ctx.fillStyle = "#96683c";
        ctx.beginPath(); ctx.ellipse(x, y - 20, 19, 24, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#5d4023"; ctx.lineWidth = 4;
        for (const dy of [-36, -20, -5]) { ctx.beginPath(); ctx.ellipse(x, y + dy, 19, 6, 0, 0, Math.PI); ctx.stroke(); }
      }
      return;
    }
    case "sheep": case "deer": {
      const graze = Math.sin(time * 0.8 + p.seed * 20) > 0.2;
      shadow(ctx, x, y, 30);
      ctx.strokeStyle = "#5d4a36"; ctx.lineWidth = 5; ctx.lineCap = "round";
      for (const dx of [-16, 14]) { ctx.beginPath(); ctx.moveTo(x + dx, y - 16); ctx.lineTo(x + dx, y); ctx.stroke(); }
      if (p.kind === "sheep") {
        ctx.fillStyle = "#f7f2e4";
        for (const [dx, dy, r] of [[-18, -28, 17], [0, -36, 21], [18, -28, 17]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = "#4a3a2c";
        ctx.beginPath(); ctx.ellipse(x + 34, y - (graze ? 18 : 34), 10, 8, 0.4, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = "#b07a4a";
        ctx.beginPath(); ctx.ellipse(x, y - 34, 34, 19, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f2e3c8"; ctx.beginPath(); ctx.ellipse(x - 4, y - 28, 24, 11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#b07a4a"; ctx.lineWidth = 11;
        ctx.beginPath(); ctx.moveTo(x + 26, y - 42); ctx.lineTo(x + 42, y - (graze ? 30 : 66)); ctx.stroke();
        ctx.fillStyle = "#a06a3e";
        ctx.beginPath(); ctx.ellipse(x + 46, y - (graze ? 28 : 70), 13, 9, 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#7d5a33"; ctx.lineWidth = 3.4;
        for (const d of [-1, 1]) {
          const hx = x + 42 + d * 5, hy = y - (graze ? 36 : 78);
          ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + d * 9, hy - 20);
          ctx.moveTo(hx + d * 5, hy - 11); ctx.lineTo(hx + d * 16, hy - 16); ctx.stroke();
        }
      }
      return;
    }
  }
}

function drawHouse(ctx, x, y, p, mode, time) {
  const w = p.w * 0.86, h = p.h;
  shadow(ctx, x, y, w * 0.62);
  ctx.fillStyle = shade(p.wall, -18); ctx.fillRect(x + w / 2 - 14, y - h, 14, h); // side wall
  ctx.fillStyle = p.wall; ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = "rgba(120,84,50,0.20)"; ctx.fillRect(x - w / 2, y - 12, w, 12);
  // Roof prism with a lighter sun face and a ridge line.
  ctx.fillStyle = shade(p.roof, -26);
  ctx.beginPath(); ctx.moveTo(x - w / 2 - 12, y - h); ctx.lineTo(x + 6, y - h - h * 0.62); ctx.lineTo(x + w / 2 + 14, y - h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = p.roof;
  ctx.beginPath(); ctx.moveTo(x - w / 2 - 12, y - h); ctx.lineTo(x - 8, y - h - h * 0.62); ctx.lineTo(x + 6, y - h - h * 0.62); ctx.lineTo(x + w / 2 + 14, y - h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.18)"; ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - w / 2 - 12 + i * 7, y - h - i * 2); ctx.lineTo(x + w / 2 + 14 - i * 3, y - h - i * 2); ctx.stroke(); }
  // Chimney with drifting smoke puffs.
  ctx.fillStyle = "#9a6a55"; ctx.fillRect(x + w * 0.24, y - h - h * 0.58, 15, 30);
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  for (let i = 0; i < 3; i++) {
    const t = (time * 0.24 + p.seed + i / 3) % 1;
    ctx.globalAlpha = 0.5 * (1 - t);
    ctx.beginPath(); ctx.arc(x + w * 0.24 + 8 + t * 26, y - h - h * 0.58 - 8 - t * 44, 6 + t * 11, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Door, step and glowing windows with flower boxes.
  ctx.fillStyle = "#6e4a2c"; ctx.beginPath(); ctx.roundRect(x - 13, y - 46, 26, 46, [12, 12, 0, 0]); ctx.fill();
  ctx.fillStyle = "#ffcf4d"; ctx.beginPath(); ctx.arc(x + 7, y - 24, 3, 0, Math.PI * 2); ctx.fill();
  for (const dx of [-w * 0.32, w * 0.3]) {
    if (lit(mode)) glowDot(ctx, x + dx, y - h * 0.58, 34);
    ctx.fillStyle = lit(mode) ? "#ffd166" : "#bfe3f2";
    ctx.fillRect(x + dx - 13, y - h * 0.58 - 15, 26, 30);
    ctx.strokeStyle = "#6e4a2c"; ctx.lineWidth = 3.4; ctx.strokeRect(x + dx - 13, y - h * 0.58 - 15, 26, 30);
    ctx.beginPath(); ctx.moveTo(x + dx, y - h * 0.58 - 15); ctx.lineTo(x + dx, y - h * 0.58 + 15); ctx.stroke();
    ctx.fillStyle = "#c65b39"; ctx.fillRect(x + dx - 15, y - h * 0.58 + 15, 30, 8);
    ctx.fillStyle = "#ff7fa5";
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + dx - 10 + i * 7, y - h * 0.58 + 14, 3.2, 0, Math.PI * 2); ctx.fill(); }
  }
}

function drawStall(ctx, x, y, p, mode) {
  const w = 104;
  shadow(ctx, x, y, 62);
  ctx.fillStyle = "#8a6844"; ctx.fillRect(x - w / 2, y - 34, w, 34);
  ctx.fillStyle = "#a37c50"; ctx.fillRect(x - w / 2, y - 42, w, 12);
  // Goods: fruit, bread and jars in bright rows.
  const goods = ["#e2603f", "#f2c14e", "#7fae3f", "#b04a6e", "#2e9db5"];
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = goods[(i + Math.floor(p.seed * 9)) % 5];
    ctx.beginPath(); ctx.arc(x - w / 2 + 12 + i * 12, y - 48 - (i % 2) * 6, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "#6e5133"; ctx.lineWidth = 6;
  for (const dx of [-w / 2 + 4, w / 2 - 4]) { ctx.beginPath(); ctx.moveTo(x + dx, y); ctx.lineTo(x + dx, y - 96); ctx.stroke(); }
  // Striped scalloped awning.
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? "#fff6e3" : p.roof;
    const ax = x - w / 2 - 10 + i * ((w + 20) / 7);
    ctx.beginPath();
    ctx.moveTo(ax, y - 92); ctx.lineTo(ax + (w + 20) / 14, y - 118); ctx.lineTo(ax + (w + 20) / 7, y - 92);
    ctx.arc(ax + (w + 20) / 14, y - 92, (w + 20) / 14, 0, Math.PI);
    ctx.closePath(); ctx.fill();
  }
  if (lit(mode)) glowDot(ctx, x, y - 66, 58);
}

function drawPine(ctx, x, y, s, seed) {
  shadow(ctx, x, y, 34 * s);
  ctx.fillStyle = "#6e4a2c"; ctx.fillRect(x - 5 * s, y - 26 * s, 10 * s, 26 * s);
  const greens = ["#1f5c3a", "#2a7048", "#358557"];
  for (let i = 0; i < 3; i++) {
    const w = (56 - i * 13) * s, top = y - (118 - i * 34) * s, base = y - (34 + i * 30) * s;
    ctx.fillStyle = greens[i];
    ctx.beginPath();
    ctx.moveTo(x - w, base); ctx.lineTo(x, top); ctx.lineTo(x + w, base);
    ctx.lineTo(x + w * 0.55, base - 8 * s); ctx.lineTo(x, base - 20 * s); ctx.lineTo(x - w * 0.55, base - 8 * s);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.beginPath(); ctx.moveTo(x - 10 * s, y - 104 * s); ctx.lineTo(x, y - 120 * s); ctx.lineTo(x + 10 * s, y - 104 * s); ctx.closePath(); ctx.fill();
  if (seed > 0.72) { ctx.fillStyle = "#e2603f"; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x + Math.sin(seed * 30 + i * 2.5) * 26 * s, y - (44 + i * 13) * s, 3.6, 0, Math.PI * 2); ctx.fill(); } }
}

function drawTree(ctx, x, y, s, amber, seed) {
  shadow(ctx, x, y, 42 * s);
  ctx.strokeStyle = "#6e4a2c"; ctx.lineWidth = 11 * s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 4 * s, y - 42 * s, x - 3 * s, y - 66 * s); ctx.stroke();
  ctx.lineWidth = 6 * s;
  ctx.beginPath(); ctx.moveTo(x, y - 48 * s); ctx.lineTo(x - 26 * s, y - 76 * s);
  ctx.moveTo(x, y - 54 * s); ctx.lineTo(x + 28 * s, y - 82 * s); ctx.stroke();
  const cols = amber ? ["#d9822e", "#eda83f", "#c65b39"] : ["#3f8f43", "#55a84e", "#6fbc5a"];
  for (const [dx, dy, r, c] of [[-30, -82, 34, cols[0]], [30, -86, 36, cols[0]], [0, -112, 44, cols[1]], [-14, -96, 30, cols[2]], [18, -104, 28, cols[2]]]) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = amber ? "#ffd166" : "#ff8fab";
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(x + Math.sin(seed * 44 + i * 2.2) * 38 * s, y - (78 + (i % 4) * 16) * s, 3.6, 0, Math.PI * 2); ctx.fill(); }
}

// The big named places. Each is drawn at its landmark point and labelled, so
// a screenshot names the world it shows.
export function drawLandmark(ctx, v, lm, mode, time) {
  const x = v.sx(lm.x), y = v.sy(lm.y);
  if (x < -300 || x > v.w + 300 || y < -80 || y > v.h + 160) return;
  let labelY = y - 190;
  if (lm.kind === "harbor") {
    // Striped lighthouse on the point, beam sweeping at dusk and night.
    const lx = x - 205, ly = y - 74;
    ctx.save(); ctx.translate(lx, ly); ctx.scale(0.92, 0.92); ctx.translate(-lx, -ly);
    shadow(ctx, lx, ly, 44);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? "#f4f0e6" : "#d94f3d"; const w = 54 - i * 5; ctx.fillRect(lx - w / 2, ly - 34 - i * 36, w, 37); }
    ctx.fillStyle = "#2e3642"; ctx.fillRect(lx - 20, ly - 238, 40, 26);
    if (lit(mode)) {
      glowDot(ctx, lx, ly - 225, 90);
      const a = Math.sin(time * 0.45) * 0.5 - 0.25;
      const beam = ctx.createLinearGradient(lx, ly - 225, lx + Math.cos(a) * 430, ly - 225 + Math.sin(a) * 430);
      beam.addColorStop(0, "rgba(255,230,150,0.55)"); beam.addColorStop(1, "rgba(255,230,150,0)");
      ctx.fillStyle = beam;
      ctx.beginPath(); ctx.moveTo(lx, ly - 225);
      ctx.lineTo(lx + Math.cos(a - 0.09) * 430, ly - 225 + Math.sin(a - 0.09) * 430);
      ctx.lineTo(lx + Math.cos(a + 0.09) * 430, ly - 225 + Math.sin(a + 0.09) * 430);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#ffd166"; ctx.fillRect(lx - 13, ly - 234, 26, 19);
    ctx.fillStyle = "#2e3642";
    ctx.beginPath(); ctx.moveTo(lx - 26, ly - 238); ctx.lineTo(lx, ly - 268); ctx.lineTo(lx + 26, ly - 238); ctx.closePath(); ctx.fill();
    ctx.restore();
    labelY = ly - 262;
  } else if (lm.kind === "market") {
    // Fountain plaza with bunting strung between poles.
    shadow(ctx, x, y + 16, 92);
    ctx.fillStyle = "#b9c9d4"; ctx.beginPath(); ctx.ellipse(x, y + 8, 88, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#3fa7c9"; ctx.beginPath(); ctx.ellipse(x, y + 2, 74, 27, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#8fa9ba"; ctx.fillRect(x - 10, y - 74, 20, 76);
    ctx.beginPath(); ctx.ellipse(x, y - 74, 36, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(190,235,255,0.9)"; ctx.lineWidth = 3.4;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.12 + i * 0.13), reach = 58 + Math.sin(time * 3 + i) * 5;
      ctx.beginPath(); ctx.moveTo(x, y - 96);
      ctx.quadraticCurveTo(x + Math.cos(a) * reach * 0.6, y - 96 - Math.sin(a) * 44, x + Math.cos(a) * reach, y - 6);
      ctx.stroke();
    }
    glowDot(ctx, x, y - 104, 40, "170,225,255");
    ctx.fillStyle = "#ffcf4d"; ctx.beginPath(); ctx.arc(x, y - 104, 9, 0, Math.PI * 2); ctx.fill();
    const flagCols = ["#e2603f", "#f2c14e", "#2e9db5", "#7fae3f", "#b04a6e"];
    for (const dir of [-1, 1]) {
      ctx.strokeStyle = "rgba(60,44,30,0.75)"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(x, y - 100); ctx.quadraticCurveTo(x + dir * 130, y - 128, x + dir * 248, y - 168); ctx.stroke();
      for (let i = 1; i < 8; i++) {
        const t = i / 8, fx = x + dir * 248 * t, fy = y - 100 - 68 * t + Math.sin(t * Math.PI) * 22;
        ctx.fillStyle = flagCols[i % 5];
        ctx.beginPath(); ctx.moveTo(fx - 10, fy); ctx.lineTo(fx + 10, fy); ctx.lineTo(fx, fy + 20); ctx.closePath(); ctx.fill();
      }
    }
    labelY = y - 196;
  } else if (lm.kind === "tower") {
    ctx.save(); ctx.translate(x, y); ctx.scale(0.74, 0.74); ctx.translate(-x, -y);
    shadow(ctx, x, y, 70);
    ctx.fillStyle = "#e8dcc4"; ctx.fillRect(x - 42, y - 300, 84, 300);
    ctx.fillStyle = "#d5c4a2"; ctx.fillRect(x + 26, y - 300, 16, 300);
    ctx.fillStyle = "#7a5fb0";
    ctx.beginPath(); ctx.moveTo(x - 58, y - 300); ctx.lineTo(x, y - 392); ctx.lineTo(x + 58, y - 300); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#ffcf4d"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y - 392); ctx.lineTo(x, y - 420); ctx.stroke();
    ctx.fillStyle = "#e2603f";
    ctx.beginPath(); ctx.moveTo(x, y - 420); ctx.lineTo(x + 34 + Math.sin(time * 4) * 4, y - 410); ctx.lineTo(x, y - 400); ctx.closePath(); ctx.fill();
    // Clock face with moving hands and a bell arch beneath it.
    ctx.fillStyle = "#fff8e6"; ctx.beginPath(); ctx.arc(x, y - 252, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#5b4a8a"; ctx.lineWidth = 5; ctx.stroke();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.fillStyle = "#5b4a8a"; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 27, y - 252 + Math.sin(a) * 27, 2.6, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = "#2b2340"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, y - 252); ctx.lineTo(x + Math.cos(time * 0.12 - 1.2) * 17, y - 252 + Math.sin(time * 0.12 - 1.2) * 17); ctx.stroke();
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(x, y - 252); ctx.lineTo(x + Math.cos(time * 0.9) * 25, y - 252 + Math.sin(time * 0.9) * 25); ctx.stroke();
    ctx.fillStyle = "#3a2f52"; ctx.beginPath(); ctx.roundRect(x - 24, y - 196, 48, 66, [24, 24, 0, 0]); ctx.fill();
    ctx.fillStyle = "#d9a441";
    ctx.beginPath(); ctx.moveTo(x - 17, y - 142); ctx.quadraticCurveTo(x - 17, y - 182, x, y - 184);
    ctx.quadraticCurveTo(x + 17, y - 182, x + 17, y - 142); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 20, y - 144, 40, 7);
    for (const dy of [-96, -52]) { ctx.fillStyle = lit(mode) ? "#ffd166" : "#bfe3f2"; ctx.fillRect(x - 11, y + dy, 22, 30); }
    ctx.fillStyle = "#5b4a8a"; ctx.beginPath(); ctx.roundRect(x - 17, y - 58, 34, 58, [17, 17, 0, 0]); ctx.fill();
    ctx.restore();
    labelY = y - 338;
  } else if (lm.kind === "camp") {
    for (const [dx, c] of [[-120, "#2f7d4f"], [0, "#e08a2e"], [120, "#2e7fa8"]]) {
      shadow(ctx, x + dx, y + 14, 62);
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.moveTo(x + dx - 62, y + 14); ctx.lineTo(x + dx, y - 86); ctx.lineTo(x + dx + 62, y + 14); ctx.closePath(); ctx.fill();
      ctx.fillStyle = shade(c, -34);
      ctx.beginPath(); ctx.moveTo(x + dx, y - 86); ctx.lineTo(x + dx + 62, y + 14); ctx.lineTo(x + dx + 14, y + 14); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#2b2118";
      ctx.beginPath(); ctx.moveTo(x + dx - 17, y + 14); ctx.lineTo(x + dx, y - 38); ctx.lineTo(x + dx + 17, y + 14); ctx.closePath(); ctx.fill();
    }
    glowDot(ctx, x, y + 62, 76, "255,150,60");
    ctx.fillStyle = "#6e4a2c";
    for (const a of [0.4, 2.2, 4.1]) { ctx.save(); ctx.translate(x, y + 62); ctx.rotate(a); ctx.fillRect(-26, -5, 52, 10); ctx.restore(); }
    for (let i = 0; i < 3; i++) {
      const f = 1 + Math.sin(time * 9 + i * 2.1) * 0.22;
      ctx.fillStyle = ["#e2603f", "#f2a03d", "#ffd166"][i];
      ctx.beginPath(); ctx.ellipse(x, y + 62 - (16 + i * 9) * f, 15 - i * 3.4, (24 - i * 4) * f, 0, 0, Math.PI * 2); ctx.fill();
    }
    labelY = y - 122;
  } else if (lm.kind === "mill") {
    ctx.save(); ctx.translate(x, y); ctx.scale(0.88, 0.88); ctx.translate(-x, -y);
    shadow(ctx, x, y, 66);
    ctx.fillStyle = "#f2e3c8";
    ctx.beginPath(); ctx.moveTo(x - 52, y); ctx.lineTo(x - 34, y - 196); ctx.lineTo(x + 34, y - 196); ctx.lineTo(x + 52, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#c65b39";
    ctx.beginPath(); ctx.moveTo(x - 46, y - 196); ctx.lineTo(x, y - 256); ctx.lineTo(x + 46, y - 196); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lit(mode) ? "#ffd166" : "#bfe3f2"; ctx.fillRect(x - 12, y - 150, 24, 30); ctx.fillRect(x - 12, y - 92, 24, 30);
    ctx.fillStyle = "#6e4a2c"; ctx.beginPath(); ctx.roundRect(x - 15, y - 52, 30, 52, [15, 15, 0, 0]); ctx.fill();
    ctx.save(); ctx.translate(x, y - 218); ctx.rotate(time * 0.55);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = "#fff6e3"; ctx.strokeStyle = "#8a6844"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, -118); ctx.lineTo(48, -108); ctx.lineTo(10, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = "#6e4a2c"; ctx.beginPath(); ctx.arc(x, y - 218, 11, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    labelY = y - 322;
  } else if (lm.kind === "station") {
    shadow(ctx, x, y + 20, 190);
    ctx.fillStyle = "#8d99a6"; ctx.fillRect(x - 230, y + 6, 460, 16);
    ctx.strokeStyle = "#5d6a78"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x - 230, y + 10); ctx.lineTo(x + 230, y + 10); ctx.moveTo(x - 230, y + 19); ctx.lineTo(x + 230, y + 19); ctx.stroke();
    // The kite tram: three bright cars under a station arch, kite flying above.
    const cars = ["#b04a6e", "#2e9db5", "#f2a03d"];
    cars.forEach((c, i) => {
      const cx = x - 150 + i * 148;
      ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(cx - 66, y - 76, 132, 66, 14); ctx.fill();
      ctx.fillStyle = shade(c, -30); ctx.beginPath(); ctx.roundRect(cx - 66, y - 76, 132, 18, 9); ctx.fill();
      ctx.fillStyle = lit(mode) ? "#ffd166" : "#dff3ff";
      for (let k = 0; k < 4; k++) ctx.fillRect(cx - 52 + k * 30, y - 50, 21, 24);
      ctx.fillStyle = "#2e3642";
      for (const dx of [-42, 42]) { ctx.beginPath(); ctx.arc(cx + dx, y - 4, 13, 0, Math.PI * 2); ctx.fill(); }
    });
    ctx.strokeStyle = "#6e5133"; ctx.lineWidth = 9;
    for (const dx of [-205, 205]) { ctx.beginPath(); ctx.moveTo(x + dx, y + 8); ctx.lineTo(x + dx, y - 168); ctx.stroke(); }
    ctx.fillStyle = "#31456e"; ctx.beginPath(); ctx.roundRect(x - 218, y - 206, 436, 44, 12); ctx.fill();
    ctx.fillStyle = "#ffd166"; ctx.font = "800 27px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("✈ KITE STATION", x, y - 176); ctx.textAlign = "left";
    const kx = x + 150 + Math.sin(time * 0.9) * 26, ky = y - 300 + Math.cos(time * 1.3) * 12;
    ctx.strokeStyle = "rgba(40,40,60,0.6)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 205, y - 168); ctx.quadraticCurveTo(x + 190, y - 240, kx, ky + 30); ctx.stroke();
    ctx.fillStyle = "#e2603f";
    ctx.beginPath(); ctx.moveTo(kx, ky - 38); ctx.lineTo(kx + 30, ky); ctx.lineTo(kx, ky + 44); ctx.lineTo(kx - 30, ky); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.moveTo(kx, ky - 38); ctx.lineTo(kx + 30, ky); ctx.lineTo(kx, ky); ctx.closePath(); ctx.fill();
    labelY = y - 238;
  } else if (lm.kind === "observatory") {
    shadow(ctx, x, y, 120);
    ctx.fillStyle = "#e9eef2"; ctx.fillRect(x - 92, y - 120, 184, 120);
    ctx.fillStyle = "#c9d6e2"; ctx.fillRect(x + 58, y - 120, 34, 120);
    ctx.fillStyle = "#31456e";
    ctx.beginPath(); ctx.arc(x, y - 120, 98, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 3;
    for (const dx of [-62, -30, 0, 30, 62]) { ctx.beginPath(); ctx.arc(x, y - 120, 98, Math.PI * 1.5 + dx / 160, Math.PI * 1.5 + dx / 160 + 0.02); ctx.stroke(); }
    ctx.fillStyle = "#101a3a"; ctx.fillRect(x + 18, y - 222, 30, 104);
    // Telescope angled at the sky, beacon star on the dome.
    ctx.save(); ctx.translate(x + 60, y - 196); ctx.rotate(-0.62);
    ctx.fillStyle = "#d9a441"; ctx.fillRect(-14, -86, 28, 96);
    ctx.fillStyle = "#8a5a12"; ctx.fillRect(-18, -96, 36, 16);
    ctx.restore();
    glowDot(ctx, x, y - 232, 62);
    ctx.fillStyle = "#ffcf4d";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 21, a = -Math.PI / 2 + i * Math.PI / 5; ctx[i ? "lineTo" : "moveTo"](x + Math.cos(a) * r, y - 232 + Math.sin(a) * r); }
    ctx.closePath(); ctx.fill();
    for (const dx of [-58, 0, 58]) { ctx.fillStyle = lit(mode) ? "#ffd166" : "#bfe3f2"; ctx.beginPath(); ctx.roundRect(x + dx - 14, y - 88, 28, 44, [14, 14, 0, 0]); ctx.fill(); }
    ctx.fillStyle = "#31456e"; ctx.beginPath(); ctx.roundRect(x - 17, y - 56, 34, 56, [17, 17, 0, 0]); ctx.fill();
    labelY = y - 282;
  } else if (lm.kind === "farm") {
    shadow(ctx, x, y, 130);
    ctx.fillStyle = "#b04a3a"; ctx.fillRect(x - 105, y - 118, 210, 118);
    ctx.fillStyle = "#7d3428";
    ctx.beginPath(); ctx.moveTo(x - 122, y - 118); ctx.lineTo(x - 58, y - 182); ctx.lineTo(x + 58, y - 182); ctx.lineTo(x + 122, y - 118); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#fff6e3"; ctx.lineWidth = 6;
    ctx.strokeRect(x - 34, y - 88, 68, 88);
    ctx.beginPath(); ctx.moveTo(x - 34, y - 88); ctx.lineTo(x + 34, y); ctx.moveTo(x + 34, y - 88); ctx.lineTo(x - 34, y); ctx.stroke();
    ctx.fillStyle = "#fff6e3"; ctx.fillRect(x - 20, y - 152, 40, 34);
    ctx.fillStyle = "#c9d6e2"; ctx.fillRect(x + 128, y - 196, 52, 196);
    ctx.fillStyle = "#8fa9ba"; ctx.beginPath(); ctx.arc(x + 154, y - 196, 26, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(90,110,130,0.5)"; ctx.lineWidth = 3;
    for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x + 128, y - 196 + i * 40); ctx.lineTo(x + 180, y - 196 + i * 40); ctx.stroke(); }
    labelY = y - 216;
  } else if (lm.kind === "shrine") {
    // Waterfall cliff, vermilion gate and mist over the lake.
    ctx.fillStyle = "#6e8a94";
    ctx.beginPath(); ctx.moveTo(x - 40, y + 30); ctx.lineTo(x + 30, y - 260); ctx.lineTo(x + 190, y - 230); ctx.lineTo(x + 220, y + 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#87a5ae";
    ctx.beginPath(); ctx.moveTo(x + 30, y - 260); ctx.lineTo(x + 110, y - 246); ctx.lineTo(x + 90, y + 30); ctx.lineTo(x - 10, y + 30); ctx.closePath(); ctx.fill();
    const fall = ctx.createLinearGradient(0, y - 240, 0, y + 26);
    fall.addColorStop(0, "rgba(220,245,255,0.95)"); fall.addColorStop(1, "rgba(120,200,230,0.75)");
    ctx.fillStyle = fall; ctx.fillRect(x + 62, y - 242, 42, 268);
    ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.setLineDash([16, 22]); ctx.lineDashOffset = -time * 130 - i * 17;
      ctx.beginPath(); ctx.moveTo(x + 70 + i * 9, y - 240); ctx.lineTo(x + 70 + i * 9, y + 22); ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(x + 40 + i * 26, y + 26 + Math.sin(time * 2 + i) * 4, 34, 11, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = "#c9402e";
    ctx.fillRect(x - 128, y - 168, 17, 182); ctx.fillRect(x - 28, y - 168, 17, 182);
    ctx.beginPath(); ctx.roundRect(x - 162, y - 196, 196, 20, 8); ctx.fill();
    ctx.fillRect(x - 140, y - 142, 150, 13);
    glowDot(ctx, x - 70, y - 104, 56);
    ctx.fillStyle = "#ffd166"; ctx.fillRect(x - 82, y - 118, 24, 30);
    labelY = y - 300;
  } else if (lm.kind === "bridge") {
    labelY = y - 118;
  }
  if (x > 86 && x < v.w - 86 && y > 70 && y < v.h + 30 && (labelY > 150 || (x > 390 && x < 900))) {
    labelPill(ctx, x, Math.max(142, Math.min(v.h - 26, labelY)), `${lm.icon} ${lm.name}`, "#ffffff", "rgba(24,32,44,0.80)", 17);
  }
}

// The hero: teal cloak, orange scarf, a lit lantern always in hand.
export function drawCharacter(ctx, x, y, opts) {
  const { face = 1, walk = 0, moving = false, coat = "#1f7a7d", hat = "#e2603f", scale = 1, lantern = true, name = null } = opts;
  const bob = moving ? Math.abs(Math.sin(walk)) * 5 : Math.sin(walk * 0.4) * 1.6;
  shadow(ctx, x, y, 26 * scale);
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(face * scale, scale);
  const swing = moving ? Math.sin(walk) * 13 : 0;
  ctx.strokeStyle = "#3a3f52"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-4, -30); ctx.lineTo(-4 + swing, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -30); ctx.lineTo(6 - swing, -2); ctx.stroke();
  ctx.fillStyle = "#5d4023";
  ctx.beginPath(); ctx.ellipse(-2 + swing, -2, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(8 - swing, -2, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
  // Cloak body with a belt, satchel and flowing scarf.
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-17, -34); ctx.quadraticCurveTo(-20, -74, -9, -84);
  ctx.lineTo(13, -84); ctx.quadraticCurveTo(21, -66, 18, -34);
  ctx.quadraticCurveTo(0, -26, -17, -34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade(coat, -30);
  ctx.beginPath(); ctx.moveTo(6, -84); ctx.lineTo(13, -84); ctx.quadraticCurveTo(21, -66, 18, -34); ctx.quadraticCurveTo(11, -30, 6, -32); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6e4a2c"; ctx.fillRect(-16, -48, 33, 8);
  ctx.fillStyle = "#ffcf4d"; ctx.fillRect(-3, -48, 9, 8);
  ctx.fillStyle = "#a37c50"; ctx.beginPath(); ctx.roundRect(-24, -62, 15, 20, 4); ctx.fill();
  ctx.fillStyle = "#e2603f";
  ctx.beginPath();
  ctx.moveTo(-8, -86); ctx.quadraticCurveTo(-34 - swing * 0.7, -80 + Math.sin(walk * 1.4) * 5, -42 - swing, -64);
  ctx.quadraticCurveTo(-24, -66, -10, -74); ctx.closePath(); ctx.fill();
  // Arms: one swings, one holds the lantern out front.
  ctx.strokeStyle = shade(coat, -16); ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-12, -76); ctx.lineTo(-20 - swing * 0.8, -50); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(13, -76); ctx.lineTo(28, -60); ctx.stroke();
  ctx.fillStyle = "#f2c49b"; ctx.beginPath(); ctx.arc(29, -59, 6, 0, Math.PI * 2); ctx.fill();
  if (lantern) {
    glowDot(ctx, 38, -44, 58);
    ctx.strokeStyle = "#3c4654"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(29, -59); ctx.lineTo(38, -58); ctx.stroke();
    ctx.fillStyle = "#2e3642"; ctx.fillRect(29, -58, 18, 26);
    ctx.fillStyle = "#ffd166"; ctx.fillRect(32, -55, 12, 20);
    ctx.fillStyle = "#fff3b0"; ctx.beginPath(); ctx.arc(38, -45, 4.6, 0, Math.PI * 2); ctx.fill();
  }
  // Head, hair and a pointed travelling hat.
  ctx.fillStyle = "#f2c49b"; ctx.beginPath(); ctx.arc(2, -96, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5d3a22";
  ctx.beginPath(); ctx.arc(-3, -102, 13, Math.PI * 0.7, Math.PI * 1.75); ctx.fill();
  ctx.fillRect(-15, -104, 8, 24);
  ctx.fillStyle = "#2b2118"; ctx.beginPath(); ctx.arc(9, -96, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#b06a45"; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(8, -89, 5, 0.15, Math.PI * 0.62); ctx.stroke();
  ctx.fillStyle = hat;
  ctx.beginPath(); ctx.ellipse(0, -108, 23, 6.5, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-14, -109); ctx.quadraticCurveTo(-6, -140, 12, -146);
  ctx.quadraticCurveTo(8, -126, 15, -109); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffcf4d"; ctx.fillRect(-14, -114, 29, 6);
  ctx.restore();
  if (name) labelPill(ctx, x, y - 138 * scale, name, "#ffffff", "rgba(24,32,44,0.72)", 14);
}

// Horse and lantern cart — the vehicle that crosses the vale at triple speed.
export function drawCart(ctx, x, y, opts) {
  const { face = 1, speed = 0, time = 0, driver = false } = opts;
  shadow(ctx, x, y + 6, 118, 30);
  ctx.save(); ctx.translate(x, y); ctx.scale(face, 1);
  const gallop = speed > 0.4 ? Math.sin(time * 11) : 0;
  const bounce = speed > 0.4 ? Math.abs(Math.sin(time * 11)) * 4 : 0;
  ctx.translate(0, -bounce);
  // Shafts and harness.
  ctx.strokeStyle = "#6e5133"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(18, -46); ctx.lineTo(74, -52); ctx.moveTo(18, -34); ctx.lineTo(74, -42); ctx.stroke();
  // Horse: chestnut body, dark mane, animated legs and tail.
  ctx.strokeStyle = "#7a4a2a"; ctx.lineWidth = 10;
  const legSwing = gallop * 20;
  for (const [lx, ph] of [[84, 0], [98, Math.PI], [142, Math.PI], [156, 0]]) {
    ctx.beginPath(); ctx.moveTo(lx, -48); ctx.lineTo(lx + Math.sin(time * 11 + ph) * (speed > 0.4 ? 17 : 0), -2); ctx.stroke();
  }
  ctx.strokeStyle = "#3a2a1c"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(66, -82); ctx.quadraticCurveTo(44, -66 + gallop * 6, 50, -34 + gallop * 8); ctx.stroke();
  ctx.fillStyle = "#96603a";
  ctx.beginPath(); ctx.ellipse(116, -72, 56, 27, -0.05, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#a87044"; ctx.beginPath(); ctx.ellipse(112, -80, 44, 19, -0.05, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#96603a"; ctx.lineWidth = 25;
  ctx.beginPath(); ctx.moveTo(158, -84); ctx.lineTo(192, -118); ctx.stroke();
  ctx.fillStyle = "#96603a";
  ctx.beginPath(); ctx.ellipse(206, -120, 25, 14, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7a4a2a"; ctx.beginPath(); ctx.ellipse(224, -108, 11, 8, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3a2a1c";
  ctx.beginPath(); ctx.moveTo(150, -102); ctx.quadraticCurveTo(176, -140, 198, -136);
  ctx.quadraticCurveTo(178, -118, 168, -92); ctx.closePath(); ctx.fill();
  for (const dx of [184, 196]) { ctx.beginPath(); ctx.moveTo(dx, -132); ctx.lineTo(dx + 5, -150); ctx.lineTo(dx + 11, -131); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = "#1c1410"; ctx.beginPath(); ctx.arc(202, -124, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#c9402e"; ctx.fillRect(96, -102, 42, 15); // saddle blanket
  ctx.fillStyle = "#ffd166"; ctx.fillRect(96, -90, 42, 5);
  ctx.strokeStyle = "#5d4023"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(196, -112); ctx.quadraticCurveTo(120, -104, 34, -92); ctx.stroke(); // reins
  // Cart bed with striped canopy, crates and lantern posts.
  ctx.fillStyle = "#8a6844"; ctx.beginPath(); ctx.roundRect(-104, -76, 128, 48, 8); ctx.fill();
  ctx.fillStyle = "#a37c50"; ctx.fillRect(-104, -76, 128, 13);
  ctx.strokeStyle = "#6e5133"; ctx.lineWidth = 4;
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-104 + i * 26, -63); ctx.lineTo(-104 + i * 26, -30); ctx.stroke(); }
  ctx.fillStyle = "#b0834f"; ctx.fillRect(-96, -104, 38, 30);
  ctx.strokeStyle = "#7d5a33"; ctx.strokeRect(-96, -104, 38, 30);
  ctx.fillStyle = "#7fae3f"; ctx.beginPath(); ctx.arc(-42, -84, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e2603f"; ctx.beginPath(); ctx.arc(-20, -80, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#6e5133"; ctx.lineWidth = 6;
  for (const dx of [-100, 16]) { ctx.beginPath(); ctx.moveTo(dx, -72); ctx.lineTo(dx, -138); ctx.stroke(); }
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? "#fff6e3" : "#1f7a7d";
    const ax = -112 + i * 24;
    ctx.beginPath(); ctx.moveTo(ax, -136); ctx.quadraticCurveTo(ax + 12, -158, ax + 24, -136);
    ctx.arc(ax + 12, -136, 12, 0, Math.PI); ctx.closePath(); ctx.fill();
  }
  for (const dx of [-104, 20]) {
    glowDot(ctx, dx, -116, 44);
    ctx.fillStyle = "#2e3642"; ctx.fillRect(dx - 8, -128, 16, 23);
    ctx.fillStyle = "#ffd166"; ctx.fillRect(dx - 5, -125, 10, 17);
  }
  // Big spoked wheels, turning with speed.
  for (const wx of [-72, 2]) {
    ctx.save(); ctx.translate(wx, -26); ctx.rotate(time * speed * 1.7);
    ctx.strokeStyle = "#5d4023"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 25, Math.sin(a) * 25); ctx.stroke(); }
    ctx.fillStyle = "#ffcf4d"; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  if (driver) drawCharacter(ctx, x + face * 6, y - 62, { face, walk: time * 2, moving: false, scale: 0.92 });
}

// The harbor boat: striped sail, lantern stern, gentle bob on the swell.
export function drawBoat(ctx, x, y, opts) {
  const { face = 1, time = 0, driver = false } = opts;
  const bob = Math.sin(time * 1.7) * 4;
  ctx.fillStyle = "rgba(16,52,80,0.4)";
  ctx.beginPath(); ctx.ellipse(x, y + 16, 104, 19, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 3;
  for (const r of [112, 132]) { ctx.beginPath(); ctx.ellipse(x, y + 17, r + Math.sin(time * 2) * 5, r * 0.16, 0, 0.15, Math.PI - 0.15); ctx.stroke(); }
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(face, 1); ctx.rotate(Math.sin(time * 1.7) * 0.02);
  ctx.strokeStyle = "#6e5133"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(6, -34); ctx.lineTo(6, -168); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? "#fff6e3" : "#e2603f";
    ctx.beginPath();
    ctx.moveTo(10, -164 + i * 30);
    ctx.quadraticCurveTo(74, -148 + i * 30, 66, -122 + i * 30);
    ctx.lineTo(10, -134 + i * 30); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#2e9db5";
  ctx.beginPath(); ctx.moveTo(2, -150); ctx.lineTo(-52, -52); ctx.lineTo(2, -44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a4a2c";
  ctx.beginPath(); ctx.moveTo(-96, -44); ctx.lineTo(102, -44); ctx.quadraticCurveTo(78, 2, 30, 8);
  ctx.lineTo(-52, 8); ctx.quadraticCurveTo(-88, -6, -96, -44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#b06a3a"; ctx.fillRect(-96, -52, 198, 13);
  ctx.fillStyle = "#ffd166"; ctx.fillRect(-96, -40, 198, 5);
  for (const dx of [-58, -18, 24, 62]) { ctx.fillStyle = "#dff3ff"; ctx.beginPath(); ctx.arc(dx, -22, 8, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#5d4023"; ctx.lineWidth = 3; ctx.stroke(); }
  glowDot(ctx, -92, -74, 48);
  ctx.fillStyle = "#2e3642"; ctx.fillRect(-100, -88, 16, 24);
  ctx.fillStyle = "#ffd166"; ctx.fillRect(-97, -85, 10, 18);
  ctx.fillStyle = "#e2603f";
  ctx.beginPath(); ctx.moveTo(6, -168); ctx.lineTo(40 + Math.sin(time * 5) * 4, -160); ctx.lineTo(6, -152); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (driver) drawCharacter(ctx, x - face * 34, y - 34 + bob, { face, walk: time * 2, moving: false, scale: 0.92 });
}

export function drawShard(ctx, x, y, time, seed) {
  const bob = Math.sin(time * 2.6 + seed * 9) * 6;
  glowDot(ctx, x, y - 34 + bob, 42);
  ctx.save(); ctx.translate(x, y - 34 + bob); ctx.rotate(Math.sin(time * 1.8 + seed) * 0.25);
  ctx.fillStyle = "#ffcf4d"; ctx.strokeStyle = "#8a5a12"; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -20); ctx.lineTo(11, 0); ctx.lineTo(0, 20); ctx.lineTo(-11, 0); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fff3c4"; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(11, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
  shadow(ctx, x, y, 15, 6);
}

export function drawBirds(ctx, w, time, mode) {
  ctx.strokeStyle = mode === "night" ? "rgba(200,215,255,0.7)" : "rgba(40,60,80,0.75)";
  ctx.lineWidth = 2.6; ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const x = ((time * (26 + i * 4) + i * 197) % (w + 160)) - 80;
    const y = 52 + (i % 4) * 22 + Math.sin(time * 1.4 + i * 2) * 7;
    const flap = Math.sin(time * 7 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 13, y + flap); ctx.quadraticCurveTo(x - 4, y - 5, x, y);
    ctx.quadraticCurveTo(x + 4, y - 5, x + 13, y + flap);
    ctx.stroke();
  }
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}
