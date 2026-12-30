# Website V2 discrepancies

Found during the December 30, 2026 review. Compared: Master Brand Guidelines v1.3, Larry Mascot Guidelines v1.3, the Claude design system, the project instructions, the project brief, the README, and the code on `main` at `c29d3e0`. The live site's page, scripts, lift list and share card matched `main` byte for byte.

No code or data has been corrected. Scoring and data items need Alex's decision before anyone touches them.

## Decisions, December 30, 2026

| Subject | Alex's decision |
|---|---|
| Missed checks | The code stays exactly as it is. The old wording was wrong and is corrected. Describe the real behavior |
| Past open time | Green |
| Violet | Stays a core brand color |
| Expected and No Data | Named website tokens |
| Logo | Current approved masters in V2. Legacy files stay for the share card |
| Lato | Stays for the first exploration. Investigate self-hosting, Black Italic included |
| Metric names | Season Lift Score, Daily Lift Score and Days Open keep their capitals |
| Scoring, weighting, 9 AM to 4 PM checks, 5 PM cutoff | Unchanged |
| Weather | Collected, never mixed into performance. No classifications or adjustments |
| Hour totals and raw check tables | Not shown |
| Old layout rules | All released for V2 |
| Summit elevation | Undecided. Documented below. Do not change the label |

## Scoring and data

| # | What disagrees | What the code does | Handling |
|---|---|---|---|
| 1 | The project instructions, notes and memory said a missed check never lowers a score | It can change a score in either direction. [The details](CURRENT_PRODUCT_LOGIC.md#checks-gaps-and-what-a-score-can-miss). No scored lift has any uncovered time through December 29 | Resolved. Wording corrected on December 30. Code unchanged |
| 2 | The page explains carry-forward. It does not mention the 45-minute rule or uncovered time | Both rules are active | V2 states both, briefly |
| 3 | The project instructions never mention vertical weighting | Daily scores have been weighted by vertical since December 29, for every day back to December 12 | Resolved. Project instructions updated |
| 4 | The project instructions call the headline "percent of lifts ran" | The score is weighted scheduled time. On December 29, 5 of 9 lifts ran and the score was 32.9% | Resolved. Project instructions updated |
| 5 | The project instructions say checks run "during posted hours" | Checks run 9 AM to 4 PM Pacific, whatever the posted hours | Resolved. Project instructions updated |
| 6 | The share card says "of Mt. Bachelor's posted lift time ran" beside a vertically weighted number | A smaller line adds "Weighted by vertical." | Left alone. The share card is outside V2 |
| 7 | A status word the collector does not recognize is saved as closed | Only open, closed, on hold and expected appear in the record so far | Noted. No change made |
| 8 | The collector has a field for the reason behind a closure | It has only ever held `on_hold`. The site has no recorded cause for any closure | V2 must never suggest one |

## Old product concepts in the brand documents

The Master Brand Guidelines, the Larry guidelines and the design system still describe these. None is a current requirement.

| Concept | Current application |
|---|---|
| Weather or snow category, other downtime | Not used. Closed is closed |
| Weather-adjusted efficiency | Does not exist |
| Modelled wind thresholds | Not used. `data/lifts.json` still holds a `wind_limit_mph` value per lift that nothing reads |
| Open-Meteo named as a source in the footer | Still collected with each check and saved. Not shown, not scored, not named on the page |
| "Big-lift hours" and "scheduled hours run" | Replaced by Season Lift Score and Daily Lift Score |
| Daily bars sized by scheduled hours and split by cause | One bar per open day. Height is the Daily Lift Score |

## Brand and design

| # | What disagrees | Position for V2 |
|---|---|---|
| 1 | The brand guide keeps violet for historical run time and green for live status only. The site uses green for past open time | Resolved. Green for open. Violet stays a core brand color |
| 2 | Expected (#8E8CB0) and No Data (#C9C6DC) are not in the brand palette and are typed straight into the code | Resolved. Named website tokens in V2 |
| 3 | The site shortens token names (`--violet`, `--coral`) and repeats hex values in `app.js` | V2 uses the brand token names |
| 4 | The site and share card use an older logo drawing than the design system's vector masters | Resolved. V2 uses the masters. They are not in the repository yet |
| 5 | The brand guide asks for sentence case. The site uses title case for navigation and metric names, as Alex wrote them on December 30 | Metric names keep Alex's capitals. V2 navigation is open |
| 6 | The Larry guide forbids first-hand observation by Larry. The site has him checking the lifts himself | Alex's December 15 decision stands |
| 7 | The Larry guide wants flat art, no gradients, and a keyline version on dark ground. V2 allows gradients and immersive scenes | The scenery can have depth. Larry keeps his rules |
| 8 | The logo rules forbid shadows and busy photos behind the mark. V2 puts the mountain everywhere | The rule stands. The logo gets a calm ground |
| 9 | The Larry guide limits him to one module per screen, never over charts, legends, controls or alerts | Still applies as approved character usage |
| 10 | The live site loads Lato from Google Fonts. The design system ships its own Lato files. The repository has Regular, Bold and Black, and no Black Italic | Investigated. See the audit, part 8 |

## Found in the Step 2 audit

| # | Finding | Handling |
|---|---|---|
| 1 | The map's lines show status by color alone. Green and coral are almost equally light (contrast 1.15 to 1), so many color-blind visitors cannot separate open from closed. The key has symbols. The lines do not. The brand guide requires a second signal | Fix in V2 |
| 2 | The map is marked as a single image for screen readers. The lift details inside it may never be announced | Fix in V2 |
| 3 | The page says each lift line shows when lifts ran. The scale is each lift's own schedule. Summit's line ends at 3:00, Sunrise's at 4:00. Equal heights on two lines are not the same time | Needs a clear answer in any V2 timeline |
| 4 | The Larry guide says never angry. The approved Investigative pose frowns and leaves out the vest lettering | Alex decides before V2 uses that pose |
| 5 | The design system's Lato files are 211 to 232 KB each. The live site downloads about 57 KB for four styles | Self-hosting needs trimmed files |

## Summit elevation

| Figure | Where it comes from |
|---|---|
| 9,065 ft | Typed into `app.js`. Shown on the map. No source recorded |
| 9,061 ft | `assets/mountain.json`. Read from the softened terrain grid at one point. Not a survey |
| 9,069 ft | The highest cell in the same terrain data before softening. Checked December 30 |
| 9,068 ft (2,764 m) | [USGS Volcano Hazards Program](https://www.usgs.gov/volcanoes/mount-bachelor) |

Best source: USGS, 9,068 ft. [Wikipedia](https://en.wikipedia.org/wiki/Mt._Bachelor) gives the same figure on the current national datum (NAVD 88) and credits a National Geodetic Survey data sheet. That data sheet was not checked directly. The label stays at 9,065 ft until Alex decides.

## Housekeeping

- Before this branch the repository had no CLAUDE.md or DESIGN.md.
- A comment in `app.js` says the map is green if a lift ran and coral if it did not. The map splits each line by status.
- `tools/mountain/README.md` lists an older green, #2FBF7A.
- `index.html` still carries unused styles from earlier versions, including a chairlift animation (`.chairs`, `ride`).
