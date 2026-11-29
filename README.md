# ember-clash-fighting-game

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/naiputrisan/ember-clash-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/naiputrisan/ember-clash-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

**Ember Clash** — a complete two-player fighting game that plays offline in a desktop browser from its own files. Four original fighters brawl on a sunset platform: best-of-3 rounds, a 60-second timer, punches, kicks, blocks, jumps and a meter-powered special, with hitstop, screen shake, particles, damage numbers and synthesized WebAudio sound effects. No build step, no network requests.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080/ — or just open `game/index.html` through any static server.

## How to play

- **P1:** A/D move · W jump · S block · F punch · G kick · R special
- **P2:** ←/→ move · ↑ jump · ↓ block · K punch · L kick · ; special
- **Enter** confirm · **P** pause · **C** toggles a CPU opponent for P2

## Fighters

| Fighter | Style | Speed | Power | Health |
|---|---|---|---|---|
| KIRA | The Ember Fist — balanced | 3 | 3 | 3 |
| VOLT | The Storm Step — fastest feet | 5 | 2 | 2 |
| BRAMBLE | The Root Wall — huge, slow, heavy | 2 | 5 | 5 |
| NYX | The Dusk Dancer — highest leap | 4 | 3 | 3 |

Blocking (hold) turns any hit into 1 chip damage. Landing hits builds meter; at full meter the special launches the opponent for 20 damage. First to take 2 rounds wins the match.

## Layout

- `game/index.html` + `game/src/*.js` — the game (ES modules, no build step)
- `screenshots/` — four real renders of the game's own code
- `main.ts` — the hand-in entrypoint: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — make.fun's dossier library, copied from the kit unchanged

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
