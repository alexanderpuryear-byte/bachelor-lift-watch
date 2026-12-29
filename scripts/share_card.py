"""Draws assets/share.png, the 1200x630 link preview card, from the season numbers.

Usage: node scripts/season.mjs | python3 scripts/share_card.py
Needs Pillow. Fonts are Lato (OFL), kept in assets/fonts.
"""
import json
import sys
from datetime import date

from PIL import Image, ImageChops, ImageDraw, ImageFont

MIDNIGHT, WHITE, GOLD = (22, 17, 94), (255, 255, 255), (255, 200, 92)
SOFT = (255, 255, 255, 205)
W, H, PAD = 1200, 630, 80


def font(weight, size):
    return ImageFont.truetype(f"assets/fonts/Lato-{weight}.ttf", size)


def month_day(iso):
    d = date.fromisoformat(iso)
    return f"{d.strftime('%b')} {d.day}"


def date_range(a, b):
    if not a:
        return ""
    if a == b:
        return month_day(a)
    if a[:7] == b[:7]:
        return f"{month_day(a)} to {int(b[8:])}"
    return f"{month_day(a)} to {month_day(b)}"


def pct(v):
    r = round(v * 10) / 10
    return f"{r:.0f}%" if abs(v - round(v)) < 0.05 else f"{r:.1f}%"


def main():
    s = json.load(sys.stdin)
    img = Image.new("RGB", (W, H), MIDNIGHT)
    # The mountain on the right, fading into the navy on its left edge.
    mtn = Image.open("assets/mountain-1200.webp").convert("RGB")
    mw = 620
    mtn = mtn.resize((mw, round(mtn.height * mw / mtn.width)), Image.LANCZOS)
    top = max(0, (mtn.height - H) // 2)
    mtn = mtn.crop((0, top, mw, top + min(H, mtn.height)))
    # Soft edges: ramp in over 220 px on the left and 140 px at the top and bottom.
    mh = mtn.height
    xs = Image.new("L", (mw, 1)); xs.putdata([min(255, x * 255 // 220) for x in range(mw)])
    ys = Image.new("L", (1, mh)); ys.putdata([min(255, y * 255 // 140, (mh - 1 - y) * 255 // 140) for y in range(mh)])
    fade = ImageChops.multiply(xs.resize((mw, mh)), ys.resize((mw, mh)))
    img.paste(mtn, (W - mw, (H - mtn.height) // 2), fade)
    d = ImageDraw.Draw(img, "RGBA")

    logo = Image.open("assets/logo-reverse.png").convert("RGBA")
    lw = 300
    logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    img.paste(logo, (PAD, 64), logo)

    d.text((PAD, 214), "THE SEASON SO FAR", font=font("Black", 22), fill=GOLD)
    if s.get("eff") is None:
        big, line = "No data", "No open days recorded yet."
    else:
        n = s["openDays"]
        big = pct(s["eff"])
        days = "One open day" if n == 1 else f"{n} open days"
        line = f"{days}, {date_range(s['first'], s['last'])}. Weighted by vertical."
    f_big = font("Black", 170)
    d.text((PAD - 6, 240), big, font=f_big, fill=WHITE)
    bw = d.textlength(big, font=f_big)
    d.rectangle((PAD, 448, PAD + bw - 6, 456), fill=GOLD)
    d.text((PAD, 478), "of Mt. Bachelor's posted lift time ran.", font=font("Bold", 34), fill=WHITE)
    d.text((PAD, 528), line, font=font("Regular", 28), fill=SOFT)
    url = "theliftledger.com"
    fu = font("Bold", 26)
    d.text((W - PAD - d.textlength(url, font=fu), 530), url, font=fu, fill=SOFT)
    img.save("assets/share.png")


if __name__ == "__main__":
    main()
