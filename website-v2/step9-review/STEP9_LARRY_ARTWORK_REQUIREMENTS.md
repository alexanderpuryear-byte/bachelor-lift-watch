# Step 9: Larry artwork requirements

The approved Larry drawings stay until new ones are reviewed. Nothing here blocks launch. No drawing on the site is bent, stretched or rotated.

## What the site does today with the drawings we have

| Moment | Larry today |
|---|---|
| A new entry since your last visit | Says "December 30 is in. I used the good pen." Once per entry. |
| A lift's first open day | Names the lift. |
| A new high | "The highest score so far. I checked it twice." |
| All nine lifts, 50, 100 and 150 days | One line each. |
| Checking the math | Stands beside the weight table on How It Works, on wide screens. |
| Closing the ledger | Sits in the deck chair in the footer. |

He is quiet on every other day.

## Reference artwork. Attach these every time

In `larry-references/`:

- `larry-desktop-v1.png`, 993 x 1369. The approved desktop drawing. The master for poses 1, 2 and 3.
- `larry-phone-v1.png`, 976 x 1368. The approved phone drawing. The master for phone versions.
- `frame-guide.png`. Which parts may change, and the line the feet stand on.

The deck chair drawing is `website-v2/release/site/img/larry-apres.webp`, 540 x 475. A larger original is better if you have one.

## Rules for every drawing

- The pencil arm may cross in front of the vest and clipboard.
- PNG, transparent, sRGB, same canvas size as its reference. Nothing cropped.
- Same outline weight and same colors. Midnight #16115E, coral #FF653F, gold #FFC85C, violet #3730AA. Take the fur color from the reference file.
- No shadow, no snow, no background. The site adds them.
- Same hat, glasses, vest, zipper, lettering, clipboard. No skis, no backpack.
- One Larry per file.

## Pose 1. Writing. Most useful, do this first

Three frames for desktop. Same body as `larry-desktop-v1.png`.

| File | Eyes | Pencil arm |
|---|---|---|
| `larry-write-1.png` | Down, on the clipboard | Tip on the upper left of the clipboard |
| `larry-write-2.png` | Down | Tip in the middle, one short pencil line behind it |
| `larry-write-3.png` | Down | Tip at the right edge, line finished |

- **Where:** his place on the homepage, 210 px wide on desktop.
- **When:** a new entry, or a lift's first open day.
- **Motion:** frames 1, 2, 3, 1, 2, 3 at 120 ms each. Then back to the approved drawing. Under one second, once. With reduced motion, frame 3 shows still.
- **Phone:** the same three frames from `larry-phone-v1.png`. He needs a pencil in his free hand for these. Drawn at 105 px, so the line on the clipboard must be thick.

> Prompt: Edit the attached Larry drawing. Keep the canvas, body, head, hat, vest, lettering, clipboard and feet exactly where they are. Change only the eyes and the pencil arm. His eyes look down at the clipboard. The pencil tip touches the upper left of the clipboard. Transparent background, no shadow.

## Pose 2. Satisfied

One drawing. `larry-satisfied.png`.

- **Change:** one brow up, eyes to the viewer, small closed smile, pencil behind the ear, arm resting at his side.
- **Where:** the homepage, same place and size.
- **When:** a season high, all nine lifts, 50, 100 or 150 days.
- **Motion:** a 160 ms fade from the approved drawing, held while his line shows. No nod. A nod would need more frames.

## Pose 3. Checking the math

One drawing. `larry-checking.png`.

- **Change:** head and eyes turned to the viewer's right, toward the table. Pencil touching the clipboard. Brows slightly drawn together. The head may be redrawn for this one.
- **Where:** the margin beside the weight table on How It Works. 128 px wide, feet level with the total.
- **Motion:** none.

## Pose 4. Closing the ledger. Optional

Two drawings of the deck chair Larry, same canvas.

- `larry-close-1.png`: clipboard in his lap, mug on the chair arm, sunglasses pushed up on the hat.
- `larry-close-2.png`: clipboard face down in the snow, mug raised, sunglasses on. This is close to the drawing we have.
- **Where:** the footer, 270 px wide on desktop, 190 px on phones.
- **Motion:** one 200 ms fade from the first to the second when the footer comes into view. Once per visit.

## Still wanted

An SVG master of each approved drawing. The mascot guide asks for one. PNG works on the site.
