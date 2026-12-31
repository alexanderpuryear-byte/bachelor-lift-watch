# The Lift Ledger

An independent record of how much of Mt. Bachelor's scheduled lift time actually runs. Live at www.theliftledger.com. GitHub Pages publishes whatever is on `main`.

## Before any website work

Read these first:

1. [DIGITAL_EXPERIENCE_GUIDELINES_V2.md](DIGITAL_EXPERIENCE_GUIDELINES_V2.md). It governs the website and overrides the website rules in the Claude design system.
2. [WEBSITE_V2_DISCREPANCIES.md](WEBSITE_V2_DISCREPANCIES.md). Older documents disagree with the code in known places.
3. [CURRENT_PRODUCT_LOGIC.md](CURRENT_PRODUCT_LOGIC.md). How scoring, publishing and the data connect. [README.md](README.md) has the rest.
4. [WEBSITE_REDESIGN_AUDIT.md](WEBSITE_REDESIGN_AUDIT.md). What is wrong with the current site and what V2 should do about it.
5. [CREATIVE_DIRECTION.md](CREATIVE_DIRECTION.md). Research and the recommended creative direction. Recommendations, not rules, until Alex approves them.
6. [website-v2/step4-concepts/CONCEPT_REVIEW.md](website-v2/step4-concepts/CONCEPT_REVIEW.md). Three visual concepts. Alex picked Concept C, the living mountain, on December 30, 2026.
7. [website-v2/step5-refinement/REFINEMENT_REVIEW.md](website-v2/step5-refinement/REFINEMENT_REVIEW.md) and [FINAL_ART_DIRECTION_AND_ASSET_BRIEF.md](website-v2/step5-refinement/FINAL_ART_DIRECTION_AND_ASSET_BRIEF.md). Two refinements of Concept C and the art brief. Alex approved C1, the immersive mountain, on December 30, 2026.
8. [website-v2/step6-assets/STEP6_ARTWORK_REVIEW.md](website-v2/step6-assets/STEP6_ARTWORK_REVIEW.md) and [STEP6_ASSET_MANIFEST.md](website-v2/step6-assets/STEP6_ASSET_MANIFEST.md). The artwork for C1. Alex approved both Larry drawings and the side view chair on December 30, 2026.
9. [website-v2/step7-prototype/STEP7_REVIEW.md](website-v2/step7-prototype/STEP7_REVIEW.md) and [STEP7_INTERACTION_SPEC.md](website-v2/step7-prototype/STEP7_INTERACTION_SPEC.md). The working interactive prototype. Alex approved the interactions on December 30, 2026.
10. [website-v2/step8-review/STEP8_IMPLEMENTATION_SUMMARY.md](website-v2/step8-review/STEP8_IMPLEMENTATION_SUMMARY.md). The complete website, in `website-v2/release/`. Alex approved its design and implementation on December 30, 2026. Its tests are in `website-v2/step8-review/tests/`.
11. [website-v2/step9-review/STEP9_CREATIVE_REVIEW.md](website-v2/step9-review/STEP9_CREATIVE_REVIEW.md) and [STEP9_REMAINING_ISSUES.md](website-v2/step9-review/STEP9_REMAINING_ISSUES.md). Refinement: two destinations (The Mountain, How It Works), the Instagram feed restored, the ledger look. Live since December 30, 2026, on Alex's go-ahead (launch commit `1aa7673`). `main` now holds the website: `index.html`, `methodology/`, `site/`, `app.js`. `website-v2/release/` is the copy that launched. More tests in `website-v2/step9-review/tests/`. The nightly summary file is live since December 31, 2026, on Alex's go-ahead (commit `639cec2` on `main`; revert it to go back). The job is `.github/workflows/summary.yml`. The copy in `website-v2/step9-review/summary/` is the original proposal.
12. [website-v2/step10-review/STEP10_AUDIT_FINDINGS.md](website-v2/step10-review/STEP10_AUDIT_FINDINGS.md), [STEP10_CHANGELOG.md](website-v2/step10-review/STEP10_CHANGELOG.md) and [STEP10_RELEASE_RECOMMENDATION.md](website-v2/step10-review/STEP10_RELEASE_RECOMMENDATION.md). Post-launch audit and refinement. Live since December 31, 2026, on Alex's go-ahead (merge commit `b75629b`; revert it to go back). Lift lines and painting now share one rule at every window size (merge commit `31db422`), tested by `sizes.mjs`. `main` is now ahead of `website-v2/release/`, so run tests against a checkout of `main` with `RELEASE_DIR=/path/to/that/checkout`. Tests in `website-v2/step10-review/tests/`.

13. [website-v2/step11-hero/STEP11_HERO_REPORT.md](website-v2/step11-hero/STEP11_HERO_REPORT.md) and [LARRY_CHAIRLIFT_ARTWORK_BRIEF.md](website-v2/step11-hero/LARRY_CHAIRLIFT_ARTWORK_BRIEF.md). New opening and the scroll into the mountain. Live since December 31, 2026, on Alex's go-ahead (merge commit `1470b79`; revert it to go back). Larry seated on the chair, with skis and goggles, is live too (merge commit `e60db8d`). Test with `website-v2/step11-hero/tests/scroll.mjs`.

## Who decides what

1. The production code on `main`: scoring, methodology, data, sources, scheduled jobs, publishing rules.
2. Master Brand Guidelines v1.3: identity, logo, core palette, positioning, independence.
3. Larry Mascot Guidelines v1.3: how Larry looks, sounds and is used.
4. Digital Experience Guidelines V2: website layout, navigation, mobile, type scale, interaction, motion, data presentation.
5. Editorial guidelines: accuracy, fairness, dry humor, plain human copy.
6. The existing component library: a resource, never a constraint.

"The dashboard is the brand" no longer applies to the website. "The mountain is the website."

## Hard rules

- Never change scoring, methodology, lift inclusion, scheduled hours, rankings, missing-check handling, collection, sources, scheduled jobs or historical data as part of design work.
- Never edit `data/`, `scripts/`, `.github/workflows/`, `CNAME`, or the scoring block in `app.js` as part of design work.
- Found a scoring or data problem? Write it in the discrepancies file and tell Alex. Do not fix it.
- Weather categories, wind thresholds, weather-adjusted efficiency and "other downtime" in older documents are not requirements.
- Redesign work stays on `redesign-v2`. The launch is done. Further changes to `main` need Alex's go-ahead.
- Run `node tests/regression/check.mjs` before any review. It must pass.
- Never say a missed check cannot affect a score. It can.
- The repository is public. Keep private details out of it.

## Writing

Short, plain, dry. Sentence case. No emojis. No em dashes. Every line must be true today and stay true as the data changes.
