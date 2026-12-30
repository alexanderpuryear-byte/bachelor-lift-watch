# Step 6 performance report

Measured December 30, 2026. Every number below was measured on the demo page. None is an estimate.

## Result

| Target | Phone | Desktop | Met |
|---|---|---|---|
| First load: phone 750 KB, desktop 1.1 MB | 401 KB | 484 KB | Yes |
| Fonts: 120 KB | 60 KB | 60 KB | Yes |
| Largest Contentful Paint: 2.5 s | 1.84 s | 0.48 s | Yes |

These are the sharpest screens tested, 3x on the phone and 2x on the desktop.

**The phone's largest paint is slower than before.** It went from 1.38 s to 1.84 s. The old number timed the snow strip, a small file, while the mountain was still missing. The mountain itself now arrives at 2.4 s. Before, it took 11.5 s.

## Test conditions

- Headless Chromium on a cloud machine, not a phone. No real phone was used.
- Phone: 390 x 844, 1.6 Mbps, 150 ms delay, processor slowed 4 times.
- Desktop: 1440 x 900, 10 Mbps, 40 ms delay.
- Local server with gzip. Empty cache. Median of three loads. Bytes as transferred.
- No test conditions had been agreed. I chose these. The script is `tests/perf6.js`.

## All runs

| Page | Screen | First load | After scrolling | Fonts | Requests | Largest paint | Mountain loaded | Layout shift |
|---|---|---|---|---|---|---|---|---|
| Original C1 | phone 390x844 @3 | 2,180 KB | 2,180 KB | 1,096 KB | 21 | 1.38 s | 11.54 s | 0.002 |
| Original C1 | phone 390x844 @2 | 2,180 KB | 2,180 KB | 1,096 KB | 21 | 1.38 s | 11.52 s | 0.002 |
| Original C1 | desktop 1440x900 @1 | 2,333 KB | 2,333 KB | 1,096 KB | 21 | 0.50 s | 1.97 s | 0.001 |
| Original C1 | desktop 1440x900 @2 | 2,333 KB | 2,333 KB | 1,096 KB | 21 | 0.50 s | 1.97 s | 0.001 |
| Refined C1 | phone 390x844 @3 | 401 KB | 480 KB | 60 KB | 22 | 1.84 s | 2.40 s | 0 |
| Refined C1 | phone 390x844 @2 | 302 KB | 381 KB | 60 KB | 20 | 1.68 s | 1.79 s | 0 |
| Refined C1 | desktop 1440x900 @1 | 369 KB | 448 KB | 60 KB | 20 | 0.45 s | 0.38 s | 0 |
| Refined C1 | desktop 1440x900 @2 | 484 KB | 563 KB | 60 KB | 22 | 0.48 s | 0.50 s | 0 |

The original page also downloaded invented test data, about 6 KB. The demo does not. No file downloads twice.

## File by file, phone at 3x

| Part | Original | Now |
|---|---|---|
| Mountain | 517.0 KB | 209.9 KB |
| Sky and ranges | 189.8 KB | 27.8 KB |
| Snow foreground | 13.6 KB | 34.0 KB |
| Larry on the first screen | 20.2 KB | 13.1 KB |
| Larry in the deck chair | 105.1 KB | 31.6 KB |
| Footer picture | 142.3 KB | 47.5 KB |
| Logo | 44.9 KB | 13.6 KB |
| Fonts, five files | 1096.4 KB | 59.7 KB |
| Page, styles, scripts and data | 50.5 KB | 43.1 KB |
| **Total** | **2,180 KB** | **480 KB** |

## File by file, desktop at 2x

| Part | Original | Now |
|---|---|---|
| Mountain | 616.2 KB | 228.7 KB |
| Sky and ranges | 152.4 KB | 26.5 KB |
| Snow foreground | 36.2 KB | 61.5 KB |
| Larry on the first screen | 88.4 KB | 51.2 KB |
| Larry in the deck chair | 105.1 KB | 31.6 KB |
| Footer picture | 142.3 KB | 47.5 KB |
| Logo | 44.9 KB | 13.6 KB |
| Fonts, five files | 1096.4 KB | 59.7 KB |
| Page, styles, scripts and data | 50.5 KB | 43.1 KB |
| **Total** | **2,332 KB** | **563 KB** |

These totals include the parts that load on scroll.

## What changed

- AVIF first, WebP for older browsers. Each screen gets the size it needs.
- Fonts trimmed to the characters in use.
- The footer, deck chair Larry and group quotes load when a reader gets near them.
- The mountain and two main fonts load first.

## What compression costs

I compared the files with the masters at full pixels. Snow, runs, the ridge and the clear edges hold. The forest loses a little fine grain. The dark sky shows no bands, checked with contrast pushed up. See "Compression" in the gallery. I chose larger mountain files than the target needed, to keep that grain.

## Limits

- GitHub Pages adds its own network time. These runs do not include it.
- Heat, battery and real phone speed are untested.
- A new Larry drawing will change his line. An SVG or a small WebP keeps it near today's size.
