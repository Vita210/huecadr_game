# huecade

Five quick color games: Hue Swap, Huedle, Off Hue, Hue Echo, and Hue Hunt.
Built with React + Vite. Responsive (desktop and mobile), no backend.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # output in dist/
npm run preview    # try the production build locally
```

## Deploy

`npm run build`, then upload the `dist/` folder to GitHub Pages, Netlify, or Vercel.
The app uses `HashRouter` and `base: './'`, so it works from any folder without server settings.

## Structure

```
src/
  App.jsx               routes
  styles.css            all styling; colors are variables in :root
  data/levels.js        rounds, bars, pairs, grids, and time limits per game
  data/games.js         game names and descriptions (menu and nav)
  lib/scoring.js        score rules (max 1000): per-round limit (Hue Swap) and single timeline (Off Hue, Hue Hunt)
  lib/timing.js         useTimer, useTimedRounds (limit per round), useTimelineRounds (one timer for 5 rounds), useBest
  lib/color.js          HSL/HSV helpers, circular hue difference, seeded random
  components/           Layout, Logo, Result table, Stars, game header
  pages/                Home, HueSwap, Huedle, OffHue, HueEcho, HueHunt
```

## Game rules in short

- Hue Swap: 5 rounds, each with its own time limit (15-50 s depending on level and difficulty). A fully solved
  round scores 120 + up to 80 speed bonus. If time runs out the game ends and that round counts only what was correct.
- Off Hue and Hue Hunt: 5 rounds that share ONE timer for the whole game (Off Hue 2:30, Hue Hunt 2:00; see
  `src/data/levels.js`). Each round is worth up to 160 for what is correct (Off Hue counts per pair, -10 per miss;
  Hue Hunt: a wrong tap costs 3 seconds). Finishing all 5 rounds adds a bonus of up to 200 from the time left.
  If the timer runs out the game ends: the current round counts only what was correct, later rounds score 0, no bonus.
- Hue Echo: 5 rounds. Time applies only to memorizing; picking has no limit. Points = closeness x 2.
- Huedle: 5 guesses and exactly one picture per day (same for everyone on the same date, no practice mode).
  After finishing, a countdown shows when the next picture arrives. The streak is saved in localStorage.
- Stars: 800+ = 3, 500+ = 2, otherwise 1. Best scores are saved in localStorage.

## Tuning

Change numbers in `src/data/levels.js` and `src/lib/scoring.js`, then playtest.
Fonts: the design uses Ubuntu (loaded from Google Fonts in `index.html`); change `--font` in `styles.css` to swap it.

## Testing note

Building with `vite build --mode test` adds `data-i` attributes on bars and tiles so automated tests
can solve puzzles. The normal build does not include them.

## Animations

All animations are plain CSS (see the "Animasi" section at the bottom of `src/styles.css`), plus two tiny helpers:
`useCountUp` (score counting up) and `Confetti` (3-star results and Huedle wins).

- Home: staggered headline, moving rainbow on "color", a wave through the hero tiles, a pulsing odd tile.
- Game cards: each preview loops a short how-to-play demo (swap two bars, slide and grade a guess,
  tap a swapped pair, memorize and recall, find the odd tiles).
- In games: bars glide when swapped (FLIP in `HueSwap.jsx`), tiles pop in, found tiles pop, the timer
  pulses red in the last 5 seconds, Huedle rows flip like Wordle, Hue Echo reveals slide in.
- Everything respects `prefers-reduced-motion`.
