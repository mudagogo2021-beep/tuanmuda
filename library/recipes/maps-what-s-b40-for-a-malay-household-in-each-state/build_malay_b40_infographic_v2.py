#!/usr/bin/env python3
"""
WHAT'S B40 FOR A MALAY HOUSEHOLD IN EACH STATE?
v2 — same as v1, with the clipped Malaysia flag corner slivers removed
(top-left and the matching bottom-right fragment).

Outputs: malay_b40_infographic_v2.png and _preview.png
(next to this script, and copied to the project folder when present).
"""
from __future__ import annotations

import math
import os
import shutil
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from matplotlib import font_manager as fm
from matplotlib.colors import LinearSegmentedColormap, PowerNorm
from matplotlib.patches import Circle, FancyBboxPatch, PathPatch, Polygon, Rectangle, FancyArrowPatch
from matplotlib.path import Path as MPath
from matplotlib.textpath import TextPath
from matplotlib.image import imread
from shapely.geometry import shape
from shapely.ops import unary_union

HERE = Path(__file__).resolve().parent
if (HERE / "data" / "mys_adm1.geojson").exists():
    DATA, FONTS = HERE / "data", HERE / "fonts"
elif (HERE / "laptop_render_chinese_tiers_v2" / "data").exists():
    DATA = HERE / "laptop_render_chinese_tiers_v2" / "data"
    FONTS = HERE / "laptop_render_chinese_tiers_v2" / "fonts"
else:
    raise SystemExit("Cannot find data/ next to the script or under laptop_render_chinese_tiers_v2/")

# 1080 x 1520 at dpi=200 -> 2160 x 3040
W, H = 1080, 1520
NAVY = "#07141F"
GOLD = "#E8C14A"
GOLD_SOFT = "#F0D48A"
WHITE = "#F7F4EE"
MUTED = "#B7C4CC"
HANDLE = "@youngsirmuda"
MALAY_GREEN = "#7ED39A"
MALAY_GREEN_SOFT = "#A8E0B8"
GREEN_RAMP = LinearSegmentedColormap.from_list(
    "my",
    ["#D9F2DC", "#A8D4B0", "#5AAA6E", "#2E8B4A", "#1B5E32", "#0A2A14"],
)
# Teal ramp for the Singapore inset (Malay residents, Census 2020) so it is
# not read as the same B40-household scale as Johor on the main map.
SG_RAMP = LinearSegmentedColormap.from_list(
    "sgm",
    ["#D4EFEA", "#8ECFC4", "#3D9A8C", "#1C6B61", "#0B3A36"],
)
# District choropleth: dark green hairlines on green fills
DIST_EDGE = "#1A3A22"
STATE_EDGE = "#07140A"
CHINESE_RED = "#F0948C"
CHINESE_RED_SOFT = "#F2B4AE"
FLAG_RED = "#C3102E"
FLAG_BLUE = "#010066"
FLAG_YELLOW = "#FFCC00"

HH_SIZE = 3.0

GEO2DATA = {
    "Malacca": "Melaka",
    "Penang": "Pulau Pinang",
    "Kuala Lumpur": "W.P. Kuala Lumpur",
    "Putrajaya": "W.P. Putrajaya",
    "Labuan": "W.P. Labuan",
}
DISPLAY = {
    "Singapore": "SINGAPORE",
    "W.P. Putrajaya": "PUTRAJAYA",
    "W.P. Kuala Lumpur": "KUALA LUMPUR",
    "Selangor": "SELANGOR",
    "Johor": "JOHOR",
    "Pulau Pinang": "PULAU PINANG",
    "W.P. Labuan": "LABUAN",
    "Melaka": "MELAKA",
    "Negeri Sembilan": "NEGERI SEMBILAN",
    "Terengganu": "TERENGGANU",
    "Sarawak": "SARAWAK",
    "Sabah": "SABAH",
    "Perak": "PERAK",
    "Pahang": "PAHANG",
    "Perlis": "PERLIS",
    "Kedah": "KEDAH",
    "Kelantan": "KELANTAN",
}

# Geographic columns, north-to-south. Rank # is official T20-line order
# (1 = highest starting income). Singapore sits at the bottom of the
# left column, next to the Johor/Singapore inset, so its leader stays short.
LEFT_KEYS = [
    "Pulau Pinang",
    "Perak",
    "W.P. Putrajaya",
    "W.P. Kuala Lumpur",
    "Selangor",
    "Negeri Sembilan",
    "Melaka",
    "Johor",
    "Singapore",
]
RIGHT_KEYS = [
    "Perlis",
    "Kedah",
    "Kelantan",
    "Terengganu",
    "Pahang",
    "W.P. Labuan",
    "Sabah",
    "Sarawak",
]
EAST_KEYS = {"Sabah", "Sarawak", "W.P. Labuan"}
# Peninsula + Singapore plates use "Malay:"; Borneo (Sabah, Sarawak, Labuan) use "Bumiputera:".
BUMI_LABEL_KEYS = {"Sabah", "Sarawak", "W.P. Labuan"}
KV_KEYS = {"W.P. Putrajaya", "W.P. Kuala Lumpur", "Selangor"}

# Plate flags (rasterised 2:1 PNGs in data/flags/png/). KL, Putrajaya and Labuan
# share the Federal Territories flag.
FLAG_STEM = {
    "Johor": "johor",
    "Kedah": "kedah",
    "Kelantan": "kelantan",
    "Melaka": "melaka",
    "Negeri Sembilan": "negeri_sembilan",
    "Pahang": "pahang",
    "Pulau Pinang": "pulau_pinang",
    "Perak": "perak",
    "Perlis": "perlis",
    "Selangor": "selangor",
    "Terengganu": "terengganu",
    "Sabah": "sabah",
    "Sarawak": "sarawak",
    "W.P. Kuala Lumpur": "federal_territories",
    "W.P. Putrajaya": "federal_territories",
    "W.P. Labuan": "federal_territories",
    "Singapore": "singapore",
}

# District name mapping (same as the chinese_tiers_top_v2 maps)
DIST_GEO2DATA = {
    "Kulaijaya": "Kulai",
    "Ledang": "Tangkak",
    "Larut dan Matang": "Larut & Matang",
    "Lubok Antu": "Lubok antu",
    "Nabawan / Persiangan": "Nabawan",
    "Seberang Perai Selatan": "S.P. Selatan",
    "Seberang Perai Tengah": "S.P.Tengah",
    "Seberang Perai Utara": "S.P.Utara",
    "Hulu Terengganu": "Hulu",
}
STATE_AS_DIST = {
    "Kuala Lumpur": "W.P. Kuala Lumpur (state table)",
    "Labuan": "W.P. Labuan (state table)",
    "Perlis": "Perlis (state table)",
    "Putrajaya": "W.P. Putrajaya (state table)",
}
PARENT = {
    "Membakut": "Beaufort",
    "Gedong": "Simunjan",
    "Sebuyau": "Simunjan",
    "Lingga": "Sri Aman",
    "Pantu": "Sri Aman",
    "Siburan": "Serian",
}
TOP_DISTRICT_LABELS = [
    # (csv/drawn key, short label, prefer inset)
    ("Petaling", "Petaling", "kv"),
    ("W.P. Kuala Lumpur (state table)", "Kuala Lumpur", "kv"),
    ("Ulu Langat", "Ulu Langat", "kv"),
    ("Klang", "Klang", "kv"),
    ("Johor Bahru", "Johor Bahru", "johor"),  # label on the Johor–Singapore inset
]
SOUTH_JOHOR_KEYS = {"Johor Bahru", "Kulai", "Pontian", "Kota Tinggi"}
# Causeway and Second Link (approx. WGS84), for the Johor–Singapore inset.
CAUSEWAY = ((103.7695, 1.4415), (103.7705, 1.4650))  # Woodlands – Johor Bahru
SECOND_LINK = ((103.6580, 1.3480), (103.6140, 1.3670))  # Tuas – Tanjung Kupang


def addfont(path):
    if path.exists():
        try:
            fm.fontManager.addfont(str(path))
        except Exception as exc:
            print("font miss", path, exc)
        return str(path)
    return None


def load_fonts():
    files = {
        "bebas": FONTS / "BebasNeue-Regular.ttf",
        "bc_black": FONTS / "BarlowCondensed-Black.ttf",
        "bc_extrabold": FONTS / "BarlowCondensed-ExtraBold.ttf",
        "bc_bold": FONTS / "BarlowCondensed-Bold.ttf",
        "bc_semibold": FONTS / "BarlowCondensed-SemiBold.ttf",
        "bc_regular": FONTS / "BarlowCondensed-Regular.ttf",
        "bc_light": FONTS / "BarlowCondensed-Light.ttf",
        "sans": FONTS / "DejaVuSans.ttf",
    }
    props = {}
    for key, path in files.items():
        loc = addfont(path)
        if loc:
            props[key] = fm.FontProperties(fname=loc)
    return props


FP = load_fonts()


def fp(key, fallback="bc_bold"):
    return FP.get(key) or FP.get(fallback) or fm.FontProperties(family="DejaVu Sans")


def fmt_n(n):
    return f"{int(round(n)):,}"


def fmt_people(n):
    n = float(n)
    if n >= 10_000:
        k = n / 1000.0
        if k >= 100:
            return f"{k:.0f}k"
        if abs(k - round(k)) < 0.05:
            return f"{int(round(k))}k"
        return f"{k:.1f}k"
    return fmt_n(n)


def money(currency, n):
    if currency == "SGD":
        return f"S${int(n):,}"
    return f"RM{int(n):,}"


def load_rows():
    """Own-group B40 lines from the calibrated estimate CSV."""
    path = DATA / "malay_chinese_own_group_b40_by_state_2024.csv"
    if not path.exists():
        path = HERE / "malay_chinese_own_group_b40_by_state_2024.csv"
    tab = pd.read_csv(path)
    rows = []
    nat = None
    for rec in tab.itertuples(index=False):
        if rec.region.startswith("Malaysia (national"):
            nat = rec
            continue
        is_sg = rec.region == "Singapore"
        key = rec.region
        chi_mark = ""
        if getattr(rec, "chinese_proxy", "no") == "yes":
            chi_mark = "†"
        if "small-sample" in str(rec.chinese_status):
            chi_mark = "‡"
        if is_sg or key not in BUMI_LABEL_KEYS:
            malay_label = "Malay"
        else:
            malay_label = "Bumiputera"
        recd = {
            "key": key,
            "display": DISPLAY.get(key, key.upper()),
            "line": float(rec.malay_b40_line_rounded_10),
            "currency": rec.currency,
            "line_txt": money(rec.currency, rec.malay_b40_line_rounded_10),
            "malay_label": malay_label,
            "group_label": malay_label,
            "chinese_line": float(rec.chinese_b40_line_rounded_10),
            "chinese_txt": f"Chinese: {money(rec.currency, rec.chinese_b40_line_rounded_10)}{chi_mark}",
            "malay_txt": f"Chinese: {money(rec.currency, rec.chinese_b40_line_rounded_10)}{chi_mark}",
            "status": rec.malay_status,
            "official": rec.malay_status == "official",
            "own_scale": is_sg,
            "proxy": getattr(rec, "chinese_proxy", "no") == "yes",
            "small_sample": "small-sample" in str(rec.chinese_status),
            "rank": None if (is_sg or pd.isna(rec.rank_by_malay_b40_my)) else int(rec.rank_by_malay_b40_my),
        }
        rows.append(recd)
    return rows, nat


def json_feats(path):
    import json
    return json.loads(Path(path).read_text())["features"]


def load_geoms():
    adm1 = json_feats(DATA / "mys_adm1.geojson")
    adm2 = json_feats(DATA / "mys_adm2.geojson")
    putra = json_feats(DATA / "putrajaya.geojson")[0]
    districts = list(adm2) + [putra]
    sgg = json_feats(DATA / "sgp_gb.geojson")[0]["geometry"]
    brn = json_feats(DATA / "brn_adm1.geojson")
    brunei = unary_union([shape(f["geometry"]) for f in brn]).__geo_interface__
    neighbors = json_feats(DATA / "neighbors.geojson")
    return adm1, districts, sgg, brn, brunei, neighbors


def load_district_lookup():
    path = DATA / "malay_bumi_b40_district_2024.csv"
    if not path.exists():
        path = HERE / "malay_bumi_b40_district_2024.csv"
    dist = pd.read_csv(path)
    drawn = {}
    for r in dist.itertuples(index=False):
        key = PARENT.get(r.district, r.district)
        if key not in drawn:
            drawn[key] = {"st_B40_households": 0.0, "parts": []}
        drawn[key]["st_B40_households"] += float(r.st_B40_households or 0)
        drawn[key]["parts"].append(r.district)
        drawn[key]["state"] = r.state
        drawn[key]["group"] = r.group

    def lookup(geo):
        name = DIST_GEO2DATA.get(geo, geo)
        if name in drawn:
            return drawn[name]
        alt = STATE_AS_DIST.get(geo)
        if alt and alt in drawn:
            return drawn[alt]
        return drawn.get(name)

    return drawn, lookup


def norm_pa(name: str) -> str:
    return " ".join(name.upper().replace("-", " ").replace("_", " ").split())


def load_sg_planning():
    """URA MP 2019 planning areas joined to Census 2020 Chinese resident counts."""
    import json
    geo_path = DATA / "sg_planning_areas_mp2019.geojson"
    tab_path = DATA / "sg_cop2020_pa_chinese_residents.csv"
    geo = json.loads(geo_path.read_text())
    tab = pd.read_csv(tab_path)
    by = {str(r.planning_area_key): r for r in tab.itertuples(index=False)}
    feats = []
    for f in geo["features"]:
        key = norm_pa(f["properties"]["PLN_AREA_N"])
        rec = by.get(key)
        malay = None
        if rec is not None and not pd.isna(rec.malay_residents):
            malay = float(rec.malay_residents)
        feats.append({
            "geometry": f["geometry"],
            "name": f["properties"]["PLN_AREA_N"],
            "key": key,
            "malay": malay,
        })
    return feats


def load_flag_images():
    """2:1 PNG renders of the state / FT / Singapore flags."""
    folder = DATA / "flags" / "png"
    images = {}
    for key, stem in FLAG_STEM.items():
        path = folder / f"{stem}.png"
        if not path.exists():
            print("flag miss", key, path)
            continue
        images[key] = imread(str(path))
    return images


def mk(lonc, latc):
    r_e = 6371.0088
    lo0, la0 = math.radians(lonc), math.radians(latc)

    def f(lo, la):
        lo, la = math.radians(lo), math.radians(la)
        k = math.sqrt(
            2
            / (
                1
                + math.sin(la0) * math.sin(la)
                + math.cos(la0) * math.cos(la) * math.cos(lo - lo0)
            )
        )
        return (
            r_e * k * math.cos(la) * math.sin(lo - lo0),
            r_e
            * k
            * (
                math.cos(la0) * math.sin(la)
                - math.sin(la0) * math.cos(la) * math.cos(lo - lo0)
            ),
        )

    return f


LAEA = mk(109.5, 3.5)


def polys(g):
    if g["type"] == "MultiPolygon":
        return g["coordinates"]
    return [g["coordinates"]]


def proj_polys(g, proj=LAEA):
    return [[[proj(*p) for p in ring] for ring in poly] for poly in polys(g)]


def draw_poly_list(ax, pl, Tf, color, ec="none", lw=0, z=2, alpha=1, hatch=None, clip=None):
    for poly in pl:
        v, c = [], []
        for ring in poly:
            for i, (x, y) in enumerate(ring):
                v.append(Tf(x, y))
                c.append(MPath.MOVETO if i == 0 else MPath.LINETO)
            c[-1] = MPath.CLOSEPOLY
        p = PathPatch(
            MPath(v, c), facecolor=color, edgecolor=ec, lw=lw,
            zorder=z, alpha=alpha, hatch=hatch,
        )
        if clip is not None:
            path, trans = clip
            p.set_clip_path(path, trans)
        ax.add_patch(p)


def centroid_lonlat(geom):
    sh = shape(geom)
    pt = sh.representative_point()
    return pt.x, pt.y


def measure_width(s, size, prop):
    """Width of `s` in data units (figure is W/100 inches)."""
    if not s:
        return 0.0
    tp = TextPath((0, 0), s, size=size, prop=prop)
    return float(tp.get_extents().width) * (100.0 / 72.0)


def text(ax, x, y, s, size, color, prop, ha="left", va="center", z=10):
    return ax.text(
        x, y, s, fontsize=size, color=color, fontproperties=prop,
        ha=ha, va=va, zorder=z, clip_on=False,
    )


def colored_line(ax, cx, y, parts, size, prop, ha="center", va="center", z=12, gap=8):
    widths = [measure_width(s, size, prop) for s, _ in parts]
    total = sum(widths) + gap * (len(parts) - 1)
    if ha == "center":
        x = cx - total / 2
    elif ha == "right":
        x = cx - total
    else:
        x = cx
    for (s, col), w in zip(parts, widths):
        text(ax, x, y, s, size, col, prop, ha="left", va=va, z=z)
        x += w + gap
    return total


def fit_bounds(geoms, box, pad=6, align="c"):
    """Fit projected geoms into box=(x0, y0, x1, y1), y increasing down."""
    x0, y0, x1, y1 = box
    pts = []
    for g in geoms:
        for poly in proj_polys(g):
            pts += poly[0]
    minx, maxx = min(p[0] for p in pts), max(p[0] for p in pts)
    miny, maxy = min(p[1] for p in pts), max(p[1] for p in pts)
    bw, bh = maxx - minx, maxy - miny
    box_w, box_h = (x1 - x0) - 2 * pad, (y1 - y0) - 2 * pad
    s = min(box_w / bw, box_h / bh)
    used_w, used_h = bw * s, bh * s
    if align == "l":
        ox = (x0 + pad) - minx * s
    elif align == "r":
        ox = (x1 - pad) - maxx * s
    else:
        ox = (x0 + x1) / 2 - (minx + maxx) / 2 * s
    # vertical: centre (y increases down; projected y increases north)
    oy = (y0 + y1) / 2 + (miny + maxy) / 2 * s

    def T(x, y):
        return ox + x * s, oy - y * s

    def P(lo, la):
        return T(*LAEA(lo, la))

    return T, P, s, (used_w, used_h)


def clip_path_for(ax, box):
    x0, y0, x1, y1 = box
    path = MPath([(x0, y0), (x1, y0), (x1, y1), (x0, y1), (x0, y0)])
    return path, ax.transData


def radial_background(ax):
    ny, nx = 400, 280
    yy, xx = np.mgrid[0:ny, 0:nx]
    cx, cy = nx * 0.52, ny * 0.42
    r = np.sqrt(((xx - cx) / nx) ** 2 + ((yy - cy) / ny) ** 2 * 0.85)
    r = np.clip(r / 0.78, 0, 1)
    c0 = np.array([12, 58, 72]) / 255.0
    c1 = np.array([5, 14, 22]) / 255.0
    img = (1 - r)[..., None] * c0 + r[..., None] * c1
    ax.imshow(img, extent=(0, W, H, 0), aspect="auto", zorder=0, interpolation="bilinear")
    rng = np.random.default_rng(11)
    grain = rng.normal(0, 1, size=(min(H, 760), min(W, 480)))
    ax.imshow(
        grain, cmap="gray", extent=(0, W, H, 0), alpha=0.035,
        zorder=0.2, interpolation="bilinear", vmin=-3, vmax=3,
    )


def draw_flag_fragment(ax, x, y, w, h, *, flip=False, alpha=0.40, z=1, clip_verts=None):
    """A real Malaysian flag, clipped to a small corner sliver."""
    clip = None
    if clip_verts is not None:
        verts = list(clip_verts) + [clip_verts[0]]
        clip = (MPath(verts), ax.transData)

    if flip:
        def X(fx):
            return x + w - fx * w

        def Y(fy):
            return y + fy * h
    else:
        def X(fx):
            return x + fx * w

        def Y(fy):
            return y + fy * h

    def add(p):
        if clip is not None:
            path, trans = clip
            p.set_clip_path(path, trans)
        ax.add_patch(p)

    for i in range(14):
        fy0, fy1 = i / 14, (i + 1) / 14
        color = FLAG_RED if i % 2 == 0 else "#FFFFFF"
        xs = [X(0), X(1), X(1), X(0)]
        ys = [Y(fy0), Y(fy0), Y(fy1), Y(fy1)]
        add(Polygon(list(zip(xs, ys)), facecolor=color, edgecolor="none",
                    alpha=alpha, zorder=z, lw=0))

    cw, ch = 0.50, 8 / 14
    xs = [X(0), X(cw), X(cw), X(0)]
    ys = [Y(0), Y(0), Y(ch), Y(ch)]
    add(Polygon(list(zip(xs, ys)), facecolor=FLAG_BLUE, edgecolor="none",
                alpha=min(1, alpha + 0.1), zorder=z + 0.1, lw=0))

    theta = np.linspace(0, 2 * math.pi, 80)
    ccx, ccy = 0.18, ch / 2
    scx, scy = 0.34, ch / 2
    r1, r2 = 0.09, 0.075
    ox, oy = X(ccx), Y(ccy)
    ix, iy = X(ccx + 0.035), Y(ccy)
    orad = r1 * w
    irad = r2 * w
    outer = [(ox + orad * math.cos(t), oy + orad * math.sin(t) * (h / w)) for t in theta]
    inner = [(ix + irad * math.cos(t), iy + irad * math.sin(t) * (h / w)) for t in theta[::-1]]
    verts = outer + inner
    codes = (
        [MPath.MOVETO] + [MPath.LINETO] * (len(outer) - 1)
        + [MPath.MOVETO] + [MPath.LINETO] * (len(inner) - 1)
    )
    add(PathPatch(MPath(verts, codes), facecolor=FLAG_YELLOW, edgecolor="none",
                  alpha=min(1, alpha + 0.15), zorder=z + 0.2, lw=0))
    sx, sy = X(scx), Y(scy)
    rout, rin = 0.075 * w, 0.030 * w
    aspect = h / w
    pts = []
    rot = -math.pi / 2
    for i in range(28):
        r = rout if i % 2 == 0 else rin
        a = rot + i * math.pi / 14
        pts.append((sx + r * math.cos(a), sy + r * math.sin(a) * aspect))
    add(Polygon(pts, facecolor=FLAG_YELLOW, edgecolor="none",
                alpha=min(1, alpha + 0.15), zorder=z + 0.3, lw=0))


def short_leader(ax, ax_, ay, tx, ty, side):
    """Short clean leader: a short horizontal stub, then a straight run to the dot."""
    stub = 14
    if side == "left":
        mx = ax_ + stub
    else:
        mx = ax_ - stub
    # One elbow only when the target is far in y and we would otherwise
    # skim along a column. Keep the elbow close to the label, not a trunk.
    dy = abs(ty - ay)
    dx = abs(tx - mx)
    verts = [(ax_, ay), (mx, ay)]
    if dy > 70 and dx > 30:
        # short elbow: go a little further horizontally, then straight to the dot
        extra = 18
        if side == "left":
            mid = mx + extra
        else:
            mid = mx - extra
        verts.append((mid, ay))
        verts.append((tx, ty))
    else:
        verts.append((tx, ty))
    codes = [MPath.MOVETO] + [MPath.LINETO] * (len(verts) - 1)
    ax.add_patch(PathPatch(
        MPath(verts, codes), facecolor="none", edgecolor=GOLD, lw=0.95,
        alpha=0.9, zorder=4, capstyle="round", joinstyle="round",
    ))



def wrap_text(s, size, prop, max_w):
    """Simple word wrap to a data-unit width."""
    words = s.split()
    lines, cur = [], ""
    for w in words:
        trial = w if not cur else cur + " " + w
        if measure_width(trial, size, prop) <= max_w:
            cur = trial
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def render():
    smoke = os.environ.get("SMOKE", "").strip() in {"1", "true", "True", "yes"}
    dpi_final = 37 if smoke else 200
    dpi_preview = None if smoke else 100

    rows, nat = load_rows()
    by_key = {r["key"]: r for r in rows}
    adm1, districts, sgg, brn, brunei, neighbors = load_geoms()
    drawn, lookup = load_district_lookup()
    sg_pas = load_sg_planning()
    flag_imgs = load_flag_images()

    # Choropleth: Malay (Peninsula) / Bumiputera (Borneo) households in each
    # state's official all-household B40 (state-scale estimate). Singapore on
    # the main map is a mid-green fill; the inset has the planning-area detail.
    values = []
    for f in districts:
        row = lookup(f["properties"]["shapeName"])
        if row:
            values.append(row["st_B40_households"])
            f["_row"] = row
            f["_state"] = row["state"]
            f["_b40"] = row["st_B40_households"]
        else:
            f["_row"] = None
            f["_state"] = None
            f["_b40"] = 0.0
    vmax = max(values) if values else 1
    norm = PowerNorm(gamma=0.55, vmin=0, vmax=vmax)

    def col_count(count):
        if count is None:
            return "#6A767C"
        if count <= 0:
            return "#E8F3EA"
        return GREEN_RAMP(norm(min(count, vmax)))

    def col_dist(feat):
        return col_count(feat.get("_b40", 0))

    # Singapore, main map only: mid-green so a single national count does not
    # blow the district ramp. Detail is in the Johor–Singapore inset.
    sg_color = GREEN_RAMP(0.55)

    fig = plt.figure(figsize=(W / 100, H / 100), dpi=dpi_final)
    fig.patch.set_facecolor(NAVY)
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, W)
    ax.set_ylim(H, 0)
    ax.axis("off")
    radial_background(ax)

    # No corner Malaysia-flag slivers (removed in v2; the top-left
    # fragment was clipped and looked broken). State flags on the plates stay.

    # ---- title: short question, gold on B40 and MALAY. Method caveats go in the footer.
    bebas = fp("bebas")
    colored_line(
        ax, W / 2, 48,
        [("WHAT'S", WHITE), ("B40", GOLD), ("FOR A", WHITE)],
        62, bebas, ha="center", gap=16,
    )
    colored_line(
        ax, W / 2, 108,
        [("MALAY", GOLD), ("HOUSEHOLD IN EACH STATE?", WHITE)],
        56, bebas, ha="center", gap=16,
    )
    text(
        ax, W / 2, 154,
        "Monthly household income below which you're in the bottom 40%, by state",
        14.5, GOLD_SOFT, fp("bc_regular"), ha="center", z=12,
    )

    # ---- map column: stacked peninsula (top) + Borneo (bottom), filling the centre
    COL_L, COL_R = 216, 864   # 648 wide
    MAP_Y0, MAP_Y1 = 180, 1328
    GAP = 10
    # Split so each panel can nearly fill its box given native aspect ratios.
    # Peninsula ~square-tall; Borneo wider. ~60/40 split.
    split = MAP_Y0 + int(0.605 * (MAP_Y1 - MAP_Y0))
    PEN = (COL_L, MAP_Y0, COL_R, split)
    BOR = (COL_L, split + GAP, COL_R, MAP_Y1)

    geo_lookup = {}
    for f in adm1:
        gname = f["properties"]["shapeName"]
        key = GEO2DATA.get(gname, gname)
        geo_lookup[key] = f

    pen_geoms = [f["geometry"] for k, f in geo_lookup.items() if k not in EAST_KEYS] + [sgg]
    bor_geoms = [f["geometry"] for k, f in geo_lookup.items() if k in EAST_KEYS] + [brunei]
    kv_geoms = [geo_lookup[k]["geometry"] for k in KV_KEYS]

    # Right-align peninsula so east-coast states sit closer to the right labels.
    Tpen, Ppen, Spen, _ = fit_bounds(pen_geoms, PEN, pad=8, align="r")
    Tbor, Pbor, Sbor, _ = fit_bounds(bor_geoms, BOR, pad=8, align="c")

    clip_pen = clip_path_for(ax, PEN)
    clip_bor = clip_path_for(ax, BOR)

    def want_district(feat, include_pen, include_bor, only_keys):
        st = feat.get("_state")
        if only_keys is not None and st not in only_keys:
            return False
        if include_pen and include_bor:
            return st is not None
        if include_pen:
            return st is not None and st not in EAST_KEYS
        if include_bor:
            return st in EAST_KEYS
        return False

    def want_state(key, include_pen, include_bor, only_keys):
        if only_keys is not None and key not in only_keys:
            return False
        if include_pen and include_bor:
            return True
        if include_pen:
            return key not in EAST_KEYS
        if include_bor:
            return key in EAST_KEYS
        return False

    def paint_panel(T, clip, include_pen, include_bor, include_sg, include_brn,
                    lw_state=1.15, only_keys=None, neighbors_on=True, z0=1.2,
                    dist_lw=0.28):
        if neighbors_on:
            for f in neighbors:
                draw_poly_list(ax, proj_polys(f["geometry"]), T, "#0E2C36",
                               ec="#0A222B", lw=0.3, z=z0, alpha=0.85, clip=clip)
        for feat in districts:
            if not want_district(feat, include_pen, include_bor, only_keys):
                continue
            draw_poly_list(ax, proj_polys(feat["geometry"]), T, col_dist(feat),
                           ec=DIST_EDGE, lw=dist_lw, z=z0 + 1.3, clip=clip)
        # Thicker state borders on top of the district fill
        for key, f in geo_lookup.items():
            if not want_state(key, include_pen, include_bor, only_keys):
                continue
            draw_poly_list(ax, proj_polys(f["geometry"]), T, "none",
                           ec=STATE_EDGE, lw=lw_state, z=z0 + 1.7, clip=clip)
        if include_sg:
            draw_poly_list(ax, proj_polys(sgg), T, sg_color,
                           ec="#3A0610", lw=1.0, z=z0 + 1.8, clip=clip)
        if include_brn:
            for f in brn:
                draw_poly_list(ax, proj_polys(f["geometry"]), T, "#7A8288",
                               ec="#9AA0A4", lw=0.5, z=z0 + 1.8, hatch="////", clip=clip)
            draw_poly_list(ax, proj_polys(brunei), T, "none",
                           ec="#C8CDD0", lw=0.9, z=z0 + 2.0, clip=clip)

    paint_panel(Tpen, clip_pen, True, False, True, False)
    paint_panel(Tbor, clip_bor, False, True, False, True)

    # Panel captions (in the sea, not over type columns)
    text(ax, COL_L + 8, PEN[1] + 14, "PENINSULAR MALAYSIA", 9, MUTED, fp("bc_bold"), ha="left", z=6)
    text(ax, COL_R - 8, BOR[1] + 14, "SABAH, SARAWAK & LABUAN", 9, MUTED, fp("bc_bold"), ha="right", z=6)
    text(ax, COL_R - 8, BOR[1] + 26, "different scale", 8, MUTED, fp("bc_regular"), ha="right", z=6)

    # Brunei label on the Borneo panel
    bx, by = Pbor(114.72, 4.70)
    text(ax, bx, by - 7, "BRUNEI", 8, "#D0D4D8", fp("bc_bold"), ha="center", z=6)
    text(ax, bx, by + 6, "not covered", 7.2, "#B8BEC2", fp("bc_regular"), ha="center", z=6)

    # ---- KV inset: in the west-coast sea / Sumatra margin, mid-left, so
    # KL / Selangor / Putrajaya lines stay short and the inset does not
    # sit on the east coast. Only the three KV territories are painted.
    kv_dist_geoms = [f["geometry"] for f in districts if f.get("_state") in KV_KEYS]
    if not kv_dist_geoms:
        kv_dist_geoms = kv_geoms
    KVBOX = (COL_L + 2, 500, COL_L + 198, 720)
    Tkv, Pkv, Skv, _ = fit_bounds(kv_dist_geoms, KVBOX, pad=12, align="c")
    ax.add_patch(FancyBboxPatch(
        (KVBOX[0] - 3, KVBOX[1] - 16), (KVBOX[2] - KVBOX[0]) + 6, (KVBOX[3] - KVBOX[1]) + 22,
        boxstyle="round,pad=1,rounding_size=3",
        facecolor="#0A2430", edgecolor=GOLD, lw=0.9, alpha=0.94, zorder=5.2,
    ))
    clip_kv = clip_path_for(ax, KVBOX)
    paint_panel(Tkv, clip_kv, True, False, False, False, lw_state=1.2,
                only_keys=KV_KEYS, neighbors_on=False, z0=5.4, dist_lw=0.55)
    text(ax, (KVBOX[0] + KVBOX[2]) / 2, KVBOX[1] - 8, "KLANG VALLEY", 8.5, GOLD_SOFT,
         fp("bc_bold"), ha="center", z=7)

    # ---- Johor & Singapore inset: southern Johor districts (same B40
    # choropleth as the main map) across the strait, with Singapore's 55
    # URA MP 2019 planning areas shaded by Census 2020 Malay residents.
    def drawn_key(feat):
        geo = feat["properties"]["shapeName"]
        if geo in STATE_AS_DIST:
            return STATE_AS_DIST[geo]
        return DIST_GEO2DATA.get(geo, geo)

    johor_feats = [f for f in districts if drawn_key(f) in SOUTH_JOHOR_KEYS]
    johor_geoms = [f["geometry"] for f in johor_feats]
    pa_geoms = [f["geometry"] for f in sg_pas] or [sgg]
    SGBOX = (COL_L + 6, split - 16, COL_L + 312, split + 228)
    Tsg, Psg, Ssg, _ = fit_bounds(johor_geoms + pa_geoms + [sgg], SGBOX, pad=16, align="c")
    ax.add_patch(FancyBboxPatch(
        (SGBOX[0] - 4, SGBOX[1] - 28), (SGBOX[2] - SGBOX[0]) + 8, (SGBOX[3] - SGBOX[1]) + 56,
        boxstyle="round,pad=1,rounding_size=3",
        facecolor="#0A2430", edgecolor=GOLD, lw=0.9, alpha=0.94, zorder=5.2,
    ))
    clip_sg = clip_path_for(ax, SGBOX)
    # Faint Riau / nearby Indonesian islands, for context only.
    for f in neighbors:
        if f["properties"].get("name") != "Indonesia":
            continue
        draw_poly_list(ax, proj_polys(f["geometry"]), Tsg, "#1A3038",
                       ec="#4A5A60", lw=0.3, z=5.35, alpha=0.55, clip=clip_sg)
    # Southern Johor districts, same green B40 scale as the main map.
    for feat in johor_feats:
        draw_poly_list(ax, proj_polys(feat["geometry"]), Tsg, col_dist(feat),
                       ec=DIST_EDGE, lw=0.45, z=5.55, clip=clip_sg)
    # Thicker Johor state edge on those districts' outer boundary is optional;
    # a simple state-border pass keeps the four districts sitting together.
    if "Johor" in geo_lookup:
        draw_poly_list(ax, proj_polys(geo_lookup["Johor"]["geometry"]), Tsg, "none",
                       ec=STATE_EDGE, lw=0.9, z=5.58, clip=clip_sg)
    pa_vals = [f["malay"] for f in sg_pas if f["malay"] is not None]
    pa_vmax = max(pa_vals) if pa_vals else 1
    pa_norm = PowerNorm(gamma=0.55, vmin=0, vmax=pa_vmax)
    n_pa = n_na = 0
    for feat in sg_pas:
        if feat["malay"] is None:
            draw_poly_list(ax, proj_polys(feat["geometry"]), Tsg, "#6A767C",
                           ec="#2A3236", lw=0.28, z=5.65, hatch="////", clip=clip_sg)
            n_na += 1
        else:
            col = SG_RAMP(pa_norm(feat["malay"])) if feat["malay"] > 0 else "#E8F3EA"
            draw_poly_list(ax, proj_polys(feat["geometry"]), Tsg, col,
                           ec="#0B3A36", lw=0.28, z=5.65, clip=clip_sg)
            n_pa += 1
    draw_poly_list(ax, proj_polys(sgg), Tsg, "none",
                   ec="#F0D48A", lw=0.8, z=5.8, clip=clip_sg)
    # Causeway and Second Link across the Strait of Johor.
    for (lo1, la1), (lo2, la2) in (CAUSEWAY, SECOND_LINK):
        x1, y1 = Psg(lo1, la1)
        x2, y2 = Psg(lo2, la2)
        ln = ax.plot([x1, x2], [y1, y2], color=GOLD, lw=1.2, zorder=5.9,
                     solid_capstyle="round")[0]
        path, trans = clip_sg
        ln.set_clip_path(path, trans)
    # Small labels if they sit inside the box
    cx, cy = Psg(103.770, 1.454)
    text(ax, cx + 10, cy, "Causeway", 5.6, GOLD_SOFT, fp("bc_regular"), ha="left", z=7)
    lx, ly = Psg(103.636, 1.355)
    text(ax, lx - 6, ly + 6, "Second Link", 5.6, GOLD_SOFT, fp("bc_regular"), ha="right", z=7)
    text(ax, (SGBOX[0] + SGBOX[2]) / 2, SGBOX[1] - 18, "JOHOR  &  SINGAPORE", 8.5, GOLD_SOFT,
         fp("bc_bold"), ha="center", z=7)
    # Distinct inset legend: SG shading is Census 2020 Malay residents, NOT B40.
    gx0, gx1 = SGBOX[0] + 16, SGBOX[2] - 16
    gy = SGBOX[3] + 8
    grad = np.linspace(0, 1, 256).reshape(1, -1)
    ax.imshow(grad, cmap=SG_RAMP, extent=(gx0, gx1, gy + 7, gy), aspect="auto",
              zorder=6, origin="upper")
    ax.add_patch(Rectangle((gx0, gy), gx1 - gx0, 7, fill=False, ec=GOLD_SOFT, lw=0.45, zorder=7))
    text(ax, (SGBOX[0] + SGBOX[2]) / 2, gy + 16,
         "Singapore shading = Malay residents (Census 2020), not B40",
         6.4, GOLD_SOFT, fp("bc_semibold"), ha="center", z=7)
    text(ax, (SGBOX[0] + SGBOX[2]) / 2, gy + 26,
         f"Johor: same B40 household scale as the main map  ·  n/a hatch ({n_na})",
         6.0, MUTED, fp("bc_regular"), ha="center", z=7)
    print("SG inset planning areas painted", n_pa, "n/a", n_na, "of", len(sg_pas),
          "vmax", pa_vmax, "johor districts", len(johor_feats))

    # Anchors: default to the panel the state lives on; KV + SG use insets.
    anchors = {}
    for key, f in geo_lookup.items():
        lo, la = centroid_lonlat(f["geometry"])
        if key == "W.P. Putrajaya":
            lo, la = 101.68, 2.90
        elif key == "W.P. Labuan":
            lo, la = 115.23, 5.29
        elif key == "W.P. Kuala Lumpur":
            lo, la = 101.70, 3.16
        if key in EAST_KEYS:
            anchors[key] = Pbor(lo, la)
        elif key in KV_KEYS:
            anchors[key] = Pkv(lo, la)
        else:
            anchors[key] = Ppen(lo, la)
    anchors["Singapore"] = Psg(103.82, 1.35)

    # Gold target dots
    for key, (x, y) in anchors.items():
        z = 8.0 if key in KV_KEYS or key == "Singapore" else 5
        ax.add_patch(Circle((x, y), 3.8, facecolor=GOLD, edgecolor="#3A0610",
                            lw=0.55, zorder=z))

    # ---- side labels
    left_rows = [by_key[k] for k in LEFT_KEYS]
    right_rows = [by_key[k] for k in RIGHT_KEYS]
    label_top, label_bot = 200, 1308

    def col_ys(n_here):
        if n_here == 1:
            return [0.5 * (label_top + label_bot)]
        span = label_bot - label_top
        return [label_top + span * i / (n_here - 1) for i in range(n_here)]

    left_ys = col_ys(len(left_rows))
    right_ys = col_ys(len(right_rows))
    LX, RX = 16, W - 16

    # State name is ~69% of the RM figure height (was ~52%). Flag sits next to the name.
    NAME_SIZE = 18.0
    FIG_SIZE = 26
    SUB_SIZE = 13.0   # Malay / Bumiputera line
    RANK_SIZE = 11.5
    FLAG_W, FLAG_H = 32.0, 16.0
    FLAG_GAP = 4.0

    def place_flag(key, x_left, y_top):
        img = flag_imgs.get(key)
        if img is None:
            return
        # ylim is (H, 0): smaller y is at the top of the page, so extent
        # bottom (larger y) comes first as the third extent value.
        ax.imshow(
            img,
            extent=(x_left, x_left + FLAG_W, y_top + FLAG_H, y_top),
            aspect="auto", interpolation="lanczos", zorder=8, origin="upper",
        )
        ax.add_patch(Rectangle(
            (x_left, y_top), FLAG_W, FLAG_H,
            fill=False, ec="#F0D48A", lw=0.45, zorder=8.2,
        ))

    def draw_entry(row, x, y, ha):
        name_p = fp("bc_extrabold")
        fig_p = fp("bc_black")
        sub_p = fp("bc_semibold")
        rank_p = fp("bc_bold")
        sub = row["malay_txt"]
        if row.get("own_scale"):
            rank = "SG"
        elif row.get("rank"):
            rank = f"#{row['rank']}"
        else:
            rank = ""
        w_rank = measure_width(rank, RANK_SIZE, rank_p) if rank else 0
        w_name = measure_width(row["display"], NAME_SIZE, name_p)
        w_fig = measure_width(row["line_txt"], FIG_SIZE, fig_p)
        w_sub = measure_width(sub, SUB_SIZE, sub_p)
        has_flag = row["key"] in flag_imgs
        flag_block = (FLAG_W + FLAG_GAP) if has_flag else 0
        rank_block = (w_rank + 5) if rank else 0
        tag_w = 0
        if row["key"] in BUMI_LABEL_KEYS:
            tag_w = measure_width("Bumiputera", 8.5, sub_p) + 5
        name_block = rank_block + flag_block + w_name + tag_w
        plate_w = max(name_block, w_fig, w_sub) + 14
        plate_h = 92 if row["key"] in BUMI_LABEL_KEYS else 82
        name_y = y - 26
        flag_top = name_y - FLAG_H / 2
        if ha == "left":
            px = x - 4
        else:
            px = x - plate_w + 4
        ax.add_patch(FancyBboxPatch(
            (px, y - 42), plate_w, plate_h,
            boxstyle="round,pad=2,rounding_size=4",
            facecolor="#061018", edgecolor="none", alpha=0.74, zorder=6,
        ))
        if ha == "left":
            cursor = x
            if rank:
                text(ax, cursor, name_y, rank, RANK_SIZE, GOLD_SOFT, rank_p, ha="left", z=8)
                cursor += rank_block
            if has_flag:
                place_flag(row["key"], cursor, flag_top)
                cursor += flag_block
            text(ax, cursor, name_y, row["display"], NAME_SIZE, GOLD, name_p, ha="left", z=8)
            text(ax, x, y + 1, row["line_txt"], FIG_SIZE, WHITE, fig_p, ha="left", z=8)
            text(ax, x, y + 24, sub, SUB_SIZE, CHINESE_RED, sub_p, ha="left", z=8)
            if row["key"] in BUMI_LABEL_KEYS:
                text(ax, x, y + 37, "Bumiputera", 8.5, MALAY_GREEN, sub_p, ha="left", z=8)
            attach_x = px + plate_w + 2
        else:
            cursor = x
            text(ax, cursor, name_y, row["display"], NAME_SIZE, GOLD, name_p, ha="right", z=8)
            cursor -= w_name
            if has_flag:
                cursor -= FLAG_W
                place_flag(row["key"], cursor, flag_top)
                cursor -= FLAG_GAP
            if rank:
                cursor -= 5
                text(ax, cursor, name_y, rank, RANK_SIZE, GOLD_SOFT, rank_p, ha="right", z=8)
            text(ax, x, y + 1, row["line_txt"], FIG_SIZE, WHITE, fig_p, ha="right", z=8)
            text(ax, x, y + 24, sub, SUB_SIZE, CHINESE_RED, sub_p, ha="right", z=8)
            if row["key"] in BUMI_LABEL_KEYS:
                text(ax, x, y + 37, "Bumiputera", 8.5, MALAY_GREEN, sub_p, ha="right", z=8)
            attach_x = px - 2
        return attach_x, y + 1

    attachments = []
    for row, y in zip(left_rows, left_ys):
        axx, ayy = draw_entry(row, LX, y, "left")
        attachments.append((row, axx, ayy, "left"))
    for row, y in zip(right_rows, right_ys):
        axx, ayy = draw_entry(row, RX, y, "right")
        attachments.append((row, axx, ayy, "right"))

    for row, ax_, ay, side in attachments:
        tx, ty = anchors[row["key"]]
        short_leader(ax, ax_, ay, tx, ty, side)

    sg_row = by_key["Singapore"]

    # Optional labels for the top 5 districts by Chinese T20 households
    def district_point(key, where):
        # Find the feature whose lookup key matches
        feat = None
        for f in districts:
            geo = f["properties"]["shapeName"]
            row = f.get("_row")
            drawn_key = None
            if row:
                # reconstruct drawn key
                if geo in STATE_AS_DIST:
                    drawn_key = STATE_AS_DIST[geo]
                else:
                    drawn_key = DIST_GEO2DATA.get(geo, geo)
            if drawn_key == key or DIST_GEO2DATA.get(geo, geo) == key or STATE_AS_DIST.get(geo) == key:
                feat = f
                break
        if feat is None:
            return None
        lo, la = centroid_lonlat(feat["geometry"])
        if where == "kv":
            return Pkv(lo, la)
        if where == "bor":
            return Pbor(lo, la)
        if where == "johor":
            return Psg(lo, la)
        return Ppen(lo, la)

    label_p = fp("bc_bold")
    for key, lab, where in TOP_DISTRICT_LABELS:
        xy = district_point(key, where)
        if xy is None:
            continue
        x, y = xy
        # small nudges so KV labels sit inside the inset, not on the frame
        if where == "kv":
            if "Petaling" in lab:
                x, y = x - 4, y + 10
            elif "Kuala Lumpur" in lab:
                x, y = x + 16, y - 2
            elif "Ulu Langat" in lab:
                x, y = x + 18, y + 8
        elif lab == "Johor Bahru":
            x, y = x + 14, y + 8
        elif lab == "Klang":
            x, y = x - 14, y + 8
        elif lab == "Timur Laut":
            x, y = x - 10, y - 10
        wlab = measure_width(lab, 7.8, label_p)
        ax.add_patch(FancyBboxPatch(
            (x - wlab / 2 - 3, y - 7), wlab + 6, 13,
            boxstyle="round,pad=0.8,rounding_size=2",
            facecolor="#061018", edgecolor="none", alpha=0.7, zorder=7.2,
        ))
        text(ax, x, y, lab, 7.8, WHITE, label_p, ha="center", z=8)

    # Malaysia district B40 colour legend, to the right of the Johor–Singapore inset.
    gx0, gx1, gy = COL_L + 330, COL_L + 560, BOR[1] + 20
    grad = np.linspace(0, 1, 256).reshape(1, -1)
    ax.imshow(grad, cmap=GREEN_RAMP, extent=(gx0, gx1, gy + 9, gy), aspect="auto",
              zorder=6, origin="upper")
    ax.add_patch(Rectangle((gx0, gy), gx1 - gx0, 9, fill=False, ec=GOLD_SOFT, lw=0.5, zorder=7))
    text(ax, (gx0 + gx1) / 2, gy - 9,
         "Darker green  =  more Malay / Bumiputera B40 households  (by district)",
         7.4, MUTED, fp("bc_regular"), ha="center")
    text(ax, gx0, gy + 16, "fewer", 7.5, MUTED, fp("bc_regular"), ha="left")
    text(ax, gx1, gy + 16, "more", 7.5, MUTED, fp("bc_regular"), ha="right")

    # ---- bottom strip: official / Singapore own-group lines
    strip_y = 1340
    ax.add_patch(Rectangle((0, strip_y), W, 96, facecolor="#061018", edgecolor="none",
                           zorder=8, alpha=0.82))
    ax.plot([80, W - 80], [strip_y + 1, strip_y + 1], color=GOLD, lw=0.8, zorder=9, alpha=0.7)
    ax.plot([80, W - 80], [strip_y + 95, strip_y + 95], color=GOLD, lw=0.8, zorder=9, alpha=0.7)

    text(ax, 270, strip_y + 18, "MALAYSIA  ·  official, national", 11.5, GOLD, fp("bc_extrabold"), ha="center")
    text(ax, 270, strip_y + 44, "Bumiputera  RM5,480", 22, WHITE, fp("bc_black"), ha="center")
    text(ax, 270, strip_y + 72, "Chinese  RM7,200", 14, CHINESE_RED, fp("bc_semibold"), ha="center")
    text(ax, 270, strip_y + 88, "HIES 2024 Technical Notes Table 4", 8.5, MUTED, fp("bc_regular"), ha="center")

    ax.plot([540, 540], [strip_y + 18, strip_y + 84], color=GOLD, lw=0.7, zorder=9, alpha=0.6)

    text(ax, 810, strip_y + 18, "SINGAPORE  ·  estimate, own scale", 11.5, GOLD, fp("bc_extrabold"), ha="center")
    text(ax, 810, strip_y + 44, "Malay  " + sg_row["line_txt"].replace("†","").replace("‡",""), 22, WHITE,
         fp("bc_black"), ha="center")
    text(ax, 810, strip_y + 72, sg_row["chinese_txt"], 14, CHINESE_RED, fp("bc_semibold"), ha="center")
    text(ax, 810, strip_y + 88, "GHS 2025 market income, not comparable", 8.5, MUTED,
         fp("bc_regular"), ha="center")

    # footer — method caveats live here (the header stays short)
    ax.add_patch(Rectangle((0, 1438), W, H - 1438, facecolor="#061018", edgecolor="none",
                           zorder=8, alpha=0.90))
    fy = 1446
    foot_bits = [
        "State Malay/Bumiputera B40 lines, and the Chinese line under them, are estimates: lognormal P40 from official HIES 2024 state Table 1.5 mean and median, with sigma scaled so national P40 matches official own-group B40 (TN Table 4): Bumiputera < RM5,480, Chinese < RM7,200.",
        "Peninsula Malay figure uses Bumiputera data (DOSM doesn't publish Malay separately by state). Sabah, Sarawak and Labuan show Bumiputera. † Sabah/Sarawak Chinese: non-Bumiputera proxy. ‡ Putrajaya Chinese: 2022 sigma (2024 mean was below the median).",
        "Singapore ethnic lines are estimates from GHS 2025 ethnic mean/median, sigma scaled to official all-resident P40 (C030012, S$9,662); market income, not comparable with HIES gross. Inset: southern Johor districts (Johor Bahru, Kulai, Pontian, Kota Tinggi) plus URA Master Plan 2019 planning areas (data.gov.sg); Singapore shading = Malay resident population, Census 2020 (SingStat), not B40. Unpublished counts hatched n/a.",
        "Malaysia map: estimated Malay (Peninsula) / Bumiputera (Sabah, Sarawak, Labuan) households in each state's official all-household B40 (HIES 2024 TN Table 5, state-scale). Maps: geoBoundaries (CC BY 4.0) and Natural Earth. Flags: Wikimedia Commons, public domain. Gaps shown as “not covered”.",
    ]
    foot_size = 7.0
    foot_p = fp("bc_regular")
    lines = []
    for bit in foot_bits:
        lines.extend(wrap_text(bit, foot_size, foot_p, 1020))
    for i, line in enumerate(lines):
        text(ax, W / 2, fy + i * 11, line, foot_size, "#9AA7AE", foot_p, ha="center")
    text(ax, W / 2, fy + len(lines) * 11 + 8, HANDLE, 11, WHITE, fp("bc_bold"), ha="center")
    print("footer lines", len(lines))

    ax.set_xlim(0, W)
    ax.set_ylim(H, 0)

    out = HERE / "malay_b40_infographic_v2.png"
    preview = HERE / "malay_b40_infographic_v2_preview.png"
    if smoke:
        smoke_path = HERE / "smoke_malay_b40_infographic_v2.png"
        fig.savefig(smoke_path, dpi=dpi_final, facecolor=fig.get_facecolor())
        print("SMOKE wrote", smoke_path, "px", int(W / 100 * dpi_final), "x", int(H / 100 * dpi_final))
        plt.close(fig)
        return smoke_path

    fig.savefig(out, dpi=dpi_final, facecolor=fig.get_facecolor())
    fig.savefig(preview, dpi=dpi_preview, facecolor=fig.get_facecolor())
    print("wrote", out, "and", preview)

    # Also copy to the project folder when the script lives in the laptop bundle
    project = HERE.parent if HERE.name.startswith("laptop_render") else HERE
    if project != HERE and project.exists():
        shutil.copy2(out, project / out.name)
        shutil.copy2(preview, project / preview.name)
        print("copied to", project / out.name)
    plt.close(fig)
    return out


if __name__ == "__main__":
    render()
