// render-terrain.js — sky, horizon mesas, canyon ground, the Redwater
// river, the gold courier road and the canyon railroad.

import { WORLD, COURIER_ROAD, RIVER, RAILROAD, seededRandom } from "./world-data.js";

export const VIEW = { w: 1280, h: 720 };

export function skyColors(t) {
  // t: 0 dawn, 0.25 noon, 0.5 sunset, 0.75 night
  const stops = [
    [0.00, ["#f7b267", "#f4845f", "#7a4a7e"]],
    [0.25, ["#aee3f5", "#e8f6f9", "#f7d9a0"]],
    [0.50, ["#f4845f", "#e76f51", "#5b3a6e"]],
    [0.75, ["#141b3d", "#26315e", "#3d2c54"]],
    [1.00, ["#f7b267", "#f4845f", "#7a4a7e"]],
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const [a, ca] = stops[i], [b, cb] = stops[i + 1];
    if (t >= a && t <= b) {
      const f = (t - a) / (b - a);
      return ca.map((c, k) => mix(c, cb[k], f));
    }
  }
  return stops[0][1];
}

export function mix(a, b, f) {
  const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, k) => Math.round(v + (pb[k] - v) * f)).join(",")})`;
}

export function drawSkyAndHorizon(ctx, cam, t, tick) {
  const [top, mid, low] = skyColors(t);
  const g = ctx.createLinearGradient(0, 0, 0, 210);
  g.addColorStop(0, top); g.addColorStop(0.62, mid); g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, 215);

  const night = t > 0.58 && t < 0.92;
  if (night) {
    const rnd = seededRandom(99);
    ctx.fillStyle = "rgba(255,255,240,0.9)";
    for (let i = 0; i < 130; i++) {
      const x = rnd() * VIEW.w, y = rnd() * 150;
      ctx.fillRect(x, y, rnd() < 0.12 ? 3 : 2, 2);
    }
    ctx.fillStyle = "#f4ead2";
    ctx.beginPath(); ctx.arc(1080, 62, 30, 0, 6.29); ctx.fill();
    ctx.fillStyle = top;
    ctx.beginPath(); ctx.arc(1064, 54, 26, 0, 6.29); ctx.fill();
  } else {
    const sunX = 180 + t * 1500 % 1100, sunY = 128 - Math.sin(Math.min(t * 2, 1) * Math.PI) * 72;
    const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 130);
    glow.addColorStop(0, "rgba(255,236,170,0.95)");
    glow.addColorStop(0.25, "rgba(255,196,110,0.55)");
    glow.addColorStop(1, "rgba(255,180,90,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
    ctx.fillStyle = "#fff3c4";
    ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, 6.29); ctx.fill();
  }

  // clouds drifting over the horizon
  ctx.fillStyle = night ? "rgba(40,48,92,0.75)" : "rgba(255,248,238,0.85)";
  for (let i = 0; i < 7; i++) {
    const x = ((i * 263 + tick * (4 + i)) % (VIEW.w + 320)) - 160;
    const y = 34 + (i % 3) * 30;
    blob(ctx, x, y, 54 + (i % 4) * 13);
  }

  // three parallax mesa ranges, strata-striped
  mesaRange(ctx, cam.x * 0.08, 196, 58, night ? "#2c2a52" : "#9a5a6e", 11);
  mesaRange(ctx, cam.x * 0.16, 210, 76, night ? "#3a2c4e" : "#b5522f", 23);
  mesaRange(ctx, cam.x * 0.30, 226, 92, night ? "#4a2f42" : "#8a3b24", 37);

  // birds riding the canyon thermals
  ctx.strokeStyle = night ? "rgba(200,205,255,0.6)" : "rgba(60,40,50,0.75)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const x = (i * 211 + tick * 26) % (VIEW.w + 80) - 40;
    const y = 66 + Math.sin(tick * 0.9 + i * 1.7) * 14 + i * 9;
    const flap = Math.sin(tick * 7 + i * 2.1) * 5;
    ctx.beginPath();
    ctx.moveTo(x - 11, y + flap); ctx.quadraticCurveTo(x, y - 5, x + 1, y);
    ctx.quadraticCurveTo(x + 3, y - 5, x + 13, y + flap);
    ctx.stroke();
  }
}

function blob(ctx, x, y, r) {
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.34, 0, 0, 6.29);
  ctx.ellipse(x - r * 0.5, y + 5, r * 0.62, r * 0.26, 0, 0, 6.29);
  ctx.ellipse(x + r * 0.52, y + 6, r * 0.66, r * 0.27, 0, 0, 6.29);
  ctx.fill();
}

function mesaRange(ctx, offset, baseY, height, color, seed) {
  const rnd = seededRandom(seed);
  const mesas = [];
  let x = -140;
  while (x < WORLD.w / 3) {
    const w = 150 + rnd() * 260, h = height * (0.55 + rnd() * 0.65);
    mesas.push({ x, w, h });
    x += w + 70 + rnd() * 190;
  }
  ctx.fillStyle = color;
  for (const m of mesas) {
    const sx = m.x - (offset % (WORLD.w / 3));
    for (const ox of [sx, sx + WORLD.w / 3]) {
      if (ox + m.w < -40 || ox > VIEW.w + 40) continue;
      ctx.beginPath();
      ctx.moveTo(ox, baseY);
      ctx.lineTo(ox + m.w * 0.16, baseY - m.h);
      ctx.lineTo(ox + m.w * 0.82, baseY - m.h);
      ctx.lineTo(ox + m.w, baseY);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,220,180,0.20)";
      ctx.fillRect(ox + m.w * 0.16, baseY - m.h, m.w * 0.66, 5);
      ctx.fillStyle = "rgba(0,0,0,0.16)";
      ctx.fillRect(ox + m.w * 0.10, baseY - m.h * 0.55, m.w * 0.80, 4);
      ctx.fillRect(ox + m.w * 0.06, baseY - m.h * 0.28, m.w * 0.88, 4);
      ctx.fillStyle = color;
    }
  }
}

const PATCHES = (() => {
  const rnd = seededRandom(4242);
  const kinds = ["#e8c48f", "#dfae74", "#d99a63", "#c98a5a", "#a8b078", "#f0e2c4"];
  const out = [];
  for (let i = 0; i < 240; i++) {
    out.push({ x: rnd() * WORLD.w, y: rnd() * WORLD.h,
               rx: 90 + rnd() * 220, ry: 50 + rnd() * 110,
               c: kinds[(rnd() * kinds.length) | 0] });
  }
  // the white saltpan around Saltpan Market and Dustfall
  out.push({ x: 3650, y: 2150, rx: 620, ry: 420, c: "#f6efdc" });
  out.push({ x: 4050, y: 2620, rx: 480, ry: 330, c: "#f1e7d2" });
  out.push({ x: 1150, y: 1450, rx: 430, ry: 300, c: "#9db877" });
  out.push({ x: 2250, y: 1050, rx: 400, ry: 280, c: "#8fae72" });
  return out;
})();

export function drawGround(ctx, cam, t) {
  const night = t > 0.58 && t < 0.92;
  ctx.fillStyle = night ? "#6e4a3a" : "#e2b47e";
  ctx.fillRect(0, 178, VIEW.w, VIEW.h - 178);
  for (const p of PATCHES) {
    const x = p.x - cam.x, y = p.y - cam.y;
    if (x + p.rx < 0 || x - p.rx > VIEW.w || y + p.ry < 0 || y - p.ry > VIEW.h) continue;
    ctx.fillStyle = p.c;
    ctx.globalAlpha = night ? 0.35 : 0.5;
    ctx.beginPath(); ctx.ellipse(x, y, p.rx, p.ry, 0, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function strokePath(ctx, cam, pts, width, style, dash) {
  ctx.strokeStyle = style;
  ctx.lineWidth = width;
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.setLineDash(dash || []);
  ctx.beginPath();
  pts.forEach(([x, y], i) => {
    const sx = x - cam.x, sy = y - cam.y;
    if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  });
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawRiver(ctx, cam, tick) {
  strokePath(ctx, cam, RIVER, 148, "#c99a63");
  strokePath(ctx, cam, RIVER, 126, "#2e7f8c");
  strokePath(ctx, cam, RIVER, 96, "#3fa3ad");
  strokePath(ctx, cam, RIVER, 40, "rgba(160,230,230,0.35)");
  // moving current sparkles
  ctx.fillStyle = "rgba(230,255,255,0.65)";
  const rnd = seededRandom(7);
  for (let i = 0; i < 90; i++) {
    const seg = (rnd() * (RIVER.length - 1)) | 0;
    const f = (rnd() + tick * 0.02) % 1;
    const x = RIVER[seg][0] + (RIVER[seg + 1][0] - RIVER[seg][0]) * f - cam.x + (rnd() - 0.5) * 70;
    const y = RIVER[seg][1] + (RIVER[seg + 1][1] - RIVER[seg][1]) * f - cam.y + (rnd() - 0.5) * 70;
    if (x < -20 || x > VIEW.w + 20 || y < -20 || y > VIEW.h + 20) continue;
    ctx.fillRect(x, y, 14 + rnd() * 18, 2.5);
  }
}

export function drawRoads(ctx, cam, route) {
  strokePath(ctx, cam, COURIER_ROAD, 34, "#caa06a");
  strokePath(ctx, cam, COURIER_ROAD, 24, "#dcb87e");
  strokePath(ctx, cam, COURIER_ROAD, 3, "rgba(255,244,214,0.8)", [16, 20]);
  if (route && route.length > 1) {
    strokePath(ctx, cam, route, 7, "rgba(255,196,64,0.95)", [2, 14]);
  }
}

export function drawRailroad(ctx, cam) {
  strokePath(ctx, cam, RAILROAD, 20, "#a87c52");
  // sleepers
  ctx.fillStyle = "#6e4a2f";
  for (let i = 0; i < RAILROAD.length - 1; i++) {
    const [ax, ay] = RAILROAD[i], [bx, by] = RAILROAD[i + 1];
    const len = Math.hypot(bx - ax, by - ay), steps = Math.floor(len / 34);
    const ang = Math.atan2(by - ay, bx - ax);
    for (let s = 0; s <= steps; s++) {
      const x = ax + (bx - ax) * s / steps - cam.x;
      const y = ay + (by - ay) * s / steps - cam.y;
      if (x < -30 || x > VIEW.w + 30 || y < -30 || y > VIEW.h + 30) continue;
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      ctx.fillRect(-3, -13, 6, 26); ctx.restore();
    }
  }
  strokePath(ctx, cam, RAILROAD.map(([x, y]) => [x, y - 7]), 3.5, "#d8dde2");
  strokePath(ctx, cam, RAILROAD.map(([x, y]) => [x, y + 7]), 3.5, "#d8dde2");
  // Iron Bridge trestles where the railroad crosses the Redwater
  const bx = 2820 - cam.x, by = 1120 - cam.y;
  if (bx > -260 && bx < VIEW.w + 260 && by > -160 && by < VIEW.h + 160) {
    ctx.strokeStyle = "#5a3a28"; ctx.lineWidth = 7;
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(bx + i * 44 - 20, by + 78);
      ctx.lineTo(bx + i * 44 + 20, by + 6);
      ctx.moveTo(bx + i * 44 + 20, by + 78);
      ctx.lineTo(bx + i * 44 - 20, by + 6);
      ctx.stroke();
    }
    ctx.fillStyle = "#7a4a30";
    ctx.fillRect(bx - 215, by - 4, 430, 10);
  }
}

export function riverDistance(x, y) {
  let best = 1e18;
  for (let i = 0; i < RIVER.length - 1; i++) {
    const [ax, ay] = RIVER[i], [bx, by] = RIVER[i + 1];
    const dx = bx - ax, dy = by - ay;
    const f = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    const d = Math.hypot(x - (ax + dx * f), y - (ay + dy * f));
    if (d < best) best = d;
  }
  return best;
}
