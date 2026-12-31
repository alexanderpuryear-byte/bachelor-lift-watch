# Step 9: remaining issues

## Step 8's list

| Issue | Now |
|---|---|
| Score labels 39 px wide on phones | The column is still about 35 px. The whole column can be tapped, or slide a thumb across to pick. |
| Label collisions at 320 px | Fixed |
| Skyliner collision at 1024 px | Fixed |
| Lift labels | Shorter on small laptops, so "Not opened yet" reads "Not yet" there |
| Replay on phones | Text no longer covers the mountain. The list says what changed |
| Repeated green bars | Fixed. Each chart has its own form |
| Early season timeline | Fixed. Two weeks of blank columns show |
| Late season speed | Solved by the proposed summary file. Not in the release |

## Known limits

1. **No physical iPhone, no real Safari and no screen reader has been used.** Safari's engine was tested on Linux. This is the biggest gap.
2. **Real Instagram photos have not been seen in the page.** Elfsight's photo host is blocked where I work.
3. **The private preview can't show the feed.** Its viewer blocks outside scripts. It shows the fallback.
4. **Without the summary file, a slow phone needs 2.9 seconds at 90 days and 3.8 at 180.**
5. **Red Chair, Pine Marten and Outback sit close together on small phones.** Their labels are clear. Their lines are tight.
6. **A corrected past day** shows the old number for a few seconds if the summary file is ever turned on.
7. **The nightly link preview** still uses the old mountain picture. That job is protected.

## Tests, after the last code change

| Suite | Result |
|---|---|
| Production regression | Passes, baseline untouched |
| Scores against production | 63,738 of 63,738 |
| Interactions | 73 of 73 |
| Odd nights and failures | 87 of 87 |
| Accessibility, automated and keyboard | 42 of 42 |
| Text at 200% | 16 of 16 |
| Screens at every size, by state | 240, no problems |
| How It Works numbers, 18 days | 21 of 21 |
| Instagram | 14 of 14 |
| Summary file | 24 of 24 |
| Firefox | 20 of 20 |
| WebKitGTK, Safari's engine on Linux | 20 of 20 |

The data suite has 19 fewer comparisons than Step 8. Those checked numbers typed into the old method page. No numbers are typed in now. The How It Works suite checks what the page shows instead.

## Changes to the release plan

Add `site/css/ledger.css`, `site/js/instagram.js`, `site/img/lift-line.svg` and `site/img/snow-base.svg`. `site/img/trees-b.svg` is gone. Everything else in the Step 8 release and rollback plans stands.

## Recommendation for Step 10

Make it the launch step.

1. Use the preview on your iPhone for a few days, with VoiceOver for ten minutes. Send me what annoys you.
2. Change the Elfsight settings.
3. Decide on the summary file. I would launch without it and add it a week later.
4. Draw Larry's writing frames if you want them. They can come after launch.
5. Then approve the launch. It is one merge, with a tested way back.
