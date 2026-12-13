#!/usr/bin/env python3
"""Snapshot the Public Domain Image Archive catalogue into assets/wallpapers.js.

The archive's image list (pdimagearchive.org/api/...) can't be fetched from the
browser on another site (no CORS header), so index.html picks from this local
snapshot instead. The images themselves are loaded straight from the archive's
CDN, which does allow cross-site use.

Collections and images rejected in scripts/wallpaper_choices.json are left out.
Collections the archive adds later aren't in that file yet; they are kept and listed
at the end, so you can decide on them.

Run from the repo root:  python3 scripts/update_wallpapers.py
"""
import json
import urllib.request

API = "https://pdimagearchive.org/api/infinite-viewer/images/{}.json"
OUT = "assets/wallpapers.js"
CHOICES = "scripts/wallpaper_choices.json"
PREFIX = "/collections/"

MIN_WIDTH = 1800          # wide enough to look sharp as a wallpaper
MIN_RATIO, MAX_RATIO = 1.25, 2.4   # landscape only


def get(page):
    req = urllib.request.Request(API.format(page), headers={"User-Agent": "wallpaper-snapshot/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


first = get(1)
images = list(first["images"])
for page in range(2, first["totalPages"] + 1):
    images += get(page)["images"]

with open(CHOICES) as f:
    choices = json.load(f)
drop_cols, drop_imgs = set(choices["drop_collections"]), set(choices["drop_images"])
known = drop_cols | set(choices["keep_collections"])
new_cols = set()

keep = []
for im in images:
    w, h = im.get("width") or 0, im.get("height") or 0
    if w >= MIN_WIDTH and h and MIN_RATIO <= w / h <= MAX_RATIO and im["path"].startswith(PREFIX):
        path = im["path"][len(PREFIX):]
        col = path.split("/")[0]
        if col in drop_cols or im["id"] in drop_imgs:
            continue
        if col not in known:
            new_cols.add(col)
        # [id, path without the common prefix, alt text]
        keep.append([im["id"], path, im.get("alt") or ""])

# Written as a script (not .json) so it also loads when the page is opened from disk (file://),
# where browsers block fetch().
with open(OUT, "w") as f:
    f.write("window.WALLPAPERS=")
    json.dump({"prefix": PREFIX, "images": keep}, f, separators=(",", ":"), ensure_ascii=False)
    f.write(";\n")

print(f"{len(images)} images in the archive, {len(keep)} kept as wallpapers -> {OUT}")
if new_cols:
    print("New collections, not yet reviewed (add each to keep_collections or drop_collections):")
    for c in sorted(new_cols):
        print("  " + c)
