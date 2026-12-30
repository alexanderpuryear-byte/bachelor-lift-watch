# Step 6 artwork review

December 30, 2026. C1, The Immersive Mountain. Open `index.html` in a browser to see everything here as pictures.

## What changed

- **Mountain.** Same elevation, camera, summit and lifts. New snow with wind shapes, shade in the hollows, trees that thin out with height and softer run edges.
- **Light.** One low sun at the right for every layer. The valley floor sits in evening shadow. That lifts the mountain and quiets the forest behind the labels.
- **Foreground.** The flat blue bank is now drifted snow in perspective. The crest did not move. It fades into the midnight page below.
- **Firs.** Eight different drawings. No tree repeats side by side.
- **Larry.** He stands in the snow on both screens. His shadow and the snow over his feet are separate files. The round phone picture is gone.
- **Chair.** Three drawings, six states each. I recommend B, the side view. It is the only one that cannot be read as a gondola.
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

## Larry sizes

`tests/larry-candidates.js` puts any drawing into the page at 90, 105 and 120 px on phones, and 200, 210 and 220 px on desktop. I ran it with the current drawings to check the space.

- Desktop: all three sizes are clear of text and controls.
- 390 and 430 px phones: all three sizes are clear.
- 375 x 667: he covers the end of "Five of nine lifts ran" at 105 px and above. Keep him near 90 px there.

Alex's two new drawings had not reached the project when this was written. They are not judged here.

## Weak points that remain

- Desktop Larry faces us. He should face the mountain.
- Up close, forest trees still look alike.
- Locals have not checked the high phone angle. Geography is verified. Recognition is not.
- Nothing was tested on a real phone, in sunlight, or at 320 px wide.
- The snow is drawn by rule. A painter would give the drifts more character.

## Protection

Production code, scoring, data, jobs and Step 5 files are unchanged. The demo uses the fixed December 29 data.
