# Website V2 discrepancies

Found during the December 30, 2026 review. Compared: Master Brand Guidelines v1.3, Larry Mascot Guidelines v1.3, the Claude design system, the project instructions, the project brief, the README, and the code on `main` at `c29d3e0`. The live site's page, scripts, lift list and share card matched `main` byte for byte.

Nothing here has been corrected. Scoring and data items need Alex's decision before anyone touches them.

## Scoring and data

| # | What disagrees | What the code does | Handling |
|---|---|---|---|
| 1 | The project instructions say a missed check never lowers a score | It can. Time before the first check of the day is covered for 45 minutes at most. Anything earlier counts as not run. A carried-forward "closed" can also hide an opening. No scored lift has any uncovered time through December 29, so the 45-minute limit has not affected a score | Alex decides whether the wording or the rule is right. No change made |
| 2 | The page explains carry-forward. It does not mention the 45-minute rule or uncovered time | Both rules are active | Copy note for V2 |
| 3 | The project instructions never mention vertical weighting | Daily scores have been weighted by vertical since December 29, for every day back to December 12 | The code is right. New instruction wording proposed |
| 4 | The project instructions call the headline "percent of lifts ran" | The score is weighted scheduled time. On December 29, 5 of 9 lifts ran and the score was 32.9% | The code is right. New instruction wording proposed |
| 5 | The project instructions say checks run "during posted hours" | Checks run 9 AM to 4 PM Pacific, whatever the posted hours | The code is right |
| 6 | The share card says "of Mt. Bachelor's posted lift time ran" beside a vertically weighted number | A smaller line adds "Weighted by vertical." | Left alone. The share card is outside V2 |
| 7 | A status word the collector does not recognize is saved as closed | Only open, closed, on hold and expected appear in the record so far | Noted. No change made |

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
| 1 | The brand guide keeps violet for historical run time and green for live status only. The site uses green for past open time | Alex's December 14 decision stands: the map and bars use green for open. Violet stays a core brand color |
| 2 | Expected (#8E8CB0) and No Data (#C9C6DC) are not in the brand palette and are typed straight into the code | Keep the colors. Give them named website tokens when V2 code starts |
| 3 | The site shortens token names (`--violet`, `--coral`) and repeats hex values in `app.js` | V2 uses the brand token names |
| 4 | The site and share card use an older logo drawing than the design system's vector masters | V2 uses the masters. The old file stays for the share card. The masters are not in the repository yet |
| 5 | The brand guide asks for sentence case. The site uses title case for navigation and metric names, as Alex wrote them on December 30 | Metric names keep Alex's capitals. V2 navigation is open |
| 6 | The Larry guide forbids first-hand observation by Larry. The site has him checking the lifts himself | Alex's December 15 decision stands |
| 7 | The Larry guide wants flat art, no gradients, and a keyline version on dark ground. V2 allows gradients and immersive scenes | The scenery can have depth. Larry keeps his rules |
| 8 | The logo rules forbid shadows and busy photos behind the mark. V2 puts the mountain everywhere | The rule stands. The logo gets a calm ground |
| 9 | The Larry guide limits him to one module per screen, never over charts, legends, controls or alerts | Still applies as approved character usage |
| 10 | The live site loads Lato from Google Fonts. The design system ships its own Lato files. The repository has Regular, Bold and Black, and no Black Italic | Pick one source when V2 code starts |

## Project instructions against V2

| Current instruction | Position |
|---|---|
| Follow the brand guidelines strictly | Still true for brand identity. No longer true for website layout |
| One page, two numbers in the header, bar chart as the only day picker, fixed place for group quotes | Now V2 subjects. The live site keeps them until Alex approves a design |
| Keep the mountain picture | The mountain stays and becomes central. The still picture can change |
| No hour figures, no raw check table, 5 PM update, exact quotes, no weather excuses | Unchanged |

## Housekeeping

- Before this branch the repository had no CLAUDE.md or DESIGN.md.
- A comment in `app.js` says the map is green if a lift ran and coral if it did not. The map splits each line by status.
- `tools/mountain/README.md` lists an older green, #2FBF7A.
- The summit label says 9,065 ft and is typed into `app.js`. `assets/mountain.json` says 9,061 ft, measured from the terrain data.
