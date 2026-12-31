# Step 9: performance report

**How it was measured.** Headless Chromium 159 on a 4 core Linux machine. The "slow phone" is a simulation: processor slowed four times, 1.6 Mbit/s, 150 ms delay. Middle of three runs. No physical phone was used.

## First load, before and after Step 9

Step 9 adds the Instagram section. Nothing of it loads here.

| | Step 8, no Instagram | Step 9, with Instagram | Budget |
|---|---|---|---|
| Phone, 18 days | 458 KB, 54 requests | 464 KB, 56 requests | 750 KB |
| Desktop, 18 days | 519 KB | 525 KB | 1,100 KB |
| Phone, largest paint | 2.08 s | 2.09 s | 2.5 s |
| Desktop, largest paint | 0.53 s | 0.50 s | 2.5 s |
| Layout shift | 0.000 | 0.000 | |
| Requests to Elfsight | 0 | 0 | 0 |

The 6 KB is the new code and styles.

## What Instagram costs when someone reaches it

About 307 KB, before photos. Photos were blocked on this machine and are not counted. See the Instagram document.

## Late in the season, slow phone

| Days | Step 9 | With the proposed summary file |
|---|---|---|
| 18 | 464 KB, 2.09 s | 467 KB, 1.98 s |
| 90 | 475 KB, 2.85 s | 453 KB, 1.94 s |
| 180 | 515 KB, 3.81 s | 454 KB, 1.94 s |

**Without the summary, 90 and 180 days still miss the 2.5 second target.** The summary is a proposal and is not in the release. With it, the day files load after the first paint, so they are missing from some of those KB figures.

## Movement, slow phone

| | Middle frame | Late frames | Long tasks |
|---|---|---|---|
| Fast dragging, 18 days | 16 ms | 3 of 242 | 0 |
| Fast dragging, 180 days | 16 ms | 2 of 244 | 0 |
| Mountain to math and back, four times | 16 ms | 6 of 823 | 0 |
| Replay | 16 ms | 0 of 311 | 0 |

A tap paints its answer in 32 ms at worst. Dragging makes no network requests.
