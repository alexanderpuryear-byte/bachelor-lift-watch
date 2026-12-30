# The Lift Ledger

An independent record of how much of Mt. Bachelor's scheduled lift time actually runs. Live at www.theliftledger.com. GitHub Pages publishes whatever is on `main`.

## Before any website work

Read these first:

1. [DIGITAL_EXPERIENCE_GUIDELINES_V2.md](DIGITAL_EXPERIENCE_GUIDELINES_V2.md). It governs the website and overrides the website rules in the Claude design system.
2. [WEBSITE_V2_DISCREPANCIES.md](WEBSITE_V2_DISCREPANCIES.md). Older documents disagree with the code in known places.
3. [README.md](README.md). How the current site works.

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
- Redesign work stays on `redesign-v2`. Do not merge to `main` or deploy without Alex's go-ahead.
- Run the two checks in section 6 of the V2 guidelines before any review.
- The repository is public. Keep private details out of it.

## Writing

Short, plain, dry. Sentence case. No emojis. No em dashes. Every line must be true today and stay true as the data changes.
