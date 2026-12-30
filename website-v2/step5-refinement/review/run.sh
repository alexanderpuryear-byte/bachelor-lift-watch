#!/bin/sh
# Renders all screenshots and comparison sheets into ../screenshots as webp. Needs node, playwright and ImageMagick.
cd "$(dirname "$0")" && mkdir -p ../screenshots && rm -f ../screenshots/* && node shots.js && for f in /tmp/s5/shots/c1-*.png /tmp/s5/shots/c2-*.png ../screenshots/*.png; do echo "$f"; done | xargs -P 4 -I{} sh -c 'convert "{}" -quality 86 "../screenshots/$(basename "{}" .png).webp"' && mkdir -p /tmp/s5/png && mv ../screenshots/*.png /tmp/s5/png/
