# Step 10: search and sharing review

Checked on the live site December 30, 2026, late evening Pacific, and on the refinement branch. No provider, job or address changed.

## Findings

| Item | Result |
|---|---|
| Homepage title | "The Lift Ledger \| Mt. Bachelor Lift Tracker". Keep |
| How It Works title | "How the score works \| The Lift Ledger". Keep |
| Descriptions | One each, both accurate |
| Canonical addresses | Correct on both pages, with www |
| Sitemap | Lists both pages. Loads |
| Robots | Allows everything. Points to the sitemap |
| HTTPS | `http://www` redirects to `https://www` |
| Without www | `https://theliftledger.com` redirects to www |
| `/methodology` without the slash | Redirects to the right page |
| Missing page | Returns 404, says so, and is kept out of search |
| Headings | One main heading per page, no skipped levels. The day's date appears as a heading twice, once on the mountain and once above the day's notes. Correct, slightly repetitive in a heading list |
| Image descriptions | Every image has one, or is marked decorative |
| Icons | 32 px and 180 px, both load |
| Structured data | Site and dataset |
| Analytics | Plausible, unchanged, on both pages |

**One real change.** The main heading is now "How often did the lifts actually run?" People and search engines both get a question they recognize.

## Old links

| Link | Opens |
|---|---|
| `#lifts` | The lift list |
| `#talk` | The day's notes |
| `#how`, `#math` | How It Works |
| `#instagram` | The Instagram section. It landed on the footer before this branch |
| `#2025-01-01`, not in the record | The latest day, with one sentence saying so |

## What opens when someone shares

| Shared | Address | Opens | Tab title |
|---|---|---|---|
| A day | `#2026-12-24` | That day | December 24, 21.6% |
| A lift | `#2026-12-24-northwest` | That lift on that day | Northwest, December 24 |
| A replay | `#2026-12-24-replay` | The replay, at the start | Replay December 24 |
| A score | `#2026-12-24-score` | The score view | How December 24 adds up |

All four were opened fresh in a browser. All four restored.

A shared latest day keeps its date in the address, so it still means the same day next week.

## What a shared link looks like on Facebook

**Every link shows the same preview card.** Everything after `#` stays in the browser. Facebook, iMessage and Instagram never receive it. They see the homepage's title and the nightly picture.

So December 24's link opens December 24, but its card shows the season. No individual preview works today, and I'm not claiming one does.

There are two ways around that:

1. **Use "A picture of the day" on the site.** It draws the chosen day. Post that with the link. It works now.
2. **One small page per day**, such as `/day/2026-12-24/`, written by the nightly job with its own title and picture. That changes a protected job. It's worth its own step, and it's the best growth idea in this document.

## The nightly picture

It loads, is 1200 x 630 and 285 KB, and its numbers match the site.

It has drifted from the site in two places:

- "of Mt. Bachelor's posted lift time ran" is the old phrase. The site now says scheduled lift time, and that taller lifts count for more.
- The mountain is the old model. The site's is painted.

**Recommendation, for a separate approval:**

| Now | Proposed |
|---|---|
| The season so far | How often did the lifts actually run? |
| 38.9% | 38.9%, same size |
| of Mt. Bachelor's posted lift time ran. | Mt. Bachelor Season Lift Score |
| 19 open days, Dec 12 to 30. Weighted by vertical. | 19 days open, December 12 to 30. Taller lifts count for more. |
| Old mountain | The site's mountain, right half, same dusk |

Plan: put a flat 1200 x 630 crop of the site's mountain in `assets/`. Change the text and picture in `scripts/share_card.py`. Run it by hand on a branch. Compare the numbers with `scripts/season.mjs`. Merge after you've seen one. The schedule and file name stay the same.

## Plausible events worth adding

None are added. Each is a count, with no personal detail. All use the script already on the page.

| Event | Sent when | Detail | Answers |
|---|---|---|---|
| Day | First day picked in a visit | latest, past | Do people use the chairlift at all? |
| Lift | First lift picked in a visit | lift name | Which lift do people argue about? |
| Score | The breakdown opens | | Does anyone ask how it adds up? |
| Replay | The replay plays | | Is it worth more work? |
| Share | Link copied, sheet opened or image made | which | Do people pass it on? |

How It Works visits are already counted as page views. Instagram clicks can be counted by turning on outbound links in Plausible's own settings, with no code.

Once per visit each. That's enough to decide things and few enough to read.
