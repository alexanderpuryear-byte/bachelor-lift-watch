#!/bin/sh
# Renders every screenshot, then the comparison sheets.
cd "$(dirname "$0")" && rm -f ../screenshots/* && node shots.js && cd ../screenshots && for f in *.webp.png; do convert "$f" -quality 88 "${f%.png}" && rm "$f"; done
convert a-home-1440x900.webp b-home-1440x900.webp c-home-1440x900.webp -background '#e9e9e9' -bordercolor '#e9e9e9' -border 30 -resize 50% +append compare-desktop.png
convert a-home-390x844.webp b-home-390x844.webp c-home-390x844.webp -background '#e9e9e9' -bordercolor '#e9e9e9' -border 40 +append compare-phone.png
