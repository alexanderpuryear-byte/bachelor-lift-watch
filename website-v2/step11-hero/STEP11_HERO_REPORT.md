# Step 11: a new opening, and one scroll into the mountain

December 31, 2026. Code on `hero-scroll-v1`. Live since December 31, 2026 (merge commit `1470b79`).

## What changed

- **Opening.** The question, the Season Lift Score, the days open, and the mountain with nothing on it. Larry rides a chairlift between them.
- **One mountain.** The page has one painting in one place. The opening is extra sky above it. Scrolling moves the page and nothing is pinned or held back.
- **On the way down** the headline fades, the two numbers shrink into one short row, the chair leaves, and the lift lines draw from bottom station to top. Names, statuses and the daily report follow. Scrolling up runs it backward.
- **Over the mountain.** "38.9% Season Lift Score | 19 Days open", then Open, Closed, On hold and Expected in one row.
- **Navigation.** The logo and How It Works. The logo returns to the top. "The Mountain" stays on the How It Works page.
- **Definition.** The sentence that explains the Season Lift Score moved out of the opening to the season section. The score itself links to How It Works.
- **Links.** A link to a day, a lift, the math or a replay opens on the mountain, past the opening.

New files: `site/js/open.js`, `site/css/open.css`. Changed: `index.html`, `site/js/mountain.js`, `site/js/page.js`. Lift coordinates did not change. Scoring, data, scheduled jobs and publishing did not change.

## Where I left the brief

- The headline is gone by 15% of the scroll, not 20%. Any later and it slid under the logo.
- The whole distance is about 300 px on a phone, so one swipe gets there.
- Labels wait under their numbers until the numbers are small. Moving both at once put words on words.
- The reporting Larry appears after the riding Larry leaves, so there are not two of him.
- The small drawing that explained a lift line is now one sentence on desktop. Phones never showed it.

## Checks

All in emulated browsers on Linux. No physical phone, no Safari itself, no screen reader.

| Check | Result |
|---|---|
| Opening and scroll: 11 sizes, 21 stops each way, extremes, links, refresh, rotation, keyboard, reduced motion (`tests/scroll.mjs`) | All passed |
| The same without scroll timelines, as in older Safari (`FALLBACK=1`), at 3 sizes | All passed |
| Regression, scoring and data | All passed |
| Interactions, including touch dragging the timeline | 73 of 73 |
| Accessibility, including contrast on real pixels | 42 of 42 |
| Edge cases | 87 of 87 |
| Replay | 33 of 33 |
| Large text | 16 of 16 |
| Lifts on the mountain, by window size | 468 of 468 |
| Viewport, story, Instagram, How It Works | 20, 25, 12 and 21, all passed |
| Firefox, and WebKit on Linux | 26 of 26 each, WebKit when run alone |

WebKit's replay timing check fails when another browser runs beside it. This computer draws without a graphics chip, and the replay plays at about 14 pictures a second here against 16 on the live site. I gave that check 0.7 seconds more for this reason. A real device was not measured.

Older tests were changed to scroll to the mountain first, to read the days-open number and the before-the-season message in their new places, and to use the one navigation link.

Data extremes: 0.0% and 100.0% scores and 1, 9 and 188 days were written into the page and measured at four sizes. Before the season, an opening day, missing files and no connection were run as scenarios.

## Speed

Emulated slow phone, first visit, three runs, median. The scroll itself averages about 5 ms of work a frame on a phone slowed four times, with or without scroll timelines.

| | Live | New |
|---|---|---|
| Score appears | 2.0 s | 2.2 s |
| Mountain picture finishes | 2.9 s | 2.9 s |
| Largest Contentful Paint | 2.0 s | 3.0 s |
| Layout shift | 0 | 0 |
| Download | 470 KB | 479 KB |

Google's guide for Largest Contentful Paint is 2.5 s. The mountain arrives when it always did. It is now the largest thing on the first screen, so it is the thing being timed. A smaller phone picture would lower it and would cost sharpness.

## Still open

1. Larry was drawn standing. See [LARRY_CHAIRLIFT_ARTWORK_BRIEF.md](LARRY_CHAIRLIFT_ARTWORK_BRIEF.md).
2. A real iPhone. Address bar behavior and scroll feel can only be judged there.
3. The slow-phone number above.
4. On a phone held sideways the opening shows the upper part of the mountain only.

## Going back

Nothing to undo on the live site. If this is merged later, reverting that one merge restores today's page.
