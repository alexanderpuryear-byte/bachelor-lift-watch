# Step 8: release plan

**Executed December 30, 2026, 9:18 PM Pacific,** with the Step 9 files, on Alex's go-ahead. Launch commit `1aa7673` on `main`. The commit before it is `18171d6`. Step 2 under Before, a real iPhone and VoiceOver, was not done. The summary file was not installed. `larry.js` stays for now.

## Files that change on `main`

| Change | Files |
|---|---|
| Replace | `index.html`, `app.js` |
| Add | `site/`, `methodology/index.html`, `404.html`, `robots.txt`, `sitemap.xml` |
| Remove | `larry.js`, once V2 has settled |
| Update | `README.md`, `CLAUDE.md`, and the regression baseline only if you approve it |
| Never touch | `data/`, `scripts/`, `.github/`, `CNAME`, `.nojekyll`, `assets/` |

`assets/` stays whole. The nightly share card uses its logo, mountain and fonts, and writes `assets/share.png`.

Do not copy `website-v2/` to `main`. GitHub Pages would serve it.

## Before

1. You approve the release.
2. Test on a real iPhone in Safari, and with VoiceOver.
3. Merge the newest `main` into the branch. Run every test in `website-v2/step8-review/tests/` and `tests/regression/check.mjs`.
4. Confirm production's scoring block has not changed. The data test stops if it has.
5. Tag the live commit: `git tag v1-final origin/main`.

## Launch

Pick a morning between checks, away from 5 PM.

1. Branch from `main`. Copy the contents of `website-v2/release/` over the root.
2. Check that `git diff --stat main` lists only the files above.
3. Merge. Pages publishes in a few minutes. Files are cached for ten.

## After

1. Compare the live season score with the one shown just before launch.
2. Open a day link, a lift link, a replay link and `/methodology/`.
3. Check Plausible receives a visit.
4. Watch the next 5 PM update, then the share card run after it.

Later releases can mix old and new scripts for up to ten minutes, because of that cache. The files are small and change together, so a reload fixes it.
