// world-data.js — the Copper Canyon courier world: towns, landmarks,
// contracts, people and collectibles, all named and placed by hand.

export const WORLD = { w: 4400, h: 3000, name: "Copper Canyon" };

export const TOWNS = [
  { id: "copperwick", name: "Copperwick", x: 620, y: 2050, kind: "market", hue: "#c96f3b",
    blurb: "Copper roofs, a bell tower and the courier guildhall." },
  { id: "juniper", name: "Juniper Flats", x: 1150, y: 1450, kind: "farm", hue: "#7d9b57",
    blurb: "Juniper groves and irrigated melon fields." },
  { id: "solace", name: "Solace Bend", x: 1750, y: 2150, kind: "chapel", hue: "#d9a441",
    blurb: "A white chapel above a bend of the Redwater." },
  { id: "coyote", name: "Coyote Wells", x: 1500, y: 800, kind: "wells", hue: "#b5522f",
    blurb: "Three wells, one windmill, endless coyote song." },
  { id: "ferry", name: "Redwater Ferry", x: 2650, y: 1900, kind: "ferry", hue: "#3e7d86",
    blurb: "Flatboats, rope ferries and river traders." },
  { id: "agave", name: "Agave Heights", x: 2250, y: 1050, kind: "terraces", hue: "#5f8f6a",
    blurb: "Blue agave terraces climbing the canyon wall." },
  { id: "junction", name: "Tumbleweed Junction", x: 3050, y: 1150, kind: "depot", hue: "#8a5a33",
    blurb: "Where the canyon railroad meets the river road." },
  { id: "crown", name: "Canyon Crown", x: 3550, y: 620, kind: "observatory", hue: "#7a4a7e",
    blurb: "A brass observatory on the highest mesa." },
  { id: "saltpan", name: "Saltpan Market", x: 3600, y: 2050, kind: "salt", hue: "#e3d7bd",
    blurb: "White salt flats and a night market of string lights." },
  { id: "eagle", name: "Eagle Roost", x: 3950, y: 1350, kind: "roost", hue: "#a03d2d",
    blurb: "Cliff dwellings under the eagle aeries." },
  { id: "cliffs", name: "Painted Cliffs", x: 950, y: 420, kind: "cliffs", hue: "#c2512f",
    blurb: "Striped cliffs painted by a hundred floods." },
  { id: "dustfall", name: "Dustfall Depot", x: 4050, y: 2550, kind: "depot", hue: "#6e4a2f",
    blurb: "The last depot before the salt sea." },
];

export const LANDMARKS = [
  { name: "Bell Tower of Copperwick", x: 660, y: 1980, icon: "tower" },
  { name: "The Great Windmill", x: 1540, y: 760, icon: "windmill" },
  { name: "Solace Chapel", x: 1780, y: 2080, icon: "chapel" },
  { name: "Iron Bridge", x: 2820, y: 1120, icon: "bridge" },
  { name: "Crown Observatory", x: 3580, y: 580, icon: "dome" },
  { name: "Eagle Aerie", x: 3980, y: 1280, icon: "eagle" },
  { name: "Painted Arch", x: 900, y: 380, icon: "arch" },
  { name: "Salt Pyramid", x: 3680, y: 2150, icon: "pyramid" },
  { name: "Dustfall Water Tower", x: 4080, y: 2480, icon: "tower" },
  { name: "Agave Stair", x: 2280, y: 1010, icon: "stairs" },
];

// The gold courier road: one route that crosses the whole canyon.
export const COURIER_ROAD = [
  [620, 2050], [900, 1780], [1150, 1450], [1400, 1080], [1500, 800],
  [1850, 900], [2250, 1050], [2650, 1120], [3050, 1150], [3350, 900],
  [3550, 620], [3800, 1000], [3950, 1350], [3850, 1750], [3600, 2050],
  [3850, 2350], [4050, 2550],
];

export const RIVER = [
  [2450, -80], [2580, 420], [2500, 820], [2820, 1120], [2700, 1520],
  [2650, 1900], [2850, 2320], [2750, 2680], [2900, 3080],
];

export const RAILROAD = [
  [-80, 1180], [700, 1120], [1500, 1080], [2250, 1100], [2820, 1120],
  [3050, 1150], [3600, 1200], [4200, 1280], [4480, 1300],
];

export const CONTRACTS = [
  { title: "Sealed letters for Juniper Flats", from: "copperwick", to: "juniper",
    reward: 40, cargo: "Sealed letters", giver: "Guildmaster Rosa" },
  { title: "Melon seeds to Coyote Wells", from: "juniper", to: "coyote",
    reward: 55, cargo: "Melon seeds", giver: "Farmer Ilya" },
  { title: "Well rope for Agave Heights", from: "coyote", to: "agave",
    reward: 70, cargo: "Well rope", giver: "Wellkeeper Ana" },
  { title: "Agave honey to the Junction", from: "agave", to: "junction",
    reward: 90, cargo: "Agave honey", giver: "Terrace Keeper Bo" },
  { title: "Star charts for Canyon Crown", from: "junction", to: "crown",
    reward: 130, cargo: "Star charts", giver: "Stationmaster Wen" },
  { title: "Eagle feathers to Saltpan Market", from: "crown", to: "saltpan",
    reward: 160, cargo: "Eagle feathers", giver: "Astronomer Vale" },
  { title: "Salt blocks to Dustfall Depot", from: "saltpan", to: "dustfall",
    reward: 200, cargo: "Salt blocks", giver: "Salt Queen Mira" },
];

export const PEOPLE = [
  { name: "Guildmaster Rosa", town: "copperwick", dx: 60, dy: 30, color: "#b5522f",
    line: "Every letter in Copper Canyon rides with you now. Keep the gold road and mind the river." },
  { name: "Farmer Ilya", town: "juniper", dx: -70, dy: 50, color: "#5f8f6a",
    line: "Melons love juniper shade. Coyote Wells pays double for seeds this week." },
  { name: "Wellkeeper Ana", town: "coyote", dx: 40, dy: 60, color: "#3e7d86",
    line: "Three wells, and the coyotes drink from the fourth nobody dug." },
  { name: "Terrace Keeper Bo", town: "agave", dx: -50, dy: 40, color: "#7d9b57",
    line: "Agave honey keeps a year. The Junction train keeps a schedule. Hurry kindly." },
  { name: "Stationmaster Wen", town: "junction", dx: 80, dy: -20, color: "#8a5a33",
    line: "The canyon railroad crosses the Redwater on iron and stubbornness." },
  { name: "Astronomer Vale", town: "crown", dx: -60, dy: 30, color: "#7a4a7e",
    line: "From Canyon Crown you can see every town you have served, lit like beads." },
  { name: "Salt Queen Mira", town: "saltpan", dx: 50, dy: 50, color: "#d9a441",
    line: "Salt for the depot, feathers for the market, and string lights for everyone." },
  { name: "Ferryman Old Tam", town: "ferry", dx: -40, dy: 20, color: "#3e7d86",
    line: "The Redwater is kind if you read her bends. Take the flatboat, courier." },
];

export const FACTIONS = [
  { name: "Courier Guild", color: "#c96f3b" },
  { name: "River Traders", color: "#3e7d86" },
  { name: "Railroad Union", color: "#8a5a33" },
  { name: "Mesa Clans", color: "#7a4a7e" },
];

export const ACHIEVEMENTS = [
  "First Delivery", "Gold Road Runner", "River Crosser", "Iron Bridge Rider",
  "Mesa Climber", "Salt Merchant", "Night Courier", "Twelve Towns",
  "Stamp Collector", "Storm Chaser", "Eagle Friend", "Canyon Legend",
];

// Deterministic scatter so every visit finds the same canyon.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildScatter() {
  const rnd = seededRandom(20261226);
  const cacti = [], rocks = [], shrubs = [], stamps = [], vistas = [];
  for (let i = 0; i < 520; i++) {
    const x = 60 + rnd() * (WORLD.w - 120), y = 60 + rnd() * (WORLD.h - 120);
    const r = rnd();
    if (r < 0.34) cacti.push({ x, y, s: 0.7 + rnd() * 0.9 });
    else if (r < 0.62) rocks.push({ x, y, s: 0.45 + rnd() * 0.95, a: rnd() * 6.28 });
    else shrubs.push({ x, y, s: 0.7 + rnd() * 1.1 });
  }
  for (let i = 0; i < 40; i++) {
    let x = 200 + rnd() * (WORLD.w - 400), y = 200 + rnd() * (WORLD.h - 400);
    if (Math.hypot(x - 620, y - 2120) < 220) { x += 420; y -= 260; }
    stamps.push({ x, y, taken: false });
  }
  for (const t of TOWNS) vistas.push({ x: t.x + 150, y: t.y - 130, name: t.name + " Vista" });
  return { cacti, rocks, shrubs, stamps, vistas };
}

export function townById(id) { return TOWNS.find(t => t.id === id); }

export function nearestTown(x, y) {
  let best = TOWNS[0], bd = 1e18;
  for (const t of TOWNS) {
    const d = (t.x - x) ** 2 + (t.y - y) ** 2;
    if (d < bd) { bd = d; best = t; }
  }
  return { town: best, dist: Math.sqrt(bd) };
}
