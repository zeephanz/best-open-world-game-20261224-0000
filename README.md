# Lantern Vale — Light the Dawn Road

An original open world game in plain canvas JavaScript. No library, no build
step, no network: open `game/index.html` through any static server and play.

You are the lamplighter's runner. Take the Dawn Lantern at **Lantern Harbor**,
carry it through **Sunmarket**, ring the bell at **Clocktower Row**, cross
**Stonebridge** over the Ember River, and light the beacon at the **Amber
Observatory** — following the gold dashes of the Dawn Road the whole way.

## The world

- Ten named landmarks: Lantern Harbor (lighthouse, dock, sailboat), Sunmarket
  (fountain, striped stalls), Clocktower Row, Pinewatch Camp, Ember Windmill,
  Stonebridge, Kite Station, Amber Observatory, Sunflower Farm, Mistfall Shrine.
- Biomes with their own ground and props: western sea, pine forest, meadow
  towns, amber hills, sunflower fields, teal mistfall lake, a bending river.
- Cross it **on foot**, by **horse cart** (triple speed, gallop dust), or by
  **sailboat** on the sea road. Water stops feet and wheels; Stonebridge and
  the dock are how you cross.
- Six named townsfolk with dialogue and route advice, sheep and deer, birds,
  petals by day and fireflies by night, dawn/day/sunset/night lighting.

## Controls

| Input | Action |
|---|---|
| WASD / arrows | Move |
| Mouse click | Walk / ride / sail to the point |
| E | Talk, mount cart or boat, hop off, complete a quest step |
| Shift | Sprint / gallop (stamina) |
| M | Full parchment map with route and landmarks |
| Q | Follow the gold route to the objective |
| Esc | Close map / dialogue |

Gather gold lantern shards along the road for coins; finishing the quest pays
120 coins and lights the vale. HUD shows hearts, stamina, coins, shards, day
and time, a quest tracker with every step, and a live minimap with the route,
landmarks, objective star and your heading.

## Layout

- `game/index.html` — the page (1280×720 canvas, keyboard + mouse)
- `game/src/world-data.js` — biomes, roads, landmarks, quest, people, props
- `game/src/render-terrain.js` — horizon, sky, ground, river, roads, route
- `game/src/render-props.js` — houses, stalls, trees, landmarks, hero, cart, boat
- `game/src/hud.js` — quest tracker, minimap, dialogue, parchment map, title
- `game/src/main.js` — input, movement, vehicles, quest logic, main loop
- `main.ts` — copies `game/` + `screenshots/` to `/output`, writes `dossier.json`
- `screenshots/` — four real renders (`?shot=1..4` presets in `main.js`)

MIT licensed. All art is drawn in code; all names and places are original.
