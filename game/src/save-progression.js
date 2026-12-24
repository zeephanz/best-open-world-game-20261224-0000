// Progression & persistence: XP, levels, landmark discovery, faction standing
// and an autosave in the browser so the chart survives a closed tab.
const KEY = 'the-ninth-horizon-save-v1';
export function gainXp(G, amount) {
  const p = G.player;
  const boosted = Math.round(amount * (G.charm ? 1.25 : 1));
  p.xp += boosted;
  G.floatText(p.x, p.y - 78, '+' + boosted + ' XP', '#c8a2ff');
  while (p.xp >= p.xpNext) {
    p.xp -= p.xpNext; p.level++; p.xpNext = Math.round(p.xpNext * 1.45);
    p.maxHp += 12; p.hp = p.maxHp; p.stamina = 100;
    G.banner = { title: '✦ LEVEL ' + p.level + ' ✦', sub: 'The sky feels smaller. Your chart grows bolder. Max HP +12', t: 3.2 };
    G.burst(p.x, p.y - 30, '#ffd166', 42, 190);
    G.sfx('level');
  }
}
export function addReputation(G, faction, amount) {
  if (!faction || faction === '—') return;
  G.rep[faction] = (G.rep[faction] || 0) + amount;
}
export function discoverIsland(G, isl) {
  if (G.discovered.has(isl.id)) return;
  G.discovered.add(isl.id);
  G.banner = { title: '✦ ' + isl.name.toUpperCase() + ' CHARTED ✦', sub: isl.sub + ' · ' + isl.faction + '  ·  +40 XP', t: 3.4 };
  G.sfx('discover');
  gainXp(G, 40);
  addReputation(G, isl.faction, 15);
  G.burst(G.player.x, G.player.y - 40, '#ffe66d', 26, 150);
  G.checkQuest();
}
export function saveGame(G) {
  try {
    const p = G.player;
    localStorage.setItem(KEY, JSON.stringify({
      player: { x:p.x, y:p.y, hp:p.hp, maxHp:p.maxHp, level:p.level, xp:p.xp, xpNext:p.xpNext, gold:p.gold, shards:p.shards },
      ship: { x:G.ship.x, y:G.ship.y, angle:G.ship.angle },
      inv: G.inv, questIndex: G.questIndex, questBase: G.questBase,
      discovered: [...G.discovered], rep: G.rep, stats: G.stats, charm: G.charm,
      beacons: G.world.beacons.filter(b => b.lit).map(b => b.island),
      shardsGot: G.world.shards.filter(s => s.got).map(s => s.id),
      bossDefeated: G.boss.defeated,
    }));
  } catch { /* private mode etc. — the game still plays */ }
}
export function loadGame(G) {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return false;
    const s = JSON.parse(raw);
    Object.assign(G.player, s.player);
    Object.assign(G.ship, s.ship);
    G.inv = s.inv; G.questIndex = s.questIndex; G.questBase = s.questBase || {};
    G.discovered = new Set(s.discovered); G.rep = s.rep; G.stats = s.stats; G.charm = !!s.charm;
    for (const bc of G.world.beacons) bc.lit = s.beacons.includes(bc.island);
    for (const sh of G.world.shards) sh.got = s.shardsGot.includes(sh.id);
    if (s.bossDefeated) { G.boss.defeated = true; G.boss.hp = 0; }
    return true;
  } catch { return false; }
}
export const hasSave = () => { try { return !!localStorage.getItem(KEY); } catch { return false; } };
export const clearSave = () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } };
