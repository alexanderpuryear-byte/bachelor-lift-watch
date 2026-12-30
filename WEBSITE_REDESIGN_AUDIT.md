# Website redesign audit

Step 2 of the V2 redesign. An audit of the live site, not a design proposal.

| | |
|---|---|
| Date | December 30, 2026 |
| Application | `main` at `c29d3e0e555cb063d2a1cb4715a350eb87474299` |
| Data | 18 open days, December 12 to 29, 2026. Season Lift Score 37.4% |
| Production | www.theliftledger.com. Page and scripts matched `main`. Layout measurements at 390x844 and 1440x900 matched the local copy exactly |

**How to read the evidence.** *Measured* means taken from the rendered page, the files or a test run. *Projected* means a test with made-up volume. *Judgment* means professional opinion. Visitor scenarios are design assumptions. The site runs Plausible analytics, but this audit had no access to its reports, so no traffic or behavior figures appear here.

## The verdict

The Lift Ledger has a real mountain, honest data and a good character. The page hides all three. A phone visitor scrolls past 200 words before seeing the mountain, gets it 186 px tall, then faces eleven more screens of cards and essays.

The current site is a well-kept report with a mountain in it. V2 has to be a mountain with a report in it.

### Ten biggest weaknesses

1. The mountain is not on the first screen on any phone or tablet. On a 390x844 phone it starts 1.5 screens down.
2. When it arrives on a phone, it is 186 px tall. Labels are 11 px and two pairs of lifts sit about 10 px apart.
3. The page is 1,669 words and 12.6 phone screens. 461 of those words are explanation outside the methodology.
4. Vertical weighting is explained five times. The reader still has to work out what 37.4% means.
5. The most useful chart, the daily scores, is 96 px tall with no scale and no values.
6. Choosing a day changes four things. On a phone, most are off screen when it happens.
7. The map uses color alone. Open and closed are nearly the same brightness.
8. You cannot follow a lift. There is no lift history, no lift view and no link to a day or a lift.
9. Below the hero, the site turns into a template: small caps label, headline, gray sentence, white card, repeat.
10. Larry, the most memorable thing here, stands 5.7 phone screens down beneath 166 words of biography.

### Five things to protect

1. The rendered mountain: real terrain, real runs, real lift positions, brand colors.
2. Lift lines that carry the whole day in order.
3. The scoring and its record. Transparent, consistent, tested.
4. Larry, and the dry voice.
5. The midnight hero with big Lato numbers. It is the one part that already looks like nobody else.

---

## 1. Visitors

### Five scenarios

Phone figures are for 390x844. All scenario content is assumption. The friction column is measured or observed on the page.

**1. New visitor from Instagram or Facebook**

- Trying to: find out what this is, in seconds.
- Needs now: Mt. Bachelor, lifts, how much they ran. Something to look at.
- May explore: a day they remember, a lift they care about, who Larry is.
- Today: zero taps to the score. 1.5 screens of scrolling to the mountain.
- Extra reading: about 200 words before the mountain.
- Friction: the first screen is a wordmark, a tagline, a description, five links, an eyebrow, a headline, a paragraph and two numbers. No picture. "37.4%" has no quick sense of good or bad.
- Memorable: the mountain filling the phone, already showing yesterday.
- Return: a fresh day every evening.
- Share: "look at this mountain" more than "look at this percentage".

**2. Season passholder**

- Trying to: see how the season is going.
- Needs now: season score, direction, what changed since last time.
- May explore: best and worst days, their usual lifts.
- Today: the score is visible at once. The daily chart is 1.3 screens down. Seeing older days takes a sideways scroll that nothing announces.
- Extra reading: low if they know the page. They still scroll past all of it every visit.
- Friction: nothing says whether the season is improving. Bars have no scale. The page never remembers or highlights anything new.
- Memorable: the season as one shape that grows.
- Return: the shape gets a new piece every day at 5 PM.
- Share: a new high or low.

**3. Just finished skiing**

- Trying to: compare today with the season.
- Needs now: today's score, the season's score, the difference.
- May explore: replaying the day, what others said.
- Today: the Daily Lift Score is 2.4 screens down. The comparison is one gray sentence under it.
- Extra reading: about 230 words before the daily score.
- Friction: **before 5 PM the page opens on an older day.** The date is shown, but nothing says today is coming. A skier who leaves at 3:30 PM finds yesterday.
- Memorable: watching their own day play back.
- Return: checking after each ski day.
- Share: their day, as a link and a picture. Neither exists.

**4. At the brewery, arguing about Northwest or Summit**

- Trying to: settle it.
- Needs now: one lift, one number, one sentence.
- May explore: the days it ran.
- Today: tapping Northwest on the map gives the season figure, if they find the map and think to tap it. Otherwise Northwest's row is 5.2 screens down.
- Extra reading: little, but a lot of scrolling past it.
- Friction: no lift view, no list of days, no link to send across the table. Nothing says the map can be tapped.
- Memorable: tap Northwest and see every day at once. "Hasn't opened yet this season" is a strong answer.
- Return: the next argument.
- Share: this is the strongest sharing moment on the site, and it has no link.

**5. The skeptic**

- Trying to: decide if the numbers are fair.
- Needs now: who made this, where data comes from, how the score works.
- May explore: weights, limits, an example, the official report.
- Today: one tap to the methodology. Then 540 words over 3.5 screens.
- Extra reading: about half. The five steps and the table do the job. The rest repeats.
- Friction: collection, scoring and history share one card. The 45-minute rule and uncovered time are missing. No day can be checked step by step.
- Memorable: picking a real day and watching the score add up.
- Return: when a number looks wrong.
- Share: the methodology, in the next argument.

One piece of real evidence sits on the site itself. A group comment shown for December 29 says of the number: "I'm not understanding what that number represents." It is one person, not research. It is also the exact problem.

### Three journeys that matter most

1. **See yesterday, understand the season.** Open, see the mountain on the latest day, compare with the season. Scenarios 1, 2 and 3.
2. **Settle it.** Pick a lift, get its record, send the link. Scenario 4.
3. **Check the math.** Any number leads to how it was made. Scenario 5.

---

## 2. Visual and mobile audit

Rendered in Chromium at all eight sizes, locally, with touch emulation at 768 px and below. Production rendered at 390x844 and 1440x900. Not tested: a physical phone, Safari or Firefox. The Instagram widget's pictures were blocked by the test network, so that section was judged on layout only.

### Measurements

| Viewport | Page height | Screens | Mountain starts at | Mountain size | Share of first screen | Daily chart at | Daily score at | Labels |
|---|---|---|---|---|---|---|---|---|
| 320x568 | 11,976 | 21.1 | 1,404 | 320x153 | 0% | 1,175 | 2,204 | 11 px |
| 375x667 | 10,837 | 16.2 | 1,306 | 375x179 | 0% | 1,077 | 2,090 | 11 px |
| **390x844** | **10,593** | **12.6** | **1,280** | **390x186** | **0%** | **1,077** | **2,050** | **11 px** |
| 430x932 | 10,182 | 10.9 | 1,258 | 430x205 | 0% | 1,054 | 2,046 | 11 px |
| 768x1024 | 8,623 | 8.4 | 1,037 | 768x370 | 0% | 887 | 1,624 | 13 px |
| 1024x768 | 7,968 | 10.4 | 823 | 1024x493 | 0% | 676 | 1,575 | 13 px |
| **1440x900** | **8,358** | **9.3** | **851** | **1440x694** | **5.5%** | **709** | **1,835** | **13 px** |
| 1920x1080 | 8,579 | 7.9 | 841 | 1920x925 | 22% | 709 | 2,057 | 13 px |

At 1440x900 the 5.5% is empty sky. No part of the peak is visible.

- **Words before the mountain:** 200 at every size, dates and labels included.
- **Competing elements on the first screen:** about ten at 390x844. Logo, tagline, description, five links, eyebrow, headline, two paragraphs, two scores, two notes, one explainer.
- **First interaction:** section links at about 200 px. The first one that shows data is the chart, at 1,077 px on a phone.
- **Horizontal overflow:** none at any size.
- **Touch targets:** at 390 px, 30 of 38 are under 44 px in one direction. Section links are 31 px high. Day bars are 34 px wide and 94 px high. Text links are 17 to 21 px high.
- **Daily chart on a phone:** 680 px of bars in a 350 px window. Half the season is hidden with no sign of it.
- **Lift crowding on a phone:** the lines of Pine Marten and Red Chair run about 10 px apart. So do Sunrise and Rainbow. A fingertip covers both.
- **Type on a phone:** about a third of the words are 14 px or smaller. The smallest are 10.5 px.

### Scorecard

Judgment, out of 10.

| Area | Phone | Desktop | Why |
|---|---|---|---|
| First impression | 5 | 6 | Confident type. No mountain |
| Five-second comprehension | 5 | 6 | The question is clear. The number is not |
| Mountain prominence | 2 | 6 | 186 px tall, 1.5 screens down |
| Usability | 4 | 6 | Cause and effect are on different screens |
| Visual hierarchy | 5 | 6 | Everything after the hero has equal weight |
| Information density | 3 | 5 | Dense prose, thin data |
| Typography | 6 | 6 | Strong display. Too much small gray |
| Whitespace | 4 | 5 | Large, even gaps that mean nothing. The Instagram area is mostly empty |
| Color hierarchy | 6 | 7 | Midnight works. Coral dominates, so the season looks like an alarm |
| Contrast | 6 | 7 | Text passes automated checks. Map lines do not separate well |
| Visual rhythm | 3 | 4 | One layout repeated six times |
| Navigation | 4 | 5 | Wraps to two lines, scrolls away, never shows where you are |
| Interaction discoverability | 3 | 4 | Nothing says the lifts can be tapped |
| Brand recognition | 7 | 7 | Logo, midnight, Lato, Larry |
| Originality | 4 | 6 | The mountain is original. The page around it is not |
| Personality | 6 | 6 | Real, but delivered in paragraphs |
| Perceived quality | 5 | 6 | A tidy dashboard |
| Shareability | 2 | 3 | One link, one picture, for everything |
| Accessibility | 6 | 6 | Solid basics, weak map |

### Walls of text

- The methodology, 3.5 phone screens
- "A few things worth mentioning", six paragraphs in a row
- Larry's biography, seven paragraphs before he appears
- The first phone screen, before any picture

### Over-weighted

- "4 of 9 lifts never opened" gets the same size as the daily score. It is the other half of "5 of 9 ran".
- "18 days open" is as large as the season score.
- The headline question takes more room than the answer.
- Instagram gets 837 px on a phone, 4.5 times the height of the mountain.
- "of scheduled time open" repeats in every row of the ranking.

### Under-weighted

- The mountain
- The daily chart
- The gap between a day and the season
- "Hasn't opened yet this season", the most quotable line on the page
- The next update time

### Generic or disconnected

- White rounded cards on paper, with a colored underline below each number
- Quotes with a colored left border
- The numbered steps card
- The Instagram widget, which brings its own blue button and its own type
- The hard cut from the midnight hero to a pale report. The mountain ends, and the site forgets it.

### Accessibility

What works: keyboard day picking, labeled bars, reduced motion for Larry, a text list of lifts that ran, 100 in Lighthouse's automated accessibility check. Automated checks cover only part of the subject.

What does not:

- **Color alone on the map.** Open against closed is 1.15 to 1 in brightness. On-hold gold against snow is about 1 to 1, saved only by a white outline.
- **The map is one image to a screen reader.** Lift details inside may never be read out.
- **Reading a line bottom to top as time** has to be explained in a paragraph. That is a sign it is not obvious.

### Most important mobile changes

1. Open on the mountain. It should fill most of the first screen, with the score on it.
2. Compose the mountain for a tall screen. Do not shrink the wide one.
3. Keep the day selector, the mountain and the daily result on screen together.
4. Give each lift a target of at least 44 px, through a list or strip as well as the line.
5. Show lift detail in a panel over the mountain, not a tooltip or a section far below.
6. Keep three destinations within thumb reach.

---

## 3. Editorial audit

### Word count

Measured on the rendered page for December 29. Every visible word falls in one row.

| Category | Words |
|---|---|
| Explanatory homepage prose | 461 |
| Methodology, table included | 540 |
| Dynamic data and labels | 272 |
| Larry and Instagram personality | 206 |
| Facebook observations | 115 |
| Navigation and functional text | 75 |
| **Total** | **1,669** |

The 461: header area 156, day by day 30, group introduction 37, rankings 78, closing notes 160.

Facebook varies most. December 24 has 42 comments. December 12 and 13 have none.

### Target budget

| Category | Now | V2 homepage | Elsewhere |
|---|---|---|---|
| Explanatory prose | 461 | 115 or less | Closing notes shrink into the math page |
| Methodology | 540 | One line and a link | 400 to 500 on its own page |
| Data and labels | 272 | About 150 at rest | The rest appears on selection |
| Larry and personality | 206 | 25 or less | A short origin on the math page or a small panel |
| Facebook | 115 | One comment, 40 or less | The rest on request |
| Navigation and functional | 75 | 40 or less | |
| **Total at rest** | **1,669** | **About 370** | |

That meets the 75% goal for prose and cuts the default page by about 78%. Words before the mountain go from 200 to 25 or fewer.

These are ceilings, not targets to fill. Independence, source, update time and what the score means stay on the homepage even if the count suffers.

### Content inventory

| Content | Verdict | Why |
|---|---|---|
| Logo | KEEP | Use the master artwork |
| Tagline | KEEP | Best line on the site |
| "An independent look at how often..." | COMBINE | Says the headline again. "Independent" must survive |
| Five section links | SHORTEN | Three destinations are enough |
| "Mt. Bachelor / 2026-27 season" | KEEP | Place and season, instantly |
| "How often do the lifts actually run?" | SHORTEN | Good question, oversized. The mountain should ask it. Keep the words for search and screen readers |
| "Everyone seems to have an opinion..." | REMOVE | Charming. Costs the first screen |
| "So I did." | REMOVE | Only works after the line above |
| Season Lift Score | KEEP | The headline number |
| Season score note | COMBINE | One plain sentence, once |
| Days Open and "Since December 12" | RELOCATE | Supporting fact. Belongs with the season |
| "If all nine lifts ran from open to close..." | COMBINE | The best explanation of the number. Make it the only one |
| "How the score works" link | KEEP | |
| "Updated daily at 5 PM Pacific. Last checked..." | SHORTEN | Say which day is shown and when the next arrives |
| Chart headline | SHORTEN | |
| Chart introduction | REMOVE | A better chart explains itself |
| Day bars and tooltips | MAKE INTERACTIVE | Give them scale, values and room |
| Selected date and "5 of 9 lifts ran." | KEEP | Clear and human |
| Map key | COMBINE | One key for the whole site |
| Map reading instructions | MAKE INTERACTIVE | Teach it by showing time move, or change the encoding |
| Lift tooltip | MAKE INTERACTIVE | Grow it into a lift view |
| Summit elevation label | KEEP | Nice touch. The figure needs a decision |
| "What ran that day?" and its sentence | REMOVE | The date is the headline |
| Lifts that ran, with names | COMBINE | The mountain shows it. Keep one text version |
| Lifts that never opened, with names | COMBINE | The same fact from the other side |
| Daily Lift Score | RELOCATE | Beside the mountain |
| Daily score note | REMOVE | Third definition |
| Gap to the season average | KEEP | Make it bigger |
| Facebook headline | KEEP | |
| Facebook introduction | SHORTEN | Source, exact words, no names |
| Facebook comments | RELOCATE | In the day view, one at first |
| "None of these comments factor into the score..." | SHORTEN | Fact is needed. Joke is optional |
| "Which lifts run the most?" | KEEP | |
| Ranking introduction | REMOVE | The headline and unit do it |
| Ranking rows | MAKE INTERACTIVE | Add each lift's daily history |
| Ranking notes, 100% and averages | RELOCATE | Math page |
| Tie rule | RELOCATE | Math page. Keep the joke |
| "Hasn't opened yet this season" | KEEP | Give it more room |
| "Hi. I'm Larry." biography | SHORTEN | From 166 words to about 40. Off the main path |
| Larry's lines and animation | RELOCATE | Put him where people already are |
| Instagram headline, lede, widget | REMOVE | A link in the footer does the work |
| Methodology introduction | SHORTEN | "Taller lifts count for more" is the point |
| "How I collect the data" | SHORTEN | Add the 45-minute rule, uncovered time and the limits |
| Five scoring steps | MAKE INTERACTIVE | Walk through a real day |
| Weights table | KEEP | Clear and checkable |
| Rounding note | KEEP | Earns its joke |
| Methodology date and recalculation note | KEEP | Make it a short change history |
| "A few things worth mentioning" | COMBINE | Four real points: low score is not a bad day, no judgment on closures, late openers count from day one, checks can miss things. Put them with the math |
| "Over a beer" ending | REMOVE | The page ends twice |
| "Anyway, that's the ledger. I'm going skiing." | KEEP | The right ending |
| Independence statement | KEEP | Required |
| Source, update line, official report link | COMBINE | One line |
| Terrain and lift line credit | KEEP | Required |
| No comments: "No lift chatter to report that day." | KEEP | |
| No collection: "I don't have the group's comments for that day." | KEEP | |
| No open days, No data, No checks recorded | KEEP | Plain. Add when to come back |
| Data load error | KEEP | Clear and useful |
| Missing page | Missing | The site shows GitHub's default 404 page |

There is no copy written only for phones. A phone gets the desktop text in a narrower column.

### Said more than once

| Idea | Times | Where |
|---|---|---|
| Taller lifts count for more | 5 | Season note, explainer, daily note, methodology introduction, steps |
| What the score measures | 4 | Season note, daily note, methodology introduction, step 4 |
| What 100% means | 2 | Explainer, ranking note |
| Published at 5 PM | 3 | Header, methodology, footer |
| Checks every 15 minutes | 3 | Larry, methodology, closing notes |
| Good reasons exist for closures | 3 | Larry, step 3, closing notes |
| Pick a day on the chart | 2 | Chart, day section |
| How many lifts ran | 3 | Map heading, ran, never opened |
| The selected date | 4 | Chart, map, day section, group section |
| I was curious, so I kept track | 3 | Introduction, Larry, closing notes |
| Independent | 2 | Tagline, footer. Fine |
| Official lift report link | 2 | Methodology, footer |

### Essential and interesting

**Essential on the homepage:** what this is, the season score and one sentence on what it means, the day shown, what ran, the daily score, when it updates, that it is independent, where data comes from, a way to the math.

**Essential, one tap away:** weighting, hours, 15-minute limits, carry-forward, uncovered time, what the score does not say, the change history.

**Interesting:** group comments, Larry's story, rounding, tie rule, elevation.

---

## 4. Information architecture

| Option | For | Against |
|---|---|---|
| One long immersive page | One story, one load, shared selection | The math and the season fight the mountain. This is how the page got to 12 screens |
| Three separate pages | Clean links, clear search results | Picking a day on one page and losing it on the next. Loads data again |
| Everything in panels over the mountain | Most immersive | Long reading in a panel is miserable. Weak for search and accessibility |
| **Mountain and Season together, Math apart** | The two that share a day and a lift stay connected. The one people read gets a proper page | Two templates to maintain |

### Recommended

**`/` The mountain, then the season.** One page, one selected day, one selected lift.

- The mountain is the first screen: latest day, season score, daily score, day selector.
- The season follows directly: every day, nine lifts, comparison.
- **Day view** and **lift view** are panels over the mountain. On a phone they rise from the bottom. On desktop they sit beside it.
- Each has its own address, such as `/?day=2026-12-27` and `/?lift=northwest`. Back closes them. Refresh keeps them.

**`/math/` The math.** A real page. Method, weights, a worked day, limits, sources, change history.

**Navigation.** Mountain, Season, Math. Three words, always reachable, within thumb reach on a phone. The mountain is also navigation: a lift opens its view. A plain list of the nine lifts does the same for keyboards, screen readers and thumbs.

**Facebook.** Inside the day view, after the numbers. One comment, then the rest on request. The comments belong to a day, so that is where they live.

**Larry.** No section. He appears where there is a small moment, one at a time:

- Beside the ranking or the math, with one line
- When nothing has been picked yet, or on the missing page, once he has the artwork
- At the end, for the sign-off
- His origin story, about 40 words, behind "Who keeps this?"

He stays away from missing data, errors and closures, as his guide requires. He never stands on the chart or the lifts.

**Instagram.** A footer link.

---

## 5. The mountain

### What it is

| Subject | Finding |
|---|---|
| Terrain | Rendered by `tools/mountain/` from USGS elevation data at 6.87 m per cell. View from the north, height exaggerated 1.5 times, sun from the northwest |
| Image | 2400x1436 (207 KB) and 1200x718 (81 KB) WebP |
| Accuracy | Strong. For all nine scored lifts, the terrain's height difference between terminals is within 1.4% of the posted vertical |
| Lift positions | From OpenStreetMap. Stored as two end points per lift |
| Lost detail | The source has 15 to 26 mapped points per scored lift. The site keeps two, so lines are straight and float over the terrain |
| Drawing | An SVG over the image. The whole thing, picture included, is rebuilt on every day change and resize |
| Segments | Each line is split by status in time order, in proportion to minutes. Correct against `score()` |
| Statuses | Open, closed, on hold, expected, plus No Data |
| Labels | Rotated along each line. Middle of the line, no collision handling. Text boxes for Pine Marten and Red Chair overlap at every size |
| Phone | The same wide picture, cropped slightly |
| Interaction | Hover or tap for a one-line note. No selection, no highlight |
| Attribution | Terrain: USGS 3DEP via AWS Terrain Tiles. Lift lines, runs and forest: OpenStreetMap contributors. Required wherever the mountain appears |

### Worth keeping

It is a true picture of this mountain, not a stock peak. Locals can recognize it. It is made with our own scripts from open data, so we can render it again from any angle, light or shape.

### What holds it back

- **It is sharp only at this size.** The terrain has 900 cells across. At 2400 px each cell is already about 2.7 px wide. A bigger render adds smoothness, not detail. Zooming in needs finer elevation data.
- **One flat picture.** No separate sky, ridge, forest or runs, so no depth or change of light.
- **One wide shape.** A phone needs its own composition.
- **Lines sit on it, not in it.** Thick, straight and white-edged.
- **Coral dominates.** Two of the largest lifts have not opened, so the biggest lines are all closed.
- **West is right.** The view from the north flips the usual map. Locals will know it. Others need a cue.

---

## 6. Feature opportunities

### Is Replay the Mountain possible?

**Yes. The stored record supports it, with limits. No scoring change is needed.** The data was inspected day by day.

| Question | Finding |
|---|---|
| Times | Every check has a time to the minute |
| Statuses | Open, closed, on hold, expected, for all nine scored lifts in every good check |
| First check | 9:00 on 17 days, 9:05 on December 13 |
| Last useful check | 2:45 to 3:55, depending on the day. December 14 ends at 2:45 and December 13 at 2:58. From December 30 the plan is 4:00 |
| Completeness | December 14 to 29: 26 to 37 good checks a day. The longest gap is 30 minutes, once, on December 20. All others are under 20 minutes. December 14 has nothing after 2:45 |
| Sparser days | December 12 and 13 have 15 and 13 good checks, up to 30 and 45 minutes apart |
| Failed checks | One, on December 27. Ignored by the scoring and covered by its neighbors |
| Uncovered time | None for a scored lift |
| Schedules | Scored lifts all open at 9:00. Summit closes at 3:00. Pine Marten, Skyliner and Sunrise close at 4:00. The rest close at 3:30 |
| Changes in a day | 0 to 17 across the nine lifts. The middle day has 3 |

**The honest problem is drama, not data.** On 4 of 18 days nothing changed all day. On 10 of 18 there were 3 changes or fewer. A 15-second replay of December 25 is 15 seconds of the same picture. December 24, with 17 changes, is excellent.

So replay is a strong second act, not the front door. It should:

- Run from 9:00 to 4:00, about 28 minutes of mountain time per second.
- Use `history[].segs` for status and `history[].checks[].t` for the moments of real observation. Both already come out of `score()`.
- Mark each check as a tick. Between ticks the status is carried forward, so show it as held, for example with calmer chairs or a lighter line. A change happens at the check that saw it.
- Say once, near the control: "Replayed from checks every 15 minutes."
- Let a lift go quiet at its own closing time instead of turning closed.
- Take days only from `score()`, which keeps the 5 PM gate.
- Always show the date, the word "Replay" and a past-tense label. Never autoplay the latest day in a way that looks live.
- Say so when nothing changed, and offer a day with more to see.
- Move chairs only on open lifts, at one speed. Speed must not imply a real rope speed.
- Offer play, pause, restart and a slider that works by keyboard. With reduced motion, the slider moves in steps and nothing plays by itself.

A replay shows the time of day. That is not an hour total and not a raw table, so it fits the current rules.

### The features

| | A. Lift exploration | B. Replay | C. Season fingerprint |
|---|---|---|---|
| **Class** | **Essential for launch** | **High-value enhancement** | **Essential for launch** |
| User value | High. Settles the argument | Medium. High for people who skied that day | High. The whole season at once |
| Creative value | High. The mountain becomes the interface | High | High. A shape only this season has |
| Data | Ready | Ready, with the limits above | Ready |
| Feasibility | High. SVG and `score()` | High | High |
| Phone | Needs a panel and a second way to pick. Two lift pairs are too close to tap | Good if the control sits under the thumb | 18 days fit now. At 180 days each bar is about 2 px. Drag across it, do not tap |
| Performance | Light | Light with a small canvas or transforms. Pause off screen | Light |
| Accessibility | A real list of lifts beside the map | Text summary of the day, keyboard slider, no autoplay | One slider with spoken values, plus a table |
| Complexity | Medium | Medium to high | Medium |
| Risk | Crowded lines | Looks live. Dull days. Implies more precision than 15 minutes | Prettiness bending the numbers |
| Priority | 1 | 4 | 2 |

| | D. Lift history | E. Links and sharing | F. Day comparison |
|---|---|---|---|
| **Class** | **Essential for launch** | **Links essential. Custom pictures high-value** | **Future opportunity** |
| User value | High. Nine lifts, every day, one look | High. Nothing can be shared today | Low to medium. Most people compare with the average |
| Creative value | Medium. Beautiful if quiet | Medium | Low |
| Data | Ready | Ready | Ready |
| Feasibility | High | Links high. Pictures need a new daily job | High |
| Phone | Nine thin strips fit one screen | Uses the phone's own share sheet | Poor. Two mountains do not fit |
| Performance | Light. 1,620 cells at 180 days | None for links | Light |
| Accessibility | Text for each strip | Good | Hard to follow |
| Complexity | Low to medium | Low for links. Medium for pictures | Medium |
| Risk | Color alone | Search engines and previews see one page | Clutter |
| Priority | 3 | 2 | 6 |

**On the fingerprint.** Days in date order make a jagged ridge, not a peak. Real scores so far run from 14.7% to 67.4%. Rules: zero at the base, 100% marked at the top, one bar per open day, date order, no smoothing between days, no stretching to fill the frame, the true value on selection. A ridge drawn over the bars must touch every real top. If it needs reordering to look like a mountain, it is a lie.

**On comparing days.** Comparing a day with the season is essential and simple. It is already the gap sentence, just too small. Two mountains side by side is not worth it at launch.

**On links.** GitHub Pages serves files, nothing else.

- `/?day=...` and `/?lift=...` work today: direct visits, refresh and back all behave.
- Every such link gets the same preview picture and counts as one page for search.
- Pretty addresses like `/day/2026-12-27/` need a real file for each day. The common trick of using the 404 page works for people but tells search engines the page is missing. Not recommended.
- A picture for each day needs the nightly job to draw it and write a small page. That changes `scripts/` and the workflow, so it needs Alex's approval and is separate from the design.

### The signature interaction

**The season is the control for the mountain.**

The fingerprint sits at the foot of the mountain. Drag across it and the mountain changes day by day: lines, score, count. Stop on a day and it settles. Press play there and that day replays.

It is the best candidate because it:

- Joins the three things the site has: a season, a mountain, a score.
- Has more to show than a single day. The 18 days cover 2 lifts running up to 7, and the season keeps growing.
- Works with a thumb and needs no instructions.
- Uses data already in the browser.
- Turns the 5 PM update into an event: the ridge gets one day longer.

Judgment, to be tested in concepts.

---

## 7. Technical and performance audit

### What is there

One HTML file with its styles inside (36 KB), `app.js` (29 KB), `larry.js` (9 KB). No build step, no framework, no packages. The code is small, readable and correct. **Do not migrate it to a framework.** The weaknesses are design and structure, not technology.

### Baseline

Lighthouse 12 on the live site, December 30, 2026. Headless Chromium from a cloud machine, standard simulated phone throttling, Plausible blocked so test visits were not counted. Lab results, not real visitors.

| Run | Performance | First paint | Largest paint | Blocking time | Layout shift | Data | Requests |
|---|---|---|---|---|---|---|---|
| Phone 1, Instagram widget loaded | 77 | 1.8 s | 2.3 s | 840 ms | 0 | 593 KB | 50 |
| Phone 2, widget not reached | 97 | 1.8 s | 2.1 s | 110 ms | 0 | 291 KB | 36 |
| Phone 3, widget not reached | 98 | 1.6 s | 2.0 s | 100 ms | 0 | 291 KB | 36 |
| Desktop | 99 | 0.5 s | 0.9 s | 0 ms | 0.02 | 417 KB | 36 |

Accessibility and SEO scored 100 in all four runs. Best practices scored 100, except 75 in the run where the widget loaded and set cookies.

**The Instagram widget is the slowest thing on the site.** When it loaded it added about 300 KB, two cookies and 886 ms of blocked time. Everything else together is lighter.

### Other findings

- Google Fonts holds up the first paint by an estimated 480 ms.
- The logo is a 40 KB PNG shown at 230 px.
- Files are cached for 10 minutes. The page also adds a changing number to every data request, so past days are downloaded again every 5 minutes of viewing.
- Changing the day rebuilds the whole map, picture included. Fine for a click. Not for a drag.
- Scores are drawn by script. Without JavaScript the page has words and no numbers.
- One page address, no canonical link, no sitemap, no `robots.txt`, no 404 page.
- Styles for removed features remain.

### A season of days

One day file is about 23 KB, and about 1 KB after compression. The size is not the problem. The number of requests is.

18 days is the real count. The rest are **projections** from repeating real days, served locally with compression over HTTP/2, on a phone slowed to a 1.6 Mbps connection and a quarter of the processor speed. Middle of three runs.

| Open days | Day requests | Compressed | Page drawn | Time in `score()` |
|---|---|---|---|---|
| 18 | 18 | 19 KB | 1.8 s | 147 ms |
| 30 | 30 | 31 KB | 1.8 s | 165 ms |
| 60 | 60 | 62 KB | 2.2 s | 265 ms |
| 120 | 120 | 124 KB | 2.8 s | 277 ms |
| 180 | 180 | 186 KB | 3.4 s | 708 ms |

A full season on a slow phone is slower, not broken. Real networks will vary.

**Later seasons are the bigger risk.** The index lists every day ever recorded, and the page loads them all before discarding old seasons. Two full seasons would mean about 360 requests to show one.

Recommendations:

1. **At launch, page code only.** Draw the mountain and page frame first. Load the current season's days. Skip older seasons until asked. Use the cache for past days. Run `score()` once and keep the result.
2. **Later, if needed.** One small file of finished results, written by the nightly job from the same scoring code. It means changing `scripts/` and a workflow, so it needs Alex's approval. In the test, all 180 days in one file were 120 KB compressed. Finished results would be far smaller.
3. Do not change the day files. They are the record.

### Architecture options

| Approach | For | Against | Verdict |
|---|---|---|---|
| Better vanilla JavaScript | No build, nothing to break, keeps the share card working | Needs discipline in how files are split | **Yes. The base** |
| SVG | Sharp, stylable, accessible, right for nine lifts and labels | Slow with hundreds of moving parts | **Yes. Lifts, labels, charts** |
| Canvas | Smooth with many moving parts | Invisible to assistive technology, hand-made hit areas | **Only for chairs or snow, as decoration** |
| Animation library | Easier choreography | Another dependency. Browsers now do most of it | **Not at first. Add one only if a concept proves the need** |
| WebGL | True 3D, moving light and camera | Large, heavy on phones, needs a fallback and better terrain | **No.** Layered renders can give depth. Reconsider only if a chosen concept depends on a moving camera |
| Progressive enhancement | Works early and everywhere | A little more care | **Yes. Required** |

### Recommended

Plain HTML, CSS and JavaScript modules on GitHub Pages. Still no build step.

- Terrain as two or three pre-rendered layers, with a separate tall version for phones.
- Lifts, labels, fingerprint and history strips in SVG.
- One small decorative canvas for chairs, only while a replay runs.
- Motion with CSS and the browser's own animation tools.
- One shared state: day, lift, replay position. The address follows it.
- `app.js` stays at the root with the scoring block untouched. The page code moves out into separate files.
- The Math page is ordinary HTML that reads without JavaScript.

Budgets for V2, on the same phone test: performance 90 or higher, largest paint under 2.5 s, blocking under 200 ms, first load under 500 KB, smooth dragging on a mid-range phone.

---

## 8. Assets

| Asset | State | Where | Note |
|---|---|---|---|
| Master logos: primary, stacked, symbol, app icon, small favicon, badge | Ready | Design system, SVG | 15 files with reverse and one-color versions. Not in the repository |
| Logo PNGs and favicons | Ready | Design system | |
| `logo-reverse.png` | Outdated, required | Repository | 690x211. The share card needs it. Never overwrite |
| `favicon-32.png`, `icon-180.png` | Outdated | Repository | Replace by adding new files |
| Larry, 6 poses, full color | Ready | Design system, SVG | Classic, investigative, powder day, weather hold, accountant, après |
| Larry, 6 poses for dark backgrounds | Ready | Design system, SVG | Each has a paper outline. Two inspected. Right for midnight |
| Larry heads and one-color versions | Ready | Design system | Head icon holds up at 32 px |
| Animated Larry | Ready | Repository, SVG | Classic pose only. 109 KB. Made for light backgrounds, so it lacks the outline |
| Six brand icons | Ready | Design system, SVG | Chairlift, mountain, snow, wind, tally, chart |
| Lato, five styles with Black Italic | Needs trimming | Design system, WOFF2 | 211 to 232 KB each |
| Lato TTF, three styles | Required | Repository | For the share card. No Black Italic |
| Brand tokens | Ready | Design system | |
| Website-only colors | Need names | Page code | Expected, No Data, white text steps |
| Mountain pictures | Good at current size | Repository | Too soft to zoom. No layers. No tall version |
| Elevation tiles and OpenStreetMap data | Ready | `mapdata` branch | Enough to render again. `render.py` also needs OpenCV |
| Lift lines | Ready | `mapdata` branch | 15 to 26 points per lift. Can carry moving chairs along the real line |
| Chairlift artwork for animation | **Missing** | | The icon is a gondola-style symbol, not a chair |
| Share card | Works | Repository | Outside V2 |

**Fonts.** Self-hosting is worth doing. It removes a third party and the 480 ms delay. The design system files hold far more characters than the site uses, so they must be cut to Latin first. The Open Font License allows it, but it reserves the name Lato. A trimmed copy needs its own family name, or use the trimmed files Google already serves. The live site gets the same four styles from Google in about 57 KB.

**Investigative Larry** frowns and has no lettering on his vest. Both go against his guide. Check with Alex before using him.

### Original work that would lift the result

1. **The mountain, rendered again.** Wide and tall, in layers, from the existing scripts. The most valuable asset on this list.
2. **A small chair**, drawn in brand style.
3. **Larry with the paper outline, rigged to move**, for midnight backgrounds.
4. **Map Larry**, for the missing page. Already specified in his guide.
5. Finer elevation data, only if a concept zooms in.

None were made in this step.

---

## 9. Risks and open decisions

**Decisions for Alex**

1. **Summit elevation.** USGS says 9,068 ft. The site says 9,065 ft.
2. **A picture for each shared day.** Needs an approved change to the nightly job. It can wait until after launch.
3. **Investigative Larry.** Usable as is, or not.

**Risks**

- **Early-season color.** Unopened lifts score 0% and draw full coral. A mountain covered in red can read as an accusation. V2 should separate "closed today" from "has not opened yet" in presentation, without changing any number.
- **The number itself.** 37.4% is easily read as "37% of lifts ran". Showing it beside the lifts that ran helps. So does one good sentence.
- **Before 5 PM.** The most motivated visitor arrives and finds yesterday. Say when today arrives.
- **Replay looking live.** Handled by labels, past tense and no autoplay of the latest day.
- **The mountain on a small phone.** If the tall composition fails at 375x667, the concept fails.
- **Main keeps moving.** Merge it before each session. The regression check uses fixed data, so it stays valid.

## Screenshots

First screen and full page at all eight sizes, plus production at 390x844 and 1440x900. They are in the project files, in `design-preview/v1-baseline-dec30/`, with the capture script. They are kept out of this repository to keep it light.
