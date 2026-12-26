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
  lib/scoring.js        score rules (120 accuracy + 80 speed per round, max 1000)
  lib/timing.js         useTimer, useTimedRounds (5 rounds with time limit), useBest
  lib/color.js          HSL/HSV helpers, circular hue difference, seeded random
  components/           Layout, Logo, Result table, Stars, game header
  pages/                Home, HueSwap, Huedle, OffHue, HueEcho, HueHunt
```

## Game rules in short

- Hue Swap, Off Hue, Hue Hunt: 5 rounds, each with a time limit. A fully solved round scores
  120 + up to 80 speed bonus. If time runs out the game ends and that round counts only what was correct.
  Off Hue counts per pair (-10 per miss). Hue Hunt: a wrong tap costs 3 seconds.
- Hue Echo: 5 rounds. Time applies only to memorizing; picking has no limit. Points = closeness x 2.
- Huedle: 5 guesses, daily puzzle (same for everyone per date) plus practice, streak saved in localStorage.
- Stars: 800+ = 3, 500+ = 2, otherwise 1. Best scores are saved in localStorage.

## Tuning

Change numbers in `src/data/levels.js` and `src/lib/scoring.js`, then playtest.
Fonts: the design uses Ubuntu (loaded from Google Fonts in `index.html`); change `--font` in `styles.css` to swap it.

## Testing note

Building with `vite build --mode test` adds `data-i` attributes on bars and tiles so automated tests
can solve puzzles. The normal build does not include them.
