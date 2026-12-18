# Astral Gambit — 24-Card Resonance Duel vs 5 Duelists

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/ZyanMicky/card-dec18-v2-src/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/ZyanMicky/card-dec18-v2-src/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

Entry for the [make.fun best card game bounty](https://make.fun/c/best-card-game-20261218-0000).
Built on [make.fun](https://make.fun/r/3p4skphc) — referral `3p4skphc`.

## The game

**Astral Gambit** is a complete, original card duel that runs offline in a desktop browser:

- **24 cards, 4 suits** — EMBER 🔥, TIDE 🌊, THORN 🌿, STAR ✦, told apart by colour, shape and icon
- **Resonance combos** — chain the same suit back-to-back for +3 power per link, with a live multiplier banner
- **5-duelist ladder** — Mira the Emberling → Captain Brine → Thornwitch Vex → Orion the Fallen → The Astral Sovereign (48–92 HP)
- **Readable enemy intent** — every strike, guard and heal is telegraphed before it lands
- **Energy curve** 3→5, block, draw, heal, deck/discard piles, seeded shuffle
- Mouse + keyboard (1–5 play, Space end turn, H help, P pause, R rematch), particles, damage pops, WebAudio sounds
- Title screen, help, pause, victory, defeat, champion and rematch screens

## Run it

Serve `game/` with any static server and open `index.html`, or open the file directly in Chrome.
No network, no build step, no external assets.

## Layout

- `game/index.html` — the duel table
- `game/src/card-data.js` — suits, 24-card library, 5 duelists
- `game/src/duel-engine.js` — seeded RNG, resonance rules, enemy AI
- `game/src/fx-sound.js` — particle bursts + WebAudio sounds
- `game/src/main.js` — rendering, input, staged screenshot states
- `main.ts` — copies `game/` + `screenshots/` out and writes `dossier.json`

MIT licensed. Made for [make.fun](https://make.fun/r/3p4skphc).
