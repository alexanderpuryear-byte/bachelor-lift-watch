# Step 10: audit findings

Baseline: live site at `1aa7673`, December 30, 2026. 19 days open, 38.9% season, 64.9% on December 30, seven of nine lifts.
Refinement branch: `post-launch-refinement-v1`. Not merged. Not deployed.

I tested each finding before acting on it.

## Confirmed

| # | Finding | Evidence | Result |
|---|---|---|---|
| 3 | Replay announced the wrong statuses | Two causes. The words were built one step before the state updated. Words already waiting were never cancelled. On the live code, 348 of 858 readings over 14 days were wrong. 26 of 33 checks failed | Fixed. 33 of 33. 858 readings and 7,490 statuses match the raw record |
| 17 | The mountain could slide up inside its frame | Real, not a testing artifact. The frame hid its overflow but could still be scrolled by code. Focus or "scroll into view" from a tool, an extension or an assistive device could trigger it. Ordinary Tab keys did not. 16 of 20 checks failed | Fixed at the source. The frame can't scroll. 20 of 20. No scroll resets |
| 14 | The slider had a broken name | It read "were open for of its scheduled day" | Now "Outback operating time as a percentage of scheduled hours", with "50% of the scheduled day, 7.1 points" |
| 4 | A newcomer couldn't tell what the number meant | The first sentence needed the method to make sense | The heading is the question. The label and two plain facts follow |
| 5 | Four measures ran together | The day's score came before its label | The day reads date, score, label, lifts ran. The season reads question, score, label |
| 6 | The best story was in the footer | 5,000 pixels down on a desktop | One line under the mountain, with the tagline |
| 7 | 64.9% looks wrong for a day when seven lifts ran almost all day | Those seven ran 96% of their hours. Northwest and Summit are 32.6% of the total height | The page now says so |
| 8 | Comparison copy was hard to read, and two dashed lines meant different things | Seen | Rewritten. The other day is a solid white mark. Dashes mean the season average only |
| 8 | The panel and the numbers disagreed mid-change | Seen. The panel said Score while the numbers were still feet | One value now drives both |
| 9 | "What each check found" was untrue | The list shows changes | "Recorded changes" |
| 10 | Forty comments made a wall | 41 opened at once | Nine at a time |
| 12, 13 | Awkward average copy, repeated method opening | Seen | Rewritten |
| 15 | One narrow Instagram post in a wide space | Cause found: the widget's own width is set to 320 | Page side improved. The width is a setting only you can change |
| 16 | The ending was thin | The painted mountain met flat drawn trees | The page's own snow now closes the scene. Larry's last line sits on it |

## Not confirmed

| # | Finding | What I found |
|---|---|---|
| 17 | Ordinary keyboard use breaks the layout | Couldn't reproduce it, before or after. Only scrolling by code did it |
| 14 | Changing the lift doesn't update the rest | It did, and does. Only the name was wrong |
| 20 | The nightly summary may already exist | It doesn't. It was never installed |
| 9 | Replay may show the wrong score | The Daily Lift Score stays the full day's score throughout. Correct before and after |
| 12 | Values might be typed in | None are |

## Disagreed

| Suggestion | What I did | Why |
|---|---|---|
| "Six lifts ran on both days. They stayed open longer on December 25" | "Five lifts ran on both days. Each was open longer on December 25." | It isn't true. Red Chair ran only on the 24th. Pine Marten ran only on the 25th |
| "From Larry's notebook" | Kept "Overheard on December 24" | It keeps the date on the quote. The other reads as if Larry said it |
| "Show me the average" | "See how they average out" | The average is already on screen |
| "the spreadsheet needed a social media presence" | "the ledger needed…" | Larry uses a pencil |
| A "This season" label over the number | Left out | The heading and label already do it. A third label pushes the mountain down |
| A story on the mountain | Placed just under it | At 390 px there is no clear space on the mountain that doesn't cover a lift |
| Replace the button for lifts in every row | Underlined the lift names | You asked for no extra buttons. An underline is the oldest hint there is |

## Found along the way

- An old link to `#instagram` landed on the footer. Fixed.
- At large text sizes the tagline pushed the page sideways. Fixed before it shipped.
- The nightly share picture uses an older phrase and the old mountain. Protected job, so only a recommendation. See the sharing review.
