// Lantern Vale: the authored world — biomes, roads, landmarks, quest, people.
// Everything is placed in world units; the renderer projects them obliquely.
export const WORLD = { w: 3800, h: 2800, name: "Lantern Vale" };

// Deterministic random so every visit (and every screenshot) sees the same vale.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// The river bends down the east side; Stonebridge crosses it on the Dawn Road.
export function riverCenterX(y) {
  return 2380 + Math.sin(y / 520) * 150 + Math.sin(y / 211) * 45;
}
export function isWater(x, y) {
  if (x < 470 + Math.sin(y / 430) * 55) return true; // the western sea
  const onBridge = Math.abs(y - 1450) < 78 && x > 2050 && x < 2720;
  return Math.abs(x - riverCenterX(y)) < 92 && !onBridge;
}

export const LANDMARKS = [
  { id: "harbor", x: 640, y: 1500, name: "Lantern Harbor", kind: "harbor", icon: "⚓", color: "#2e7fa8" },
  { id: "market", x: 1500, y: 1360, name: "Sunmarket", kind: "market", icon: "☀", color: "#e08a2e" },
  { id: "tower", x: 1900, y: 1120, name: "Clocktower Row", kind: "tower", icon: "♜", color: "#7a5fb0" },
  { id: "pinewatch", x: 980, y: 500, name: "Pinewatch Camp", kind: "camp", icon: "♣", color: "#2f7d4f" },
  { id: "mill", x: 2080, y: 800, name: "Ember Windmill", kind: "mill", icon: "✿", color: "#c65b39" },
  { id: "bridge", x: 2400, y: 1450, name: "Stonebridge", kind: "bridge", icon: "⌒", color: "#5b7d99" },
  { id: "station", x: 3050, y: 1450, name: "Kite Station", kind: "station", icon: "✈", color: "#b04a6e" },
  { id: "observatory", x: 3300, y: 620, name: "Amber Observatory", kind: "observatory", icon: "★", color: "#d9a441" },
  { id: "farm", x: 1220, y: 2260, name: "Sunflower Farm", kind: "farm", icon: "❀", color: "#7fae3f" },
  { id: "shrine", x: 3320, y: 2200, name: "Mistfall Shrine", kind: "shrine", icon: "♨", color: "#4fa3a5" },
];

// Roads as waypoint chains. The Dawn Road is the quest route, west to east.
export const ROADS = [
  { name: "Dawn Road", width: 92, pts: [[560, 1500], [950, 1470], [1500, 1420], [1980, 1450], [2400, 1450], [2750, 1450], [3050, 1450], [3300, 1180], [3300, 760]] },
  { name: "Tower Lane", width: 70, pts: [[1500, 1420], [1680, 1260], [1900, 1140], [2080, 850]] },
  { name: "Pine Trail", width: 58, pts: [[1500, 1360], [1250, 950], [980, 560], [700, 420]] },
  { name: "Farm Track", width: 62, pts: [[1500, 1450], [1380, 1850], [1220, 2220], [900, 2480]] },
  { name: "Shrine Path", width: 58, pts: [[3050, 1500], [3180, 1850], [3320, 2160]] },
  { name: "Harbor Walk", width: 64, pts: [[640, 1500], [700, 1150], [820, 820], [980, 560]] },
];

export const QUEST = {
  title: "Light the Dawn Road",
  giver: "Mira the Lamplighter",
  steps: [
    { landmark: "harbor", label: "Take the Dawn Lantern at the Harbor", x: 700, y: 1460 },
    { landmark: "market", label: "Carry it through Sunmarket", x: 1500, y: 1400 },
    { landmark: "tower", label: "Ring the bell at Clocktower Row", x: 1900, y: 1170 },
    { landmark: "bridge", label: "Cross Stonebridge by cart", x: 2400, y: 1450 },
    { landmark: "observatory", label: "Light the Observatory beacon", x: 3300, y: 700 },
  ],
  reward: "Reward: 120 coins + the Dawn Cloak",
};

export const NPCS = [
  { name: "Mira", role: "Lamplighter", x: 720, y: 1430, coat: "#e2603f", hat: "#ffd166", line: "The Dawn Lantern wakes every lamp it passes. Carry it east, past the market and the tower, and light the observatory beacon before night settles." },
  { name: "Bram", role: "Market Keeper", x: 1660, y: 1520, coat: "#2e7fa8", hat: "#f4e3c1", line: "Sunmarket sells everything the vale grows. Follow the gold dashes — the Dawn Road never lies about where it leads." },
  { name: "Odette", role: "Bell Keeper", x: 1820, y: 1210, coat: "#7a5fb0", hat: "#2b2340", line: "Ring my bell and every driver on Stonebridge knows a lantern is coming. The cart by the road is yours — press E to ride." },
  { name: "Pell", role: "Ferryman", x: 2260, y: 1635, coat: "#2f7d4f", hat: "#e8dcc0", line: "River's too wide to swim with a lantern. Cart over Stonebridge, or take my boat from the harbor if the sea road calls." },
  { name: "Sable", role: "Star Reader", x: 3220, y: 720, coat: "#31456e", hat: "#d9a441", line: "From the Amber Observatory you can see every lamp you lit, all the way back to the harbor. That is the whole vale, shining." },
  { name: "Junie", role: "Farmer", x: 1300, y: 2180, coat: "#7fae3f", hat: "#f2c14e", line: "Sunflowers turn to follow the lantern glow. Collect the gold shards along the road — they spend like coins at the market." },
];

// Distance helpers keep roads, plazas and the bridge clear of clutter, so
// the route, the towns and the hero always read at a glance.
function distToSegment(x, y, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - (ax + dx * t), y - (ay + dy * t));
}
export function nearRoad(x, y, dist) {
  return ROADS.some((road) => road.pts.some((pt, i) => i > 0 &&
    distToSegment(x, y, road.pts[i - 1][0], road.pts[i - 1][1], pt[0], pt[1]) < dist));
}
function nearLandmark(x, y, dist) {
  return LANDMARKS.some((l) => Math.hypot(l.x - x, l.y - y) < dist);
}

// Houses ring each town on its north and side streets, never in the plaza
// or across the road, so the town centre stays open and legible.
function townHouses(rand, cx, cy, count, spread, roofs) {
  const out = [];
  for (let tries = 0; out.length < count && tries < count * 30; tries++) {
    const a = rand() * Math.PI * 2, r = 300 + rand() * spread;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.7;
    if (isWater(x, y) || nearRoad(x, y, 140)) continue;
    if (y > cy + 165 && Math.abs(x - cx) < 430) continue; // keep the south foreground open
    if (out.some((h) => Math.hypot(h.x - x, h.y - y) < 150)) continue;
    out.push({ kind: "house", x, y, w: 88 + rand() * 38, h: 62 + rand() * 34, roof: roofs[out.length % roofs.length], wall: ["#f6e7c8", "#f2d8b3", "#e9eef2", "#f7dfd2"][out.length % 4], seed: rand() });
  }
  return out;
}

export function buildProps() {
  const rand = seededRandom(20261225);
  const props = [];
  props.push(...townHouses(rand, 1500, 1300, 13, 270, ["#c65b39", "#e08a2e", "#a84a6e", "#2e7fa8"]));
  props.push(...townHouses(rand, 1900, 1120, 9, 240, ["#7a5fb0", "#5b4a8a", "#c65b39"]));
  props.push(...townHouses(rand, 840, 1260, 7, 220, ["#2e7fa8", "#3f9db5", "#e08a2e"]));
  props.push(...townHouses(rand, 3050, 1330, 7, 230, ["#b04a6e", "#c65b39", "#7a5fb0"]));
  props.push(...townHouses(rand, 1220, 2260, 5, 210, ["#a84a2e", "#7fae3f"]));
  // Market stalls arc around the north of the fountain, awnings striped.
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    props.push({ kind: "stall", x: 1500 + Math.cos(a) * 272, y: 1360 + Math.sin(a) * 178, w: 118, h: 54, roof: ["#e2603f", "#f2c14e", "#2e9db5", "#7fae3f", "#b04a6e"][i % 5], seed: rand() });
  }
  // Trees: pines in the north, round canopy elsewhere, amber in the east
  // hills — always clear of roads and town centres.
  for (let i = 0; i < 760; i++) {
    const x = 520 + rand() * 3200, y = 180 + rand() * 2450;
    if (isWater(x, y) || nearRoad(x, y, 150)) continue;
    const pine = y < 760 || (x < 1300 && y < 1050);
    if (nearLandmark(x, y, pine ? 235 : 335)) continue;
    if (!pine && rand() < 0.42) continue;
    props.push({ kind: pine ? "pine" : "tree", x, y, s: 0.52 + rand() * 0.5, amber: x > 2850, seed: rand() });
  }
  // Lamps line the Dawn Road — they are what the quest lights, one by one.
  for (const road of ROADS) {
    for (let i = 0; i < road.pts.length - 1; i++) {
      const [ax, ay] = road.pts[i], [bx, by] = road.pts[i + 1];
      const steps = Math.floor(Math.hypot(bx - ax, by - ay) / 230);
      for (let k = 0; k <= steps; k++) {
        const t = steps ? k / steps : 0;
        props.push({ kind: "lamp", x: ax + (bx - ax) * t + (k % 2 ? 58 : -58), y: ay + (by - ay) * t + (k % 2 ? -30 : 34), seed: rand() });
      }
    }
  }
  // Rocks, flowers, sunflowers and bushes fill the ground between towns.
  for (let i = 0; i < 260; i++) {
    const x = 540 + rand() * 3150, y = 220 + rand() * 2400;
    if (isWater(x, y) || nearRoad(x, y, 72)) continue;
    const kind = y > 1980 && x < 1750 ? "sunflower" : ["flowers", "rock", "bush", "flowers"][i % 4];
    props.push({ kind, x, y, s: 0.65 + rand() * 0.8, seed: rand() });
  }
  for (let i = 0; i < 40; i++) {
    const town = LANDMARKS[i % 6];
    const x = town.x + (rand() - 0.5) * 560, y = town.y + (rand() - 0.5) * 360;
    if (isWater(x, y) || nearRoad(x, y, 95) || nearLandmark(x, y, 150)) continue;
    props.push({ kind: i % 2 ? "crate" : "barrel", x, y, seed: rand() });
  }
  // Sheep graze the farm meadow; deer keep to the pine edge.
  for (let i = 0; i < 14; i++) props.push({ kind: "sheep", x: 950 + rand() * 700, y: 2050 + rand() * 420, seed: rand() });
  for (let i = 0; i < 9; i++) props.push({ kind: "deer", x: 700 + rand() * 1100, y: 380 + rand() * 520, seed: rand() });
  return props.sort((a, b) => a.y - b.y);
}

// Gold lantern shards wait along the quest route — the collectible trail.
export function buildShards() {
  const out = [];
  const route = ROADS[0].pts;
  for (let i = 0; i < route.length - 1; i++) {
    const [ax, ay] = route[i], [bx, by] = route[i + 1];
    for (let k = 1; k <= 3; k++) {
      const t = k / 4;
      out.push({ x: ax + (bx - ax) * t + Math.sin(i * 7 + k) * 70, y: ay + (by - ay) * t + Math.cos(i * 5 + k) * 46, taken: false });
    }
  }
  return out;
}
