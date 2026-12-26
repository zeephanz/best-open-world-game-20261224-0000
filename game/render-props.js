// render-props.js — towns and their buildings, landmarks, the train,
// horse cart and flatboat, townsfolk, wildlife and the courier hero.

import { TOWNS, LANDMARKS, PEOPLE, townById, seededRandom } from "./world-data.js";
import { VIEW } from "./render-terrain.js";

const ROOFS = ["#a03d2d", "#c96f3b", "#7a4a7e", "#3e7d86", "#d9a441", "#8a5a33"];
const WALLS = ["#f2dfc2", "#e8cfa8", "#f6ead2", "#e3b98a", "#efe0c8"];

export const BUILDINGS = (() => {
  const out = [];
  for (const t of TOWNS) {
    const rnd = seededRandom(t.x * 31 + t.y);
    const n = t.kind === "market" || t.kind === "salt" ? 15 : 11;
    for (let i = 0; i < n; i++) {
      const ang = rnd() * 6.28, rad = 70 + rnd() * 190;
      out.push({
        x: t.x + Math.cos(ang) * rad, y: t.y + Math.sin(ang) * rad * 0.72,
        w: 52 + rnd() * 46, h: 40 + rnd() * 52,
        wall: WALLS[(rnd() * WALLS.length) | 0],
        roof: ROOFS[(rnd() * ROOFS.length) | 0],
        awning: rnd() < 0.45, chimney: rnd() < 0.4,
      });
    }
  }
  return out;
})();

function onScreen(x, y, m = 180) {
  return x > -m && x < VIEW.w + m && y > -m && y < VIEW.h + m;
}

export function drawBuilding(ctx, b, cam, night) {
  const x = b.x - cam.x, y = b.y - cam.y;
  if (!onScreen(x, y)) return;
  const w = b.w, h = b.h, lift = 16;
  ctx.fillStyle = "rgba(90,50,30,0.28)";
  ctx.beginPath(); ctx.ellipse(x, y + 6, w * 0.62, 12, 0, 0, 6.29); ctx.fill();
  // side wall then front wall, oblique roofs
  ctx.fillStyle = shade(b.wall, -28);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y - h); ctx.lineTo(x + w / 2 + lift, y - h - lift);
  ctx.lineTo(x + w / 2 + lift, y - lift); ctx.lineTo(x + w / 2, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = b.wall;
  ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = shade(b.roof, -24);
  ctx.beginPath();
  ctx.moveTo(x + w / 2 + 4, y - h); ctx.lineTo(x + w / 2 + lift + 4, y - h - lift);
  ctx.lineTo(x - w / 2 + lift - 4, y - h - lift); ctx.lineTo(x - w / 2 - 4, y - h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = b.roof;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 6, y - h); ctx.lineTo(x, y - h - 24);
  ctx.lineTo(x + w / 2 + 6, y - h); ctx.closePath(); ctx.fill();
  if (b.chimney) {
    ctx.fillStyle = "#8a5a44";
    ctx.fillRect(x + w * 0.24, y - h - 30, 9, 20);
  }
  // door and lit windows
  ctx.fillStyle = "#5a3a28";
  ctx.fillRect(x - 8, y - 26, 16, 26);
  ctx.fillStyle = night ? "#ffd977" : "#7fb6c4";
  ctx.fillRect(x - w / 2 + 9, y - h + 14, 13, 15);
  ctx.fillRect(x + w / 2 - 22, y - h + 14, 13, 15);
  if (b.awning) {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? "#f6ead2" : b.roof;
      ctx.beginPath();
      ctx.moveTo(x - w / 2 + i * w / 5, y - 34);
      ctx.lineTo(x - w / 2 + (i + 1) * w / 5, y - 34);
      ctx.lineTo(x - w / 2 + (i + 1) * w / 5 - 4, y - 22);
      ctx.lineTo(x - w / 2 + i * w / 5 - 4, y - 22);
      ctx.closePath(); ctx.fill();
    }
  }
}

export function shade(hex, amt) {
  const p = [1, 3, 5].map(i => Math.max(0, Math.min(255, parseInt(hex.slice(i, i + 2), 16) + amt)));
  return `rgb(${p.join(",")})`;
}

export function drawTownLabels(ctx, cam) {
  ctx.textAlign = "center";
  for (const t of TOWNS) {
    const x = t.x - cam.x, y = t.y - cam.y - 150;
    if (!onScreen(x, y, 260)) continue;
    ctx.font = "700 25px Georgia, serif";
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(46,26,18,0.85)";
    ctx.strokeText(t.name, x, y);
    ctx.fillStyle = "#fff6e0";
    ctx.fillText(t.name, x, y);
    ctx.fillStyle = t.hue;
    ctx.beginPath(); ctx.arc(x, y + 14, 5, 0, 6.29); ctx.fill();
  }
}

export function drawLandmark(ctx, lm, cam, tick, night) {
  const x = lm.x - cam.x, y = lm.y - cam.y;
  if (!onScreen(x, y, 240)) return;
  ctx.save(); ctx.translate(x, y);
  if (lm.icon === "tower") {
    ctx.fillStyle = "#e8cfa8"; ctx.fillRect(-17, -128, 34, 128);
    ctx.fillStyle = "#a03d2d";
    ctx.beginPath(); ctx.moveTo(-24, -128); ctx.lineTo(0, -168); ctx.lineTo(24, -128); ctx.fill();
    ctx.fillStyle = night ? "#ffd977" : "#5a3a28";
    ctx.beginPath(); ctx.arc(0, -104, 11, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#f6ead2"; ctx.beginPath(); ctx.arc(0, -104, 7, 0, 6.29); ctx.fill();
  } else if (lm.icon === "windmill") {
    ctx.fillStyle = "#8a5a33";
    ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-6, -104); ctx.lineTo(6, -104); ctx.lineTo(16, 0); ctx.fill();
    ctx.strokeStyle = "#f2dfc2"; ctx.lineWidth = 6;
    for (let i = 0; i < 4; i++) {
      const a = tick * 0.7 + i * Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(0, -108);
      ctx.lineTo(Math.cos(a) * 52, -108 + Math.sin(a) * 52); ctx.stroke();
    }
  } else if (lm.icon === "chapel") {
    ctx.fillStyle = "#faf3e3"; ctx.fillRect(-42, -66, 84, 66);
    ctx.fillStyle = "#c96f3b";
    ctx.beginPath(); ctx.moveTo(-50, -66); ctx.lineTo(0, -98); ctx.lineTo(50, -66); ctx.fill();
    ctx.fillRect(-4, -128, 8, 34); ctx.fillRect(-13, -118, 26, 7);
    ctx.fillStyle = night ? "#ffd977" : "#7fb6c4";
    ctx.beginPath(); ctx.arc(0, -44, 12, 0, 6.29); ctx.fill();
  } else if (lm.icon === "dome") {
    ctx.fillStyle = "#e8cfa8"; ctx.fillRect(-46, -58, 92, 58);
    ctx.fillStyle = "#b08a3e";
    ctx.beginPath(); ctx.arc(0, -58, 46, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = "#5a3a28"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(8, -86); ctx.lineTo(62, -128); ctx.stroke();
  } else if (lm.icon === "arch") {
    ctx.strokeStyle = "#c2512f"; ctx.lineWidth = 30;
    ctx.beginPath(); ctx.arc(0, 6, 78, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = "rgba(246,234,210,0.55)"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, 6, 78, Math.PI, 0); ctx.stroke();
  } else if (lm.icon === "pyramid") {
    ctx.fillStyle = "#f6efdc";
    ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(0, -96); ctx.lineTo(70, 0); ctx.fill();
    ctx.fillStyle = "#e0d2b2";
    ctx.beginPath(); ctx.moveTo(0, -96); ctx.lineTo(70, 0); ctx.lineTo(0, 0); ctx.fill();
  } else if (lm.icon === "eagle") {
    ctx.fillStyle = "#a03d2d";
    ctx.beginPath(); ctx.moveTo(-58, 0); ctx.lineTo(-30, -92); ctx.lineTo(34, -92); ctx.lineTo(58, 0); ctx.fill();
    ctx.fillStyle = "#5a3a28";
    ctx.beginPath(); ctx.ellipse(0, -102, 30, 11, 0, 0, 6.29); ctx.fill();
    const flap = Math.sin(tick * 3.2) * 10;
    ctx.strokeStyle = "#3a2a22"; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-52, -128 + flap); ctx.quadraticCurveTo(0, -142, 52, -128 + flap);
    ctx.stroke();
  } else if (lm.icon === "stairs") {
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = i % 2 ? "#8fae72" : "#7d9b57";
      ctx.fillRect(-80 + i * 12, -i * 17 - 14, 160 - i * 24, 15);
    }
  }
  ctx.restore();
}

export function drawScatter(ctx, scatter, cam) {
  for (const s of scatter.shrubs) {
    const x = s.x - cam.x, y = s.y - cam.y;
    if (!onScreen(x, y, 60)) continue;
    ctx.fillStyle = "#7d9b57";
    ctx.beginPath(); ctx.ellipse(x, y, 17 * s.s, 10 * s.s, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#93b06a";
    ctx.beginPath(); ctx.ellipse(x - 6 * s.s, y - 6 * s.s, 11 * s.s, 7 * s.s, 0, 0, 6.29); ctx.fill();
  }
  for (const r of scatter.rocks) {
    const x = r.x - cam.x, y = r.y - cam.y;
    if (!onScreen(x, y, 80)) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(r.a);
    ctx.fillStyle = "#b5522f";
    ctx.beginPath();
    ctx.moveTo(-20 * r.s, 8 * r.s); ctx.lineTo(-9 * r.s, -15 * r.s);
    ctx.lineTo(13 * r.s, -19 * r.s); ctx.lineTo(22 * r.s, 7 * r.s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(246,234,210,0.4)";
    ctx.beginPath();
    ctx.moveTo(-9 * r.s, -15 * r.s); ctx.lineTo(13 * r.s, -19 * r.s);
    ctx.lineTo(6 * r.s, -4 * r.s); ctx.lineTo(-4 * r.s, -3 * r.s);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  for (const c of scatter.cacti) {
    const x = c.x - cam.x, y = c.y - cam.y;
    if (!onScreen(x, y, 70)) continue;
    ctx.strokeStyle = "#4e7d4a"; ctx.lineCap = "round";
    ctx.lineWidth = 13 * c.s;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 52 * c.s); ctx.stroke();
    ctx.lineWidth = 9 * c.s;
    ctx.beginPath();
    ctx.moveTo(x, y - 30 * c.s); ctx.lineTo(x - 19 * c.s, y - 30 * c.s);
    ctx.lineTo(x - 19 * c.s, y - 46 * c.s);
    ctx.moveTo(x, y - 38 * c.s); ctx.lineTo(x + 19 * c.s, y - 38 * c.s);
    ctx.lineTo(x + 19 * c.s, y - 56 * c.s);
    ctx.stroke();
    ctx.fillStyle = "#e76f8a";
    ctx.beginPath(); ctx.arc(x, y - 56 * c.s, 5 * c.s, 0, 6.29); ctx.fill();
  }
}

export function drawStamps(ctx, scatter, cam, tick) {
  for (const s of scatter.stamps) {
    if (s.taken) continue;
    const x = s.x - cam.x, y = s.y - cam.y + Math.sin(tick * 3 + s.x) * 4;
    if (!onScreen(x, y, 50)) continue;
    ctx.fillStyle = "#ffd977";
    ctx.strokeStyle = "#8a5a1e"; ctx.lineWidth = 2;
    star(ctx, x, y, 13, 6, tick * 1.4);
    ctx.fill(); ctx.stroke();
  }
}

export function star(ctx, x, y, r1, r2, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? r2 : r1, a = rot + i * Math.PI / 5 - Math.PI / 2;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function drawPerson(ctx, x, y, color, tick, hero = false, facing = 1) {
  const bob = Math.sin(tick * 9) * 2.2;
  ctx.fillStyle = "rgba(90,50,30,0.30)";
  ctx.beginPath(); ctx.ellipse(x, y + 4, 17, 6, 0, 0, 6.29); ctx.fill();
  // legs, coat, arms
  ctx.strokeStyle = "#4a3428"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y - 24); ctx.lineTo(x - 8 + bob, y);
  ctx.moveTo(x, y - 24); ctx.lineTo(x + 8 - bob, y);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 22); ctx.lineTo(x - 10, y - 54);
  ctx.lineTo(x + 10, y - 54); ctx.lineTo(x + 13, y - 22);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 48); ctx.lineTo(x - 18, y - 28 + bob);
  ctx.moveTo(x + 10, y - 48); ctx.lineTo(x + 18, y - 28 - bob);
  ctx.stroke();
  if (hero) {
    // mail satchel and scarf
    ctx.fillStyle = "#8a5a33";
    ctx.fillRect(x + 8 * facing, y - 42, 17, 15);
    ctx.fillStyle = "#f6ead2";
    ctx.fillRect(x + 11 * facing, y - 39, 11, 7);
    ctx.strokeStyle = "#e76f51"; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x, y - 56);
    ctx.quadraticCurveTo(x - 22 * facing, y - 50 + Math.sin(tick * 6) * 4,
                         x - 34 * facing, y - 40);
    ctx.stroke();
  }
  // head and wide hat
  ctx.fillStyle = "#e8b48c";
  ctx.beginPath(); ctx.arc(x, y - 63, 10.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = hero ? "#b5522f" : "#6e4a2f";
  ctx.beginPath(); ctx.ellipse(x, y - 70, 19, 6, 0, 0, 6.29); ctx.fill();
  ctx.fillRect(x - 10, y - 82, 20, 13);
  ctx.fillStyle = "#ffd977";
  ctx.fillRect(x - 10, y - 73, 20, 4);
}

export function drawPeople(ctx, cam, tick) {
  for (const p of PEOPLE) {
    const t = townById(p.town);
    const x = t.x + p.dx - cam.x, y = t.y + p.dy - cam.y;
    if (!onScreen(x, y, 90) || y < 205) continue;
    drawPerson(ctx, x, y, p.color, tick + p.dx);
    ctx.font = "600 15px Georgia, serif"; ctx.textAlign = "center";
    ctx.lineWidth = 4; ctx.strokeStyle = "rgba(46,26,18,0.8)";
    ctx.strokeText(p.name, x, y - 94);
    ctx.fillStyle = "#fff6e0"; ctx.fillText(p.name, x, y - 94);
  }
}

export function drawHorseCart(ctx, x, y, tick, moving, facing = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(facing, 1);
  ctx.fillStyle = "rgba(90,50,30,0.30)";
  ctx.beginPath(); ctx.ellipse(4, 8, 78, 13, 0, 0, 6.29); ctx.fill();
  // horse
  const gallop = moving ? Math.sin(tick * 13) * 9 : 0;
  ctx.strokeStyle = "#6e4630"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(38, -34); ctx.lineTo(30 + gallop, -2);
  ctx.moveTo(48, -34); ctx.lineTo(58 - gallop, -2);
  ctx.moveTo(78, -34); ctx.lineTo(70 - gallop, -2);
  ctx.moveTo(88, -34); ctx.lineTo(98 + gallop, -2);
  ctx.stroke();
  ctx.fillStyle = "#8a5a3a";
  ctx.beginPath(); ctx.ellipse(62, -46, 36, 17, -0.06, 0, 6.29); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(88, -58); ctx.lineTo(118, -78); ctx.lineTo(130, -66);
  ctx.lineTo(102, -42); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#4a3428";
  ctx.beginPath();
  ctx.moveTo(90, -62); ctx.lineTo(112, -84); ctx.lineTo(104, -58);
  ctx.lineTo(94, -48); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#4a3428"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(28, -52);
  ctx.quadraticCurveTo(8, -40, 14, -16); ctx.stroke();
  ctx.fillStyle = "#2e2018";
  ctx.beginPath(); ctx.arc(118, -70, 3.4, 0, 6.29); ctx.fill();
  // cart with mail sacks and crates
  ctx.strokeStyle = "#5a3a28"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(30, -40); ctx.lineTo(-34, -34); ctx.stroke();
  ctx.fillStyle = "#a06a3e"; ctx.fillRect(-86, -52, 62, 30);
  ctx.fillStyle = "#8a5a33"; ctx.fillRect(-86, -52, 62, 8);
  ctx.fillStyle = "#e8d9b8";
  ctx.beginPath(); ctx.ellipse(-66, -60, 17, 13, 0.2, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-40, -62, 15, 12, -0.2, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#b5522f"; ctx.fillRect(-58, -82, 26, 20);
  ctx.strokeStyle = "#5a3a28"; ctx.lineWidth = 3;
  ctx.strokeRect(-58, -82, 26, 20);
  for (const wx of [-72, -38]) {
    ctx.strokeStyle = "#4a3428"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(wx, -14, 16, 0, 6.29); ctx.stroke();
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const a = tick * (moving ? 6 : 0) + i * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(wx - Math.cos(a) * 15, -14 - Math.sin(a) * 15);
      ctx.lineTo(wx + Math.cos(a) * 15, -14 + Math.sin(a) * 15);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawFlatboat(ctx, x, y, tick) {
  ctx.save(); ctx.translate(x, y + Math.sin(tick * 2) * 3);
  ctx.fillStyle = "rgba(20,60,70,0.35)";
  ctx.beginPath(); ctx.ellipse(0, 16, 86, 13, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#7a4a30";
  ctx.beginPath();
  ctx.moveTo(-82, 0); ctx.lineTo(82, 0); ctx.lineTo(58, 20); ctx.lineTo(-58, 20);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#a06a3e"; ctx.fillRect(-82, -8, 164, 10);
  ctx.fillStyle = "#f2dfc2"; ctx.fillRect(-30, -44, 62, 38);
  ctx.fillStyle = "#c96f3b";
  ctx.beginPath(); ctx.moveTo(-38, -44); ctx.lineTo(1, -66); ctx.lineTo(40, -44); ctx.fill();
  ctx.fillStyle = "#5a3a28"; ctx.fillRect(48, -58, 7, 52);
  ctx.fillStyle = "#f6ead2";
  ctx.beginPath();
  ctx.moveTo(55, -58); ctx.lineTo(55, -16); ctx.lineTo(88, -16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e76f51";
  ctx.beginPath(); ctx.arc(70, -34, 9, 0, 6.29); ctx.fill();
  ctx.restore();
}

export function drawTrain(ctx, x, y, tick) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = "rgba(90,50,30,0.32)";
  ctx.beginPath(); ctx.ellipse(-60, 10, 230, 15, 0, 0, 6.29); ctx.fill();
  // steam puffs
  for (let i = 0; i < 7; i++) {
    const f = (tick * 0.55 + i / 7) % 1;
    ctx.fillStyle = `rgba(250,246,240,${0.75 * (1 - f)})`;
    ctx.beginPath();
    ctx.arc(96 - f * 120, -104 - f * 62, 11 + f * 26, 0, 6.29);
    ctx.fill();
  }
  // cars
  const carColors = ["#7a4a7e", "#3e7d86", "#c96f3b"];
  carColors.forEach((c, i) => {
    const cx = -118 - i * 118;
    ctx.fillStyle = c; ctx.fillRect(cx - 54, -62, 108, 48);
    ctx.fillStyle = "#4a3428"; ctx.fillRect(cx - 58, -70, 116, 10);
    ctx.fillStyle = "#ffe9a8";
    for (let w = 0; w < 4; w++) ctx.fillRect(cx - 42 + w * 24, -52, 15, 17);
    ctx.fillStyle = "#2e2018";
    ctx.beginPath(); ctx.arc(cx - 34, -8, 13, 0, 6.29); ctx.arc(cx + 34, -8, 13, 0, 6.29); ctx.fill();
  });
  // locomotive
  ctx.fillStyle = "#37414f"; ctx.fillRect(-6, -66, 112, 42);
  ctx.fillStyle = "#a03d2d"; ctx.fillRect(-6, -34, 112, 12);
  ctx.fillStyle = "#2b333f"; ctx.fillRect(-44, -92, 42, 70);
  ctx.fillStyle = "#ffe9a8"; ctx.fillRect(-36, -84, 26, 24);
  ctx.fillStyle = "#22282f"; ctx.fillRect(84, -98, 17, 34);
  ctx.fillStyle = "#b08a3e"; ctx.beginPath(); ctx.arc(58, -72, 12, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#ffe9a8"; ctx.beginPath(); ctx.arc(112, -52, 9, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#2e2018";
  for (const wx of [-28, 22, 66, 96]) {
    ctx.beginPath(); ctx.arc(wx, -10, wx === 22 || wx === 66 ? 17 : 12, 0, 6.29); ctx.fill();
  }
  ctx.strokeStyle = "#d8dde2"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(6, -10); ctx.lineTo(84, -10); ctx.stroke();
  ctx.restore();
}

export function drawStringLights(ctx, cam, tick) {
  const t = townById("saltpan");
  const cx = t.x - cam.x, cy = t.y - cam.y;
  if (!onScreen(cx, cy, 420)) return;
  const rnd = seededRandom(5150);
  for (let s = 0; s < 9; s++) {
    const x1 = cx - 260 + rnd() * 520, y1 = cy - 190 + rnd() * 130;
    const x2 = x1 + 130 + rnd() * 160, y2 = y1 + (rnd() - 0.5) * 60;
    ctx.strokeStyle = "rgba(60,40,30,0.65)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 42, x2, y2);
    ctx.stroke();
    for (let i = 1; i < 9; i++) {
      const f = i / 9;
      const x = x1 + (x2 - x1) * f;
      const y = y1 + (y2 - y1) * f + Math.sin(f * Math.PI) * 38;
      const glow = 0.65 + Math.sin(tick * 4 + i + s) * 0.35;
      ctx.fillStyle = `rgba(255,205,110,${glow})`;
      ctx.beginPath(); ctx.arc(x, y + 7, 5.5, 0, 6.29); ctx.fill();
      ctx.fillStyle = "rgba(255,180,90,0.20)";
      ctx.beginPath(); ctx.arc(x, y + 7, 15, 0, 6.29); ctx.fill();
    }
  }
}

export function drawDustDevils(ctx, cam, tick) {
  for (let i = 0; i < 4; i++) {
    const wx = ((i * 977 + tick * 34) % 4400);
    const wy = 500 + ((i * 613 + Math.sin(tick * 0.3 + i) * 160) % 2100);
    const x = wx - cam.x, y = wy - cam.y;
    if (!onScreen(x, y, 120)) continue;
    ctx.strokeStyle = "rgba(216,178,130,0.55)"; ctx.lineWidth = 5;
    for (let k = 0; k < 5; k++) {
      const yy = y - k * 17, r = 8 + k * 8;
      ctx.beginPath();
      ctx.ellipse(x + Math.sin(tick * 5 + k) * 7, yy, r, r * 0.32, 0, 0, 6.29);
      ctx.stroke();
    }
  }
}

export { LANDMARKS };
