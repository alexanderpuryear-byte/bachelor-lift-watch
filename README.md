# The Lift Ledger

How much of Mt. Bachelor's scheduled lift time actually runs. An independent tracker. Not affiliated with Mt. Bachelor.

A website redesign is in progress on the `redesign-v2` branch. [DIGITAL_EXPERIENCE_GUIDELINES_V2.md](DIGITAL_EXPERIENCE_GUIDELINES_V2.md) governs it. This README describes the current site.

## How it works

- `.github/workflows/collect.yml` runs every 15 minutes from 9:00 AM to 4:00 PM Pacific. An outside timer (cron-job.org) starts each check on time through GitHub's API with `source=timer`. GitHub's own schedule is the backup and skips a slot the timer already covered.
- `scripts/collect.mjs` reads the lift list behind Mt. Bachelor's lift and trail report, plus summit wind and the snow report. It saves one check to `data/days/<date>.json` and updates each lift's posted hours in `data/lifts.json` when they change.
- `index.html` and `app.js` load those files and score the season in the browser. GitHub Pages serves the site.
- The page updates once a day at 5 PM Pacific. Checks keep landing in `data/` every 15 minutes, but the page shows a day's checks only from 5 PM that day.

Nobody enters anything.

## The score

- Only lifts with more than 300 ft of vertical count.
- Scheduled hours are the operating hours Mt. Bachelor posts for each lift that day. Every hour and percentage is calculated against those posted hours.
- If no hours are posted for a lift that day, its last posted hours in `data/lifts.json` apply. Red Chair is posted as Select Days Only and is scored on 9:00 AM to 3:30 PM.
- Each check's status holds until the next check or the end of posted hours. Checks from before the posted open don't count, and the first check after it also covers up to 45 minutes before it.
- Each lift's weight is its vertical feet divided by the total vertical of every scored lift. A day's percent multiplies each lift's weight by the share of its posted time the checks found open, then adds them up. Example: a lift with 14.2% of the vertical that runs half its posted time adds 7.1 points. Posted time that no check covers does not count as run. The page spells this out in the "How the score works" section, with each lift's weight drawn from `data/lifts.json`.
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
| `assets/` | The mountain picture and the lift positions drawn on it |
| `tools/mountain/` | The scripts that render the mountain picture |

## The mountain picture

Rendered from USGS 3DEP elevation (AWS Terrain Tiles) with lift lines, runs and forest from OpenStreetMap. See `tools/mountain/README.md`.

## The mountain map

- The "Every day since opening day" bar chart picks the day. One bar per open day, height = that day's percent. It drives the map and the day section.
- The key uses Mt. Bachelor's four statuses and symbols in brand colors: open (check, green), closed (x, coral), on hold (minus, gold), expected (plus, lavender). Posted time with no check is pale and labeled No Data.
- Each lift line runs in time order from the posted open at the bottom terminal to the posted close at the top. Each status gets a stretch of line in proportion to its minutes. Only open time counts as run.

## The share card

`assets/share.png` is the link preview image. `.github/workflows/share-card.yml` redraws it just after 5 PM Pacific:
`node scripts/season.mjs | python3 scripts/share_card.py`. `season.mjs` runs the scoring code from `app.js`, so the card always matches the page. Fonts are Lato under the SIL Open Font License (`assets/fonts/OFL.txt`).

## Larry

Larry, the Chief Chairlift Correspondent, lives in a strip between the lift rankings and Instagram. He pops up from behind the snow line when the strip scrolls into view, walks over, says one line from the copy bank, glances at his clipboard as if he has noted it, and stands still. Point at him and he looks up. Tap him for another line; a startled hop, a new spot, a new line. Tap four times fast and he squints. He never covers a chart, key or control, and with reduced motion he just stands there with his line.

- Art: `assets/larry/larry_classic_full_color_v1.svg`, cut by `tools/larry/rig.py` from the design system's master `tools/larry/larry_classic_master_v1.svg`. Nothing is redrawn: the script slices the master into named groups (legs, torso, head, pom, arms, eyes, pupils, brows, mouth) and fills the gaps a moving part would leave. Rerun it if the master changes.
- Motion and lines: `larry.js`. His lines are evergreen and never state live lift status.
- Rules: the Larry mascot guidelines v1.3. The master brand guidelines win where they differ.

## The group quotes

"Meanwhile, on Facebook." shows what people said about the lifts in the Mt. Bachelor conditions group on Facebook, for the day picked on the day chart. A daily email, subject "Facebook group update YYYY-MM-DD 4:00pm PT", lists the posts and comments. At 4:15 PM Pacific the body is saved to a file and run through `python3 scripts/quotes.py YYYY-MM-DD body.txt`, which writes into `data/quotes.json` word for word, without names. Since Dec 16 the email has two sections. "Previous day (after 4:00pm PT)" holds comments made after the last email; those are added to the end of the day before, skipping any already there. "Current day (through 4:00pm PT)" replaces that day's list. A day with no quotes gets an empty list and the page says "No lift chatter to report that day." A day with no entry, or before the first collected comment, says the comments aren't available instead. Today's quotes show from 5 PM with the rest of the day.

When `app.js` or `larry.js` changes, bump the `?v=` on its script tag in `index.html`. Browsers keep the old file for up to 10 minutes otherwise, and a new page with old code shows empty sections.
