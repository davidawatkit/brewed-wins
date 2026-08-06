# 🍺 Brewed Wins

A live data-storytelling dashboard for the Milwaukee Brewers, built to practice turning a real, unpredictable data source into a narrative-driven UI — not a demo with data baked in.

**[Live demo →](#)** _(add your deployed URL here)_

## What it does

Every number on the page comes from the free, public **[MLB Stats API](https://statsapi.mlb.com)**, fetched directly from the browser on load — no backend, no static JSON, no build-time data pull. Switch the season toggle and it refetches for real.

| View | Question it answers | How |
|---|---|---|
| **Season Snapshot** | How are they doing, and is it sustainable? | Live record/run differential + a Pythagorean over/underperformance callout, computed fresh every load |
| **Player Impact** | Who's actually driving the team's value? | Real roster season stats run through a documented sabermetric formula (see below) |
| **Lineup Efficiency** | Who are the offensive engines? | OPS vs. plate appearances, live roster stats, filterable by playing time |
| **Win Streak Explorer** | What was their best stretch? | Auto-detects the actual longest win streak from the season's real game log — not hardcoded |
| **Projections** | Where do they end up? | Rest-of-season Pythagorean projection, a win-pace chart, and a projected division order |
| **Predictions** | Who do they beat next? | Win probability for each upcoming scheduled game, via the log5 method |

A season switcher (2025 Final / 2026 Live) re-fetches everything for that year — including a completed-season retrospective view for Projections and a "season complete" state for Predictions.

## Why real data, not a fixture

The MLB Stats API sends `Access-Control-Allow-Origin: *`, so it can be called straight from client-side `fetch()`. That means every page load shows genuinely current standings, schedules, and player stats — including real async loading and error states (see `LoadingState`/`ErrorState`), not just a chart library demo with numbers typed into an object.

## The sabermetrics, honestly

There's no free source for official WAR or wRC+ (FanGraphs/Baseball-Reference proprietary park factors and replacement-level baselines aren't public). Rather than fake it, `src/lib/sabermetrics.js` computes transparent, documented approximations from real box-score stats:

- **Pythagorean win%** — `RS^1.83 / (RS^1.83 + RA^1.83)`, the standard Bill James run-differential expectation. Drives the projections, the "over/underperforming" insight, and the log5 predictions.
- **log5 win probability** — Bill James' method for head-to-head win odds from two teams' win percentages, plus a ~4-point home-field adjustment.
- **Batting runs above average** — the actual wRAA formula: real wOBA linear weights (Tom Tango's constants) converted to runs, just missing park factors. Closer to real sabermetrics than a plain OPS comparison.
- **Pitching runs saved above average** — `(league avg ERA − player ERA) × (innings / 9)`.

Every formula is named for exactly what it computes, and the Player Impact tab links back to the source so the methodology isn't a black box.

## Tech stack

- **React 19** + **Vite 7** — component structure, fast dev/HMR
- **Recharts 3** — bar, scatter, and line charts
- Plain `fetch()` against the MLB Stats API — no data-fetching library, no backend
- Plain CSS (no framework) — dark, stat-dashboard aesthetic

## Project structure

```
src/
  lib/           MLB API client, sabermetric formulas, raw-response → view-model transforms
  hooks/         useSeasonData — fetch + derive + cache per season
  components/    one file per view/UI piece
  App.jsx        shell: season switcher, tabs, loading/error states
```

## Running locally

```bash
npm install
npm run dev
```

Then open the printed `localhost` URL.

```bash
npm run build    # production build
npm run lint      # eslint
```

## Ideas to extend this

- TypeScript, component tests (Vitest + RTL), CI on PR
- Routing so each tab/season is a real shareable URL
- Deploy (Vercel/Netlify — this is a static Vite app, one click)

## Author

David Watkins
University of Michigan
Computer Engineering, Data Visualization and Sports Analytics focus
