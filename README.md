# The Lift Ledger

How much of Mt. Bachelor's scheduled lift time actually runs. An independent tracker. Not affiliated with Mt. Bachelor.

## How it works

- `.github/workflows/collect.yml` runs every 30 minutes from 9:05 AM to 3:05 PM Pacific.
- `scripts/collect.mjs` reads the lift list behind Mt. Bachelor's lift and trail report, plus summit wind and the snow report. It saves one check to `data/days/<date>.json` and updates each lift's posted hours in `data/lifts.json` when they change.
- `index.html` and `app.js` load those files and score the season in the browser. GitHub Pages serves the site.

Nobody enters anything.

## The score

- Only lifts with more than 300 ft of vertical count.
- Scheduled hours are the operating hours Mt. Bachelor posts for each lift that day. Every hour and percentage is calculated against those posted hours.
- A lift posted with a note in place of hours, such as Select Days Only, has no scheduled hours that day. If the feed posts nothing for a lift, its last posted hours apply.
- A lift's score is the share of its posted minutes that it was observed open. Posted time with no check does not count as run. 100% means open to close on every open day.
- The season score adds up every lift's minutes across every open day. Weather, snow and staffing all count the same: closed is closed.

## Files

| Path | What it holds |
|---|---|
| `data/lifts.json` | Each lift's vertical and last posted hours, or its posted note when no hours are posted |
| `data/index.json` | The list of days with checks |
| `data/days/YYYY-MM-DD.json` | Every check that day, keyed by Pacific time |
| `assets/` | The mountain picture and the lift positions drawn on it |
| `tools/mountain/` | The scripts that render the mountain picture |

## The mountain picture

Rendered from USGS 3DEP elevation (AWS Terrain Tiles) with lift lines, runs and forest from OpenStreetMap. See `tools/mountain/README.md`.
