# Step 5: refining the living mountain

Exploratory work on `redesign-v2`. Nothing here is on the live site. Alex picked Concept C on December 30, 2026. This folder holds two refinements of it: **C1, the immersive mountain** and **C2, the editorial mountain**. The original stays in `../step4-concepts/concept-c/`.

- Gallery: open `index.html`. It switches between the original, C1 and C2.
- Screenshots and comparison sheets: `screenshots/`. Rebuild with `sh review/run.sh`.
- Checks: `node review/qa.js`.
- Art brief for Step 6: [FINAL_ART_DIRECTION_AND_ASSET_BRIEF.md](FINAL_ART_DIRECTION_AND_ASSET_BRIEF.md).

## Critique of the original Concept C

Written as if another studio had sent it.

1. **The day is cut in half.** The date and lift count sit at the top. The daily score sits at the bottom. The mountain stands between them.
2. **It repeats itself.** 37.4% and 32.9% each appear twice on the first screen.
3. **The two scores compete.** "Five of nine lifts ran" sits beside 37.4%, so 37.4% can be read as a share of lifts.
4. **The mountain is soft.** Snow, forest and shadow share one violet. The summit looks like clay. The forest is a carpet. The sky has visible bands.
5. **The phone mountain is small.** It is about 130 px tall on a 390 x 844 screen, with empty foreground below it.
6. **The timeline is generic.** Thin green beams say nothing about which lifts made the day.
7. **The controls look like a prototype.** Three rectangles on phones. An underlined link for the best idea on the page.
8. **The lines are noisy.** Every segment carries a ringed symbol and a glow.
9. **Larry is almost absent.** One line of small text says he exists.
10. **The page breaks at the fold.** The picture stops and a dashboard begins.

## What changed

| Problem | Answer in both versions |
|---|---|
| Split day | Date, daily score, lift count and the way into the math are one group beside the timeline |
| Repetition | Each score appears once on the first screen |
| Mistaken season score | The season number stands alone in the sky, captioned "The average of 18 days open". The lift count sits only with the day |
| Soft mountain | New render from real elevation with ridges, cut runs, separate trees, cast shadow and low sun |
| Small phone mountain | New phone camera. The lifts now fill about 215 to 235 px of height, measured at 390 wide |
| Generic timeline | The season is a lift. Months are towers. A chair hangs over the selected day and is the handle. Each column is built from that day's lifts |
| Prototype controls | Date with two chevrons, a chair to drag, a small nine-bar drawing beside "How 32.9% adds up" |
| Noisy lines | Open is thick. Everything else is thin. One small symbol for a long closed, held or expected stretch |
| Direction of time | The key is a sample lift line marked Opening at the bottom and Closing at the top |
| Missing Larry | He stands in the foreground snow beside the season, and speaks only when the data gives him a reason |
| Broken fold | C1 stays in the dusk and ends back at the mountain. In C2 the snow becomes the ledger page |

### Where C1 and C2 differ

| | C1, immersive | C2, editorial |
|---|---|---|
| Foreground | Dusk snow | Bright snow that turns into paper |
| Type | Upright, restrained | Lato Black Italic, larger |
| Day | One line above the cable | A stacked entry beside the season |
| Larry on phones | Portrait | Full figure, 160 px. Portrait on small phones |
| Day detail | Nine strips | Nine strips that add up to a ruled total, like a ledger |
| Lift graph | On midnight | On a ledger page with a coral margin rule |
| Ending | The mountain again | Midnight |

## Rounds of refinement

**Round one, from the first renders.** Score labels ran diagonally across the screen. The summit crossed the season caption on 375 x 667. The chair was gold, which means on hold, so it became violet. "A record, not live" was missing. "Latest" sat on top of the menu. The whole-winter strip appeared at the top of the phone.

**Round two, from the second renders.** The bars in the lift graph did not show. The ledger margin ran through the math page. White lift names fell to a 2.1 to 1 contrast on snow, so phone names now have a dark backing. The caption crossed a lift line. The layout broke at 1024 x 768. Larry's note crossed the cable. The empty state still offered a score. C2 gained the ledger total. C1 gained its ending.

## Options compared

- **Phone camera** (`compare-mountain-cameras`): the high camera facing Bend wins. It gives the tallest mountain and keeps all nine lifts visible. Pine Marten and Red Chair stay only 10 to 16 px apart from every camera, because they are that close on the ground. Their names and the lift list do the separating.
- **Larry** (`compare-larry`): beside the season wins. On the ridge he crowds the lifts. By the last day he moves as the season grows, and he meets the text.
- **Timeline** (`compare-timeline-treatments`): columns built from the lifts, with the chair.
- **Lift graph** (`compare-graph-transitions`): midnight for C1, ledger page for C2. The fading dusk drops the contrast of the coral bars. Plain paper works but feels like a different site.

## Recommendation: C2

C1 is the calmer picture. C2 is the better product. The bright snow separates "the winter" above from "the day" below without a single box. Larry reads clearly on it. The ledger total belongs to nobody else. The cost is real: the white page takes some of the dusk away. If that loss matters most, choose C1.

## Measured and judged

**Measured by script, in simulated browsers. No physical phone was used.**

- Every daily score, the season score, lift percents and days ran match the regression baseline.
- 14 states at 8 sizes from 320 x 568 to 1920 x 1080, both versions. No page is wider than its screen. No text under 14 px outside the drawn charts and the share card. One small label overlap remains at 320 x 568, Cloudchaser and Rainbow.
- Dragging, arrow keys, End, Escape, Latest, the score view and picking a lift from the graph all work in both.
- Controls are at least 40 px. Lift names on phones have a larger hidden touch area. In the phone score view the nine columns are 32 to 40 px wide.
- The score change ran at 60 frames a second on this machine. That says little about an old phone.
- Contrast, worst tenth of the pixels behind each text on the first screen: desktop C1 caption 3.6 to 1, phone Rainbow 3.0 and Sunrise 3.1, all others 4.1 or better. These need another pass in production.
- 93 words of explanatory homepage copy.
- First load of these files is about 2.2 to 2.4 MB, of which about 1.1 MB is full font files that have not been trimmed. See the asset brief for the target.

**Judged, not measured.** First impression, beauty, memorability, whether visitors find the chair, whether locals know the mountain from the high camera.

## Weaknesses that remain

1. The mountain is a strong render, not yet a masterpiece. Close up, the trees repeat and the snow lacks fine shape.
2. Larry is flat and stands on a painted scene. He has no shadow and no reason for his feet to be in snow.
3. The phone camera is unfamiliar. Bachelor is usually seen from the north or from lower down.
4. At 180 days the columns are too thin to show single lifts. They read as a silhouette.
5. Larry's longer notes sit below the first phone screen.
6. Outback and Northwest run close together on phones.
7. Larry's lines are draft copy.

## What is simulated

60, 120 and 180 day views and the missing-checks view use invented numbers from `shared/simulated.js` or a test gap. The gallery and file names say so. The dusk sky, foreground snow and firs in front are artwork. They do not show real weather.
