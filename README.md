# The Ninth Horizon

**Glide, sail & climb a shattered sky-continent.** Twelve floating isles drift
above a sea of cloud; you are the sky cartographer sent to chart them all.

- **Traverse three ways** — on foot over rope bridges, by canvas glider off any
  cliff edge (wind included), and aboard your airship, the *Dawn Ledger*.
- **12-chapter quest** across 12 named isles and five factions: Cartographers,
  Skyward Crown, Dune Runners, Bellwardens, Ember Pact.
- **Systems** — atlas map with a gold quest route and beacon fast-travel,
  minimap + compass, gathering, crafting, shops, dialogue, faction standing,
  day/night cycle, weather with real wind, synthesized music and sound.
- **Foes** — sky imps, stone sentinels, ember wisps, rime hounds, sky pirates,
  and the Storm Warden, keeper of the ninth horizon, above the weather.
- Collect 42 horizon shards, light 12 beacons, chart every isle, sign small.

## Play

Static files, no build step, no network: serve `game/` with any static server
(or `node serve.ts`) and open it in a desktop browser.

WASD move · mouse aim · click/F sword · Q gale-shot · Space glide ·
E talk/board/gather · M atlas · I satchel & crafting · Tab journal · H help.
Progress autosaves in the browser.

## Layout

- `game/src/world-sky-islands.js` — the twelve isles, bridges, biomes, generation
- `game/src/quests-factions-npcs.js` — quest chain, townsfolk, shops, recipes
- `game/src/player-glide-combat.js` — movement, glider, airship, combat
- `game/src/enemies-boss-ai.js` — foe AI and the Storm Warden
- `game/src/weather-daynight-audio.js` — living sky + synthesized soundtrack
- `game/src/render-sky-world.js` — painting isles, landmarks, ship, everyone
- `game/src/hud-map-journal.js` — HUD, atlas, journal, satchel, dialogue, shops
- `game/src/save-progression.js` — XP, discovery, autosave
- `game/src/main.js` — boot, input, quest engine, main loop

MIT licensed. Original idea, art, names and music, drawn and synthesized in code.
