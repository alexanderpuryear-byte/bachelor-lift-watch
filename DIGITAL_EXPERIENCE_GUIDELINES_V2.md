# Digital Experience Guidelines V2.0

The Lift Ledger website. Set by Alex on December 30, 2026.

**The mountain is the website.** This replaces "The dashboard is the brand" for the website.

Status: direction, rules and audit. Alex approved the direction and the freedoms in section 4 on December 30, 2026. No design work has started. The live site is unchanged. Work happens on the `redesign-v2` branch. Nothing deploys without Alex's go-ahead.

Known conflicts between the documents and the code are in [WEBSITE_V2_DISCREPANCIES.md](WEBSITE_V2_DISCREPANCIES.md). The audit of the current site is in [WEBSITE_REDESIGN_AUDIT.md](WEBSITE_REDESIGN_AUDIT.md). How the current site works is in [CURRENT_PRODUCT_LOGIC.md](CURRENT_PRODUCT_LOGIC.md). Creative research and the recommended direction, awaiting Alex's review, are in [CREATIVE_DIRECTION.md](CREATIVE_DIRECTION.md).

## 1. Who decides what

Each source rules its own subject. Being higher on the list does not let a source reach into another's subject.

| # | Source | Authoritative for |
|---|---|---|
| 1 | The current verified production application (`main`) | Scoring, calculations, methodology, data collection, data sources, scheduled jobs, historical observations, operational functionality, data classifications, publishing rules |
| 2 | Master Brand Guidelines v1.3 | Brand identity, logo, core color palette, brand recognition, positioning, independence, brand integrity |
| 3 | Larry Mascot Guidelines v1.3 | Larry's appearance, illustration style, proportions, clothing, logo patches, voice, personality, approved character usage |
| 4 | This document | Website layout, information architecture, navigation, responsive behavior, mobile, typography scale, visual hierarchy, interaction, motion, content presentation, data visualization presentation, digital storytelling |
| 5 | Editorial guidelines | Factual accuracy, fairness, dry observational humor, human communication |
| 6 | Existing component library | Nothing. It is a resource. Redesign, replace, restructure or add to it freely |

How to apply it:

- Alex's newest direct decision beats every document.
- When a document and the code disagree about data, the code is right. Record the difference. Do not fix it.
- When the v1.3 PDFs or the design system describe website layout, this document is right.
- The v1.3 PDFs and the design system still say the master guide wins every conflict. For the website, this table replaces that line.
- The master guide and the design system still govern everything that is not the website: social posts, print, merchandise and share cards.

## 2. Creative direction

An immersive, interactive, beautifully crafted digital record of an entire ski season at Mt. Bachelor.

- The mountain is the experience. It is not an illustration sitting above a dashboard.
- The subject is a whole season. The site should get richer as days are added.
- The brand stays recognizable. The website experience is completely reimagined.
- Quality bar: able to compete for Awwwards Site of the Day, Developer Award and, in the end, Site of the Year.
- Mobile gets its own design. It is not the desktop page stacked in a column.
- Interaction, design, type and visualization speak before paragraphs do.
- Every interaction improves comprehension, usefulness, enjoyment or brand recognition. If it does none of these, leave it out.
- Do not add complexity because it is possible.
- It stays useful to an ordinary skier checking a phone.
- Avoid generic decorative effects. Depth, light and movement belong to the mountain, the season or legibility.

## 3. What stays

### Brand

- The core palette, unchanged, always used through named tokens:

| Token | Value | | Token | Value |
|---|---|---|---|---|
| `midnight` | #16115E | | `paper` | #F8F7F3 |
| `chairline-violet` | #3730AA | | `white` | #FFFFFF |
| `signal-coral` | #FF653F | | `ink` | #222039 |
| `alpine-gold` | #FFC85C | | `muted` | #666580 |
| `pine-green` | #36B77E | | `border` | #E3E1EF |

- New website-only semantic tokens are allowed for environmental depth, terrain, snow, interaction states, accessibility and motion. Expected (#8E8CB0) and No Data (#C9C6DC) get named website tokens. Add them beside the core tokens. Never redefine a core token.
- Green means open, for past days too. Violet stays a core brand color.
- Lato is the primary typeface for the first design exploration. Investigate hosting the approved files ourselves, Black Italic included. Lato Black Italic stays. The outlined wordmark stays.
- V2 uses the current approved master logos. Legacy files the share card needs stay where they are.
- Logo artwork stays as drawn. The logo rules still apply: no stretching, recoloring, shadows, rotation or busy photos behind it. On an immersive page the logo needs a calm ground.
- Approved Larry assets stay as drawn. Page scenery may use gradients and shadows. Larry stays flat.
- The tagline: All the lifts. None of the spin.
- Independence is visible: independent, not affiliated with Mt. Bachelor.

### Editorial

- Facts first. Fair to the mountain and the people who run it. Dry, observational, human.
- Never invent a cause, a motive, a status or a number. Never imply a closed lift should have been open.
- Sentence case, no emojis, no em dashes. Group quotes are the exception: they are exact.
- No joke in or on missing data, safety, errors or corrections.
- Every line comes from the data or stays true as the data changes.
- Copy already on the site is reference material. Rewrite, shorten, merge or remove it.
- Metric names stay literal, match the calculation and keep their capitals: Season Lift Score, Daily Lift Score, Days Open. A daily score of 37.4% never means "37.4% of lifts ran".

### Accessibility and motion

- Color is never the only signal. Pair it with a word, a symbol or a pattern.
- Respect reduced motion. Provide a complete still version.
- Never hide data behind an animation.
- Use navy text on coral, gold and green. Use white text on navy and violet.

## 4. What no longer applies to the website

These older presentation rules are not mandatory:

- Paper backgrounds on every page
- All data inside white cards
- Rounded metric tiles
- Colored accent bars on every metric
- Rounded masthead containers
- Desktop modules stacked vertically on mobile
- The existing navigation structure
- The existing section order
- Existing approved website copy
- A dedicated Larry introduction section
- A dedicated Instagram section
- Fixed maximum type sizes
- The universal ban on gradients
- The universal ban on shadows
- The universal two-second animation limit
- Using only the existing six icons
- Using existing components without modification

Gradients and shadows are for environmental depth, atmospheric perspective, terrain rendering and legibility.

### Approved freedoms

Alex approved these on December 30, 2026. No further permission is needed to depart from the old layout in a design concept. The old layout is a historical reference.

V2 may completely rethink:

- The one-page requirement
- Exactly two numbers in the header
- The bar chart as the only way to pick a day
- The placement of Facebook group observations
- The mountain as a still image
- The navigation, information architecture and section order
- The placement of individual statistics
- The mobile layout
- The component structure
- The length and placement of copy
- Whether Larry and Instagram get sections at all

V2 may add pages, contextual panels, interactive maps, new date selectors and other visualizations where they improve the site.

The live site keeps its layout until Alex approves a new design.

## 5. Scoring and data protection

This is a website redesign. Scoring is out of scope. V2 has wide freedom over how results are shown and no authority over what the results are.

Do not modify:

- Daily Lift Score or Season Lift Score calculations
- Vertical weighting
- Individual lift statistics
- Scheduled operating hours
- Lift inclusion criteria
- Ranking formulas or tie-breaking rules
- Missing observation handling
- Historical recalculations
- Data collection frequency
- Data source integrations
- Scheduled publishing jobs
- Historical records or database contents

If something looks wrong, add it to the discrepancies file and tell Alex. Never correct, replace or reinterpret it quietly. Do not add or remove a data source because an old document says so.

### Protected files

| Path | Why |
|---|---|
| `app.js`, from `const MIN_VERTICAL_FT` up to the `/* ---------- masthead numbers` comment | All scoring, plus the 5 PM publishing gate |
| `data/**` | The record. Only the scheduled jobs and the daily quotes task write here, on `main` |
| `scripts/**` | Collector, quotes parser, share card |
| `.github/workflows/**` | Scheduled checks and the daily share card |
| `CNAME`, `.nojekyll` | Domain and hosting |

### Ties that are easy to break

- `scripts/season.mjs` cuts the scoring code out of root `app.js` using those two text markers. Move the file, minify it or edit a marker and the nightly share card fails.
- `scripts/share_card.py` reads `assets/logo-reverse.png`, `assets/mountain-1200.webp` and `assets/fonts/`. Keep them at those paths.
- The 5 PM Pacific update is a check inside the browser code. There is no separate publish job. New screens must read the output of `score()`, never the newest file in `data/days/`. The same goes for `data/quotes.json`, which holds today's quotes before 5 PM.
- The page loads one JSON file per day. A full season means far more requests than today. Any faster loading must leave the files and the results alone.
- The page has no build step. GitHub Pages serves the repository files as they are. A build tool needs a plan for all of the above first.

### What the application does today

Verified in the code on December 30, 2026, commit `c29d3e0`. This describes the current method. It does not replace it.

- Scored lifts have more than 300 ft of vertical. Nine qualify, 12,534 ft in total.
- Daily Lift Score: each lift's share of scheduled time observed open, weighted by its vertical over the total.
- Season Lift Score: the plain average of daily scores. Every open day counts the same.
- A day is open when any public lift is observed open. Chipmunk Carpet alone does not count.
- Scheduled hours are the hours Mt. Bachelor posts that day, or the last posted hours when none are posted. Red Chair is scored on 9:00 AM to 3:30 PM.
- A status holds until the next check or the scheduled close. The first check inside scheduled hours also covers up to 45 minutes before it. Time no check covers does not count as open and shows as No Data.
- Four statuses: open, closed, on hold, expected. Only open counts as run.
- Lifts rank by the average of their daily percents. The taller lift wins a tie.
- A missed check can change a score, up or down. The recorded time can differ from what happened. [The details](CURRENT_PRODUCT_LOGIC.md#checks-gaps-and-what-a-score-can-miss).
- Checks run every 15 minutes, 9 AM to 4 PM Pacific. The page shows a day from 5 PM Pacific.
- Wind, temperature and snow are collected and saved. They are not shown and do not affect any score.

### Being honest about the checks

- Never say a missed check cannot affect a score.
- The site says, briefly and in plain words, that it samples every 15 minutes, that the last status carries forward, that time with no data does not count as open, and that the record can differ from what happened.
- Any view that shows a day moving through time must separate what was observed from what was carried forward.
- Never imply live tracking.

### Publishing rules that stay

- No scheduled or open-hour totals on the page. Hours stay in the calculation.
- No raw 15-minute check table. Link to Mt. Bachelor's official lift report.
- No weather categories, classifications or adjustments. Closed is closed. Weather is collected, and kept apart from lift performance.
- If group quotes stay, they are exact, follow the selected day and carry no names. They never affect a score.
- A lift line or timeline keeps the order and proportion of the day's statuses, whatever form it takes.

## 6. Proving the results did not change

Run this before every review and before any merge. It covers the fingerprint, the protected files, every historical result and the 5 PM gate.

```sh
git fetch origin main
node tests/regression/check.mjs
```

What it does is in [CURRENT_PRODUCT_LOGIC.md](CURRENT_PRODUCT_LOGIC.md#regression-check).

The scoring block fingerprint: `7f7abc4a060d341bcc03441861f14e4c4044436b5b60c89b7703dd4eee5f62d2`

If Alex approves a scoring change on `main`, merge it, then update the fingerprint, the snapshot and the baseline together.

Baseline through December 29, 2026: Season Lift Score 37.4%, 18 days open.

| Day | Score | Ran | | Day | Score | Ran |
|---|---|---|---|---|---|---|
| Dec 12 | 21.2% | 2 of 9 | | Dec 21 | 47.8% | 6 of 9 |
| Dec 13 | 21.2% | 2 of 9 | | Dec 22 | 56.0% | 6 of 9 |
| Dec 14 | 14.7% | 2 of 9 | | Dec 23 | 56.0% | 6 of 9 |
| Dec 15 | 18.9% | 3 of 9 | | Dec 24 | 21.6% | 6 of 9 |
| Dec 16 | 20.7% | 2 of 9 | | Dec 25 | 58.1% | 6 of 9 |
| Dec 17 | 26.9% | 3 of 9 | | Dec 26 | 48.9% | 7 of 9 |
| Dec 18 | 26.3% | 4 of 9 | | Dec 27 | 67.4% | 7 of 9 |
| Dec 19 | 34.6% | 5 of 9 | | Dec 28 | 62.1% | 7 of 9 |
| Dec 20 | 38.5% | 5 of 9 | | Dec 29 | 32.9% | 5 of 9 |

| Rank | Lift | Season percent | Days ran |
|---|---|---|---|
| 1 | Skyliner | 94.0% | 18 |
| 2 | Pine Marten | 74.6% | 16 |
| 3 | Sunrise | 69.1% | 13 |
| 4 | Rainbow | 56.0% | 11 |
| 5 | Cloudchaser | 43.2% | 9 |
| 6 | Red Chair | 32.9% | 9 |
| 7 | Outback | 31.6% | 8 |
| 8 | Northwest | 0.0% | 0 |
| 9 | Summit | 0.0% | 0 |

## 7. Working on the branch

- All V2 work goes on `redesign-v2` or a branch made from it. A push to `main` publishes the live site.
- `main` gets new data every 15 minutes during the ski day, plus the daily quotes and share card. The branch falls behind by design. Merge `main` into it before each work session. Never run the collector or the quotes script on it.
- If `data/` conflicts in a merge, take `main`'s version.
- GitHub Pages does not preview this branch. Review locally or in a private preview.
- The repository is public. So are this branch and this document.
- Launch is Alex's call. The final merge touches presentation files only.

## Decisions from Step 9 (December 30, 2026)

These replace anything above that disagrees.

- Two primary destinations: The Mountain and How It Works. The method page stays at `/methodology/`.
- The Instagram feed is back on the homepage, right before Larry's footer. Its script loads only when someone nears it.
- Paper is for reading: How It Works and the group's comments. The mountain stays at night.
- Each chart has its own form. Green stacks are for the timeline only.
