// Terrain of the vale: coast, lake, river, biomes, height shading and scattered nature.
import { clamp, hash2, seededRandom } from './draw-utils.js';
import { HOUSES, LANDMARKS, ROADS } from './world-data.js';

export const coastX = (y) => 600 + Math.sin(y / 640) * 150 + Math.sin(y / 233) * 45;
export const riverX = (y) => 2430 + Math.sin((y - 2080) / 520) * 210; // passes under Threadneedle Bridge

export function lakeAmount(x, y) {
  const dx = (x - 3500) / 540, dy = (y - 1420) / 350;
  return dx * dx + dy * dy;
}

export function isWater(x, y) {
  if (x < coastX(y) - 10) return true;
  if (lakeAmount(x, y) < 0.92) return true;
  if (y > 980 && y < 3550 && Math.abs(x - riverX(y)) < 78) return true;
  return false;
}

export function heightAt(x, y) {
  const peaks = Math.max(0, (x - 2900) / 1900) * Math.max(0, (1050 - y) / 1050);
  const hills = Math.sin(x / 420) * Math.cos(y / 380) * 0.14 + Math.sin((x + y) / 260) * 0.07;
  const cliff = Math.exp(-((x - 3320) ** 2 + (y - 900) ** 2) / (2 * 330 ** 2)) * 0.55;
  return clamp(peaks * 1.15 + hills + cliff, 0, 1.25);
}

const FORESTS = [[1500, 900, 620], [2150, 1250, 520], [1250, 3050, 560], [2700, 3150, 480], [900, 1250, 430]];
const MARSH = [2920, 2620, 520];

export function biomeAt(x, y) {
  if (x < coastX(y) - 70) return 'ocean';
  if (lakeAmount(x, y) < 0.92) return 'lake';
  if (y > 980 && Math.abs(x - riverX(y)) < 78) return 'river';
  if (x < coastX(y) + 95 || lakeAmount(x, y) < 1.12) return 'beach';
  const h = heightAt(x, y);
  if (h > 0.62 || (y < 620 && x > 3100)) return 'snow';
  if (h > 0.42) return 'rock';
  if (x > 3550 && y > 1850) return 'desert';
  if (Math.hypot(x - MARSH[0], y - MARSH[1]) < MARSH[2]) return 'marsh';
  for (const [fx, fy, fr] of FORESTS) if (Math.hypot(x - fx, y - fy) < fr) return 'forest';
  if (Math.hypot(x - 1120, y - 2500) < 330) return 'town';
  return 'meadow';
}

export const BIOME_COLORS = {
  ocean: ['#1e88a8', '#2599ba'], lake: ['#31a5bf', '#3db1c9'], river: ['#31a5bf', '#42b7cf'],
  beach: ['#f0d18c', '#f5dda2'], meadow: ['#71bc52', '#82c95c'], forest: ['#479a55', '#53a65e'],
  town: ['#a9c76c', '#b7d178'], marsh: ['#649f71', '#72ab7c'], desert: ['#efc06f', '#f5cd7e'],
  rock: ['#9d9184', '#aa9e8f'], snow: ['#eef4fb', '#f7fbff'],
};

export function groundColor(x, y) {
  const biome = biomeAt(x, y);
  const [a, b] = BIOME_COLORS[biome];
  const n = hash2(Math.floor(x / 110), Math.floor(y / 110));
  const shade = clamp(heightAt(x, y) * 0.18, 0, 0.2);
  return { biome, a, b, mix: clamp(n * 0.55 + shade, 0, 1) };
}

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

// Tall nature keeps clear of roads, houses and landmarks so routes and buildings stay readable.
function blockedForTree(x, y) {
  for (const lm of LANDMARKS) if (Math.hypot(x - lm.x, y - lm.y) < 215) return true;
  for (const house of HOUSES) if (Math.hypot(x - house.x, y - house.y) < 165) return true;
  if (x > 2180 && x < 2690 && Math.abs(y - 2080) < 130) return true; // bridge
  for (const road of ROADS) {
    for (let i = 1; i < road.length; i++) {
      if (distToSegment(x, y, road[i - 1][0], road[i - 1][1], road[i][0], road[i][1]) < 88) return true;
    }
  }
  return false;
}

// One deterministic scatter of trees, rocks, cacti, reeds and flower drifts for the whole map.
export function makeDecor() {
  const rnd = seededRandom(20261224);
  const items = [];
  const kinds = {
    forest: ['pine', 'oak', 'pine', 'bush', 'flowers', 'grass'],
    meadow: ['flowers', 'grass', 'bush', 'oak', 'flowers', 'grass', 'bush'],
    town: ['flowers', 'grass', 'flowers', 'bush'],
    beach: ['grass', 'palm', 'grass', 'rock', 'flowers'],
    desert: ['cactus', 'rock', 'drybush', 'grass'],
    snow: ['snowpine', 'rock', 'snowpine', 'grass'],
    rock: ['rock', 'pine', 'drybush', 'grass'],
    marsh: ['reed', 'reed', 'bush', 'flowers', 'grass'],
  };
  const tall = new Set(['pine', 'oak', 'palm', 'snowpine', 'cactus']);
  for (let i = 0; i < 1500; i++) {
    const x = 120 + rnd() * 4620, y = 120 + rnd() * 3380;
    const biome = biomeAt(x, y);
    const list = kinds[biome];
    if (!list) continue;
    const kind = list[Math.floor(rnd() * list.length)];
    if (tall.has(kind) && blockedForTree(x, y)) continue;
    if (Math.hypot(x - 1120, y - 2500) < 250 && kind !== 'flowers' && kind !== 'grass') continue;
    items.push({ kind, x, y, s: 0.72 + rnd() * 0.55, seed: rnd() * 100, solid: tall.has(kind) });
  }
  return items;
}
