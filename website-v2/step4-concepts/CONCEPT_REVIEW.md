# Step 4 concept review

Three visual directions for the V2 website. Exploratory work on `redesign-v2`. Nothing here is live, approved or production code.

Open `index.html` in this folder for the review gallery. It works from disk. The concepts are also plain pages: `concept-a/`, `concept-b/`, `concept-c/`.

## What was built

| | A, the ruled mountain | B, the alpine poster | C, the living mountain |
|---|---|---|---|
| Mountain | About 176 ruled lines, one per slice of real elevation, drawn live | Flat print planes, real forest and runs | Dimensional render with trees, haze and the Cascades behind |
| View, desktop | North-northeast | Northeast | North-northeast |
| View, phone | East-northeast, steep | East-northeast, steep | Northeast, lower, with sky |
| A day in the season | A column built from its lifts | A tree. Its height is the score, each tier is a lift | A beam of light |
| The score | Lifts stand on feet rules, then lie end to end on a 0 to 100% ruler | Lifts stand as poles, then stack into that day's tree | Lifts stand as beams, then gather into one column |
| The average | Tops filled into gaps around one gold line | Trees trimmed level | One line across all days |
| Larry | In the margin, beside the rule | Standing in the snow at the end of the season's trees | On the flat below the mountain, only when he has a note |

All three use the same published record, through December 29, 2026: Season Lift Score 37.4%, 18 Days Open, Daily Lift Score 32.9%, 5 of 9 lifts. `shared/build-data.mjs` runs the production scoring block, unchanged, at a fixed commit and clock. It stops if any number differs from the regression baseline.

Terrain is public elevation data. Lift, run and forest positions are OpenStreetMap. Lifts are not moved. Vertical scale is stretched for legibility, by the same factor across each picture.

## How status is shown

| Status | Mark | Words |
|---|---|---|
| Open | Thick green line, for the part of the day it was open | Share of the day |
| Did not run | Thin, solid, pale line | Did not run |
| Not opened yet this season | Dashed or dotted line | Not opened yet |
| No data | Short ticks | No data, or gap in checks |

Coral, gold and lavender appear only in the detail strip for one lift on one day. On phones the words move off the mountain and into the lift view and the list.

## Critique log

**A, round one.** The far half of the mountain hid the near half. Snow shading broke into loose dashes. Names collided. The phone view cut the peak at the left edge. Fixed by redrawing front to back, smoothing the shading data, moving names and choosing a new phone angle.

**A, round two.** The phone score view had no lift names. The small phone put terrain behind text. The average chart did not sit on the page rules. The tablet page ran off the side. All fixed.

**B, round one.** The ridges cut the bottom off the big number. Season trees vanished against the forest. The score poles were too thin to read. Fixed by moving the number between the ridges and the mountain, raising a snowbank behind the trees and thickening the poles.

**B, round two.** The summit hid the decimal point, so 37.4 could read as 374. The number is now smaller and higher. Small phones cut the number. Larry was under his minimum size on phones, so phones use his portrait. The tablet now uses the phone layout.

**C, round one.** Text sat on the orange horizon and lost contrast. The phone mountain was too steep to show any sky. Larry stood on top of lift names. Fixed with a new phone camera, a lower mountain and a new spot for Larry.

**C, round two.** The page never said Mt. Bachelor. The detail strip was unreadable over the sky. Larry's note ran into the date. All fixed.

## What was checked

Observed in Chromium, with viewport simulation. No physical phone was used.

- Rendered at 375x667, 390x844, 430x932, 768x1024, 1440x900 and 1920x1080.
- Tested by script at 1440x900 and 390x844: open and close the score, drag the season, arrow keys, Home, End, Escape, pick a lift on the mountain, pick a lift in the list, open a day from the comparison. All worked in all three.
- The score transition held a median 17 ms frame in all three. A dropped to 50 ms on its slowest frames at desktop size. This was a cloud machine, not a phone.
- No text under 14 px on the home pages.
- Homepage prose, counted by script and including headings, buttons and the footer: A 86 words, B 109, C 114. Data, labels and Larry's notes are not counted.
- Artwork for the first screen: A about 0.5 MB desktop and 0.25 MB phone, B 0.57 and 0.25, C 0.9 and 0.45. The five Lato files add about 1 MB in every concept and need trimming before production.

Not tested: real phones, sunlight, slow networks, screen readers, and people. No one has been asked to use these yet.

## Matrix

Scores out of 10. These are professional judgment, except where the section above gives a measurement.

| | A | B | C |
|---|---|---|---|
| Originality | 8 | 9 | 6 |
| Visual impact | 8 | 10 | 9 |
| Brand recognition | 7 | 10 | 6 |
| Emotional connection | 6 | 9 | 9 |
| Mountain quality | 8 | 9 | 9 |
| Data clarity | 9 | 8 | 7 |
| Score comprehension | 9 | 9 | 8 |
| Typography | 8 | 9 | 7 |
| Mobile usability | 8 | 8 | 7 |
| Interaction potential | 9 | 9 | 7 |
| Larry integration | 7 | 10 | 5 |
| Shareability | 7 | 10 | 8 |
| Repeat-visit value | 9 | 8 | 7 |
| Accessibility | 8 | 8 | 6 |
| Performance feasibility | 7 | 9 | 7 |
| Development complexity, higher is easier | 6 | 8 | 7 |
| Long-term maintainability | 8 | 8 | 6 |
| Award potential | 8 | 9 | 7 |

## Assessment

**A** is the most precise. The mountain flattening into the ledger's own rules is the best single transition of the three. Its weakness is warmth. At thumbnail size it can pass for a very good technical chart, and Larry is a guest in the margin.

**B** is the most ownable. Midnight type behind a gold sky, with a yeti at the end of a row of trees, does not look like any other ski site or data site. Its weakness is noise. Nine white tags, nine cables and a forest compete on the mountain, most of all on a phone. A season of 180 days also turns trees into spikes and loses the tiers.

**C** is the most beautiful at first sight and the least distinctive after that. A glowing mountain at dusk is a look other sites can have. Larry's flat drawing sits on the render instead of in it. The sky also reads as weather, so the page has to say it is not.

## Recommendation

**B, the alpine poster.** It is the only one where the mountain, the numbers, the season and Larry are one picture. The tree earns its place: it is the day, the score and the season at once. It overturns the Step 3 recommendation, which was A.

No hybrid. A's rules and C's light belong to their own worlds. B should fix its own weaknesses in its own language:

1. Calm the mountain. Fewer or smaller tags, and names on demand on phones.
2. Design the 90 and 180 day forest on purpose, so a full season is a landscape and not a row of spikes.
3. Decide how the ticket behaves when a lift is selected. It covers Northwest.

Strongest idea in each: A, the mountain flattens into the ledger. B, a day is a tree and the season is a forest. C, the page opens with a sentence, not a number.

## Unproven

- Whether people understand the tree without being told.
- Whether locals recognize the phone angles.
- Smoothness, heat and battery on real phones.
- Readability in sunlight.
- How the art behaves when it loads slowly.
- Tree width is fixed and only height carries the score. The eye may still read area.

## Artwork needed if B is chosen

- Larry standing in snow, full color, side or three-quarter view, made for this scene.
- Larry at small size for phones, full figure. The current minimum is 160 px, so phones only have room for his portrait.
- An illustrator's pass over the mountain. The shapes here are computed from real data and are good. A hand would simplify them.
- A family of conifers for the season, drawn to work from 60 px down to 3 px wide.

The Larry notes are draft copy. Facebook group quotes are not in the concepts. In B they would sit in the selected day's ticket or directly below the poster.

## Files

- `shared/` data, simulated fixtures, fonts, approved artwork, terrain scripts. The terrain scripts are kept for reference and expect their downloaded elevation tiles beside them.
- `shared/simulated.js` holds invented 180-day numbers for layout tests only. The first 90 make the 90-day test. The gallery labels them.
- `review/run.sh` rebuilds every screenshot. The branch keeps the comparison sheets and home screens. The full set is in the project files.
