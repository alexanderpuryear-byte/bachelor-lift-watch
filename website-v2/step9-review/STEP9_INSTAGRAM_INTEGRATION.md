# Step 9: Instagram integration

## What it does

- The section sits after the season explanation and right before Larry's footer.
- It uses your exact widget ID and your exact copy. The profile link is always there, feed or no feed.
- **Nothing from Elfsight loads with the page.** The script is asked for when the section is about 500 px away. Once.
- The space is held at 560 px, so nothing jumps. Measured layout shift: under 0.01.
- The night ends at a snowfield here. The widget's own dark text is readable on it, so it needs no white card.
- No Elfsight branding is hidden. Nothing inside the widget is touched.

The one change to the supplied code is when the script tag is added. The tag and the div are the same.

## When it can't show

| Case | What a visitor sees |
|---|---|
| Script blocked by the browser | "The feed didn't load." and a link to the profile |
| No answer, or an empty widget, after 12 seconds | The same |
| Offline | The same. The feed arrives by itself when the connection returns |
| The private preview | The same. The preview viewer blocks outside scripts |

If the feed arrives late, it takes its place back.

## What was tested

14 of 14 checks in Chromium (`tests/feed.mjs`). They use a stand-in for the script, plus one run with the real widget. In that run the profile header, follow button and carousel drew correctly. **The photos did not.** Elfsight's photo host is blocked on the machine I work on. I have not seen the real photos in place. Look at them before launch.

## What Elfsight brings

Requests, only after someone scrolls to it:

| Host | Size |
|---|---|
| elfsightcdn.com | 12 KB |
| core.service.elfsight.com | 4 KB |
| universe-static.elfsightcdn.com | 286 KB |
| static.elfsight.com | 1 KB |
| widget-data.service.elfsight.com | 4 KB |
| phosphor.utils.elfsightcdn.com | photos, not measured |

About 307 KB before photos.

Cookies, both third party:

- `elfsight_viewed_recently` on core.service.elfsight.com
- `_cfuvid` on .elfsight.com, from Cloudflare

No local storage. The live site already has both cookies from the same widget. V2 sets them only for visitors who reach the section. If you ever add a privacy note, name them there.

## Settings for you to change in Elfsight

I can't change these from the site. None of them blocks launch.

1. **Columns.** Set the width to 100% and columns to auto. It is fixed at 320 px now, so desktop shows one post beside a lot of snow.
2. **Accent and follow button.** #16115E instead of the blue.
3. **Font.** Lato.
4. **Post card background.** #F8F7F3, the paper color.
5. **Header text.** Keep it dark. It sits on pale snow.
6. **Widget background.** Keep it transparent.
