#!/usr/bin/env python3
"""Turn a folder of your own photos into desktop wallpapers.

For each image in the folder this writes, into assets/my_wallpapers/:
  <name>.webp       up to 2560px on the long side, for the screen
  <name>.tiny.webp  64px wide, shown blurred while the big one loads
and lists them in assets/my_wallpapers.js. index.html then picks half its
wallpapers from these and half from the archive (assets/wallpapers.js).

Your original files are only read, never changed. The copies keep no metadata:
GPS location, date, camera and so on are all dropped.

The caption shown in the desktop's right-click menu is the file name, with
- and _ turned into spaces, so "Lisbon_tram.jpg" becomes "Lisbon tram".

Run from the repo root:  python3 scripts/add_my_wallpapers.py [folder]
(the folder defaults to my_images/wallpapers, which git ignores)
Run it again whenever the folder changes; it rebuilds the whole set.
"""
import json
import pathlib
import re
import subprocess
import sys
import tempfile

from PIL import Image, ImageOps

OUT_DIR = pathlib.Path("assets/my_wallpapers")
OUT_JS = pathlib.Path("assets/my_wallpapers.js")
LONG_SIDE, TINY_WIDTH = 2560, 64
EXTS = {".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".heic", ".heif"}


def open_image(path, tmp):
    if path.suffix.lower() in {".heic", ".heif"}:   # iPhone photos: convert with macOS's sips first
        jpg = pathlib.Path(tmp) / (path.stem + ".jpg")
        subprocess.run(["sips", "-s", "format", "jpeg", str(path), "--out", str(jpg)],
                       check=True, capture_output=True)
        path = jpg
    im = Image.open(path)
    im = ImageOps.exif_transpose(im)   # apply the phone's rotation before the metadata goes
    return im.convert("RGB")


def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") or "image"


def main():
    if len(sys.argv) > 2:
        sys.exit(__doc__)
    src = pathlib.Path(sys.argv[1] if len(sys.argv) == 2 else "my_images/wallpapers").expanduser()
    files = sorted(p for p in src.iterdir() if p.suffix.lower() in EXTS and not p.name.startswith("."))
    if not files:
        sys.exit(f"No images found in {src}")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for old in OUT_DIR.glob("*.webp"):   # rebuild from scratch so removed photos disappear
        old.unlink()

    listed, used = [], set()
    with tempfile.TemporaryDirectory() as tmp:
        for p in files:
            name = slug(p.stem)
            while name in used:
                name += "-2"
            used.add(name)
            im = open_image(p, tmp)
            big = im.copy()
            big.thumbnail((LONG_SIDE, LONG_SIDE), Image.LANCZOS)
            big.save(OUT_DIR / f"{name}.webp", "WEBP", quality=82, method=6)   # no exif= → no metadata
            tiny = im.resize((TINY_WIDTH, max(1, round(TINY_WIDTH * im.height / im.width))), Image.LANCZOS)
            tiny.save(OUT_DIR / f"{name}.tiny.webp", "WEBP", quality=70)
            caption = re.sub(r"[-_]+", " ", p.stem).strip()
            listed.append({"src": f"{OUT_DIR}/{name}.webp", "tiny": f"{OUT_DIR}/{name}.tiny.webp", "alt": caption})
            kb = (OUT_DIR / f"{name}.webp").stat().st_size // 1024
            print(f"  {p.name} -> {name}.webp ({big.width}x{big.height}, {kb} KB)")

    with open(OUT_JS, "w") as f:
        f.write("window.MY_WALLPAPERS=")
        json.dump(listed, f, indent=0, ensure_ascii=False)
        f.write(";\n")
    print(f"{len(listed)} wallpapers -> {OUT_DIR}/, listed in {OUT_JS}")


main()
