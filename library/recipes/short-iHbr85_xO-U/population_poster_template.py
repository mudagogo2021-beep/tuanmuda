"""Locked population-poster format = Hispanic USA v3 layout
('Where do America's Hispanic and Latino people live?').

Canonical builder reference: usa/build_hispanic_usa_map_v3.py
See FORMAT.md. Canvas W=1080 portrait; H grows with content; dpi=200 final.
"""
from __future__ import annotations
import math
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patheffects as pe
from matplotlib.patches import Rectangle, PathPatch, Circle
from matplotlib.path import Path
from matplotlib.colors import LinearSegmentedColormap
from matplotlib import font_manager as fm

_FONT_DIR = "/usr/share/fonts/truetype/sand-box/custom/Source Serif Pro/"
for _f in ("SourceSerifPro-Regular.ttf", "SourceSerifPro-Semibold.ttf",
           "SourceSerifPro-Bold.ttf", "SourceSerifPro-Black.ttf"):
    try:
        fm.fontManager.addfont(_FONT_DIR + _f)
    except Exception:
        pass
fm.fontManager.addfont("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
fm.fontManager.addfont("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
SERIF = "Source Serif Pro"
SANS = "DejaVu Sans"

# Hispanic v3 palette (locked)
NAVY = "#3A1407"       # dark brown title/footer/headers
ACC = "#C2410C"        # orange accent (badges)
BG = "#EEF1F6"
INK = "#17202E"
MUTED = "#5A6270"
LINE = "#D3D8E2"
SEA = "#E3EEF8"
NEUT = "#DAD9D4"
DARK = "#7A1E05"       # dark red for figures
HANDLE = "@youngsirmuda"
TITLE_H = 92
FOOT_H = 30

# Hispanic choropleth stops
HISPANIC_STOPS = ["#FFF8EC", "#FDD49E", "#FC8D59", "#D7301F", "#7F0000"]
# Chinese family may still use redder stops when preferred; default locked = Hispanic
CN_STOPS = HISPANIC_STOPS


def make_cmap(vmax: float, name: str = "pop", stops=None):
    stops = stops or HISPANIC_STOPS
    cm = LinearSegmentedColormap.from_list(name, stops)
    return cm, (lambda v, _cm=cm, _vm=vmax: NEUT if v is None or (isinstance(v, float) and math.isnan(v))
                else _cm(min(max(float(v), 0), _vm) / _vm))


R_E = 6371.0088


def mk(lonc, latc):
    lo0, la0 = math.radians(lonc), math.radians(latc)
    def f(lo, la):
        lo = np.radians(lo); la = np.radians(la)
        k = np.sqrt(2 / (1 + math.sin(la0) * np.sin(la) + math.cos(la0) * np.cos(la) * np.cos(lo - lo0)))
        return (R_E * k * np.cos(la) * np.sin(lo - lo0),
                R_E * k * (math.cos(la0) * np.sin(la) - math.sin(la0) * np.cos(la) * np.cos(lo - lo0)))
    return f


def albers(lon0, lat0, p1, p2):
    l0, f0, f1, f2 = map(math.radians, (lon0, lat0, p1, p2))
    n = (math.sin(f1) + math.sin(f2)) / 2
    C = math.cos(f1) ** 2 + 2 * n * math.sin(f1)
    r0 = R_E * math.sqrt(C - 2 * n * math.sin(f0)) / n
    def f(lo, la):
        lo = np.radians(lo); la = np.radians(la)
        r = R_E * np.sqrt(C - 2 * n * np.sin(la)) / n
        th = n * (lo - l0)
        return r * np.sin(th), r0 - r * np.cos(th)
    return f


def fmtc(n):
    n = float(n)
    if n >= 1e6: return f"{n/1e6:.2f}M"
    if n >= 10000: return f"{n/1e3:.0f}K"
    if n >= 1000: return f"{n/1e3:.1f}K"
    return f"{n:,.0f}"


def new_figure(W=1080, H=2600, dpi=200):
    fig = plt.figure(figsize=(W / 100, H / 100), dpi=dpi)
    fig.patch.set_facecolor(BG)
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, W); ax.set_ylim(H, 0); ax.axis("off")
    return fig, ax


def T(ax, x, y, s, size, color=INK, w="normal", ha="center", fam=SERIF, va="center", **k):
    return ax.text(x, y, s, fontsize=size, color=color, fontweight=w, ha=ha, va=va, fontfamily=fam, **k)


def lab(ax, x, y, t, size=10, color=INK, weight="bold", ha="center", z=9, halo="white", clip=None, ls=1.1):
    o = ax.text(x, y, t, fontsize=size, fontfamily=SANS, fontweight=weight, color=color,
                ha=ha, va="center", zorder=z, linespacing=ls,
                path_effects=[pe.withStroke(linewidth=3.2, foreground=halo)] if halo else None)
    if clip is not None: o.set_clip_path(clip)
    return o


def badge(ax, n, x, y, r=11, z=10, face=None):
    face = face or ACC
    ax.add_patch(Circle((x, y), r, facecolor=face, edgecolor="white", lw=1.5, zorder=z))
    ax.text(x, y + 0.5, str(n), fontsize=r * 1.0, color="white", fontweight="bold",
            ha="center", va="center", fontfamily=SANS, zorder=z + 1)


def rings(g):
    out = []
    if g is None or getattr(g, "is_empty", True): return out
    geoms = list(g.geoms) if hasattr(g, "geoms") and g.geom_type == "MultiPolygon" else [g]
    for p in geoms:
        if p.geom_type != "Polygon" or p.is_empty: continue
        out.append([np.asarray(p.exterior.coords)] + [np.asarray(i.coords) for i in p.interiors])
    return out


def draw_geom(ax, g, tf, fc, ec="none", lw=0, z=2, clip=None, fill=True):
    for poly in rings(g):
        v, c = [], []
        for ring in poly:
            pts = np.column_stack(tf(ring[:, 0], ring[:, 1]))
            v.extend(map(tuple, pts)); c.extend([Path.MOVETO] + [Path.LINETO] * (len(pts) - 1)); c[-1] = Path.CLOSEPOLY
        p = PathPatch(Path(v, c), facecolor=fc if fill else "none", edgecolor=ec, lw=lw, zorder=z)
        ax.add_patch(p)
        if clip is not None: p.set_clip_path(clip)


def title_bar(ax, W, title, subtitle, title_size=31, sub_size=11):
    ax.add_patch(Rectangle((0, 0), W, TITLE_H, color=NAVY))
    T(ax, W / 2, 34, title, title_size, "white", "bold")
    T(ax, W / 2, 68, subtitle, sub_size, "#C9D3E3", fam=SANS)


def footer(ax, W, H, sources, y=None):
    y0 = H - FOOT_H if y is None else y
    ax.add_patch(Rectangle((0, y0), W, FOOT_H, color=NAVY))
    T(ax, 16, y0 + FOOT_H / 2, sources, 8.8, "#C9D3E3", ha="left", fam=SANS)
    T(ax, W - 16, y0 + FOOT_H / 2, HANDLE, 13, "white", "bold", ha="right", fam=SANS)
    return y0


def cbox(ax, x0, y0, w, name, value, share_color, map_xy=None, anchor="left"):
    """Hispanic-style callout: white card, coloured left strip, leader to map_xy."""
    ax.add_patch(Rectangle((x0, y0), w, 36, facecolor="white", edgecolor="#E3C7B4", lw=1.0, zorder=13))
    ax.add_patch(Rectangle((x0, y0), 9, 36, facecolor=share_color, edgecolor="none", zorder=14))
    ax.text(x0 + 15, y0 + 11, name, fontsize=8.6, fontfamily=SANS, fontweight="bold", color=INK, va="center", zorder=14)
    ax.text(x0 + 15, y0 + 26, value, fontsize=8.4, fontfamily=SANS, color=DARK, fontweight="bold", va="center", zorder=14)
    if map_xy is not None:
        x, y = map_xy
        if anchor == "left":
            ax_, ay_ = x0, y0 + 18
        elif y < y0:
            ax_, ay_ = min(max(x, x0 + 12), x0 + w - 12), y0
        else:
            ax_, ay_ = min(max(x, x0 + 12), x0 + w - 12), y0 + 36
        ax.plot([x, ax_], [y, ay_], color="#222", lw=0.8, zorder=12)
        ax.add_patch(Circle((x, y), 2.3, color="#222", zorder=12))


def stat_cards(ax, Y, W, cards):
    """Big-number peach cards row (Hispanic v3). cards = [(big, line2, line3), ...]"""
    n = len(cards)
    cw = (W - 40 - 10 * (n - 1)) / n
    for i, (big, a, b) in enumerate(cards):
        x0 = 20 + i * (cw + 10)
        ax.add_patch(Rectangle((x0, Y), cw, 92, facecolor="#FFF1E6", edgecolor="#F2B58A", lw=1.2))
        T(ax, x0 + cw / 2, Y + 28, big, 24, DARK, "bold")
        T(ax, x0 + cw / 2, Y + 58, a, 9.6, INK, "bold", fam=SANS)
        T(ax, x0 + cw / 2, Y + 76, b, 8.4, MUTED, fam=SANS)


def caveats_box(ax, x0, y0, w, h, lines):
    ax.add_patch(Rectangle((x0, y0), w, h, facecolor="#FFF5D6", edgecolor="#E3B93A", lw=1.6))
    for i, t_ in enumerate(lines):
        T(ax, x0 + 12, y0 + 16 + i * 19.5, t_, 9.5, INK, "bold" if i == 0 else "normal", ha="left", fam=SANS)
