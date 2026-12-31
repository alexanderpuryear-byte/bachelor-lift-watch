# Step 8: rollback plan

**Not used.** Launch commit: `1aa7673`. Last commit of the old site: `18171d6`. The old site is one commit away. The data never moves, so going back loses nothing.

## When to go back

- A score differs from what production showed for the same day.
- The page is blank or errors for ordinary visitors.
- Results appear before 5 PM.
- The nightly share card fails because of the release.

A layout flaw is not a reason. Fix it forward.

## How

1. `git revert 1aa7673` on `main`, then push. Do not reset or force push. Collection commits land on `main` every 15 minutes and would be lost.
2. If the revert conflicts, restore the files by name: `git checkout 18171d6 -- index.html app.js larry.js`, then `git rm -r site methodology 404.html robots.txt sitemap.xml`, commit and push.
3. Wait for Pages, then ten minutes for caches.

## Check

1. The season score matches the last verified value.
2. `data/` has every check from today. `git log --oneline -5 -- data` shows collection still running.
3. The next share card run succeeds.

## What visitors keep

- Links to days and lifts open the old homepage instead. `/methodology/` gives a plain 404.
- V2 saves the last ledger in the visitor's browser under `ll-record-1`. The old site ignores it.
