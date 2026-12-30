# Step 7 interaction spec

What the prototype does and the rules it follows. The look is Step 6. This file covers behavior only.

## One state

Every part of the page reads `LL.s` in `core.js`. Nothing keeps its own copy.

| Field | Meaning |
|---|---|
| `day` | Selected day. Empty means the latest published day |
| `lift` | Followed lift, or none |
| `view` | mountain, score, replay, season, math |
| `stage` | Step of the score explanation: height, time open, score |
| `vs` | Day being compared inside the score |
| `t`, `playing` | Replay position |
| `level` | Whether the season columns are levelled |
| `ui` | idle, drag, morph |
| `load` | loading, ready, failed |
| `reduced` | Reduced motion |

`LL.go()` is the only way to change it. The mountain, chart, date, score, lift count, day list and Larry all redraw from the same change in the same frame.

## Where the numbers come from

`build/build-data.mjs` runs the untouched scoring block from `app.js`, at a fixed commit, with the clock set to 5 PM Pacific on December 29, 2026. The page receives finished scores. It holds no scoring code. The points in the score view are shares of a finished score, and the tests compare them with the production output.

## Links

| Link | Opens |
|---|---|
| `#2026-12-24` | A day |
| `#northwest` | A lift on the latest day |
| `#2026-12-26-northwest` | A lift on a day |
| `#2026-12-22-score` | The score explanation |
| `#2026-12-24-replay` | Replay, paused |
| `#season`, `#math` | The season explanation, the math page |

- These work on GitHub Pages with no server rules.
- Copy link always writes the date, so the link still shows the same day next month.
- A drag adds one entry to the back button, not one per day. So does a run of arrow keys.
- A date outside the published record opens the latest day with one sentence. The sentence is the same for future, unpublished, closed and invalid dates.

## Ride the season

| Input | Result |
|---|---|
| Drag the chair | Moves day by day. The chair stays under the hand |
| Click or tap a column | Goes to that day |
| Hover | Shows date and score |
| Previous and next, arrow keys | One day |
| Page Up and Page Down | One month |
| Home and End | First and latest day |
| The date | Opens a calendar with every score |
| Latest | Back to the newest published day |

**The chair.** It hangs from the cable on a damped pendulum. Tilt follows acceleration and never passes 9 degrees. The cable dips 3 px when grabbed. On release it settles over the day in 180 ms and never passes it. Nothing moves when it is still.

**Rapid scrubbing.** Numbers change at once. No number counts through values that never happened.

**Phones.** An up or down swipe scrolls the page. A sideways one rides. The hint disappears after the first ride and does not come back on that device.

## A whole winter

- When a column would be under 6 px wide, the chart shows a window of days at 12 px each, with a strip of the whole winter under it.
- Hold the chair at the edge and the window rides on. Tap the strip to jump.
- The calendar reaches any day in three taps: the date, the month, the day.
- The month name stays in view while its days do.
- The baseline is zero and the scale is 0 to 100 at every length.

## The mountain becomes the math

Press "How 56.0% adds up" or the score itself.

1. The terrain dims. The nine lines leave the slope, tallest first, and stand on one baseline by vertical.
2. Recorded time regroups. Green drops to the bottom of each line.
3. The green stacks into one column. Its height is the Daily Lift Score.

- Lines stand in 1.0 second. The full result takes about 2.2 seconds the first time and 1.4 after that. The return takes 0.9.
- Height, Time open and Score are three buttons. Any of them can be pressed at any moment, in any order.
- Pressing Back mid-flight reverses from where the lines are.
- "Compare" appears when another day ran the same number of lifts. White dashes show that day.
- "Check the math" opens a table with vertical, share of height, time open and points to two decimals.
- Return keeps the day and the lift.

## Every day counts the same

"Level the days" moves the part above the average into the gaps below it. Dashed outlines keep the recorded scores in place. A line says it is a demonstration.

## Follow a lift

Pick a lift on the mountain, in the day list or in the ranking. The other eight go quiet but stay usable. The headline becomes that lift's season share, days ran and vertical. The chart changes to that lift's daily share, its own average and a label saying so. The lift stays selected while riding. A lift that has not opened says "Hasn't opened yet this season" and nothing else.

## Replay

- Never starts itself. Runs 16 seconds and keeps real spacing between checks.
- Small ticks are checks. Tall marks are checks that found something different.
- The line of a lift grows only as far as the last recorded status is known to hold.
- Before a lift's scheduled day it says "Not scheduled yet". After it, "Day over". Before the first check, "Not checked yet". None of these say closed.
- The page says "A recording, not the lifts right now".
- The score stays at the full day's value and is labelled "Score for the whole day".
- A day with no change has no replay button. It says "No changes all day".

## Larry

He is still. He speaks on four kinds of day: a lift's first day open, all nine open for the first time, a new highest score, and 50, 100 or 150 days open. The words appear after the page settles, never during a drag. A gold underline drawn under the words is the only motion.

## Motion values

| Name | ms | Used for |
|---|---|---|
| feedback | 90 | Press |
| hover | 150 | Hover and focus |
| lift | 260 | Following a lift |
| ride | 300 | Moving the chair to a chosen day |
| settle | 180 | Chair after release |
| gather and travel | 1,000 | Lines leaving the mountain |
| regroup | 420 | Time open |
| stack | 760 | Score |
| back | about 900 | Return |
| panel | 240 | Calendar |
| level | 1,100 | Season columns |
| replay | 16,000 | A whole day |

Far mountains shift a few pixels while the chair moves. The terrain and the lift lines never do. Reduced motion removes all of it and shows the finished state.

## Changes to approved visuals

1. One line under the season score now says what it measures: "Scheduled lift time that ran."
2. "The average of 18 days open" is a link to the season explanation.
3. The date is a button that opens the calendar.
4. A replay button sits beside "How 32.9% adds up".
5. Phones show Lifts, Season and Math in the header.
6. Short laptop and phone screens get a tighter layout. Step 6 had overlaps there.
7. The share card window is replaced by Copy link. Share images are a later step.
8. Larry's feet are cut by a drawn line, not a picture mask. He was invisible in Safari's engine before.
9. "No data" shows in the main key only when a day has some.
10. Larger text gets its own layout: the mountain first, then the words.

## Files

`core.js` state, links and data. `mountain.js` lines and transformation. `ride.js` chart, chair and calendar. `ledger.js` words, tables, replay and season. `interact.css` styles for this step. `review.*` and `fixtures.js` belong to review mode only.
