# Step 10: performance report

**The refinement loads as fast as the live site. It doesn't load faster.** It adds 6 KB.

**These are lab readings, not real visitors.** Headless Chromium 159 on a 4 core Linux machine, over HTTP/2 like the real host. The "slow phone" is a simulation: processor slowed four times, 1.6 Mbit/s, 150 ms delay. "Desktop" is 10 Mbit/s, 40 ms. Middle of three runs. Differences under about 100 ms are noise. Long seasons are simulated and never leave the test folder.

## Today, 19 days on the site. The test record holds 18

Measured back to back.

| Slow phone, first visit | Live site | Refinement | Target |
|---|---|---|---|
| Transfer | 464 KB | 470 KB | 750 KB |
| Requests | 56 | 56 | |
| Mountain visible | 1.41 s | 1.45 s | |
| Season score visible | 2.03 s | 2.06 s | |
| Largest paint | 2.06 s | 2.08 s | 2.5 s |
| Layout shift | 0.000 | 0.000 | 0.1 |
| Blocking | 254 ms | 240 ms | |
| Slowest tap, by the browser's own clock | 64 ms | 72 ms | 200 ms |

| Desktop, first visit | Live site | Refinement | Target |
|---|---|---|---|
| Transfer | 525 KB | 531 KB | 1,100 KB |
| Largest paint | 0.48 s | 0.52 s | 2.5 s |
| Season score visible | 0.42 s | 0.44 s | |
| Slowest tap | 80 ms | 88 ms | 200 ms |

**Second visit.** 30 KB. Largest paint 0.44 s on the slow phone, 0.19 s on desktop.

**Whole page,** scrolled to the end: about 570 KB on a phone, 650 KB on desktop, without Instagram.

## Later in the season, slow phone, largest paint

| Open days | Live site | Refinement | With the nightly summary |
|---|---|---|---|
| 19 | 2.06 s | 2.08 s | |
| 60 | **2.53 s** | **2.55 s** | 2.00 s |
| 90 | **2.85 s** | **2.86 s** | 2.00 s |
| 120 | **3.18 s** | **3.23 s** | 2.02 s |
| 180 | **3.90 s** | **3.84 s** | 1.98 s |

Bold misses the target. Transfer stays under 535 KB in every case. Desktop stays under 0.9 s in every case. A second visit stays under 0.7 s in every case.

**The summary is not installed anywhere.** I checked. The site opens one small file per day, and on a slow connection the count is what hurts.

The fix is written and tested: `website-v2/step9-review/summary/nightly-summary.patch`. It applies cleanly to this branch. It adds one nightly job that writes one small file, so the first paint needs three small files instead of 180. If that file is missing or old, the site does what it does today. It needs your yes. Mid-February is when it starts to matter.

## Movement

| | Live site | Refinement |
|---|---|---|
| Fast drag, desktop, 180 days: late frames | 2 of 243 | 0 of 249 |
| Fast drag, phone, today: late frames, three runs | 4 to 13 of about 158 | 5 to 12 of about 152 |
| Mountain to score and back, desktop | 0 late | 0 late |
| Replay, five seconds, phone and desktop | 0 late | 0 late |
| Tap to painted answer, worst | 26 ms | 32 ms |

I introduced a stutter in long desktop drags while making these changes. The score's soft shadow was being painted again on every frame, and a line of text was moving the page below. Both are fixed. The numbers above are after the fix.

## Instagram

Nothing loads until you're near it. Then it costs about 320 KB in 13 requests, and blocks the page for 26 to 40 ms. Photos aren't counted. Their host is blocked where I work.

If it's blocked or slow, the space closes and a link takes its place.

## What I can't measure here

Real phones, real networks, and Interaction to Next Paint from real visitors. Plausible doesn't record it. The raw readings are in `results/`.
