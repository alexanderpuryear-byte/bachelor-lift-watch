# Step 8: data integrity

**63,757 of 63,757 comparisons match production. No scoring discrepancy.**

The release carries the production scoring block byte for byte. The test runs the live site's code and the release on the same files at the same moment, then compares every number.

| Group | Match |
|---|---|
| Scoring block is identical to production, to `main` and to the December 29 snapshot. The nightly share card reads the same numbers from the release's `app.js` | 6 of 6 |
| December 29 snapshot, every published day | 5,608 of 5,608 |
| Known values from the brief | 6 of 6 |
| Newest production data, through December 30 | 5,942 of 5,942 |
| Simulated 180 days | 52,142 of 52,142 |
| 3:30, 3:45, 4:00 and 4:14 PM checks | 15 of 15 |
| 5 PM rule, in standard and daylight time | 14 of 14 |
| July 31 to August 1 season line | 3 of 3 |
| Every number printed on the methodology page | 21 of 21 |

Each day is compared on: score, lifts that ran, every lift's open share, points, scheduled window, status in order, and the replay state at every check. The season is compared on: score, days open, ranking order, percents, weights, days ran and status shares.

| Snapshot value | Expected | V2 |
|---|---|---|
| Season Lift Score | 37.4% | 37.4% |
| Days open | 18 | 18 |
| December 22 | 56.0% | 56.0% |
| December 24 | 21.6% | 21.6% |
| December 27 | 67.4% | 67.4% |
| December 29 | 32.9%, 5 of 9 | 32.9%, 5 of 9 |

On the newest data the season is 38.9% over 19 days. December 30 is 64.9%, with seven of nine lifts.

## Publishing

- The release never asks for a day's file before 5 PM Pacific that day. At 4:59 PM the request is not made.
- A link to an unpublished day gives the same sentence as a link to a day that never existed.
- The raw file in the repository is public before 5 PM. That is how the live site works too. V2 does not change it.

## When a file is missing

- One missing day means no season score, no ranking and no average. A yellow line names the day.
- A returning visitor sees the last whole ledger with its date instead.
- "Not opened yet" is never said while a day is missing, because the missing day could prove it wrong.

## Production regression

`node tests/regression/check.mjs` passes. The baseline was not touched. `data/`, `scripts/`, `.github/`, `CNAME` and `.nojekyll` match `main`.

Run the comparison again: `node website-v2/step8-review/tests/data.mjs`
