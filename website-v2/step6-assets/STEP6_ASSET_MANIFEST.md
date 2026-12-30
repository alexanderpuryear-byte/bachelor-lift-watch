# Step 6 asset manifest

December 30, 2026. Direction: C1, The Immersive Mountain. Alex approved both Larry drawings and chair B on December 30. Nothing here is on the live site.

**Status words.** *Complete* means finished and ready for Step 7. *For approval* means finished, and it needs Alex's eye first. *Provisional* means it holds the place of better art. *External* means someone must draw it outside this project.

## Layers, back to front

| Layer | Status | Web files in `demo/art/` | Full-size master |
|---|---|---|---|
| 1. Sky and distant ranges, desktop | Complete | `sky-desktop-2400`, `-1600` | 2400 x 1600, 16-bit PNG |
| 1. Sky and distant ranges, phone | Complete | `sky-phone-1320`, `-880` | 1320 x 2700, 16-bit PNG |
| 2. Mt. Bachelor and forest, desktop | Complete | `mountain-desktop-3840`, `-2880`, `-1920` | 3840 x 2560, 16-bit PNG |
| 2. Mt. Bachelor and forest, phone | Complete | `mountain-phone-1760`, `-1320`, `-880` | 1760 x 3600, 16-bit PNG |
| 3. Lift lines | Complete | None. Drawn from data as vectors, using `art.js` | None |
| 4. Snow and firs, desktop | Complete | `snow-desktop-3840`, `-2880`, `-1920` | 3840 x 1200 PNG |
| 4. Snow and firs, phone | Complete | `snow-phone-1320`, `-880` | 1320 x 1000 PNG |
| 5. Larry | See below | `demo/img/` | SVG |
| Footer picture, layers 1, 2 and 4 joined | Complete | `flat-desktop-1440` | PNG |

Every picture has an AVIF file and a WebP fallback. No lift line, label, number or Larry is baked into any of them.

## Larry

| Asset | Status | Notes |
|---|---|---|
| Desktop, `larry-desktop-v1` | Approved. In the demo | Alex's new drawing, with vest lettering and a pencil. He looks up at the mountain. Shown 210 px tall. |
| Phone, `larry-phone-v1` | Approved. In the demo | Alex's new drawing. He looks up at the mountain. Shown 105 px tall, 90 px on short phones. |
| Phone, `larry-small.svg` | Superseded | My earlier tracing of the approved master. Kept in `art/larry/` for comparison. |
| Contact shadow, `larry-shadow.svg` | Complete | Separate file. Violet, on a soft patch of lit snow. Shared by both drawings. |
| Snow over the feet, `larry-snow-front.svg` | Complete | Separate file, with a matching mask in `style.css`. Shared by both drawings. |
| Deck chair, `larry-apres` | Complete | Approved drawing, unchanged. |
| Separate parts of the standing pose, for movement | External | Only if Step 7 moves him |
| Writing on the clipboard | External | |
| Looking at the mountain | External | |

## Chairlift and firs

| Asset | Status | Where |
|---|---|---|
| Chair B, side view, six states | Approved. In the demo | `art/chair/b-side-*.svg` |
| Chair A and chair C, six states each | Not chosen. Kept for reference | `art/chair/` |
| Month tower | Complete | `art/chair/tower.svg` |
| Eight firs | Complete | `art/firs/` |

The chairs are drawn in a 30 x 34 box. The hanging point is at 15, 3, on the cable. Any swing in Step 7 turns around that point.

## Type and logo

| Asset | Status | Notes |
|---|---|---|
| Five Lato cuts, 11 to 12 KB each | Complete | Trimmed to the characters the site uses. The Lato license reserves the name for unmodified files, so the trimmed files are named "Ledger Sans". A new character needs the trim run again. |
| Logo | Complete | The approved reverse master, untouched. |

## Where things live

- `demo/` is the refined page. `index.html` is the review gallery. `screenshots/` holds the review pictures.
- `pipeline/` holds the scripts that drew the art. `tests/` holds the checks and their results.
- Full-size masters and the handoff package are in the project files under `website-v2/step6-assets/`. They are not in this public repository.
