# Copper Canyon Courier

An open-world delivery game in a hand-rolled canvas engine — no
library, no network, original world, art and names.

You are the courier of Copper Canyon: twelve towns (Copperwick,
Juniper Flats, Solace Bend, Coyote Wells, Redwater Ferry, Agave
Heights, Tumbleweed Junction, Canyon Crown, Saltpan Market, Eagle
Roost, Painted Cliffs, Dustfall Depot) joined by one gold courier
road, a river, and a railroad that crosses the Redwater on the
Iron Bridge.

## Play

Serve `game/` with any static server and open `game/index.html`.

- **WASD / arrows** walk, drive the horse cart, or steer the
  flatboat; **Shift** sprints, gallops or rows hard; click to walk
  to a point.
- **E** talks to townsfolk, mounts the cart or boat, picks up and
  delivers contracts.
- **M** full canyon map, **B** contracts board with faction
  reputation, **Q** follow the gold road to the objective.
- Seven contracts carry cargo town to town for coins; forty brass
  stamps hide across the canyon; the railroad train runs its loop,
  dust devils wander, and dawn, golden hour and night change the
  light over the mesas.

## Structure

- `game/world-data.js` — towns, landmarks, contracts, people.
- `game/render-terrain.js` — sky, horizon mesas, river, roads, rail.
- `game/render-props.js` — buildings, landmarks, train, cart, boat.
- `game/hud.js` — quest tracker, compass, minimap, map, contracts.
- `game/main.js` — state, input, quest logic, screenshot presets
  (`?shot=1..4`, real game states posed for the dossier).
- `main.ts` + `vendor/makefun-game.ts` — the kit hand-in program.
