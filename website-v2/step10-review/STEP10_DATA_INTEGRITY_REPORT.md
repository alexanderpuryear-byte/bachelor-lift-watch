# Step 10: data integrity report

**The scoring is identical.** `app.js` on the refinement branch is the same file, byte for byte, as on `main`. The site still asks it for every number.

| Check | Result |
|---|---|
| Protected regression test, fixed commit and clock | Passes. Baseline untouched. December 29 snapshot kept |
| Refinement against production's own scoring | 63,738 of 63,738 comparisons match |
| Files under `data/`, `scripts/`, `.github/`, `CNAME`, `app.js` | None changed |
| Published record as of December 30 | 6 of 6 |

## December 30, on the page

| | Page | The nightly script |
|---|---|---|
| Season Lift Score | 38.9% | 38.8716 |
| Days open | 19 | 19 |
| Daily Lift Score | 64.9% | |
| Lifts that ran | 7 of 9 | |

Every published day, as the refinement shows it:

| Day | Score | Ran | Day | Score | Ran |
|---|---|---|---|---|---|
| Dec 12 | 21.2% | 2 | Dec 22 | 56.0% | 6 |
| Dec 13 | 21.2% | 2 | Dec 23 | 56.0% | 6 |
| Dec 14 | 14.7% | 2 | Dec 24 | 21.6% | 6 |
| Dec 15 | 18.9% | 3 | Dec 25 | 58.1% | 6 |
| Dec 16 | 20.7% | 2 | Dec 26 | 48.9% | 7 |
| Dec 17 | 26.9% | 3 | Dec 27 | 67.4% | 7 |
| Dec 18 | 26.3% | 4 | Dec 28 | 62.1% | 7 |
| Dec 19 | 34.6% | 5 | Dec 29 | 32.9% | 5 |
| Dec 20 | 38.5% | 5 | Dec 30 | 64.9% | 7 |
| Dec 21 | 47.8% | 6 | | | |

## What the 63,738 comparisons cover

Season score, daily scores, days open, each lift's percentage, ranking order, vertical weights, points per lift, the length of every status segment, missing-check handling and the 5 PM gate. They run on the real record, on simulated full seasons and on odd cases.

Replay is checked apart: 7,490 spoken and shown statuses against the raw record. Shared links are checked in the interaction suite.

## New text that uses numbers

- **Observations.** Each is worked out from that day and earlier days. The test rebuilds them independently for real and simulated seasons.
- **"Almost a third".** Northwest is 18.87% of the total height and Summit is 13.76%. Together, 32.63%.
- **"Eight above, eleven below".** Counted at the precision shown. Days that match the average are counted apart.
- **"Five lifts ran on both days".** Compared lift by lift. "Open longer" appears only when it's true of every one of them.
- No score is typed into the code. A test looks for them.

## Unchanged rules

Checks from 9 AM to 4 PM Pacific, inclusive. Publication at 5 PM Pacific. A missed check can make a score differ from what happened, and the site says so.

No scoring or data problem was found.
