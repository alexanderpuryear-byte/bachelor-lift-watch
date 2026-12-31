# Step 8: performance

Measured on the complete release with its real data files, not the prototype.

**Conditions.** Headless Chromium 159 on a 4-core cloud server. HTTP/2 with compression, like GitHub Pages. The phone is emulated: 390 by 844, processor slowed 4 times, 1.6 Mbps with 150 ms delay. The desktop: 1440 by 900 at 2x, 10 Mbps with 40 ms delay. Middle of three runs, empty cache. No real phone was used. Plausible is blocked here, so its script is not counted.

## First visit

| | Total | Of that, the record | Mountain drawn | Largest paint | Layout shift |
|---|---|---|---|---|---|
| Target | 750 KB phone, 1,100 KB desktop | | | 2.5 s | |
| Phone, 18 days | 458 KB | 30 KB | 1.37 s | **2.00 s** | 0 |
| Phone, 90 days | 469 KB | 41 KB | 1.40 s | 2.79 s, over | 0 |
| Phone, 180 days | 508 KB | 80 KB | 1.36 s | 3.79 s, over | 0 |
| Desktop, 18 days | 519 KB | 30 KB | 0.28 s | 0.48 s | 0 |
| Desktop, 90 days | 530 KB | 41 KB | 0.28 s | 0.64 s | 0 |
| Desktop, 180 days | 569 KB | 80 KB | 0.30 s | 0.83 s | 0 |

Simulated days compress better than real ones. At today’s 1.5 KB a day a real 180-day record would be about 270 KB. That puts the phone near 700 KB, still inside the budget, and the late-season paint later than shown here.

**The late-season phone is the one miss.** The largest paint is the season number, and the number needs every day. The mountain is up at 1.4 seconds either way. Someone who has been before sees the last checked ledger as soon as the two small lists arrive, if no new day has been added.

The fix would be one small summary file written each night. That needs a change to a scheduled job, which you ruled out. It is worth reopening before February.

## Moving through it

| | Phone, slowed 4 times | Desktop |
|---|---|---|
| Change a day, script and layout | 7 ms, worst 16 | 2 ms, worst 5 |
| Same with 180 days | 6 ms, worst 17 | 2 ms, worst 6 |
| Tap to painted answer, worst of 8 | 26 ms | 18 ms |
| Fast dragging for 4 seconds | 60 frames a second, 1 late frame of 248 | 60, none late |
| Mountain to math and back, 4 times | 60, 2 late of 825 | 60, none late |
| Replay | 60, none late | 60, none late |

No long tasks in any of these. No network requests while dragging. These motion figures were measured over HTTP/1.1, which does not affect them.

## Later requests

- Comments load when someone scrolls near them. Footer art waits until the record is in.
- Every five minutes, while the page is visible: the two lists, the newest day and the comments. The rest is read again only if something changed.
- Earlier seasons load only when the current one has no open day yet.
