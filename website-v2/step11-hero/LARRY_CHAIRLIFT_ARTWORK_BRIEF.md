# Larry on the chairlift: artwork brief

**Superseded on December 31, 2026.** Alex asked for skis and goggles, and the drawing was made in house from the approved phone Larry. See `artwork/`. The rest of this brief is kept for the record.

What is on the page now is a stand-in. It is the approved phone Larry (`site/img/larry-phone-v1.webp`), unchanged, placed in front of a chair drawn in white lines. He reads as riding. He was drawn standing, so his legs do not bend at the knee. One new drawing fixes that.

## The picture

Larry riding up the mountain to do his daily inspection. Calm. Slightly pleased with himself.

| | |
|---|---|
| Pose | Seated. Knees bent at the front edge of the seat, lower legs and feet hanging free, toes slightly down. Clipboard in his right hand, resting on his lap. Left hand holding a pencil or resting on the seat. Head turned a little toward the clipboard |
| View | Three-quarter view from the front, turned toward the right of the picture. The cable climbs to the right, so he faces where he is going |
| Larry | Same character as the two approved drawings: orange beanie with the mountain mark, round glasses, blue Lift Ledger jacket with the zip, cream fur, thick dark blue outline. No skis. No boots |
| Chair | A simple two-seat chair. One hanger arm rising from the center, a rounded frame, two back slats, a flat seat. Larry sits in the middle. No safety bar, so nothing crosses the clipboard |
| Chair color | White line work, `#FFFFFF`, with a dark blue seat, `#2A2390`. It has to stand out against purple sky and an orange horizon |
| Cable | Do not draw it. The page draws the cable |

He is shown small: about 65 px wide on a phone and 80 px on a laptop. Glasses, beanie and clipboard must survive that. Small detail will not.

## Size and files

- Canvas 1320 x 1980 px. The same canvas for every layer, so they stack without adjusting.
- Transparent background. No glow, shadow, sky or ground.
- Top center of the canvas is where the chair grips the cable. Put the grip at x 660, y 40.
- PNG, one file per layer, plus one with everything together. A layered PSD or SVG is welcome.

## Layers

From back to front:

1. `chair-back.png`: hanger, frame, back slats, seat.
2. `leg-far.png`: the lower leg and foot farther from us, from the knee down.
3. `body.png`: head, jacket, arms, thighs, clipboard. Paint the fur a little past each knee so no gap opens when a leg swings.
4. `leg-near.png`: the nearer lower leg and foot, from the knee down.
5. `head-down.png`, optional: the same head glancing at the clipboard. It allows an occasional glance.

## How it moves

- The whole chair swings up to 2 degrees around the grip.
- Each lower leg swings up to 8 degrees around the knee. The two are slightly out of step.
- The chair glides along the cable for about five seconds when the page opens, then hangs still. It moves again only when the visitor scrolls.
- Nothing loops. With reduced motion switched on, nothing moves.

## References to give the illustrator or image tool

- Phone Larry: `website-v2/step9-review/larry-references/larry-phone-v1.png`. Main reference for face, beanie and jacket.
- Desktop Larry: `site/img/`, the approved 210 px figure. Reference for the pencil hand.
- Larry Mascot Guidelines v1.3. Do not use the Investigative Larry drawing.

## Prompt to start from

> The same character as the attached reference, unchanged: a small cream yeti with round glasses, an orange pom-pom beanie with a white mountain mark, and a dark blue zip jacket. He sits on a simple two-seat ski chairlift, seen in three-quarter view, facing right. His knees bend at the seat edge and his bare furry feet dangle. He holds a yellow clipboard on his lap. Flat illustration, thick dark blue outlines, same line weight as the reference. The chair is drawn in clean white lines with a dark blue seat and one center hanger arm. No cable, no safety bar, no skis, no background. Transparent background.

One combined PNG is enough to start. I can separate the layers if the knees are clearly visible.
