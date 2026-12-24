// The geography of Sunchart Vale: landmarks, roads, townsfolk and the dawn-chart quest chain.
export const WORLD = { width: 4800, height: 3600, name: 'Sunchart Vale' };

export const LANDMARKS = [
  { id: 'lighthouse', name: 'Lantern Lighthouse', kind: 'lighthouse', x: 760, y: 2020, blurb: 'Its lamp is lit by hand at dusk, every dusk, for a hundred years.' },
  { id: 'port', name: 'Port Lumen', kind: 'town', x: 1080, y: 2420, blurb: 'Fishing boats, market stalls and the chart-runners guild hall.' },
  { id: 'windmill', name: 'Gale Windmill', kind: 'windmill', x: 1780, y: 1620, blurb: 'Miller Brann grinds grain and reads the wind like a letter.' },
  { id: 'bridge', name: 'Threadneedle Bridge', kind: 'bridge', x: 2430, y: 2080, blurb: 'One cart wide, and the river below is in a hurry.' },
  { id: 'falls', name: 'Mistfall', kind: 'waterfall', x: 3320, y: 1010, blurb: 'The cliff weeps rainbows into Mirror Lake.' },
  { id: 'observatory', name: 'Ember Observatory', kind: 'observatory', x: 3980, y: 620, blurb: 'Astronomer Sella charts stars nobody else can see yet.' },
  { id: 'ruins', name: 'Sunken Bell Ruins', kind: 'ruins', x: 2920, y: 2620, blurb: 'A drowned chapel whose bell still tolls under the marsh.' },
  { id: 'arch', name: 'Amber Arch', kind: 'arch', x: 4250, y: 2780, blurb: 'Desert wind carved a doorway and forgot the door.' },
];

export const landmarkById = (id) => LANDMARKS.find((l) => l.id === id);

// Roads join the landmarks; the gold quest route is drawn along these same waypoints.
export const ROADS = [
  [[1080, 2420], [920, 2240], [800, 2100]],
  [[1080, 2420], [1320, 2260], [1560, 1980], [1780, 1660]],
  [[1780, 1620], [2050, 1820], [2280, 2000], [2430, 2080], [2720, 1960], [3050, 1560], [3260, 1180]],
  [[3320, 1010], [3560, 880], [3800, 730], [3980, 640]],
  [[2430, 2080], [2620, 2340], [2920, 2600]],
  [[2920, 2620], [3380, 2720], [3850, 2760], [4250, 2780]],
  [[1080, 2420], [1500, 2620], [2050, 2760], [2920, 2620]],
  [[1780, 1620], [1700, 1180], [2050, 820], [2700, 700], [3320, 1010]],
];

export const HOUSES = [
  { x: 960, y: 2320, w: 120, roof: '#c94f38', wall: '#f3e2c2' },
  { x: 1120, y: 2300, w: 140, roof: '#2e7d8c', wall: '#fdf3da' },
  { x: 1260, y: 2380, w: 110, roof: '#e08a2e', wall: '#f7e8c8' },
  { x: 980, y: 2520, w: 130, roof: '#7a4a9e', wall: '#f3e2c2' },
  { x: 1180, y: 2540, w: 150, roof: '#c94f38', wall: '#fff6e0', guild: true },
  { x: 1340, y: 2520, w: 105, roof: '#3f8f5f', wall: '#f7e8c8' },
  { x: 1040, y: 2680, w: 115, roof: '#2e7d8c', wall: '#fdf3da' },
  { x: 1240, y: 2700, w: 120, roof: '#e08a2e', wall: '#f3e2c2' },
];

export const NPCS = [
  { name: 'Maren', role: 'guildmaster', x: 1180, y: 2400, coat: '#7a4a9e', hat: '#ffd98a', wander: 90,
    lines: ['Wren! The dawn chart must reach every landmark before the solstice bell.', 'Follow the gold route on your map. The wind-cart is yours — press E beside it.'] },
  { name: 'Old Tam', role: 'lighthouse keeper', x: 830, y: 2130, coat: '#c94f38', hat: '#2e4a5c', wander: 60,
    lines: ['I light the Lantern by hand. Machines forget; hands remember.', 'Sun shards wash up everywhere. Collect them — they hum near secrets.'] },
  { name: 'Brann', role: 'miller', x: 1860, y: 1720, coat: '#3f8f5f', hat: '#e8d9a8', wander: 80,
    lines: ['Wind from the falls today. Your cart sail will sing on the bridge road.', 'Mind the river at Threadneedle. She is quick and she is cold.'] },
  { name: 'Pip', role: 'fisher', x: 3180, y: 1330, coat: '#2e7d8c', hat: '#f2c14e', wander: 70,
    lines: ['Mirror Lake fish jump for the rainbow. I just watch, mostly.', 'Sella up at the observatory owes me a star. A whole star!'] },
  { name: 'Sella', role: 'astronomer', x: 3900, y: 730, coat: '#31456e', hat: '#c9d6ff', wander: 55,
    lines: ['The chart you carry is older than the vale, Wren. Walk it home.', 'From Ember you can see the Amber Arch catch the last light.'] },
  { name: 'Junie', role: 'shepherd', x: 2050, y: 2350, coat: '#e08a2e', hat: '#fff3d6', wander: 130,
    lines: ['My sheep know every shortcut. I just pretend I lead them.', 'Sprint with Shift, but watch your breath. The vale is wide.'] },
];

// The quest chain: carry the dawn chart landmark to landmark, then bring it home.
export const QUESTS = [
  { target: 'lighthouse', title: 'Light the Lantern', text: 'Carry the dawn chart to Old Tam at the lighthouse.', xp: 80 },
  { target: 'windmill', title: 'Read the Wind', text: 'Take the chart east to Brann at the windmill.', xp: 100 },
  { target: 'falls', title: 'Chart the Mistfall', text: 'Cross the bridge, follow the river road north.', xp: 120 },
  { target: 'observatory', title: 'A Star for Sella', text: 'Climb the snow road to the observatory.', xp: 140 },
  { target: 'ruins', title: 'Ring the Sunken Bell', text: 'Descend to the bell ruins in the marsh.', xp: 140 },
  { target: 'arch', title: 'Through the Amber Arch', text: 'Cross the dunes, pass beneath the arch.', xp: 160 },
  { target: 'port', title: 'Bring the Chart Home', text: 'Return the completed chart to Maren.', xp: 200 },
];

// Sun shards: deterministic scatter, denser near landmarks so exploring pays.
export function shardSpots() {
  const spots = [];
  let seed = 987654321;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (const lm of LANDMARKS) {
    for (let i = 0; i < 3; i++) {
      const a = rnd() * Math.PI * 2, r = 150 + rnd() * 260;
      spots.push({ x: lm.x + Math.cos(a) * r, y: lm.y + Math.sin(a) * r * 0.8 });
    }
  }
  for (let i = 0; i < 22; i++) spots.push({ x: 850 + rnd() * 3700, y: 350 + rnd() * 3000 });
  return spots;
}
