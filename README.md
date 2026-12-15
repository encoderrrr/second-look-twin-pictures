# second-look-twin-pictures

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/encoderrrr/second-look-twin-pictures/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/encoderrrr/second-look-twin-pictures/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Entry for the [make.fun "Make the best spot the difference game" bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

## The game

**Second Look — The Twin Pictures.** Four painted scenes, each shown
twice side by side: a harbour at dawn, a botanical glasshouse, a
clockmaker's workshop and a night market on Lantern Row. Seven details
differ between each pair of twins — a lighthouse band changes colour, a
third gull joins the sky, the wall clock shows a new hour, one string
light turns violet. Click a difference in **either** picture and it is
ringed in green on **both**, with a tick badge and a note naming what
changed. The counter at the top always says how many remain — **4
LEFT**, with a row of pips filling in as you find them.

Wrong guesses cost points and five seconds, so wild clicking hurts.
Hints are limited and shimmer a gold ring over one unfound spot. Finds
in a row build a streak multiplier, the clock bar reddens under thirty
seconds, and clearing a scene banks a time bonus and up to three stars
before unlocking the next, harder hunt. Run out of time and the missed
differences are revealed with gold dashed rings so you learn the scene.

All art is canvas-drawn and all sound is synthesized WebAudio (find
chimes that climb with your streak, a low thud for mistakes, hint
shimmers, win fanfares). No network requests, no build step, no
external assets.

## Playing

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server).

- **Mouse** — hover to aim (a ghost reticle mirrors you on the twin),
  click either picture to mark a difference
- **Arrow keys + Enter / Space** — move the reticle and mark; **Tab**
  swaps which picture the reticle sits on
- **H** hint · **P / Esc** pause · **M** mute · **R** restart scene
- **1–4** pick an unlocked scene in the menu · **Enter** start / next

## Layout

- `game/index.html`, `game/style.css` — the page shell
- `game/src/config.js` — scene catalogue, difference spots, scoring
- `game/src/art/brush.js` — shared canvas primitives
- `game/src/art/harbour.js` — Scene 1, Harbour at Dawn
- `game/src/art/glasshouse.js` — Scene 2, The Botanical Glasshouse
- `game/src/art/workshop.js` — Scene 3, The Clockmaker's Workshop
- `game/src/art/market.js` — Scene 4, Night Market on Lantern Row
- `game/src/render.js` — twin panels, markers, remaining counter, HUD,
  buttons and overlay cards
- `game/src/main.js` — game state, input, guessing, hints, timer
- `game/src/audio.js` — synthesized WebAudio sounds
- `game/src/shots.js` — frozen `?shot=` scenes for the screenshots
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output and writes `dossier.json` via `vendor/makefun-game.ts`
- `shot.mjs` — headless-Chromium screenshot and playtest driver
  (`node shot.mjs shots` / `node shot.mjs play`)

MIT licensed; see `LICENSE`.
