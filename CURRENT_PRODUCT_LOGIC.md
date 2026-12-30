# Current product logic

How the live site works today. A technical reference for keeping V2 honest.

Verified on December 30, 2026 against `main` at `c29d3e0`, with data through December 29, 2026. The rules themselves are summarized in [section 5 of the V2 guidelines](DIGITAL_EXPERIENCE_GUIDELINES_V2.md#5-scoring-and-data-protection). This file covers where they live and how they connect.

## Data flow

1. cron-job.org starts a check every 15 minutes, 9 AM to 4 PM Pacific. GitHub's own schedule is the backup. The 2:45 PM run stays on and saves 3:00 through 4:00.
2. `scripts/collect.mjs` reads Mt. Bachelor's public lift feed and adds one check to `data/days/YYYY-MM-DD.json`. It updates `data/index.json`, and `data/lifts.json` when posted hours change.
3. A separate daily task runs `scripts/quotes.py`, which writes `data/quotes.json`.
4. GitHub Pages serves `main`. Checks are public as soon as they are pushed.
5. The browser loads the index, lift list, map positions, every day file and the quotes. `score()` in `app.js` does all scoring there. Nothing is scored on a server.
6. The page reloads the data every 5 minutes while it is visible.
7. Just after 5 PM Pacific, `scripts/season.mjs` runs the same scoring block and `scripts/share_card.py` draws `assets/share.png`.

## The scoring code

All of it is in root `app.js`, inside the protected block.

| Function or constant | What it does |
|---|---|
| `MIN_VERTICAL_FT` (300) | A lift is scored only above this |
| `MAX_GAP` (45) | Minutes the first check may cover before itself |
| `PUBLISH_MIN` (5 PM) and `publishedDays()` | The publication gate |
| `pacific()` | The current date and time in Pacific, daylight time included |
| `season()` | Keeps the days in the current season, August 1 to July 31 |
| `publicOpen()` | Whether any public lift was open in a check |
| `scheduled()` | A lift's hours that day: posted that day, or the last posted hours |
| `parse()` | A day's checks in time order |
| `score(days, lifts)` | Everything below |

`score()` returns:

| Field | Content |
|---|---|
| `eff` | Season Lift Score |
| `daysOpen`, `first`, `last`, `label` | Days Open and the season's range |
| `rows` | Lifts in ranked order: `pct`, `days`, `vertical`, and `share` by status |
| `history` | One entry per open day: `date`, `pct`, `ran`, `notRan`, `checks`, `segs` |
| `latest` | The last good published check |

`segs` is the important one for V2. For each scored lift it holds the day in order: `[[status, minutes], ...]`, from scheduled open to scheduled close.

Lift weights on the page come from `drawWorth()`, outside the block. It uses the same verticals.

## Checks, gaps and what a score can miss

A check is one status per lift at one moment. The score fills the time between checks.

- **Carry-forward.** A status holds until the next good check, or the scheduled close.
- **Failed checks.** A check with an error is ignored, as if it never ran. The last status carries on.
- **Before opening.** A check from before the scheduled open is ignored.
- **The first check.** It also covers up to 45 minutes before itself.
- **Uncovered time.** Scheduled time earlier than that has no status. It does not count as open. It stays in the denominator, so it lowers the score. The page calls it No Data.
- **After the last check.** The last status holds to the scheduled close, however long that is.

So a missed check can change a score in either direction:

- The last status was closed and the lift opened during the gap. The score reads low.
- The last status was open and the lift closed during the gap. The score reads high.
- The day's first good check came more than 45 minutes after opening. The time before that counts as not run.

Even with no missed checks, a change between two checks is recorded up to 15 minutes late, and a short opening or closure can be missed.

Through December 29, no scored lift has any uncovered time.

## Publication gate

A day is hidden until 5 PM Pacific on that date. This happens in the browser.

- `score()` applies it to scores, history, rankings and the last checked time.
- Quotes appear only for days in `history`, so the gate covers them too.
- The raw files are public earlier. The gate is a presentation rule, not a lock.
- V2 must read days from `score()` output. It must not list or draw a day straight from `data/`.

## The share card

- `season.mjs` cuts the block out of `app.js` at two text markers: `const MIN_VERTICAL_FT` and `/* ---------- masthead numbers`.
- `share_card.py` needs `assets/logo-reverse.png`, `assets/mountain-1200.webp` and `assets/fonts/*.ttf`.
- Break any of these and the nightly card stops updating.

## Protected code

See [Protected files](DIGITAL_EXPERIENCE_GUIDELINES_V2.md#protected-files) and [Ties that are easy to break](DIGITAL_EXPERIENCE_GUIDELINES_V2.md#ties-that-are-easy-to-break).

The page code around the block may change. `score()` is private to `app.js` today. V2 can hand it to other scripts with one line outside the block. `app.js` also starts drawing the old page as it loads, so V2 has to separate the two without touching the block.

## Assumptions in the current method

- Mt. Bachelor's reported status is taken as true.
- Posted hours are the denominator, whether or not a lift has opened for the season.
- Red Chair posts no hours. It is scored on 9:00 AM to 3:30 PM, held in `data/lifts.json`.
- A posted hours change applies to the whole day. The last posted value that day wins.
- A status word the collector does not know is saved as closed.
- Vertical figures in `data/lifts.json` are current. Changing one would change every past day.

## Data available for visualization

| Data | Where | Use in V2 |
|---|---|---|
| Lift status sequence per day | `history[].segs` | Lift lines, history strips, replay |
| Times of the actual checks | `history[].checks[].t` | Showing what was observed and what was carried forward |
| Daily score, lifts ran | `history[]` | Season view, day view, comparison |
| Season percent, days ran, status shares | `rows[]` | Rankings, lift view |
| Lift end points on the picture | `assets/mountain.json` | Map |
| Every lift's mapped line, runs and forest | `mapdata` branch | A richer mountain |
| Group quotes | `data/quotes.json` | Day view |
| Wind, temperature, base depth | `data/days/*.json` | Collected only. Not shown, not scored |

The feed gives no usable reason for a closure. The stored reason field has only ever said `on_hold`.

## Regression check

```sh
git fetch origin main
node tests/regression/check.mjs
```

It needs Node 20 and nothing else. It only reads. It exits with an error if anything differs.

- **Fixed data.** It reads the days and lifts from commit `c29d3e0` in git history. New checks cannot cause a false difference. A shallow clone needs `git fetch --unshallow origin main` first.
- **Fixed time.** It hands the scoring block a set clock: December 29, 2026, 5:00 PM Pacific.
- **What it compares.** Season Lift Score, Days Open, every Daily Lift Score, lifts ran and not ran, every lift's status sequence, lift percents, ranking, weights, days ran and status shares.
- **The gate.** 4:59 PM and 5:00 PM, in standard and daylight time.
- **The rules.** Made-up days cover the 45-minute rule, uncovered time, failed checks, carry-forward, holds and Chipmunk Carpet.
- **The code.** The fingerprint, the extraction markers and the protected files.

`tests/regression/baseline.json` holds results and fingerprints, not raw checks. A separate calculation in Python, using interval arithmetic instead of the app's minute-by-minute count, matched every score in it on December 30.

It does not check what a page displays. When V2 has screens, add a test that compares the numbers on them with `score()`.

Use `--write-baseline` only after Alex approves a scoring change on `main`.
