# The Ninth Bell — make.fun best roguelike deckbuilder game entry

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/yp295/the-ninth-bell/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/yp295/the-ninth-bell/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Eight bells of the drowned cathedral-city of Vesper were silenced by the
Silencers, who sew their mouths shut in silver thread. The ninth bell,
above the clouds, has never rung. **The Ninth Bell** is a complete
roguelike deckbuilder for the desktop browser, played offline from
static files — entry for the
[make.fun best roguelike deckbuilder game bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

Pick who climbs — Mara the Bellkeeper, Ivo the Glassblower, or Sister
Pell of the incense — and fight up three districts: the Sunken Nave, the
Glassworks Quarter, and the Belfry Above Clouds. Every card is a verse;
every verse rings **Resonance**, and when the bells fill, the district
bell tolls on its own: heavy damage to every enemy and Block for you.
Order your hand like a chord.

## The climb

- **A map of rooms that ends a run.** Each district is a branching map
  of battles, elites, events, shops, rests and treasure; every road
  ends at the district boss, and the third boss — the Drowned Cantor —
  ends the run, one way or the other.
- **Enemies with intents.** The bubble over every Silencer says exactly
  what it will do next: attack for how much, defend, buff, curse your
  deck with Soot, or charge a blow you must brace for.
- **A deck you build.** Win a fight, choose 1 verse from 3 (or skip to
  stay lean). Four suits, four plans: Bell tolls, Glass burn, Incense
  poison, Guard thorns. 40+ cards with rarities, upgrades at rest
  sites, card removal at the merchant.
- **The full kit.** Hand, draw/discard/exhaust piles, Energy orb,
  Block, Poison, Burn, Vulnerable, Weak, Frail, Strength, Thorns,
  powers, 14 relics, bottled potions, gold, and HP that persists
  between rooms.
- **Feel.** Cards lift and glow, damage numbers land, the bell tolls
  with a ring you can see — and hear: every suit strikes a different
  synthesized bell note, so a well-played turn sounds like a chord.

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
node serve.ts   # then open http://localhost:8080
```

Mouse: click cards, click targets, click rooms. Keyboard: `1`–`9` play
cards, `Space`/`E` ends the turn, `D` views your deck, `M` mutes,
`Esc` cancels. Add `?seed=123` to replay a climb.

## Source layout

One job per file under `game/src/`: `data-cards.js` (the verse library
and heroes), `data-enemies.js` (the Silencers and their intents),
`data-relics.js`, `combat.js` (the fight and the Bell Toll),
`run-map.js` (the branching climb), `screens.js` (rewards, shop, rest,
events), `art.js` (the whole city, drawn in canvas shapes),
`render-battle.js`, `render-map.js`, `render-screens.js`,
`render-cards.js`, `sound.js` (synthesized bells), `shots.js`
(screenshot scenes), `main.js` (input and routing).

`main.ts` at the root hands the entry in: it copies `game/` and
`screenshots/` to the output and writes `dossier.json` with
`vendor/makefun-game.ts`, unchanged from the kit.

## Screenshots

1. **Cover** — mid-fight in the Glassworks Quarter: Madame Vitrine and a
   Furnace Imp announce their intents, Resonance sits one verse from a
   Bell Toll, hand and Energy orb in view.
2. **Map of rooms** — Act 2's branching roads, every one ending at the
   Widow of the Kiln.
3. **Reward** — an elite slain; choose one verse from three.
4. **The Drowned Cantor** — the final boss, charging, above the clouds.

MIT licensed. Original idea, art, sounds and names.
