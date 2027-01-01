# The Lift Ledger

How much of Mt. Bachelor's scheduled lift time actually runs. An independent tracker. Not affiliated with Mt. Bachelor.

## How it works

- `.github/workflows/collect.yml` runs every 15 minutes from 9:00 AM to 4:00 PM Pacific. An outside timer (cron-job.org) starts each check on time through GitHub's API with `source=timer`. GitHub's own schedule is the backup and skips a slot the timer already covered.
- `scripts/collect.mjs` reads the lift list behind Mt. Bachelor's lift and trail report, plus summit wind and the snow report. It saves one check to `data/days/<date>.json` and updates each lift's posted hours in `data/lifts.json` when they change.
- `app.js` holds the scoring. The files in `site/js/` load the data and draw the pages, all in the browser. `index.html` is The Mountain. `methodology/index.html` is How It Works. GitHub Pages serves the site.
- The page updates once a day at 5 PM Pacific. Checks keep landing in `data/` every 15 minutes, but the page shows a day's checks only from 5 PM that day.

Nobody enters anything.

## The score

- Only lifts with more than 300 ft of vertical count.
- Scheduled hours are the operating hours Mt. Bachelor posts for each lift that day. Every hour and percentage is calculated against those posted hours.
- If no hours are posted for a lift that day, its last posted hours in `data/lifts.json` apply. Red Chair is posted as Select Days Only and is scored on 9:00 AM to 3:30 PM.
- Each check's status holds until the next check or the end of posted hours. Checks from before the posted open don't count, and the first check after it also covers up to 45 minutes before it.
- Each lift's weight is its vertical feet divided by the total vertical of every scored lift. A day's percent multiplies each lift's weight by the share of its posted time the checks found open, then adds them up. Example: a lift with 14.2% of the vertical that runs half its posted time adds 7.1 points. Posted time that no check covers does not count as run. How It Works spells this out, with each lift's weight drawn from `data/lifts.json`.
- The season number is the average of the daily percents. Every open day counts the same. Example: 23.5%, 23.5% and 100% average to 49%.
- A lift's percent is the average of its own daily percents. 100% means open to close on every open day.
- A lift ran on a day if the checks found it open at least once in its posted hours.
- The page shows percents only. Hours stay in the calculation.
- Weather, snow and staffing all count the same: closed is closed.

## Files

| Path | What it holds |
|---|---|
| `data/lifts.json` | Each lift's vertical and last posted hours |
| `data/index.json` | The list of days with checks |
| `data/days/YYYY-MM-DD.json` | Every check that day, keyed by Pacific time |
| `site/` | The website's scripts, styles, fonts and artwork |
| `assets/` | The share card's picture, logo and fonts, and the previous site's pictures |
| `tools/mountain/` | The scripts that render the share card's mountain picture |

## The nightly summary

`data/summary.json` holds the season's scores, ready made, so a slow phone does not wait for every day file. `.github/workflows/summary.yml` writes it after 5 PM Pacific with `scripts/summary.mjs`, which runs the site's own scoring code. It is a head start only. The page still reads and scores every day file, and those win if anything differs. If the summary is missing, old or does not add up, the page ignores it.

## The share card's mountain picture

Rendered from USGS 3DEP elevation (AWS Terrain Tiles) with lift lines, runs and forest from OpenStreetMap. See `tools/mountain/README.md`.

## The website

- The chair on the season chart picks the day. Drag it, tap a column, use the arrow keys or open the calendar. It drives the mountain and the day below it.
- The key uses Mt. Bachelor's four statuses in brand colors: open (green), closed (coral), on hold (gold), expected (lavender). Time with no check is labeled No Data.
- Each lift line runs in time order from the posted open at the bottom terminal to the posted close at the top. Only open time counts.
- Days, lifts, the score explanation and replays have their own links.
- The Instagram feed is an Elfsight widget. `site/js/instagram.js` loads it only when a visitor scrolls near it.

## The share card

`assets/share.png` is the link preview image. `.github/workflows/share-card.yml` redraws it just after 5 PM Pacific:
`node scripts/season.mjs | python3 scripts/share_card.py`. `season.mjs` runs the scoring code from `app.js`, so the card always matches the page. Fonts are Lato under the SIL Open Font License (`assets/fonts/OFL.txt`).

## Larry

Larry keeps the ledger. His drawings are in `site/img/` and his lines are in `site/js/larry.js`. The lines come from the published record and never state live lift status. The Larry mascot guidelines v1.3 set how he looks and sounds. `larry.js` and `assets/larry/` belong to the previous site.

## The group quotes

The ledger page beside the day shows what people said about the lifts in the Mt. Bachelor conditions group on Facebook, for the selected day. A daily email, subject "Facebook group update YYYY-MM-DD 4:00pm PT", lists the posts and comments. At 4:15 PM Pacific the body is saved to a file and run through `python3 scripts/quotes.py YYYY-MM-DD body.txt`, which writes into `data/quotes.json` word for word, without names. Posts and comments from the accounts behind this site are left out with `--skip "Full Name"`, because the section is for what other people say. Since Dec 16 the email has two sections. "Previous day (after 4:00pm PT)" holds comments made after the last email; those are added to the end of the day before, skipping any already there. "Current day (through 4:00pm PT)" replaces that day's list. A day with no quotes gets an empty list, and the page leaves the section out. Today's quotes show from 5 PM with the rest of the day.

Browsers keep files for up to 10 minutes, so a change can take that long to reach a returning visitor.
