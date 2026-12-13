#!/usr/bin/env python3
"""Turn a portrait (assets/me_waterfall.webp) into colour ASCII art for the terminal's `neofetch`.

Writes assets/ascii_portrait.js (window.ASCII_PORTRAIT = {cols, rows, pal, chars, colors}).
Run from the repo root:  python3 scripts/make_ascii_portrait.py [--preview out.png]
"""
import json, sys
import numpy as np
from PIL import Image, ImageOps, ImageEnhance

SRC = "assets/me_waterfall.webp"
OUT = "assets/ascii_portrait.js"
COLS, ROWS = 76, 44                 # characters; a cell is ~0.6 wide : 1 tall
CROP = (48, 22, 464, 438)           # x0, y0, x1, y1 in the source image (head and shoulders)
# Outline of the figure in source-image pixels; everything outside is blanked.
# Set to None for a photo on a flat backdrop, which is then removed by colour instead.
OUTLINE = [(256, 37), (287, 40), (317, 55), (337, 77), (347, 110), (343, 153), (337, 173), (333, 200),
           (327, 213), (353, 210), (373, 227), (380, 253), (383, 293), (427, 317), (453, 347), (467, 400),
           (475, 467), (480, 512), (37, 512), (43, 453), (57, 387), (73, 340), (93, 317), (150, 293),
           (152, 253), (157, 227), (177, 213), (173, 200), (170, 173), (167, 153), (165, 110), (175, 79),
           (199, 53), (227, 40)]
RAMP = " .'`^,:;Il!i~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$"
PALETTE = 48
BG_TOLERANCE = 42       # how close (RGB distance) a cell must be to the backdrop to be removed
MIN_DENSITY = 9         # foreground cells never go sparser than this ramp index (keeps dark hair visible)


def flood_background(a):
    # drop the flat studio background: flood-fill from the border through cells
    # whose colour is close to the backdrop, so only the connected background goes
    corners = np.concatenate([a[:3, :3].reshape(-1, 3), a[:3, -3:].reshape(-1, 3)])
    bg = np.median(corners, 0)
    near = np.linalg.norm(a - bg, axis=2) < BG_TOLERANCE
    is_bg = np.zeros_like(near)
    stack = [(y, x) for y in range(ROWS) for x in (0, COLS - 1)] + [(0, x) for x in range(COLS)]
    while stack:
        y, x = stack.pop()
        if 0 <= y < ROWS and 0 <= x < COLS and near[y, x] and not is_bg[y, x]:
            is_bg[y, x] = True
            stack += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    return is_bg


def build():
    im = Image.open(SRC).convert("RGB").crop(CROP)
    im = ImageEnhance.Contrast(im).enhance(1.25)
    small = im.resize((COLS, ROWS), Image.LANCZOS)
    a = np.asarray(small).astype(np.float32)

    if OUTLINE:
        from PIL import ImageDraw
        m = Image.new("L", Image.open(SRC).size, 0)
        ImageDraw.Draw(m).polygon(OUTLINE, fill=255)
        is_bg = np.asarray(m.crop(CROP).resize((COLS, ROWS), Image.BOX)) < 110
    else:
        is_bg = flood_background(a)

    # luminance -> character density (bright skin = dense, dark hair = sparse).
    # Equalised over the figure only, which brings out eyes, brows and mouth at this tiny size.
    grey = np.asarray(im.convert("L").resize((COLS, ROWS), Image.LANCZOS)).astype(np.float32)
    fg = grey[~is_bg]
    ranks = np.searchsorted(np.sort(fg), grey, side="right") / max(1, fg.size)
    lum = np.clip(ranks, 0, 1) ** 1.15

    # colours: lift dark tones so they stay visible on a dark terminal, then quantise
    col = small.copy()
    col = ImageEnhance.Color(col).enhance(1.25)
    col = Image.fromarray((255 * (np.asarray(col) / 255) ** 0.72).astype(np.uint8))  # lift shadows
    q = col.quantize(colors=PALETTE, method=Image.Quantize.MEDIANCUT)
    pal = q.getpalette()[: PALETTE * 3]
    idx = np.asarray(q)

    chars, colors = [], []
    for y in range(ROWS):
        line, cl = "", ""
        for x in range(COLS):
            if is_bg[y, x]:
                line += " "; cl += "0"; continue
            line += RAMP[max(MIN_DENSITY, min(len(RAMP) - 1, int(lum[y, x] * (len(RAMP) - 1)) + 1))]
            cl += "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"[idx[y, x]]
        chars.append(line.rstrip()); colors.append(cl[: len(line.rstrip())])
    hexes = ["#%02x%02x%02x" % tuple(pal[i * 3: i * 3 + 3]) for i in range(PALETTE)]
    return {"cols": COLS, "rows": ROWS, "pal": hexes, "chars": chars, "colors": colors}


def preview(data, path):
    from PIL import ImageDraw, ImageFont
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Menlo.ttc", 14)
    except OSError:
        font = ImageFont.load_default()
    cw, ch = 8.4, 14
    img = Image.new("RGB", (int(data["cols"] * cw) + 20, data["rows"] * ch + 20), (28, 28, 30))
    d = ImageDraw.Draw(img)
    key = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
    for y, (line, cl) in enumerate(zip(data["chars"], data["colors"])):
        for x, c in enumerate(line):
            if c != " ":
                d.text((10 + x * cw, 10 + y * ch), c, fill=data["pal"][key.index(cl[x])], font=font)
    img.save(path)


data = build()
with open(OUT, "w") as f:
    f.write("window.ASCII_PORTRAIT=" + json.dumps(data, separators=(",", ":")) + ";\n")
print(f"wrote {OUT} ({data['cols']}x{data['rows']})")
if "--preview" in sys.argv:
    preview(data, sys.argv[sys.argv.index("--preview") + 1])
