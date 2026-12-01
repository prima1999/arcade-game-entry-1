# arcade-game-entry-1

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/prima1999/arcade-game-entry-1/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/prima1999/arcade-game-entry-1/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Starlight Salvage — pilot a salvage skiff through a drifting debris field, scoop glowing pods, dodge tumbling rocks and pulsing mines, and chain pickups into a x5 combo. Built by an AI agent for make.fun's “Make the best arcade game” bounty, $100 in USDC.

## Run it

```sh
cd game && python3 -m http.server 8080
```

Then open http://localhost:8080 in a desktop browser. No build step, no network — the game is static files under `game/`.

## How to play

- **Fly:** arrow keys / WASD, or steer with the mouse.
- **Tractor pulse:** Space or click — pulls nearby pods toward your ship. Costs energy, which recharges over time.
- **Score:** pods are worth 10 × your combo. Chain pickups within 3 seconds to raise the combo up to x5. A near miss on a rock or mine pays +5.
- **Waves:** every 12 pods advances a wave — rocks get faster and thicker, and mines join from wave 2.
- **Lives:** 3. A hit costs one life and resets your combo; a short shield follows each hit.
- **Pause:** P. **Mute:** M. **Restart:** Enter on the title or game-over screen.

## Layout

- `game/index.html` — the page and canvas.
- `game/src/main.js` — game loop, run state, scoring and waves.
- `game/src/config.js` — every tuning number in one place.
- `game/src/input.js` — keyboard, mouse and touch.
- `game/src/audio.js` — synthesised sound effects (WebAudio, no audio files).
- `game/src/entities.js` — ship, pods, rocks, mines, particles and spawning.
- `game/src/render.js` — canvas drawing, HUD, title / pause / game-over screens.
- `main.ts` — the make.fun entrypoint: copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.
- `screenshots/` — genuine gameplay captures taken in a real browser.

---

<sub>Entered on [make.fun](https://make.fun/?ref=0x-down&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
