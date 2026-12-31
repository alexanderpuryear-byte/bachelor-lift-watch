# Step 10: release recommendation

**Release it, after your ten minutes on a phone.** The replay fault is live now and tells screen reader users the wrong thing. That alone justifies a release.

## What would go live

Branch `post-launch-refinement-v1`, built on the live commit `1aa7673`. It touches `index.html`, `methodology/index.html`, and files under `site/`. Nothing else.

## Before

1. Go through `STEP10_MOBILE_TEST_CHECKLIST.md` on your iPhone.
2. Say go.

## The release

1. Bring the newest `main` into the branch. The nightly jobs add data and a share card every day.
2. Run the protected regression check and the replay, viewport and story tests.
3. Merge to `main` in the morning, away from 5 PM Pacific. GitHub publishes it in a minute or two.
4. Open the live site on desktop and phone. Check the scores against `node scripts/season.mjs`.
5. Check it once more after 5 PM.

## The way back

Revert the merge commit. The live site returns in about two minutes. Data and jobs aren't part of the merge, so nothing in the record changes.

## Roll back if

- A score differs from the script.
- The mountain doesn't draw.
- The 5 PM update doesn't appear.

## Not in this release

| | Needs |
|---|---|
| Nightly summary file | Your yes. It adds a nightly job. Worth having before mid-February |
| Share picture | Your yes. It changes a nightly job |
| Instagram layout | You, in Elfsight |
| Larry's frames | Drawings |

## Step 11

**A page and a picture for every day.** The best thing here is one strange day. Today that day can't travel. Its link looks like every other link.

1. Release Step 10.
2. Turn on the summary file.
3. One small page per published day, with its own title and preview picture, written by the nightly job.
4. Larry's three writing frames.

In that order. The third is the one that makes people share without being asked. Hold the winter in review until March.
