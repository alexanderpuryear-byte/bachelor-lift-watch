# Step 7 test results

December 30, 2026. Everything ran on one Linux machine with emulated screens. No physical phone was used. No outside person tested it.

## Summary

| Check | Result |
|---|---|
| Main regression, `tests/regression/check.mjs`, baseline untouched | All passed |
| Numbers on the page against production scoring | 2,205 of 2,205 |
| Interactions in Chromium 159 | 79 of 79 |
| Firefox 162 | 17 of 17 |
| WebKitGTK 2.52.6 | 17 of 17 |
| Layout, 15 screen sizes, 11 states | 164 of 165 clean |

WebKitGTK is the engine inside Safari, built for Linux. It is not Safari. It does not prove Safari on an iPhone.

## Numbers

Confirmed on the page: season 37.4%, 18 days open, December 29 at 32.9% with 5 of 9 lifts, December 22 at 56.0%, December 24 at 21.6%, December 27 at 67.4%.

Every published day was checked for score, lift percentages, segment lengths, points to nine decimals, lift count and ranking. Replay was compared with the recorded checks for 53,046 lift minutes. Picking a day never changed the season score.

**5 PM gate.** Checked at 4:59 and 5:00 PM Pacific, in standard time, in daylight time and on both sides of each change.

**Unpublished dates.** Eleven bad links were tried: future, closed, malformed and not yet published. All opened the latest published day. The files hold nothing from December 30 or later.

## Interactions

Mouse, keyboard and simulated touch. Dragging, tapping, swiping up over the chart, holding at the edge. Fifteen rapid clicks on the score. Changing the date, resizing and leaving the tab in the middle of the transformation. Back, forward, reload and copied links. Missing replay data, failed data with retry, turning the phone, reduced motion.

## Screens

320x568, 360x740, 375x667, 390x664, 390x844, 430x932, 667x375, 720x450, 768x1024, 844x390, 1024x768, 1280x720, 1366x768, 1440x900, 1920x1080.

The one open item is 320x568. In the score view with a lift selected, the "100" label touches the end of a sentence.

Text at 200% was tested by doubling every font size on a phone and a desktop. The page switches to a stacked layout with no overlaps and no sideways scroll. A desktop zoomed to 200% is the 720x450 row.

## Your eight journeys

I walked these myself. This is not user testing.

| Journey | What happened | Friction found and fixed |
|---|---|---|
| 1. New from Instagram | Score, meaning and the latest day are on the first screen | The number did not say what it measured. It does now |
| 2. Northwest argument | Two taps to a copied link | None left |
| 3. Skied December 24 | Date, day, Replay, Play. Four taps | None left |
| 4. Same count, different score | Score, then Compare. Two taps | None left |
| 5. Skeptic | Check the math shows every factor | The table wrapped on phones. Fixed |
| 6. April, find a December day | Three taps in the calendar | The month name slid out of view. It now stays |
| 7. Before 5 PM | "Today goes in at 5 PM Pacific" is on the first screen | None left |
| 8. Every evening | The answer is there on load. No intro | The page jumped while loading. Fixed |

## Rounds of refinement

**First.** Text overlaps at real laptop heights and Safari's real phone height. The gathering lines looked like a clump, so they now resize first and travel second. Touch drags ended early. Replay links to a day with no changes left controls behind.

**Second.** Larry missing in Safari's engine. Layout jumps on load. No layout for enlarged text. The headline did not explain itself. Labels collided at the end of a replay. The Latest link crowded Larry's hat.

## Accessibility limits that remain

- No test with a real screen reader. Labels, roles and announcements were checked in code only.
- Score labels on phones are about 39 px wide, under the 44 px goal. The buttons above them and the lift list do the same job at full size.
- Lift lines sit close together near the summit on phones. The names and the lift list are the reliable targets.
- Chart columns on phones are narrow. The arrows and the calendar are the precise route.
