# Step 9: late season summary file

**Status: live since December 31, 2026** (commit `639cec2` on `main`). The live job also runs after each share card run, as a backup, and tries its push twice. The rest of this page is the original proposal.

## The result

Slow phone in a simulation, time to the largest paint. Target 2.5 seconds.

| Published days | Now | With the summary |
|---|---|---|
| 18 | 2.09 s | 1.98 s |
| 90 | 2.85 s | 1.94 s |
| 180 | 3.81 s | 1.94 s |

It stops getting slower as the winter grows.

## How it works

1. After 5 PM Pacific a small job runs the site's own scoring code over the published days. It writes `data/summary.json`. About 2.4 KB compressed today.
2. The page draws from that file first.
3. Then it reads every day file behind the page and scores them as it does now. If anything differs, the day files win and the page corrects itself.

So the day files stay the only source of truth. The summary is a head start.

## When the page refuses it

| Case | What happens | Tested |
|---|---|---|
| Missing, or a server error | Loads as it does now | Yes |
| Cut off, empty or a newer format | The same | Yes |
| One day behind | The same | Yes |
| Made from another lift list | The same | Yes |
| A daily or season score that doesn't add up | The same | Yes |
| Holds a day that isn't published yet | The same. Today stays hidden before 5 PM | Yes |
| A past day was corrected after it was written | Draws, then moves to the corrected score by itself, seconds later | Yes |
| Day files won't load | Keeps the summary and says how old it is | Yes |

The job also runs again when a person changes a day file, the lift list or the scoring code.

## Checked against production

- December 29 snapshot: season, 18 daily scores and the ranking are identical to the production scoring block.
- Published data through December 30: the same, 19 days.
- At 4:59 PM the generator leaves today out. At 5:00 PM it is in.
- 24 of 24 checks pass (`tests/summary.mjs`).

## Files

- `summary/nightly-summary.patch`. The whole change, to review on its own. It applies on top of the V2 release, not on the live site.
- `summary/scripts/summary.mjs`. The generator.
- `summary/.github/workflows/summary.yml`. The job. Its folder is not the repository's, so GitHub does not run it.

The patch adds the script and the job, and one word to two pages. The release already carries the code that can read a summary. It stays asleep until that word is added.

## What to know before saying yes

- **One more commit a day** from the bot.
- **GitHub drops scheduled runs.** There are nine tries a night. If all fail, the page loads as it does now.
- **Between 5 PM and the job's first run**, the page also loads as it does now.
- **The full record still downloads**, just later. It is faster to see, not lighter in total.
- It is not needed at launch. It starts to matter around 60 days.

## My recommendation

Launch V2 without it. Turn it on a week later, when the new site has settled.
