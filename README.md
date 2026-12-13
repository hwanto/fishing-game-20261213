# Dawn Ledger

![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)
![rank](https://make.fun/badge/best-fishing-game-20261213-1200/hwanto/fishing-game-20261213/rank.svg)
![reward](https://make.fun/badge/best-fishing-game-20261213-1200/hwanto/fishing-game-20261213/reward.svg)

A fishing game for the [make.fun best fishing game bounty](https://make.fun/bounty/best-fishing-game-20261213-1200):
one lake, one angler, one ledger. Every catch is weighed, priced and
written into the book, and each day has a coin target to meet before dusk.

## The day

- **Cast with intent.** Hold SPACE (or the mouse) to charge the cast and
  release to throw. A soft cast drops in the reeds, a middling one in open
  water, a full one in the deep channel between the buoys — if your rod
  reaches that far. Each zone holds different fish.
- **The hour matters.** The clock runs from first light (05:30) to last
  (19:30), and the sky, the sun and the species all move with it: sunperch
  and amber trout feed at dawn, moon carp in the afternoon, velvet catfish
  and dusk eels only when the light goes.
- **Read the fight.** Strike when the bobber plunges, then reel against a
  tension meter. Holding gains line and tires the fish; when it gathers
  itself and surges, ease off or the line snaps.
- **Eight species** — glass minnow to the golden ledger koi — each with its
  own weight, price, colours and temper.
- **Spend the day's worth.** Coins buy bait that calls particular fish
  (sweet corn for carp, a glow lure for the deep) and rods that cast
  farther and forgive a harder pull. Press **B** for the tackle shop,
  **L** for the ledger, **M** to mute.

## Run it

The game is static files under `game/` with no network requests and no
build step. Serve the folder any way you like, or use the included server:

```
node serve.ts
# open http://localhost:8080
```

`main.ts` is the hand-in program: it copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the kit library in
`vendor/makefun-game.ts`. Rehearse it with:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source layout

- `game/src/dawn-ledger.js` — boot, input, the day's loop
- `game/src/lake-painting.js` — sky, water, dock, angler, line and fish
- `game/src/cast-and-fight.js` — casting, the bite, the tension fight
- `game/src/species-table.js` — the eight fish and where they feed
- `game/src/tackle-catalog.js` — baits and rods
- `game/src/day-ledger.js` — clock, target and the catch book
- `game/src/panels-and-hud.js` — HUD, meters, cards, ledger and shop
- `game/src/lake-sounds.js` — synthesized lake sounds, no audio files
- `game/src/shot-scenes.js` — the four screenshot scenes (`?shot=…`)

MIT licensed; see `LICENSE`.
