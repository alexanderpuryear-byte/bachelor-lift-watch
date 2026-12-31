# Step 8: what was built

The complete V2 website, in `website-v2/release/`. It is plain HTML, CSS and JavaScript. It has no build step and no dependencies. It is not deployed.

## The files

| File | Job |
|---|---|
| `app.js` | The production scoring block, untouched, at the path the nightly share card reads |
| `site/js/data.js` | Loads the published files, checks them, keeps the page current, remembers the last whole ledger |
| `site/js/record.js` | Turns the scoring output into what the page draws. It fails loudly if lift points don't add back to the score |
| `site/js/core.js` | Shared state, words, timing |
| `site/js/links.js` | Shareable addresses, titles, old links |
| `site/js/terrain.js`, `mountain.js` | Lift coordinates, the mountain, and its change into the score |
| `site/js/ride.js`, `calendar.js` | The chairlift timeline and the date picker |
| `site/js/math.js`, `season.js` | The daily and the season explanation |
| `site/js/lifts.js`, `replay.js` | The day's lifts, the ranking, the replay |
| `site/js/larry.js`, `group.js`, `share.js` | Larry's lines, the comments, links and the day picture |
| `site/js/page.js` | Connects the parts. Start, errors, new entries |
| `methodology/index.html` | The method, at `/methodology/`. Its numbers are in the page itself, so it reads without scripts |
| `404.html`, `robots.txt`, `sitemap.xml` | New |

Review tools, simulated seasons and tests live in `website-v2/step8-review/`. None of them is in the release.

## What changed since the prototype

- **Live data.** New days arrive on their own at 5 PM. Someone reading an older day keeps it and is offered the new entry. A replay is never interrupted.
- **Replay on phones.** A list of what each check found sits under the mountain. The current entry is marked. The lifts that changed stand out and the rest go quiet. "Next change" jumps between them. Times are the times of checks, never of openings.
- **Copy.** The line under the score is now "The average share of scheduled lift time that ran, weighted by vertical rise." It says the same as your draft in fewer words. The homepage has 115 words of explanation, exactly the budget.
- **Below the mountain.** One night sky runs down the page, with tree lines between sections and the mountain again behind the footer.
- **The day picture.** 1080 by 1350, drawn in the browser. It is separate from the nightly link preview.

## V2 and the live site

| | Live site | V2 |
|---|---|---|
| Scoring, data, 5 PM rule | | The same |
| Pages | One | Two. The method has its own |
| Day picker | Bar chart | Chairlift timeline, calendar, arrow keys |
| Replay, lift views, links to a day or lift | No | Yes |
| Group comments | All shown | One shown, the rest behind a button |
| Instagram | Embedded feed | A link. The feed and its outside script are gone |
| Larry | Walks in and talks | Stands on the snow. Speaks when the record gives him a reason |
| Summit elevation label | Shown | Not shown |
| A day file fails to load | See the Step 2 audit | No total, or the last whole ledger with its date |
| Fonts | Google Fonts | Served from the site |
| Analytics | Plausible | The same |

Old links still work. `#how` goes to the methodology page.
