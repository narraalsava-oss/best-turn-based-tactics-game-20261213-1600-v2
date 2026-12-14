# Tidebound Bastion — turn-based tactics

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/narraalsava-oss/best-turn-based-tactics-game-20261213-1600-v2/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/narraalsava-oss/best-turn-based-tactics-game-20261213-1600-v2/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

Five lantern-wardens defend the tide-beacons of a drowned coast from
silt-wraiths — and every wraith **telegraphs its exact strike a turn ahead**
(red arrow, exact damage). Dodge the tile, flank for +15, read the damage
forecast breakdown (base / cover / flank / height / mark / ford exposure),
and keep your word better than they keep theirs.

**5 classes · 4 wraith kinds · 3 missions + the Silt Leviathan.**

- **Classes that combine:** Bulwark (shield wall + shove into the river),
  Lancer (reach + pierce), Ranger (mark: +20 to hit for everyone),
  Tidecaller (mend + wave-push), Emberwright (flask AoE + ignite the forest).
- **Terrain that changes the plan:** pinewood cover that burns, high ground,
  ruined walls, a bridge to hold, a shallow ford that is slow *and* exposed,
  ember beds, and a river that punishes anything shoved into it.
- **Campaign:** painted coast map, warden roster, wraith bestiary, and a
  1-of-3 relic choice after each victory (+1 move / crit vs marked / heal aura).
- **The boss:** the Silt Leviathan rears out of the river and telegraphs a
  3×3 slam for 14. Be somewhere else.

## Play

Open `game/index.html` in a desktop browser — static files, no network, no
build step. Mouse or keyboard: click a warden, click a blue tile to move
(move + act in any order, `U` undoes the move), click a foe for the forecast
and again to strike, `1` attack, `2` ability, `E` end turn, `C` campaign
map / roster / relics, `Tab` cycles wardens, arrows + `Enter` also play.

Screenshots are real renders of the game (`?shot=cover|emberwood|leviathan|campaign`);
`?selftest=1` plays the rules headlessly and reports 22 checks.

## Structure

`game/src/` splits one job per file: `data-maps`, `data-units`, `state`,
`rules-pathfinding`, `rules-combat` (forecast = resolution, one source of
truth), `enemy-ai` (telegraph planning), `render-board` (painted terrain),
`render-units`, `render-boss`, `hud` (forecast card + enemy-intent list),
`campaign-roster`, `input`, `audio-synth`, `shots`, `main`.

Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` and writes `dossier.json` via `vendor/makefun-game.ts`.

Built for the [make.fun bounty](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600).
New to make.fun? Join with my referral: https://make.fun/r/gfeqjfrp

MIT © Narra Alsava.
