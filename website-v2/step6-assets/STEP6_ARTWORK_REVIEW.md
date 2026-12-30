# Step 6 artwork review

December 30, 2026. C1, The Immersive Mountain. Open `index.html` in a browser to see everything here as pictures.

## Approved by Alex, December 30, 2026

- Desktop Larry at 210 px, with his vest lettering.
- Phone Larry at 105 px, and 90 px on the smallest phone. He has no pencil, and that is accepted.
- Chair B, the side view, for the season timeline.

Step 7 starts with Alex's brief.

## What changed

- **Mountain.** Same elevation, camera, summit and lifts. New snow with wind shapes, shade in the hollows, trees that thin out with height and softer run edges.
- **Light.** One low sun at the right for every layer. The valley floor sits in evening shadow. That lifts the mountain and quiets the forest behind the labels.
- **Foreground.** The flat blue bank is now drifted snow in perspective. The crest did not move. It fades into the midnight page below.
- **Firs.** Eight different drawings. No tree repeats side by side.
- **Larry.** He stands in the snow on both screens. His shadow and the snow over his feet are separate files. The round phone picture is gone.
- **Chair.** Three drawings, six states each. Alex approved B, the side view. It is the only one that cannot be read as a gondola.
- **Labels.** On phones, Summit moved to the left of its own top station. It used to sit on Cloudchaser's. Red Chair and Pine Marten sit apart. No label overlaps another.

## Two rounds of critique

**Round one found:** snow too bright, faint hatch lines on the slopes, trees too even, foreground like sand, Larry on a mound, crowded phone labels. All fixed.

**Round two found:** valley too light behind labels, foreground too light behind the numbers, three weak contrasts, a hard edge on Larry's shadow. All fixed.

I also tried building the writing and looking poses from pieces of the approved drawing. The joins tore and one arm was wrong. I threw them out.

## Alignment

Limit: 3 CSS px. Measured on the rendered page, both ends of all nine lifts.

| Screen | Largest error |
|---|---|
| 375 x 667 | 0.003 px |
| 390 x 844 | 0.013 px |
| 430 x 932 | 0.010 px |
| 768 x 1024 | 0.011 px |
| 1440 x 900 | 0.004 px |
| 1920 x 1080 | 0.015 px |

These numbers show that the page puts each station where the camera says it belongs. To check the picture itself, I compared its outline with the approved one. The middle difference is 0 on both cameras. The largest is 3.4 px on desktop and 1.3 px on phones, at the tips of single trees. The summit row moved 1 px in 2,560.

Runs come from the same mapped shapes as before. None was added or moved.

**Cloudchaser.** On desktop a foothill hides the lower quarter of the real lift. The line stays where the lift is. The hidden part is drawn dimmer. The lowest part of Rainbow gets the same treatment.

## Contrast

Tested at all six sizes against the picture behind each word. The test uses a low reading, not the average.

- No text falls below WCAG AA. The closest is Sunrise at 1920 x 1080: 4.55 to 1, against 4.5.
- Date headings run from 3.8 to 6.4 to 1. They count as large text, which needs 3.
- Lift colors against their dark edge, over lit snow: open 5.1, closed 4.5, on hold 8.5, expected 5.6. The limit is 3.
- The dimmed part of Cloudchaser and Rainbow is about 3.9 to 1 against its dark edge. This one is calculated from the colors.
- Every button in the first screen is at least 44 px. The "next day" arrow is dim on the latest day because it is off.
- Status never depends on color alone. Symbols and dashes remain.

**Exceptions.** Outside the dark edge, green can sit close to bright snow in brightness. The edge does the separating. The Larry artwork has no cream keyline here, though the mascot guide asks for one on dark grounds. His navy outline reads on the snow and the keyline made him look like a sticker.

## Alex's phone Larry, approved

The file is 1127 x 1396 with real transparency. The only changes made to it: trimmed empty space, made the almost-solid inside fully solid, cleaned the edge pixels, and saved small copies. Nothing was redrawn, flipped or stretched.

**In the page.** He looks up and left, at the mountain. The snow hides the bottom of his feet. The shadow is a separate violet file on a soft patch of lit snow.

| Size | 390 and 430 px phones | 375 x 667 |
|---|---|---|
| 90 px | Clear, a little small | Clear. Best here |
| 105 px | Clear. Best here | Clear but tight |
| 120 px | Clear, crowds the text | Covers the end of "Five of nine lifts ran" |

**Against mascot guidelines v1.3**

| Point | Finding |
|---|---|
| Body, hat, glasses, vest, bare feet | Match. Same character. |
| Colors | Match. Each is within a few steps of the brand value, too close to see. |
| Hat mark | Match. |
| Line weight and flat style | Match. Fewer fur marks, as the guide asks for small sizes. |
| Pencil | Missing. The guide lists pencil and clipboard as his everyday props. |
| Expression | Softer. The approved Larry has half-closed eyes and one cocked brow. Here both brows arch evenly and the eyes are wide. He looks pleased more than skeptical. |
| Vest lettering | Left off, as Alex intended for phones. It departs from the two-mark rule. |
| Clipboard hand | The other hand. It follows from the new pose and is not a problem. |
| Below 160 px | Approved by Alex for a drawing made for small sizes. |
| Cream keyline on dark | Left off. His navy outline and the lit snow keep him clear. |
| File type | PNG only. The guide asks for an SVG master. |

No difference blocks him from use at this size. Fix the pencil and the brow if he is redrawn.

## Alex's desktop Larry, approved

Same file size and the same light cleanup. Nothing was redrawn, flipped or stretched. He stands at the right and looks up at the mountain. 200, 210 and 220 px are all clear of text and controls at 1440 x 900 and 1920 x 1080. I recommend 210 px. Tablets show him at about 180 px.

**Against mascot guidelines v1.3**

| Point | Finding |
|---|---|
| Body, hat, glasses, vest, bare feet, fur marks | Match. Nearly the approved pose, turned the other way. |
| Pencil and clipboard | Both there. |
| Colors | Match. Each is within a few steps of the brand value, too close to see. |
| Hat mark and vest lettering | Both there. THE LIFT LEDGER is spelled right and reads the right way. |
| Lettering side | On his other side of the zipper, compared with the approved drawing. The guide does not name a side. |
| Expression | Close. The eyes are wider and look up. The smile is the same. |
| Lettering size | Readable on sharp screens. On an ordinary screen at 210 px it breaks up. The guide says to drop lettering that cannot be read. |
| Cream keyline on dark | Left off, as on the phone. |
| File type | PNG only. The guide asks for an SVG master. |

No difference blocks him. **The two drawings differ in one visible way:** desktop Larry holds a pencil and phone Larry does not.

## Weak points that remain

- Phone Larry has no pencil. Desktop Larry does.
- Up close, forest trees still look alike.
- Locals have not checked the high phone angle. Geography is verified. Recognition is not.
- Nothing was tested on a real phone, in sunlight, or at 320 px wide.
- The snow is drawn by rule. A painter would give the drifts more character.

## Protection

Production code, scoring, data, jobs and Step 5 files are unchanged. The demo uses the fixed December 29 data.
