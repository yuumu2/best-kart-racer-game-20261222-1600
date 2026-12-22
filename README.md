# KILN KART — Suncast Foundry League

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/yuumu2/best-kart-racer-game-20261222-1600/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/yuumu2/best-kart-racer-game-20261222-1600/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

**Competition:** [make.fun/bounty/best-kart-racer-game-20261222-1600](https://make.fun/bounty/best-kart-racer-game-20261222-1600)

Drift, and your kart pours a ribbon of molten enamel across the track behind you. While it is wet it spins any rival who touches it — once — and 2.5 seconds later it cures into permanent speed-glass that anyone can surf, including across the rough off-road shortcuts. Pave your own racing line, lap by lap, and decide before every race how to spend your Kiln Credits: a wide-pour rig, or a front-row ignition.

16-RACER ROSTER · 12-KART GRIDS · 12 TRACKS · 4 CUPS · 8 ITEMS · 4 MODES

| Control | Action |
| --- | --- |
| W / ↑ | Accelerate |
| S / ↓ | Brake / reverse |
| A D / ← → | Steer |
| Shift / Space (hold, while steering) | Drift & pour glaze |
| E / F / Right mouse | Use item |
| 1 / 2 | Pick left / right on the pre-grid contract card |
| Mouse | Menus |
| P | Pause |
| M | Mute |

Run `node serve.ts`, then open http://localhost:8080. The game is local static files under `game/` and needs no build or internet connection.

`game/src/` holds one module per job — track geometry, the glaze surface, kart physics, drift and boost, item combat, AI racers, cup progression, camera projection, renderers, HUD and the race loop. `main.ts` prepares the make.fun dossier.
