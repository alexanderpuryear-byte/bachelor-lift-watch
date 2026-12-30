# Final art direction and asset brief

For Step 6. Written for whoever makes the final artwork, person or program. It assumes the direction in [REFINEMENT_REVIEW.md](REFINEMENT_REVIEW.md). Nothing here is approved until Alex says so.

## The picture in one paragraph

Mt. Bachelor just after sunset, alone above a dark forest, with the Cascades fading behind it. Cold violet shadow, warm cream light on one side, a thin line of orange at the horizon. Quiet and very large. The lifts are the only bright color on the mountain. In front, a slope of untouched snow where Larry keeps the ledger.

It is an imagined evening. It must never look like a report of the weather on a given day: no falling snow, no storm, no cloud cap, no change of sky between days.

## Composition and camera

All cameras look at the real mountain from real elevation data. Heights are stretched 1.4 times, evenly. Lifts are never moved.

| | Desktop | Phone |
|---|---|---|
| Direction the camera stands from the summit | 17 degrees, north-northeast | 60 degrees, toward Bend |
| Distance | 8,300 m | 6,000 m |
| Camera elevation | 3,380 m | 5,500 m |
| Horizon | About a third down the first screen | High, just under the logo |
| Mountain | Right of center of the season number, peak clear of all text | Fills the width. Peak starts under the season caption |
| Exact settings | `V['desktop']` in `shared/terrain/final5.py` | `V['phone']` |

Why two: the desktop view is the one people know. On a phone it becomes a band about 85 to 105 px tall. The high camera makes it 215 to 235 px.

Known limit: a foothill hides the bottom quarter of Cloudchaser in the desktop view. The line is drawn over it so its full day stays readable. The final art should keep that foothill low and dark.

## Terrain rendering

- **Source:** public elevation tiles, about 3.4 m per pixel near the mountain. Runs, forest edges and lifts from OpenStreetMap. Credit "Map data © OpenStreetMap contributors" stays on the page.
- **Method now:** a small ray caster written for this project, with cast shadows, soft shade in hollows and drawn trees.
- **Aim:** crisp ridges on the summit cone, wind shape in the snow, runs that read as cut and groomed, trees that thin with height. Detail should be largest near the lifts and calm behind their names.
- **Avoid:** bloom, lens flare, film grain, neon, visible bands in the sky, repeated trees.

## Lighting and color

- Sun just above the west horizon, 14 to 15 degrees high, from the viewer's right. One light only.
- Lit snow: cream `#FFE9D6` to `#FFC9A3`. Shaded snow: violet `#6964BF` to `#9B98D5`. Forest: `#16115E` to `#2A2470`. Night sky: `#0B0838` to `#3730AA`.
- Status colors belong to the lifts. No green, coral or gold on the mountain itself. The horizon is the one warm area, and no lift line or label may sit on it.
- Snow behind phone lift names must stay dark enough for white text at 4.5 to 1, or the name keeps its backing.

## Layers

Back to front. Each is its own file so depth can shift by up to 16 px when someone drags the season.

| Layer | Holds | Transparent | Moves |
|---|---|---|---|
| 1. Back | Sky, horizon, distant ranges | No | Up to 16 px, only while the day changes |
| 2. Mountain | Bachelor and its forest, soft edge into layer 1 | Yes | No |
| 3. Lifts | Live vector lines from data | Drawn in code | Only for the score |
| 4. Foreground | Snow slope and firs. Dusk version for C1, page version for C2 | Yes, along the crest | No |
| 5. Larry | Character | Yes | No |

Behind the mountain, layer 1 must be painted as if the mountain were gone, with at least 24 px of spare edge on both sides.

## Files to deliver

| Asset | Size in px | Format | Budget |
|---|---|---|---|
| Desktop back | 2400 x 1600 | AVIF with WebP copy, no alpha | 110 KB |
| Desktop mountain | 3840 x 2560 master, served at 2880 and 1920 | AVIF with WebP copy, alpha | 420 KB at 2880 |
| Phone back | 1320 x 2700 | Same | 90 KB |
| Phone mountain | 1760 x 3600 master, served at 1320 and 880 | Same, alpha | 300 KB at 1320 |
| Foreground, desktop | 3840 x 1200 master, served at 2880 | Same, alpha | 35 KB |
| Foreground, phone | 1320 x 1000 | Same, alpha | 15 KB |
| Flat desktop picture for share cards and the math page | 1600 x 1067 | WebP | 120 KB |
| Working masters | Largest size above, 16 bit | Layered PSD or TIFF | Not in the repo |

Keep the desktop frame at 3 to 2 and the phone frame at 440 to 900. The lift lines depend on it.

## Lift alignment

- Lift positions are stored as fractions of the frame in `shared/art/art.js`. Any new artwork must be made from the same camera and the same frame.
- Anyone painting over the render starts from the exported frame and must not warp, crop or move the mountain.
- Test: lay the nine lines over the new art at 1440 and 390 wide. Each end must sit within 3 px of its station, and each line must follow its cut in the forest.
- Any shift means the art is redone, not the lines.

## Larry

Approved artwork only. Same proportions, vest, hat, glasses, badge and line weight as Larry Mascot Guidelines v1.3. Investigative Larry stays out until corrected.

| Pose | Where | Why | Priority |
|---|---|---|---|
| Standing in snow, clipboard, body turned toward the mountain, feet sunk in, soft violet ground shadow as a separate layer | First screen | Makes him part of the scene | 1 |
| Same pose, simplified for 90 to 120 px tall | Phones | Today the 160 px minimum leaves small phones with a portrait | 2 |
| Writing, looking down at the clipboard | Days when he has a note | Shows a new entry without words | 3 |
| Looking up at the mountain, from behind or three-quarter | Before opening day | Better empty state | 4 |
| In the deck chair with a mug | Footer | Exists already | Done |

A smaller minimum size changes the mascot guidelines, so it needs Alex's approval.

Deliver as SVG, plus WebP at 3 times display size. For motion, keep these as named groups with their pivots marked: head, near arm with pencil, clipboard, body, shadow. Movement is one small action when a visitor changes the day. Nothing loops.

## Other illustrations

- **The chair.** Redraw the timeline chair by hand as SVG. It is the main handle, so it must read at 30 x 34 px. States: rest, hover, held, focus. Two riders at most.
- **Tower.** One small SVG for month marks, matching the chair.
- **Firs.** Six to eight different trees for the foreground, so none repeats.

## Motion-ready requirements

- The lift lines, chair, towers and score stay as vector shapes in code.
- Layers 1 and 2 move with transforms only. No video. No 3D engine.
- Every state must also work as a still for people who turn motion off.

## Performance budgets

| | Now, measured | Target |
|---|---|---|
| Phone, first load | About 2.2 MB | 750 KB |
| Desktop, first load | About 2.4 MB | 1.1 MB |
| Fonts | About 1.1 MB, five full files | 120 KB, cut to the characters used |
| First screen before the mountain arrives | Not measured on a real connection | Sky, numbers and day readable first |

The targets have not been tested. Test files such as simulated seasons and quotes also load up front today and would not in production.

## Reuse or replace

| Artwork | Verdict |
|---|---|
| Lift positions, cameras, elevation pipeline | Reuse |
| Step 5 back layers | Reuse after a clean-up of the horizon |
| Step 5 mountain layers | Use as the exact base. Replace the surface |
| Step 5 foreground snow | Replace the firs. Keep the crest shape |
| Low and middle phone cameras | Drop |
| Classic and deck chair Larry | Reuse |
| Avatar Larry | Reuse for the smallest phones |
| Master logo | Reuse. An SVG would be sharper and lighter than today's WebP |
| Production mountain and share card images | Leave alone. The nightly share card needs them |

## Who should make what

**Code can make accurately:** terrain shape, cameras, shadows, forest and run edges, lift alignment, distant ranges, layer cuts, every chart, the towers.

**Better with a person or an image tool working over the render:** snow surface on the summit cone, tree variety, the feel of the last light, the foreground. An image tool may only touch surface. It must not redraw the shape of the mountain. The overlay test above decides.

**Needs an illustrator:** Larry's new poses and the chair. Generated art tends to drift from his approved drawing.

## Order of work

1. Larry in the snow.
2. Mountain surface, desktop, then phone from the same treatment.
3. Chair and tower.
4. Foreground and firs.
5. Small Larry, then the writing pose.
