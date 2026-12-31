# Step 8: accessibility

**42 of 42 automated checks pass, and 16 of 16 with the text doubled. No screen reader was used. That is the largest gap.**

## Tested

| Area | Result |
|---|---|
| Structure | One h1 a page, no skipped heading levels, header, nav, main and footer, a name on every control, alt on every image |
| Keyboard | Every stop is on screen and visibly marked. The first is a skip link to the lift list |
| Keyboard journey | Find December 24, replay it, jump to a check, leave, follow a lift from the ranking. No mouse |
| Dialogs | The calendar and the picture take focus, close with Escape and give focus back |
| Contrast | Measured against the actual pixels behind each piece of text on six screens. Body text is at least 4.5 to 1 against 95% of those pixels, large text 3 to 1. This caught four labels on the bright snow, now fixed. Disabled controls and the scrolling replay list are left out |
| Zoom at 200% | No sideways scroll on four views |
| Larger text only | Every font size doubled, on four views, phone and desktop. The page stacks into one column. This found four overlaps and two cut-off lines, now fixed. 16 of 16 pass |
| Reduced motion | Every view works with no movement |
| Targets | 44 px, except the lift labels in the score view on phones, which are 39 px wide |

## Without the mountain

Everything in the picture is also in words. Each day lists nine lifts with their status in order. Each lift in the ranking says its percent, its status shares and its days. The timeline is a slider that says its date and score. Previous, next and the calendar replace dragging.

Status is never color alone. Lines carry signs, unopened lifts are dashed, and words name each status.

## Browsers used

| Browser | How | Result |
|---|---|---|
| Chromium 159 | Mouse, keyboard, simulated touch | 73 interaction and 87 edge checks pass |
| Firefox 162 | Mouse and keyboard | 20 of 20 |
| WebKitGTK 2.52, Safari's engine on Linux | Mouse and keyboard | 20 of 20 |

**Not used:** VoiceOver, NVDA, JAWS, TalkBack, Safari, any physical phone. The names and roles are correct in code. How they sound is unknown.
