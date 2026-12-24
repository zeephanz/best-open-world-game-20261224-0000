// The shattered sky-continent: twelve floating isles over a sea of cloud,
// joined by rope bridges, glider lanes and one very opinionated airship.
export const WORLD = { w: 4400, h: 3200 };
export const BIOMES = {
  harbor: { top:'#7ec850', top2:'#5da843', cliff:'#8a6a4a', cliff2:'#6b4e33', tree:'#2e7d46', accent:'#ffd166', name:'Skyharbor' },
  meadow: { top:'#8fd95e', top2:'#6cbf47', cliff:'#96755a', cliff2:'#75563d', tree:'#357a3d', accent:'#ff8fab', name:'Meadow' },
  pine:   { top:'#5fae6e', top2:'#478a57', cliff:'#7d6a58', cliff2:'#5d4c3e', tree:'#1f5c3d', accent:'#a7e8bd', name:'Pinewood' },
  desert: { top:'#f2cf8b', top2:'#e3b96a', cliff:'#b98a52', cliff2:'#96693a', tree:'#7a9a4e', accent:'#ff9f5a', name:'Sunspill Dunes' },
  frost:  { top:'#eaf6ff', top2:'#cfe8fa', cliff:'#8fb6cc', cliff2:'#6d93ad', tree:'#3d7a8a', accent:'#7fe7ff', name:'Frostveil' },
  ember:  { top:'#6e4a3f', top2:'#573a31', cliff:'#4a2f28', cliff2:'#35201b', tree:'#2b2b2b', accent:'#ff7b33', name:'Emberfall' },
  crystal:{ top:'#b8a6e8', top2:'#9a83d6', cliff:'#6f5aa8', cliff2:'#53407f', tree:'#5a4a9a', accent:'#6ff2ff', name:'Crystal Choir' },
  swamp:  { top:'#6fae7a', top2:'#548a61', cliff:'#5d6b4a', cliff2:'#455236', tree:'#2f6b4f', accent:'#c8ff7a', name:'Mirelight' },
  castle: { top:'#9fc46a', top2:'#7fa653', cliff:'#8d8578', cliff2:'#6b6455', tree:'#3d7a45', accent:'#ffd700', name:'Galeheart' },
  storm:  { top:'#7a86a8', top2:'#5f6c8f', cliff:'#4c5570', cliff2:'#39415a', tree:'#33415e', accent:'#b8c8ff', name:'Storm Crown' },
};
// x,y centre; rx,ry radii; h = how high it floats (cliff depth + shadow offset)
export const ISLANDS = [
  { id:'aurelia', name:'Port Aurelia', sub:'Skyharbor of the Cartographers', x:760, y:2050, rx:520, ry:360, h:90, biome:'harbor', town:true, landmark:'lighthouse', faction:'Cartographers' },
  { id:'brindle', name:'Brindle Meadows', sub:'Windmill farms & honey bees', x:1500, y:2380, rx:430, ry:300, h:60, biome:'meadow', town:true, landmark:'windmill', faction:'Freeholders' },
  { id:'pinewatch', name:'Pinewatch', sub:'The green wall of the north', x:1180, y:1280, rx:460, ry:330, h:120, biome:'pine', landmark:'watchtower', faction:'Freeholders' },
  { id:'sunspill', name:'Sunspill Dunes', sub:'A desert that fell upward', x:2250, y:2620, rx:500, ry:320, h:50, biome:'desert', town:true, landmark:'obelisk', faction:'Dune Runners' },
  { id:'mirelight', name:'Mirelight Hollow', sub:'Fireflies keep the old road', x:2150, y:1750, rx:420, ry:310, h:70, biome:'swamp', landmark:'shrine', faction:'Mirefolk' },
  { id:'galeheart', name:'Galeheart Castle', sub:'Seat of the Skyward Crown', x:2380, y:980, rx:520, ry:360, h:170, biome:'castle', town:true, landmark:'castle', faction:'Skyward Crown' },
  { id:'frostveil', name:'Frostveil', sub:'Bells frozen mid-ring', x:3350, y:720, rx:470, ry:330, h:140, biome:'frost', town:true, landmark:'bellspire', faction:'Bellwardens' },
  { id:'choir', name:'The Crystal Choir', sub:'Stone that sings in the wind', x:3300, y:1620, rx:440, ry:320, h:110, biome:'crystal', landmark:'crystals', faction:'Cartographers' },
  { id:'emberfall', name:'Emberfall', sub:'Where the ninth horizon burned', x:3550, y:2520, rx:480, ry:340, h:80, biome:'ember', landmark:'forge', faction:'Ember Pact' },
  { id:'stormcrown', name:'The Storm Crown', sub:'The Warden waits above the weather', x:4050, y:1420, rx:360, ry:280, h:210, biome:'storm', landmark:'stormgate', faction:'—' },
  { id:'driftmarket', name:'Driftmarket', sub:'Everything falls here eventually', x:1650, y:700, rx:380, ry:270, h:100, biome:'harbor', town:true, landmark:'market', faction:'Dune Runners' },
  { id:'firstchart', name:'First Chart Isle', sub:'Where the first map was drawn', x:520, y:820, rx:360, ry:260, h:130, biome:'meadow', landmark:'astrolabe', faction:'Cartographers' },
];
export const BRIDGES = [
  ['aurelia','brindle'],['aurelia','pinewatch'],['pinewatch','driftmarket'],['driftmarket','galeheart'],
  ['brindle','sunspill'],['brindle','mirelight'],['mirelight','galeheart'],['mirelight','choir'],
  ['galeheart','frostveil'],['choir','emberfall'],['sunspill','emberfall'],['choir','stormcrown'],
  ['aurelia','firstchart'],['frostveil','stormcrown'],
];
export const islandById = id => ISLANDS.find(i => i.id === id);
export function islandAt(x, y, pad = 0) {
  for (const i of ISLANDS) {
    const dx = (x - i.x) / (i.rx + pad), dy = (y - i.y) / (i.ry + pad);
    if (dx * dx + dy * dy <= 1) return i;
  }
  return null;
}
export function onBridge(x, y) {
  for (const [a, b] of BRIDGES) {
    const A = islandById(a), B = islandById(b);
    const vx = B.x - A.x, vy = B.y - A.y, L2 = vx * vx + vy * vy;
    let t = ((x - A.x) * vx + (y - A.y) * vy) / L2; t = Math.max(0, Math.min(1, t));
    const px = A.x + vx * t, py = A.y + vy * t;
    if (Math.hypot(x - px, y - py) < 34) return { a, b, t };
  }
  return null;
}
export const solidGround = (x, y) => !!islandAt(x, y, -6) || !!onBridge(x, y);
// Deterministic decoration so every visit (and screenshot) shows the same world.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function generateSkyWorld() {
  const decor = [], nodes = [], shards = [], beacons = [];
  ISLANDS.forEach((isl, idx) => {
    const rnd = seededRandom(9000 + idx * 733);
    const nTrees = isl.biome === 'desert' ? 8 : isl.biome === 'ember' ? 10 : isl.biome === 'storm' ? 13 : 42;
    for (let k = 0; k < nTrees; k++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.86;
      decor.push({ kind: isl.biome === 'desert' ? 'palm' : isl.biome === 'crystal' ? 'crystal' : isl.biome === 'ember' ? 'deadpine' : 'pine',
        x: isl.x + Math.cos(a) * isl.rx * r, y: isl.y + Math.sin(a) * isl.ry * r, s: 0.75 + rnd() * 0.8, seed: rnd() * 9 });
    }
    for (let k = 0; k < 26; k++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.92;
      decor.push({ kind: ['flower','rock','grass','lamp','mushroom'][Math.floor(rnd() * 5)],
        x: isl.x + Math.cos(a) * isl.rx * r, y: isl.y + Math.sin(a) * isl.ry * r, s: 0.7 + rnd() * 0.7, seed: rnd() * 9 });
    }
    if (isl.town) for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2 + rnd() * 0.4, r = 0.34 + rnd() * 0.34;
      decor.push({ kind: 'house', x: isl.x + Math.cos(a) * isl.rx * r, y: isl.y + Math.sin(a) * isl.ry * r,
        s: 0.85 + rnd() * 0.5, seed: rnd() * 9, hue: Math.floor(rnd() * 5) });
    }
    const nodeKinds = { harbor:['herb','wood'], meadow:['herb','herb','wood'], pine:['wood','wood','herb'], desert:['ore','herb'],
      swamp:['herb','crystal'], castle:['ore','herb'], frost:['crystal','ore'], crystal:['crystal','crystal'], ember:['ore','ore'], storm:['crystal','ore'] }[isl.biome];
    nodeKinds.forEach((kind, k) => {
      const a = rnd() * Math.PI * 2, r = 0.45 + rnd() * 0.4;
      nodes.push({ id: isl.id + '-node-' + k, kind, x: isl.x + Math.cos(a) * isl.rx * r, y: isl.y + Math.sin(a) * isl.ry * r, island: isl.id, taken: 0 });
    });
    for (let k = 0; k < 3; k++) {
      const a = rnd() * Math.PI * 2, r = 0.55 + rnd() * 0.38;
      shards.push({ id: isl.id + '-shard-' + k, x: isl.x + Math.cos(a) * isl.rx * r, y: isl.y + Math.sin(a) * isl.ry * r, island: isl.id, got: false });
    }
    beacons.push({ island: isl.id, x: isl.x + isl.rx * 0.42, y: isl.y - isl.ry * 0.4, lit: isl.id === 'aurelia' });
  });
  // A few shards reward brave gliding between isles.
  BRIDGES.slice(0, 6).forEach(([a, b], k) => {
    const A = islandById(a), B = islandById(b);
    shards.push({ id: 'sky-shard-' + k, x: (A.x + B.x) / 2 + 90, y: (A.y + B.y) / 2 - 120, island: 'sky', got: false });
  });
  return { decor, nodes, shards, beacons };
}
export const LANDMARK_POS = isl => ({ x: isl.x - isl.rx * 0.18, y: isl.y - isl.ry * 0.30 });
