# Bachelor Lift Watch

An independent tracker of how much of Mt. Bachelor's big-lift capacity actually runs each day. Not affiliated with Mt. Bachelor.

## How it works

- `.github/workflows/collect.yml` runs every 15 minutes through the lift day.
- `scripts/collect.mjs` reads Mt. Bachelor's public lift feed, summit wind from Open-Meteo and the snow report. It saves one check to `data/days/<date>.json`.
- `index.html` and `app.js` load those files and score each day in the browser. GitHub Pages serves the site.

Nobody enters anything. The site updates itself.

## The score

- Big lifts have more than 300 ft of vertical. Settings live in `data/lifts.json`.
- Efficiency is the share of big-lift scheduled hours that ran. 100% means every big lift ran open to close.
- Weather or snow covers closed hours when Mt. Bachelor posts a weather reason, when summit gusts top the lift's wind limit, or when the lift has not opened yet this season.
- Should have run is every other closed hour: staffing, breakdowns and lifts left off the schedule.

## Files

| Path | What it holds |
|---|---|
| `data/lifts.json` | Each lift's vertical, standard hours and wind limit |
| `data/index.json` | The list of days with checks |
| `data/days/YYYY-MM-DD.json` | Every check that day, keyed by Pacific time |
| `data/raw/lifts-sample.txt` | The first raw feed response, kept to check the parser |

## Run a check by hand

Actions tab, Lift check, Run workflow. Or locally with Node 20:

```
node scripts/collect.mjs
```
