#!/usr/bin/env python3
"""Build assets/social.jpg, the picture shown when the site is shared (LinkedIn, X, Slack, ...).

Link previews are 1200x630; the portrait is square, so it sits in the middle on a blurred,
enlarged copy of itself. Run from the repo root:  python3 scripts/make_social_image.py
"""
from PIL import Image, ImageFilter

SRC, OUT = "assets/me_waterfall.webp", "assets/social.jpg"
W, H = 1200, 630

im = Image.open(SRC).convert("RGB")
bg = im.resize((W, W), Image.LANCZOS).crop((0, (W - H) // 2, W, (W + H) // 2))
bg = bg.filter(ImageFilter.GaussianBlur(28)).point(lambda v: int(v * .7))   # blurred and dimmed
fg = im.resize((H, H), Image.LANCZOS)
bg.paste(fg, ((W - H) // 2, 0))
bg.save(OUT, "JPEG", quality=86, optimize=True, progressive=True)   # no EXIF is written
print(OUT, bg.size)
