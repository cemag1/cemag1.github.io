#!/usr/bin/env python3
"""Build the Maps app's country outlines, at three levels of detail.

Inputs (world-atlas, built from Natural Earth, public domain):
  https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json   (world view)
  https://cdn.jsdelivr.net/npm/world-atlas@2/countries-10m.json    (detail, simplified below)

Outputs:
  assets/world.js           loaded when Maps opens: every country's name, file slug, boxes,
                            label point, and its level-0 outline (1:110m)
  assets/map/1/<slug>.json  level 1, coastlines to ~2.5 km: fetched when zoomed to country scale
  assets/map/2/<slug>.json  level 2, to ~600 m: fetched when zoomed in close
Each detail file is {"d": "<SVG path>"}, in the same Web Mercator units as level 0.

Levels 1 and 2 are simplified from the 1:10m data border by border (TopoJSON arcs), so a
border shared by two countries is simplified once and neighbours always fit together.

Run from the repo root:
  python3 scripts/make_world_map.py path/to/countries-110m.json path/to/countries-10m.json
"""
import json
import math
import pathlib
import re
import shutil
import sys
import unicodedata

OUT_INDEX = pathlib.Path("assets/world.js")
OUT_DIR = pathlib.Path("assets/map")
W = 2000                       # map width in map units
LAT_TOP, LAT_BOTTOM = 84, -57  # crop: Greenland's tip down to Cape Horn (no Antarctica)
LON_LEFT = -169                # the map's left/right edge runs through the Bering Strait,
                               # so Russia isn't split in two as it is at 180°
# level: (simplification tolerance in map units, coordinate steps per unit in the output)
LEVELS = {1: (0.12, 20), 2: (0.03, 100)}

DROP = {"Antarctica", "Fr. S. Antarctic Lands", "Heard I. and McDonald Is.",
        "Scarborough Reef", "Spratly Is.", "Serranilla Bank", "Bajo Nuevo Bank"}
# Drawn as part of the country they belong to. Cyprus is one island and one outline, always.
MERGE = {
    "N. Cyprus": "Cyprus", "Cyprus U.N. Buffer Zone": "Cyprus", "Akrotiri": "Cyprus", "Dhekelia": "Cyprus",
    "Somaliland": "Somalia", "Baikonur": "Kazakhstan", "USNB Guantanamo Bay": "Cuba",
    "Åland": "Finland", "Siachen Glacier": "India",
}
RENAME = {
    "United States of America": "United States", "Bosnia and Herz.": "Bosnia and Herzegovina",
    "Central African Rep.": "Central African Republic", "Dem. Rep. Congo": "DR Congo",
    "Dominican Rep.": "Dominican Republic", "Eq. Guinea": "Equatorial Guinea",
    "Falkland Is.": "Falkland Islands", "Macedonia": "North Macedonia", "S. Sudan": "South Sudan",
    "Solomon Is.": "Solomon Islands", "W. Sahara": "Western Sahara", "eSwatini": "Eswatini",
    "Congo": "Republic of the Congo",
    # only in the 1:10m data
    "Antigua and Barb.": "Antigua and Barbuda", "Cabo Verde": "Cape Verde", "Macao": "Macau",
    "Marshall Is.": "Marshall Islands", "St. Kitts and Nevis": "Saint Kitts and Nevis",
    "St. Vin. and Gren.": "Saint Vincent and the Grenadines", "São Tomé and Principe": "São Tomé and Príncipe",
    "Vatican": "Vatican City", "Faeroe Is.": "Faroe Islands", "Fr. Polynesia": "French Polynesia",
    "Cayman Is.": "Cayman Islands", "Cook Is.": "Cook Islands", "British Virgin Is.": "British Virgin Islands",
    "U.S. Virgin Is.": "U.S. Virgin Islands", "N. Mariana Is.": "Northern Mariana Islands",
    "Turks and Caicos Is.": "Turks and Caicos Islands", "Wallis and Futuna Is.": "Wallis and Futuna",
    "Pitcairn Is.": "Pitcairn Islands", "S. Geo. and the Is.": "South Georgia",
    "Br. Indian Ocean Ter.": "British Indian Ocean Territory", "St. Pierre and Miquelon": "Saint Pierre and Miquelon",
    "St-Barthélemy": "Saint Barthélemy", "St-Martin": "Saint Martin", "Clipperton I.": "Clipperton Island",
    "Ashmore and Cartier Is.": "Ashmore and Cartier Islands", "Coral Sea Is.": "Coral Sea Islands",
    "U.S. Minor Outlying Is.": "U.S. Minor Outlying Islands", "Indian Ocean Ter.": "Australian Indian Ocean Territories",
}
# Too small to have an outline at level 0; drawn as dots there when visited. [lon, lat]
SMALL = {
    "Andorra": [1.52, 42.51], "Antigua and Barbuda": [-61.8, 17.07], "Bahrain": [50.55, 26.07],
    "Barbados": [-59.55, 13.17], "Cape Verde": [-23.6, 15.1], "Comoros": [43.33, -11.7],
    "Dominica": [-61.37, 15.41], "Gibraltar": [-5.35, 36.14], "Grenada": [-61.68, 12.12],
    "Hong Kong": [114.17, 22.32], "Kiribati": [173.0, 1.87], "Liechtenstein": [9.55, 47.14],
    "Macau": [113.55, 22.19], "Maldives": [73.5, 4.2], "Malta": [14.4, 35.9],
    "Marshall Islands": [171.18, 7.13], "Mauritius": [57.55, -20.3], "Micronesia": [158.2, 6.9],
    "Monaco": [7.42, 43.74], "Nauru": [166.93, -0.52], "Palau": [134.58, 7.5],
    "Saint Kitts and Nevis": [-62.75, 17.33], "Saint Lucia": [-60.98, 13.9],
    "Saint Vincent and the Grenadines": [-61.2, 13.25], "Samoa": [-172.1, -13.76],
    "San Marino": [12.45, 43.94], "São Tomé and Príncipe": [6.6, 0.25], "Seychelles": [55.45, -4.6],
    "Singapore": [103.82, 1.35], "Tonga": [-175.2, -21.18], "Tuvalu": [179.2, -8.5],
    "Vatican City": [12.45, 41.9],
}


# ---------------------------------------------------------------- projection

def merc_y(lat):
    lat = max(-85, min(85, lat))
    return (1 - math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)) / math.pi) / 2 * W


Y0 = merc_y(LAT_TOP)
H = merc_y(LAT_BOTTOM) - Y0


def project(lon, lat):
    return (lon - LON_LEFT) % 360 / 360 * W, merc_y(lat) - Y0


# ---------------------------------------------------------------- topology

def load(path):
    """Projected arcs (each kept continuous across the map's edge) and each country's polygons
    as rings of arc indices, with DROP / MERGE / RENAME applied. Merged countries are fused:
    the borders between their parts are removed, leaving one outline."""
    topo = json.load(open(path))
    sx, sy = topo["transform"]["scale"]
    tx, ty = topo["transform"]["translate"]
    arcs = []
    for arc in topo["arcs"]:
        x = y = 0
        pts = []
        for dx, dy in arc:
            x += dx
            y += dy
            px, py = project(x * sx + tx, y * sy + ty)
            if pts:   # keep the arc continuous where it crosses the map's edge
                px += round((pts[-1][0] - px) / W) * W
            pts.append((px, py))
        arcs.append(pts)

    groups = {}
    for g in topo["objects"]["countries"]["geometries"]:
        name = g["properties"]["name"]
        if name in DROP:
            continue
        name = MERGE.get(name, name)
        name = RENAME.get(name, name)
        polys = [g["arcs"]] if g["type"] == "Polygon" else g["arcs"] if g["type"] == "MultiPolygon" else []
        groups.setdefault(name, []).append(polys)
    countries = {name: parts[0] if len(parts) == 1 else fuse([p for part in parts for p in part], arcs)
                 for name, parts in groups.items()}
    return arcs, countries


def arc_pts(arcs, i):
    return arcs[i] if i >= 0 else arcs[~i][::-1]


def fuse(polys, arcs):
    """Union of polygons that touch along shared borders: arcs used twice are dropped and the
    rest joined into rings."""
    rings = [r for poly in polys for r in poly]
    uses = {}
    for r in rings:
        for i in r:
            k = i if i >= 0 else ~i
            uses[k] = uses.get(k, 0) + 1
    edge = [i for r in rings for i in r if uses[i if i >= 0 else ~i] == 1]
    key = lambda p: (round(p[0] % W, 6), round(p[1], 6))
    starts = {}
    for i in edge:
        starts.setdefault(key(arc_pts(arcs, i)[0]), []).append(i)
    left, out = set(edge), []
    for first in edge:
        if first not in left:
            continue
        cur, r = first, []
        while True:
            left.discard(cur)
            r.append(cur)
            end = key(arc_pts(arcs, cur)[-1])
            if end == key(arc_pts(arcs, first)[0]):
                break
            cur = next(j for j in starts[end] if j in left)
        out.append([r])
    return out


def ring_pts(ring, arcs):
    """Points of a ring of arcs, kept continuous (arcs may sit a map-width apart)."""
    out = []
    for i in ring:
        pts = arc_pts(arcs, i)
        if out:
            dx = round((out[-1][0] - pts[0][0]) / W) * W
            pts = [(x + dx, y) for x, y in pts][1:]
        out.extend(pts)
    return out


def simplify(pts, eps):
    """Douglas-Peucker; keeps both ends, so arcs still meet their neighbours."""
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (x1, y1), (x2, y2) = pts[a], pts[b]
        dx, dy = x2 - x1, y2 - y1
        L = math.hypot(dx, dy)
        best, bi = -1, None
        for i in range(a + 1, b):
            x, y = pts[i]
            d = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / L if L > 1e-12 else math.hypot(x - x1, y - y1)
            if d > best:
                best, bi = d, i
        if best > eps:
            keep[bi] = True
            stack += [(a, bi), (bi, b)]
    return [p for p, k in zip(pts, keep) if k]


# ---------------------------------------------------------------- geometry helpers

def area(r):
    return abs(sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(r, r[1:] + r[:1]))) / 2


def centre_x(r):
    return sum(p[0] for p in r) / len(r)


def place(rings, main):
    """Put every ring on the same side of the map as the country's main landmass, so islands
    near the map's edge stay with their country (e.g. Alaska's)."""
    xm = centre_x(main)
    return [[(x + min((-W, 0, W), key=lambda d: abs(centre_x(r) + d - xm)), y) for x, y in r] for r in rings]


def path(rings, steps):
    """SVG path data, coordinates rounded to 1/steps of a unit, relative moves."""
    parts = []
    for r in rings:
        pts = [(round(x * steps), round(y * steps)) for x, y in r]
        rel = [f"{(bx - ax) / steps:g} {(by - ay) / steps:g}"
               for (ax, ay), (bx, by) in zip(pts, pts[1:]) if (ax, ay) != (bx, by)]
        if len(rel) >= 2:   # rings that shrink to a point or a line are skipped
            parts.append(f"M{pts[0][0] / steps:g} {pts[0][1] / steps:g}l" + " ".join(rel) + "z")
    return "".join(parts).replace(" -", "-")


def bbox(rings):
    xs = [p[0] for r in rings for p in r]
    ys = [p[1] for r in rings for p in r]
    return [round(min(xs), 2), round(min(ys), 2), round(max(xs), 2), round(max(ys), 2)]


def label(r):
    return [round(sum(p[0] for p in r) / len(r), 1), round(sum(p[1] for p in r) / len(r), 1)]


def slug(name):
    s = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def check_cyprus(level, rings):
    """Cyprus is one country and one island: never let it be drawn in parts.
    (Tiny offshore islets may be separate shapes; the island itself must be one outline.)"""
    sizes = sorted((area(r) for r in rings), reverse=True)
    assert sizes and sizes[0] > 0.98 * sum(sizes), f"Cyprus must be a single outline (level {level})"


# ---------------------------------------------------------------- build

def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    arcs0, polys0 = load(sys.argv[1])
    arcs10, polys10 = load(sys.argv[2])

    # level 0 from the 1:110m data
    level0 = {}
    for name, polys in polys0.items():
        main_ring = max((ring_pts(poly[0], arcs0) for poly in polys), key=area)
        level0[name] = place([ring_pts(r, arcs0) for poly in polys for r in poly], main_ring)
    check_cyprus(0, level0["Cyprus"])

    # levels 1 and 2 from the 1:10m data, simplified border by border
    shutil.rmtree(OUT_DIR, ignore_errors=True)
    detail = {}
    for level, (eps, steps) in LEVELS.items():
        arcs = [simplify(a, eps) for a in arcs10]
        (OUT_DIR / str(level)).mkdir(parents=True)
        total = files = 0
        for name, polys in polys10.items():
            main_ring = max((ring_pts(poly[0], arcs) for poly in polys), key=area)
            rings = [r for r in place([ring_pts(r, arcs) for poly in polys for r in poly], main_ring)
                     if len(r) > 3 and area(r) > eps * eps]
            if name == "Cyprus":
                check_cyprus(level, rings)
            if not rings:
                continue
            d = path(rings, steps)
            (OUT_DIR / str(level) / f"{slug(name)}.json").write_text(json.dumps({"d": d}, separators=(",", ":")))
            total, files = total + len(d), files + 1
            if level == 2:
                main_ring = place([main_ring], main_ring)[0]
                detail[name] = {"bb": bbox(rings), "b": bbox([main_ring]), "c": label(main_ring)}
        print(f"level {level}: tolerance {eps} units, {files} files, {total // 1024} KB in all")

    out = []
    for name in sorted(set(level0) | set(detail)):
        e = {"name": name, "slug": slug(name)}
        if name in level0:
            e["d"] = path(level0[name], 2)
        if name in detail:
            e.update(detail[name], l=2)
        else:
            main_ring = max(level0[name], key=area)
            e.update(bb=bbox(level0[name]), b=bbox([main_ring]), c=label(main_ring), l=0)
        out.append(e)
    small = [{"name": k, "c": [round(v, 1) for v in project(*ll)]} for k, ll in sorted(SMALL.items())]

    with open(OUT_INDEX, "w") as f:
        f.write("// Country outlines for the Maps app (level 0) and the index of the detailed levels in\n")
        f.write("// assets/map/. Natural Earth (public domain) via world-atlas; built by scripts/make_world_map.py\n")
        f.write("window.WORLD=")
        json.dump({"w": W, "h": round(H, 1), "countries": out, "small": small}, f,
                  separators=(",", ":"), ensure_ascii=False)
        f.write(";\n")
    print(f"{len(out)} countries ({sum('d' in e for e in out)} with level-0 outlines), "
          f"{len(small)} dots -> {OUT_INDEX} ({OUT_INDEX.stat().st_size // 1024} KB)")


main()
