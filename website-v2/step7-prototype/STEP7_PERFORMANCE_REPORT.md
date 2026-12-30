# Step 7 performance report

**Conditions.** Intel Xeon at 2.10 GHz, 4 cores, headless Chromium 159 on Linux. Phone: 390x844 at 3x, processor slowed 4 times, 1.6 Mbps with 150 ms delay. Desktop: 1440x900 at 2x, 10 Mbps with 40 ms delay. These are simulations. No real phone was measured.

## Loading

| | Phone | Budget | Desktop | Budget |
|---|---|---|---|---|
| First load | 421 KB | 750 KB | 482 KB | 1.1 MB |
| Requests | 23 | | 23 | |
| Largest paint | 2.0 s | | 0.51 s | |
| Layout shift | 0.000 | | 0.000 | |

Season data is 6.5 KB before compression and replay data is 6 KB. Quotes load as the reader nears them.

The private preview and the single file downloads are one 1.4 MB file each, because every picture is packed inside. They load slower than the table above.

## Interaction

| | Phone | Desktop |
|---|---|---|
| One day change, median | 6.0 ms | 1.7 ms |
| One day change at 180 days | 5.2 ms | 2.8 ms |
| Tap to painted answer, worst of 8 | 19 ms | 14 ms |
| Fast scrubbing, median frame | 16.5 ms | 16.7 ms |
| Fast scrubbing, worst frame | 32.9 ms | 20.5 ms |
| Mountain to math and back, median frame | 16.7 ms | 16.7 ms |
| Mountain to math and back, worst frame | 21.4 ms | 31.1 ms |
| Replay, median frame | 16.7 ms | 16.7 ms |
| Late frames | 0 | 0 |
| Long tasks | 0 | 0 |
| Network requests while scrubbing | 0 | 0 |

A median frame of 16.7 ms is 60 frames a second.

## Why it holds

The chart is drawn once. Riding moves one chair and one highlight. The mountain is a picture that never repaints. Pointer events are folded into one update per frame. Physics stop when the chair is still.

Run it again with `node tests/perf.mjs`.
