"""Sinh nét bút lông cho giao diện công khai. Chỉ chạy khi muốn đổi hình, không thuộc build.

    python scripts/brush-art.py        (cần numpy và Pillow)

Mỗi nét được vẽ từng sợi lông bút dọc theo một đường cong, làm mờ rồi dò viền
thành đường vector. Kết quả ghi vào components/ui/brush/ (mọi trang công khai):
- strokes.css       nét nhỏ, nhúng thẳng thành biến CSS
- photo-*.svg       mặt nạ cho ảnh bài viết
và components/blog/home/brush/ (riêng trang chủ):
- pipeline.svg, tool-*.svg   hình 3D tĩnh, flat-*.svg   biểu tượng khi tắt 3D
- models.json       cùng các hình đó cho three.js (scene/stage.ts)
và components/layout/contact-fab/ink.json   nút liên hệ và biểu tượng từng kênh
"""
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent / "components"
SHARED, HOME, FAB = ROOT / "ui/brush", ROOT / "blog/home/brush", ROOT / "layout/contact-fab"

# ── Mô phỏng nét bút ─────────────────────────────────────────────────────────


def spline(points, n=240):
    """Đường cong Catmull-Rom qua các điểm, chia đều theo độ dài."""
    p = np.array(points, float)
    if len(p) == 2:
        return np.linspace(p[0], p[1], n)
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    k = len(p) - 1
    out = []
    for i in range(k):
        a, b, c, d = q[i : i + 4]
        t = np.linspace(0, 1, n // k + 1)[:, None]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3))
    o = np.vstack(out)
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(o, axis=0).T))]
    keep = np.r_[True, np.diff(s) > 1e-9]
    u = np.linspace(0, s[-1], n)
    return np.c_[np.interp(u, s[keep], o[keep, 0]), np.interp(u, s[keep], o[keep, 1])]


def pressure(*marks):
    """Lực tì bút dọc theo nét: các mốc (vị trí, bề rộng), nối mượt."""
    x, y = zip(*marks)

    def at(s):
        i = np.clip(np.searchsorted(x, s, side="right") - 1, 0, len(x) - 2)
        t = np.clip((s - np.take(x, i)) / (np.take(x, i + 1) - np.take(x, i)), 0, 1)
        t = t * t * (3 - 2 * t)
        return np.take(y, i) * (1 - t) + np.take(y, i + 1) * t

    return at


PRESS = pressure((0, 0.62), (0.07, 1), (0.3, 0.9), (0.55, 0.98), (0.85, 0.84), (1, 0.6))
FLICK = pressure((0, 0.55), (0.1, 1), (0.35, 0.72), (0.7, 0.5), (1, 0.04))
FAT = pressure((0, 0.8), (0.15, 1), (0.6, 0.94), (1, 0.7))
TAPER = pressure((0, 1), (0.3, 0.92), (0.7, 0.5), (1, 0.12))


def lay(draw, spine, hw, scale, seed, N=26, pr=PRESS, fin=0.05, fout=0.2, dry=0.55, dry_from=0.55, wob=0.05, head=0.07, ink=2.9):
    """Quét một nét: N sợi lông, `fin`/`fout` là độ so le đầu và đuôi, `dry` là độ khô mực."""
    r = np.random.default_rng(seed)
    P = np.asarray(spine) * scale
    n = len(P)
    s = np.linspace(0, 1, n)
    T = np.gradient(P, axis=0)
    T /= np.hypot(*T.T)[:, None] + 1e-9
    normal = np.c_[-T[:, 1], T[:, 0]]
    W = pr(s) * hw * scale * (0.42 + 0.58 * np.sqrt(np.clip(s / head, 0, 1)))
    t = np.linspace(-1, 1, N)
    slant = r.uniform(-0.5, 0.5)
    a = r.normal(size=N)
    a = np.convolve(np.r_[a[-2:], a, a[:2]], [0.2, 0.5, 1, 0.5, 0.2], "same")[2:-2]
    a = (a - a.min()) / (np.ptp(a) + 1e-9)
    for i in range(N):
        s0 = fin * (abs(t[i]) ** 2.4 + max(0, slant * t[i]) * 0.6) + r.uniform(0, 0.006)
        s1 = 1 - fout * (0.12 + 0.88 * a[i]) * (0.5 + 0.5 * abs(t[i]) ** 0.6) - r.uniform(0, 0.015)
        grain = np.interp(s, np.linspace(0, 1, 9), r.uniform(0, 1, 9))
        limit = dry * np.clip((s - dry_from) / (1 - dry_from), 0, 1) * (0.45 + 0.55 * abs(t[i]))
        on = (s >= s0) & (s <= s1) & (grain > limit)
        drift = wob * np.interp(s, np.linspace(0, 1, 6), r.normal(size=6)) * (0.25 + abs(t[i]) * 0.5)
        Q = P + normal * ((t[i] * (1 - 1.0 / N) + drift) * W)[:, None]
        idx = np.flatnonzero(on)
        if len(idx) < 3:
            continue
        for c in np.split(idx, np.flatnonzero(np.diff(idx) > 1) + 1):
            if len(c) < 4:
                continue
            for k in range(len(c) - 1):
                j = c[k]
                edge = min(1, (k + 1) / 5, (len(c) - k) / 9)
                w = max(1, ink * W[j] / N * (0.45 + 0.55 * edge))
                draw.line([tuple(Q[j]), tuple(Q[j + 1])], fill=255, width=int(round(w)))
                h = w / 2
                draw.ellipse([Q[j][0] - h, Q[j][1] - h, Q[j][0] + h, Q[j][1] + h], fill=255)


CELL = {1: ["lt"], 2: ["tr"], 3: ["lr"], 4: ["rb"], 5: ["lt", "rb"], 6: ["tb"], 7: ["lb"], 8: ["bl"], 9: ["bt"], 10: ["tr", "bl"], 11: ["br"], 12: ["rl"], 13: ["rt"], 14: ["tl"]}


def contours(img, thr=127.5):
    """Marching squares: các vòng kín quanh vùng có mực."""
    f = np.pad(np.asarray(img, float), 1)
    a = f > thr
    c = a[:-1, :-1] * 1 + a[:-1, 1:] * 2 + a[1:, 1:] * 4 + a[1:, :-1] * 8
    ys, xs = np.nonzero((c > 0) & (c < 15))
    nxt = {}

    def cross(p, q):
        v, w = f[p[1], p[0]], f[q[1], q[0]]
        k = (thr - v) / (w - v)
        return (p[0] + (q[0] - p[0]) * k - 1, p[1] + (q[1] - p[1]) * k - 1)

    for x, y in zip(xs, ys):
        tl, tr, br, bl = (x, y), (x + 1, y), (x + 1, y + 1), (x, y + 1)
        side = {"t": (tl, tr), "r": (tr, br), "b": (bl, br), "l": (tl, bl)}
        for a_, b_ in CELL[int(c[y, x])]:
            nxt[side[a_]] = side[b_]
    out = []
    while nxt:
        k = next(iter(nxt))
        ring = []
        while k in nxt:
            ring.append(cross(*k))
            k = nxt.pop(k)
        if len(ring) > 5:
            out.append(np.array(ring))
    return out


def simplify(P, eps):
    """Ramer-Douglas-Peucker cho vòng kín."""
    n = len(P)
    keep = np.zeros(n, bool)
    far = int(np.argmax(np.hypot(*(P - P[0]).T)))
    keep[[0, far]] = True
    stack = [(0, far), (far, n)]
    Q = np.vstack([P, P[:1]])
    while stack:
        a, b = stack.pop()
        if b - a < 2:
            continue
        d = Q[b] - Q[a]
        m = Q[a + 1 : b] - Q[a]
        e = abs(d[0] * m[:, 1] - d[1] * m[:, 0]) / (np.hypot(*d) + 1e-9)
        i = int(np.argmax(e))
        if e[i] > eps:
            i += a + 1
            keep[i] = True
            stack += [(a, i), (i, b)]
    return P[keep]


def area(P):
    return 0.5 * float(np.sum(P[:, 0] * np.roll(P[:, 1], -1) - np.roll(P[:, 0], -1) * P[:, 1]))


def stroke(size, jobs, scale=4, eps=0.45, minarea=9, blur=1.1):
    im = Image.new("L", (int(size[0] * scale), int(size[1] * scale)))
    d = ImageDraw.Draw(im)
    for j in jobs:
        lay(d, scale=scale, **j)
    im = im.filter(ImageFilter.GaussianBlur(blur * scale / 3))
    rings = [simplify(c, eps * scale / 2) for c in contours(im)]
    return [r / scale for r in rings if len(r) > 2 and abs(area(r)) / scale**2 > minarea]


# ── Ghi đường vector ─────────────────────────────────────────────────────────


def nums(values):
    return " ".join(str(int(v)) for v in values).replace(" -", "-")


def grid(P, k):
    """Làm tròn về lưới chẵn, bỏ điểm trùng."""
    q = np.rint(np.asarray(P) * k / 2).astype(int) * 2
    return q[np.any(q != np.roll(q, 1, 0), axis=1)]


def smooth_path(rings, k):
    """Bezier bậc hai qua trung điểm các cạnh. Lưới chẵn nên trung điểm luôn
    nguyên và lệnh `t` suy ra đúng điểm điều khiển kế tiếp: chỉ ghi một điểm mỗi đỉnh."""
    out = []
    for r in rings:
        P = grid(r, k)
        if len(P) < 3:
            continue
        M = (P + np.roll(P, -1, 0)) // 2
        step = M[1:] - M[:-1]
        out.append(f"M{nums(M[-1])}q{nums([*(P[0] - M[-1]), *(M[0] - M[-1])])}t" + nums(step.ravel()) + "z")
    return "".join(out)


def line_path(polys, k):
    out = []
    for r in polys:
        P = grid(r, k)
        if len(P) > 2:
            out.append(f"M{nums(P[0])}l{nums((P[1:] - P[:-1]).ravel())}z")
    return "".join(out)


def svg(size, body, k, origin=(0, 0)):
    x, y, w, h = (round(v * k) for v in (*origin, *size))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" width="{round(size[0])}" height="{round(size[1])}">{body}</svg>'


# ── Nét cho giao diện ────────────────────────────────────────────────────────

UI = {}


def ui(name, w, h, points, hw, seed, **k):
    UI[name] = ((w, h), stroke((w, h), [dict(spine=spline(points), hw=hw, seed=seed, **k)]))


ui("btn", 320, 84, [(16, 46), (90, 38), (200, 46), (312, 34)], 30, 3, N=32, fout=0.14, dry=0.75, dry_from=0.84, pr=pressure((0, 0.8), (0.1, 1), (0.5, 0.93), (0.8, 1), (1, 0.62)))
ui("btn2", 240, 80, [(14, 36), (80, 44), (150, 36), (232, 44)], 28, 11, N=30, fin=0.06, fout=0.17, dry=0.7, dry_from=0.82, pr=pressure((0, 0.85), (0.15, 1), (0.55, 0.9), (1, 0.7)))
ui("wide", 440, 90, [(16, 58), (110, 40), (270, 52), (430, 24)], 24, 5, N=32, fout=0.34, dry=0.85, dry_from=0.42, pr=pressure((0, 0.8), (0.1, 1), (0.45, 0.75), (0.75, 0.9), (1, 0.35)))
ui("under", 260, 34, [(8, 20), (70, 13), (170, 25), (252, 8)], 7.5, 8, N=14, pr=FLICK, fin=0.04, fout=0.1, dry=0.4, dry_from=0.6)
ui("under2", 260, 36, [(8, 14), (90, 25), (170, 14), (252, 22)], 9, 21, N=14, pr=pressure((0, 0.25), (0.25, 0.55), (0.72, 1), (1, 0.3)), dry=0.6, dry_from=0.6)
ui("under3", 260, 30, [(8, 17), (100, 10), (180, 18), (252, 13)], 8.5, 57, N=14, pr=pressure((0, 0.9), (0.12, 1), (0.5, 0.45), (0.8, 0.62), (1, 0.2)), fout=0.28, dry=0.8, dry_from=0.45)
ui("dab", 160, 60, [(12, 36), (55, 24), (105, 34), (154, 20)], 18, 14, N=22, fin=0.08, fout=0.24, dry=0.65, dry_from=0.6)
ui("dab2", 160, 54, [(10, 22), (60, 32), (105, 20), (154, 30)], 15, 33, N=20, fout=0.35, dry=0.8, dry_from=0.45, pr=pressure((0, 0.8), (0.12, 1), (0.6, 0.7), (1, 0.4)))
ui("line", 660, 54, [(12, 32), (160, 20), (400, 36), (650, 18)], 14, 19, N=22, fin=0.015, fout=0.24, dry=0.9, dry_from=0.5, pr=pressure((0, 0.8), (0.03, 1), (0.3, 0.6), (0.62, 0.95), (1, 0.3)))
# Mảng sơn cho menu, hộp thoại: ruột kín, chỉ mép xơ
UI["panel"] = ((400, 300), stroke((400, 300), [
    dict(spine=spline([(10, 62), (130, 50), (270, 62), (390, 50)]), hw=52, seed=71, N=46, fin=0.02, fout=0.05, dry=0, pr=FAT),
    dict(spine=spline([(392, 148), (270, 156), (130, 142), (8, 152)]), hw=66, seed=72, N=54, fin=0.02, fout=0.05, dry=0, pr=pressure((0, 1), (1, 1))),
    dict(spine=spline([(12, 240), (130, 250), (270, 238), (388, 248)]), hw=52, seed=73, N=46, fin=0.02, fout=0.05, dry=0, pr=FAT),
], scale=2, eps=0.9, minarea=20000))
# Chấm mực cho ảnh đại diện, icon: một nét cuộn tròn kín ruột
UI["blob"] = ((100, 100), stroke((100, 100), [
    dict(spine=[(50 + 22 * math.cos(a), 50 + 20 * math.sin(a)) for a in np.linspace(-2.6, 4.3, 200)], hw=26, seed=61, N=34, fin=0.03, fout=0.1, dry=0, head=0.05, pr=pressure((0, 0.9), (0.3, 1), (0.8, 0.97), (1, 0.8))),
], eps=0.6, minarea=2000))
# Tấm sơn cao tuỳ ý: mép trên, thân lặp dọc, mép dưới. Nét vẽ tràn khỏi khung
# ở chỗ nối nên ghép lại thành một mảng liền.
SIDE = dict(N=46, fin=0.012, fout=0.03, dry=0, pr=pressure((0, 1), (1, 1)))
UI["sheet-top"] = ((720, 40), stroke((720, 40), [dict(spine=spline([(12, 46), (190, 40), (420, 47), (708, 38)]), hw=34, seed=81, **SIDE)], scale=3, eps=0.8, minarea=4000))
UI["sheet-mid"] = ((720, 180), stroke((720, 180), [
    dict(spine=spline([(6, 8), (240, 2), (480, 10), (712, 4)]), hw=40, seed=82, **SIDE),
    dict(spine=spline([(714, 62), (480, 68), (240, 60), (9, 66)]), hw=40, seed=83, **SIDE),
    dict(spine=spline([(8, 122), (240, 128), (480, 120), (710, 126)]), hw=40, seed=84, **SIDE),
    dict(spine=spline([(713, 180), (480, 186), (240, 178), (7, 184)]), hw=40, seed=85, **SIDE),
], scale=2, eps=0.9, minarea=20000))
UI["sheet-end"] = ((720, 40), stroke((720, 40), [dict(spine=spline([(709, -4), (500, 3), (230, -5), (10, 2)]), hw=33, seed=86, **SIDE)], scale=3, eps=0.8, minarea=4000))

BODY = pressure((0, 0.82), (0.14, 1), (0.5, 0.88), (0.8, 0.98), (1, 0.66))


def photo(jobs, size=(600, 400)):
    base = dict(N=70, fin=0.06, fout=0.2, dry=0.7, dry_from=0.74, wob=0.02, head=0.09, pr=BODY)
    return stroke(size, [dict(spine=spline(p), hw=hw, seed=sd, **{**base, **k}) for p, hw, sd, k in jobs], scale=2, eps=1.3, minarea=30)


PHOTOS = [
    [([(60, 170), (190, 122), (390, 168), (592, 112)], 112, 5, {}), ([(566, 262), (400, 292), (210, 262), (34, 296)], 100, 6, dict(N=60, fout=0.16))],
    [([(30, 150), (190, 190), (400, 130), (586, 170)], 104, 12, {}), ([(570, 268), (400, 300), (200, 262), (44, 300)], 88, 13, dict(N=50))],
    [([(84, 232), (200, 182), (390, 186), (590, 232)], 172, 44, dict(pr=pressure((0, 0.72), (0.2, 1), (0.6, 0.95), (1, 0.55)), N=80))],
    [([(40, 120), (260, 92), (420, 120), (560, 96)], 78, 91, dict(N=44)), ([(572, 204), (380, 224), (190, 196), (22, 222)], 80, 92, dict(N=44)), ([(70, 318), (240, 296), (400, 318), (570, 286)], 66, 93, dict(N=40, fout=0.3))],
]
# Ảnh bìa đầu bài: khung 16:9 lớn, chỉ ăn vào mép một chút để không mất chữ trên ảnh
COVER = [
    ([(16, 78), (330, 62), (640, 82), (948, 64)], 72, 101, dict(N=54, fin=0.02, fout=0.08, dry=0.5, dry_from=0.9)),
    ([(952, 205), (640, 216), (330, 200), (10, 212)], 92, 102, dict(N=64, fin=0.02, fout=0.05, dry=0)),
    ([(8, 330), (330, 318), (640, 336), (950, 322)], 92, 103, dict(N=64, fin=0.02, fout=0.07, dry=0.4, dry_from=0.92)),
    ([(944, 462), (640, 474), (330, 456), (18, 470)], 72, 104, dict(N=54, fin=0.02, fout=0.08, dry=0.5, dry_from=0.9)),
]

# ── Biểu tượng công cụ ───────────────────────────────────────────────────────
# Toạ độ thế giới: u sang phải, v lên trên, mặt trước ở w = front.

# Phải khớp với scene/models.ts
AZIMUTH, ELEVATION, YAW = math.pi / 4, math.pi / 6, 0.38
SHADE = dict(side=0.66, top=0.84)
TOP_EDGE = 0.62
PX = 110
COLOR = dict(git="#f05033", docker="#1488dc", container="#5bbcf5", sonar="#17a567", argo="#f27a42", helmet="#a9cfe8", k8s="#326ce5", grafana="#f46800", gold="#fbc02d", ink="#24272e", stand="#6f7681", white="#ffffff", ansible="#d7263d", loop="#12a594", accent="#1d4ed8", floor="#5b83f0")


def tone(c, k, lift=0):
    return "#" + "".join(f"{round(int(c[i:i + 2], 16) * k + 255 * lift):02x}" for i in (1, 3, 5))


# Vân lông bút: cùng màu, sáng hơn thân
for _n in ("git", "docker", "sonar", "argo", "k8s", "grafana", "ansible", "loop", "accent"):
    COLOR[_n + "Hair"] = tone(COLOR[_n], 0.72, 0.28)


def part(jobs, color, depth=0.5, front=None, eps=0.5, **extra):
    ox, oy = 2.0, 3.0
    J = []
    for p, hw, sd, *k in jobs:
        base = dict(N=max(10, int(hw * 44)), fout=0.1, fin=0.06, dry=0.5, dry_from=0.8, wob=0.03, head=0.12)
        J.append(dict(spine=spline([((u + ox) * PX, (oy - v) * PX) for u, v in p]), hw=hw * PX, seed=sd, **{**base, **(k[0] if k else {})}))
    R = stroke((4 * PX, 3.3 * PX), J, scale=2, eps=eps * 2.2, minarea=22, blur=1.3)
    return dict(rings=[np.c_[r[:, 0] / PX - ox, oy - r[:, 1] / PX] for r in R], tone=color, depth=depth, front=depth / 2 if front is None else front, **extra)


def decal(jobs, color, on, layer=1, **extra):
    """Chi tiết nổi trên mặt trước `on`."""
    return part(jobs, color, 0.06, on + 0.06 * layer, eps=0.35, decal=True, **extra)


def hair(jobs, on, color):
    """Vân lông bút chạy theo đúng nét đã quét."""
    texture = [(p, hw * 0.9, sd + 500, {**(k[0] if k else {}), **dict(N=max(12, int(hw * 46)), ink=0.95, dry=1.0, dry_from=-1.2, fout=0.25, fin=0.1)}) for p, hw, sd, *k in jobs]
    return part(texture, color + "Hair", 0.06, on + 0.06, eps=0.45, decal=True)


def dot(u, v, r, seed, sx=1.12):
    g = np.random.default_rng(seed)
    a = np.linspace(0, 2 * np.pi, 15)[:-1]
    q = r * (1 + g.uniform(-0.09, 0.09, 14))
    return np.c_[u + sx * q * np.cos(a), v + q * np.sin(a)][::-1]


def dots(rings, color, on, layer=1):
    return dict(rings=rings, tone=color, depth=0.06, front=on + 0.06 * layer, decal=True)


def arc(cx, cy, r, a0, a1, n=9):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / (n - 1))), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / (n - 1)))) for i in range(n)]


def roll(cx, cy, r, seed, start=150):
    """Một nét cuộn tròn liền tay, đuôi vuốt ra ngoài."""
    P = []
    for i in range(26):
        t = i / 25
        a = math.radians(start - t * 425)
        q = r * (0.5 + 0.1 * max(0, t - 0.8) / 0.2)
        P.append((cx + q * math.cos(a), cy + q * math.sin(a)))
    return [(P, r * 0.52, seed, dict(pr=pressure((0, 0.8), (0.1, 1), (0.8, 1), (1, 0.62)), fout=0.1, fin=0.02, dry_from=0.86, head=0.03, N=34))]


def loop(a0, a1, n=17):
    """Một đoạn của vòng vô cực."""
    out = []
    for i in range(n):
        a = a0 + (a1 - a0) * i / (n - 1)
        k = 1.3 / (1 + math.sin(a) ** 2)
        out.append((k * math.cos(a), 1.25 + 1.75 * k * math.sin(a) * math.cos(a)))
    return out


def icons():
    I = {}
    c = s = math.sqrt(0.5)
    g = []
    for i, (o, a, b) in enumerate(((0.6, -0.88, 0.9), (0, -0.93, 1.0), (-0.6, -0.9, 0.88))):
        q = lambda t, w=0: (t * c - (o + w) * s, 1.3 + t * s + (o + w) * c)
        path = [q(a), q((a + b) / 2, 0.05 * (i - 1)), q(b)] if i % 2 else [q(b), q((a + b) / 2, 0.04), q(a)]
        g.append((path, 0.38, 20 + i, dict(pr=pressure((0, 0.92), (0.1, 1), (0.6, 0.97), (1, 0.9)), fout=0.07, fin=0.03, head=0.03)))
    I["git"] = [
        part(g, "git", 0.3),
        hair(g, 0.15, "git"),
        decal([([(-0.6, 2.02), (-0.36, 1.86), (-0.04, 1.66)], 0.1, 1), ([(-0.05, 1.72), (-0.1, 1.25), (-0.03, 0.72)], 0.1, 2), ([(-0.03, 1.66), (0.24, 1.52), (0.5, 1.2)], 0.1, 3)], "white", 0.15, 2),
        dots([dot(-0.05, 1.7, 0.2, 4), dot(-0.04, 0.74, 0.2, 5), dot(0.5, 1.2, 0.2, 6)], "white", 0.15, 2.5),
    ]

    hull = [([(-1.36, 0.98), (-1.0, 0.52), (-0.2, 0.4), (0.6, 0.52), (1.08, 0.98), (1.46, 1.56)], 0.46, 31, dict(pr=pressure((0, 0.45), (0.2, 0.95), (0.5, 1), (0.75, 0.6), (1, 0.12)), fout=0.05))]
    fin = [([(1.0, 1.02), (1.3, 1.18), (1.74, 1.1)], 0.15, 32, dict(pr=FLICK))]
    I["docker"] = [part(hull + fin, "docker", 0.42)]
    k = 0
    for row, cols in enumerate(((0, 1, 2, 3), (1, 2, 3), (3,))):
        for col in cols:
            x, y = -1.02 + col * 0.46, 1.12 + row * 0.4
            k += 1
            I["docker"].append(part([([(x - 0.15, y - 0.03), (x + 0.02, y + 0.03), (x + 0.19, y)], 0.165, 40 + k, dict(fout=0.16, N=9, pr=pressure((0, 0.9), (0.3, 1), (1, 0.7))))], "container", 0.3))
    I["docker"] += [hair(hull, 0.21, "docker"), dots([dot(-0.86, 0.66, 0.09, 7)], "white", 0.21, 2)]

    shield = [([(-0.03, 2.42), (0.03, 1.7), (-0.03, 0.9), (0.05, 0.0)], 0.98, 51, dict(pr=pressure((0, 0.86), (0.12, 1), (0.42, 0.97), (0.68, 0.72), (0.88, 0.34), (1, 0.04)), fout=0.03, fin=0.05, N=44, head=0.04, dry_from=0.9))]
    tick = [([(-0.6, 1.5), (-0.38, 1.22), (-0.12, 0.94), (0.16, 1.36), (0.8, 2.1)], 0.16, 54, dict(pr=pressure((0, 0.7), (0.3, 1), (0.5, 1), (1, 0.2)), fout=0.14))]
    I["sonarqube"] = [part(shield, "sonar", 0.34), hair(shield, 0.17, "sonar"), decal(tick, "white", 0.17, 2)]

    head = [([(-0.56, 1.6), (0, 1.72), (0.6, 1.6)], 0.52, 66, dict(pr=FAT, fout=0.06)), ([(0.62, 1.2), (0, 1.12), (-0.6, 1.2)], 0.42, 67, dict(pr=FAT, fout=0.06))]
    legs = [([(-0.48, 1.1), (-0.6, 0.6), (-0.95, 0.1)], 0.2, 62, dict(pr=TAPER)), ([(-0.18, 1.1), (-0.14, 0.5), (-0.36, -0.02)], 0.19, 63, dict(pr=TAPER)), ([(0.18, 1.1), (0.14, 0.5), (0.34, 0.0)], 0.19, 64, dict(pr=TAPER)), ([(0.5, 1.1), (0.62, 0.6), (1.0, 0.16)], 0.2, 65, dict(pr=TAPER))]
    I["argocd"] = [
        part([(arc(0, 1.5, 1.1, 212, -34, 13), 0.13, 61, dict(pr=pressure((0, 0.3), (0.2, 1), (0.6, 0.7), (1, 0.15)), fout=0.12))], "helmet", 0.2, -0.05),
        part(legs, "argo", 0.26),
        part(head, "argo", 0.4, 0.24),
        hair(head, 0.24, "argo"),
        dots([dot(-0.32, 1.5, 0.27, 68), dot(0.34, 1.5, 0.27, 69)], "white", 0.24, 2),
        dots([dot(-0.26, 1.46, 0.12, 70), dot(0.4, 1.46, 0.12, 71)], "ink", 0.24, 3),
    ]

    wheel = roll(0, 1.3, 1.2, 72)
    spokes = [([(0, 1.3), (0.5 * math.cos(a), 1.3 + 0.5 * math.sin(a)), (0.9 * math.cos(a), 1.3 + 0.9 * math.sin(a))], 0.085, 76 + i, dict(pr=pressure((0, 0.6), (0.5, 0.75), (0.85, 1), (1, 0.7)))) for i, a in enumerate(math.pi / 2 + 2 * math.pi * j / 7 for j in range(7))]
    ring = (arc(0, 1.3, 0.58, 100, 445, 17), 0.085, 75, dict(fout=0.03, pr=pressure((0, 0.6), (0.3, 1), (0.8, 0.7), (1, 0.4))))
    I["kubernetes"] = [part(wheel, "k8s", 0.32), hair(wheel, 0.16, "k8s"), decal([ring, *spokes], "white", 0.16, 2)]

    frame = [([(-1.1, 2.24), (0, 2.33), (1.12, 2.22), (1.28, 1.98), (1.26, 1.3), (1.24, 0.72), (1.08, 0.54), (0, 0.5), (-1.1, 0.55), (-1.27, 0.76), (-1.25, 1.4), (-1.27, 2.0), (-1.16, 2.2), (-0.8, 2.3)], 0.15, 96, dict(fout=0.03, fin=0.01, N=14, head=0.02, dry_from=0.9, pr=pressure((0, 0.7), (0.1, 1), (0.35, 0.8), (0.6, 1.05), (0.85, 0.8), (1, 0.4))))]
    flat = dict(fout=0.03, fin=0.02)
    I["grafana"] = [
        part([([(-0.6, 0.08), (0, 0.03), (0.7, 0.12)], 0.1, 91, dict(pr=FLICK)), ([(0.02, 0.5), (0, 0.3), (0.02, 0.1)], 0.13, 92)], "stand", 0.2),
        part([([(-1.14, 1.95), (0, 2.0), (1.18, 1.94)], 0.34, 93, flat), ([(1.18, 1.42), (0, 1.4), (-1.14, 1.43)], 0.34, 94, flat), ([(-1.14, 0.88), (0, 0.86), (1.18, 0.9)], 0.32, 95, flat)], "ink", 0.16),
        part(frame, "grafana", 0.3),
        hair(frame, 0.15, "grafana"),
        decal([([(-0.75, 0.78), (-0.77, 1.1), (-0.73, 1.4)], 0.16, 101), ([(0.25, 0.78), (0.23, 1.2), (0.27, 1.55)], 0.16, 103)], "gold", 0.08, 2, grow=True),
        decal([([(-0.26, 0.78), (-0.24, 1.3), (-0.27, 1.78)], 0.16, 102), ([(0.74, 0.78), (0.76, 1.5), (0.73, 2.06)], 0.16, 104)], "grafana", 0.08, 2, grow=True),
    ]

    disc = roll(0, 1.3, 1.2, 111, 120)
    letter = [([(-0.56, 0.62), (-0.24, 1.36), (0.04, 2.08)], 0.12, 114, dict(pr=pressure((0, 0.5), (0.4, 1), (1, 0.7)))), ([(0.0, 2.1), (0.28, 1.4), (0.66, 0.6)], 0.14, 115, dict(pr=pressure((0, 0.7), (0.5, 1), (1, 0.35)))), ([(-0.26, 1.34), (0.1, 1.08), (0.52, 0.72)], 0.1, 116)]
    I["ansible"] = [part(disc, "ansible", 0.32), hair(disc, 0.16, "ansible"), decal(letter, "white", 0.16, 2)]

    swell = pressure((0, 0.45), (0.25, 1.1), (0.6, 0.72), (1, 0.3))
    left = [(loop(math.pi * 1.55, math.pi * 0.45), 0.22, 121, dict(pr=swell, fout=0.05))]
    right = [(loop(-math.pi * 0.56, math.pi * 0.6), 0.22, 122, dict(pr=swell, fout=0.1))]
    I["devops"] = [part(left, "loop", 0.3), hair(left, 0.15, "loop"), part(right, "accent", 0.3), hair(right, 0.15, "accent")]
    return I


# Giọt mực mang bản release đi giữa các trạm
def drop():
    return [part(roll(0, 0.4, 0.42, 131), "accent", 0.16)]


# ── Nền: vệt loang và đường nối ──────────────────────────────────────────────


def ground(jobs, span, px, eps):
    """Nét vẽ trên mặt sàn, toạ độ (x, z)."""
    ox, oz = span[0] / 2, span[1] / 2
    J = [dict(spine=spline([((x + ox) * px, (z + oz) * px) for x, z in p], 400), hw=hw * px, seed=sd, **k) for p, hw, sd, k in jobs]
    R = stroke((span[0] * px, span[1] * px), J, scale=1.5, eps=eps * 2, minarea=25)
    return [r / px - (ox, oz) for r in R]


def puddle(seed, length=1.75, hw=1.0, bend=0.35):
    r = math.sqrt(0.5)
    q = lambda a, c: (a * r + c * r, -a * r + c * r)
    spine = [q(-length, 0.25), q(-length * 0.3, -bend * 0.4), q(length * 0.35, bend * 0.5), q(length * 1.1, -0.1)]
    return ground([(spine, hw, seed, dict(N=30, fin=0.07, fout=0.26, dry=0.8, pr=FAT, head=0.1))], (7, 7), 60, 0.7)


STATIONS = [("git", (-5.2, 2.9), 131), ("docker", (0, 2.9), 142), ("sonarqube", (5.2, 2.9), 150), ("argocd", (5.2, -2.9), 125), ("kubernetes", (0, -2.9), 128), ("grafana", (-5.2, -2.9), 131)]
ROUTE = [(-7.0, 3.6), (-5.0, 2.5), (-2.4, 3.4), (0, 2.7), (2.6, 3.3), (5.0, 3.0), (6.4, 0.6), (5.1, -2.6), (2.7, -3.3), (0, -2.6), (-2.6, -3.3), (-5, -2.7), (-7.6, -3.9)]
TOOL_ORDER = ["ansible", "argocd", "devops", "docker", "kubernetes", "grafana", "sonarqube", "git"]
LIFT = 0.12  # biểu tượng đứng cách sàn

# ── Chiếu sang SVG ───────────────────────────────────────────────────────────


def project(x, y, z):
    return ((x - z) * math.cos(AZIMUTH), (x + z) * math.sin(AZIMUTH) * math.sin(ELEVATION) - y * math.cos(ELEVATION))


def place(at, u, v, w):
    return project(at[0] + u * math.cos(YAW) + w * math.sin(YAW), LIFT + v, at[1] - u * math.sin(YAW) + w * math.cos(YAW))


def ccw(rings):
    """Vòng ngoài ngược chiều kim đồng hồ, lỗ thuận chiều (v hướng lên)."""
    if not rings:
        return rings
    big = max(rings, key=lambda r: abs(area(r)))
    return rings if area(big) > 0 else [r[::-1] for r in rings]


def draw_part(b, at, k, eps):
    c = COLOR[b["tone"]]
    front, back = b["front"], b["front"] - b["depth"]
    rings = [simplify(r, eps) for r in ccw(b["rings"])]
    rings = [r for r in rings if len(r) > 2]
    vu, vv = math.sin(AZIMUTH - YAW) * math.cos(ELEVATION), math.sin(ELEVATION)
    faces = dict(side=[], top=[])
    for r in rings:
        last = None
        for i in range(len(r)):
            a, q = r[i], r[(i + 1) % len(r)]
            nu, nv = q[1] - a[1], a[0] - q[0]
            if nu * vu + nv * vv <= 0:
                last = None
                continue
            face = "top" if nv / math.hypot(nu, nv) > TOP_EDGE else "side"
            if last and last[0] == face:
                last[1].append(q)
            else:
                last = (face, [a, q])
                faces[face].append(last[1])
    out = ""
    for face in ("side", "top"):
        if face == "side" and b["depth"] <= 0.1:
            continue
        bands = []
        for P in faces[face]:
            W = np.array([place(at, *p, front) for p in P] + [place(at, *p, back) for p in P][::-1])
            bands.append(W if area(W) > 0 else W[::-1])
        d = line_path(bands, k)
        if d:
            out += f'<path fill="{tone(c, 0.9 if c == "#ffffff" else SHADE[face])}" d="{d}"/>'
    F = [np.array([place(at, *p, front) for p in r]) for r in rings]
    return out + f'<path fill="{c}" d="{smooth_path(F, k)}"/>'


def draw_ground(rings, at, k, opacity, color="floor", eps=0.01):
    F = [np.array([project(at[0] + x, 0, at[1] + z) for x, z in simplify(r, eps)]) for r in rings]
    return f'<path fill="{COLOR[color]}" fill-opacity="{opacity}" d="{smooth_path(F, k)}"/>'


def flat_icon(parts, k=54):
    body = "".join(f'<path fill="{COLOR[b["tone"]]}" d="{smooth_path([np.c_[r[:, 0], -r[:, 1]] for r in ccw(b["rings"])], k)}"/>' for b in parts)
    return svg((3.6, 2.9), body, k, (-1.7, -2.75))


# ── three.js ─────────────────────────────────────────────────────────────────


def inside(p, ring):
    x, y = p
    hit = False
    for (x0, y0), (x1, y1) in zip(ring, np.roll(ring, -1, 0)):
        if (y0 > y) != (y1 > y) and x < (x1 - x0) * (y - y0) / (y1 - y0) + x0:
            hit = not hit
    return hit


def shapes(rings, eps):
    """Gom mỗi vòng ngoài với các lỗ của nó; toạ độ là hiệu số, đơn vị 1/100."""
    R = [r for r in (grid(simplify(r, eps), 100) // 2 * 2 for r in ccw(rings)) if len(r) > 2 and abs(area(r)) > 12]
    outer = [r for r in R if area(r) > 0]
    groups = [[r] for r in outer]
    for h in (r for r in R if area(r) < 0):
        owners = [i for i, o in enumerate(outer) if inside(h[0] + 0.01, o)]
        if owners:
            groups[min(owners, key=lambda i: area(outer[i]))].append(h)
    pack = lambda r: [int(v) for v in np.vstack([r[:1], np.diff(r, axis=0)]).ravel()]
    return [[pack(r) for r in g] for g in groups]


def model(parts, eps=0.011):
    keep = ("tone", "front", "depth", "decal", "grow")
    return [{**{k: (round(b[k], 3) if isinstance(b[k], float) else b[k]) for k in keep if k in b}, "shapes": shapes(b["rings"], eps * (1.5 if b["tone"].endswith("Hair") else 1))} for b in parts]


# ── Nút liên hệ ──────────────────────────────────────────────────────────────
# Mỗi kênh là một giọt mực màu thương hiệu, biểu tượng trắng vẽ đè lên. Vệt 120x100, biểu tượng 100x100.

CONTACT = dict(facebook="#1469e0", zalo="#0068ff", email="#d7263d", linkedin="#0a66c2", telegram="#1c86bd")
DAUB = dict(N=18, fin=0.04, fout=0.08, dry=0.35, dry_from=0.8, wob=0.04, head=0.1, pr=pressure((0, 0.86), (0.2, 1), (0.6, 0.92), (1, 0.74)))


def daub(jobs, size=(100, 100), **k):
    return stroke(size, [dict(spine=spline(p), hw=hw, seed=sd, **{**DAUB, **(o[0] if o else {})}) for p, hw, sd, *o in jobs], eps=0.55, minarea=6, **k)


def swipe(points, hw, seed, **k):
    """Một cú quệt ngắn, bản rộng: đầu bút tròn, đuôi xơ."""
    return (points, hw, seed, {**dict(N=40, fin=0.06, fout=0.24, dry=0.8, dry_from=0.72, head=0.16, wob=0.03, pr=pressure((0, 0.78), (0.2, 1), (0.6, 0.95), (1, 0.66))), **k})


def lemniscate(cx, cy, a, b, n=90, start=0.0):
    t = np.linspace(start, start + 2 * np.pi, n)
    d = 1 + np.sin(t) ** 2
    return [(cx + a * math.cos(x) / k, cy + b * math.sin(x) * math.cos(x) / k) for x, k in zip(t, d)]


LOOP = lemniscate(50, 30, 40, 44, start=0.9)


def contact():
    even = pressure((0, 0.8), (0.12, 1), (0.5, 0.84), (0.8, 1), (1, 0.7))
    glyphs = dict(
        facebook=[([(66, 24), (54, 22), (47, 32), (47, 50), (46, 80)], 7.6, 311), ([(33, 48), (48, 47), (65, 45)], 6.2, 312)],
        zalo=[([(28, 33), (48, 29), (71, 31)], 7, 321), ([(69, 33), (52, 51), (31, 70)], 6.6, 322), ([(30, 71), (50, 73), (74, 68)], 7, 323)],
        email=[([(23, 35), (24, 52), (23, 69)], 4.8, 331), ([(22, 34), (50, 31), (78, 34)], 4.8, 332), ([(77, 34), (78, 52), (76, 69)], 4.8, 333), ([(23, 69), (50, 71), (77, 68)], 4.8, 334), ([(24, 37), (38, 49), (50, 56), (62, 48), (76, 36)], 4.6, 335)],
        linkedin=[([(31, 45), (32, 58), (31, 74)], 6.2, 341), ([(47, 45), (48, 58), (47, 74)], 6.2, 342), ([(48, 54), (56, 45), (68, 48), (70, 60), (69, 74)], 6, 343)],
        telegram=[([(77, 27), (50, 38), (23, 50)], 5, 351), ([(76, 28), (71, 52), (65, 74)], 5, 352), ([(23, 50), (34, 54), (42, 58)], 5, 353), ([(65, 74), (54, 66), (44, 59)], 5, 354), ([(75, 29), (58, 44), (43, 58), (43, 74)], 4.4, 355)],
    )
    shapes = dict(
        bubble=daub([swipe([(14, 44), (42, 39), (76, 45), (110, 38)], 35, 306, fout=0.2), ([(46, 66), (36, 82), (17, 96)], 13, 302, dict(pr=TAPER, fout=0.08, dry=0))], (120, 100)),
        loop=daub([(LOOP, 5.6, 303, dict(N=16, fin=0.01, fout=0.03, head=0.02, dry=0.2, dry_from=0.9, pr=even))], (100, 60)),
        trail=daub([([(20, 388), (25, 280), (15, 150), (21, 10)], 9, 306, dict(N=16, pr=pressure((0, 1), (0.3, 0.7), (0.65, 1), (1, 0.3)), fout=0.2, dry=0.8, dry_from=0.6))], (40, 400)),
        close=daub([([(26, 27), (48, 50), (75, 73)], 6.4, 304), ([(74, 25), (52, 48), (27, 76)], 6.4, 305)]),
    )
    drops = dict(
        facebook=swipe([(14, 54), (44, 48), (72, 54), (106, 44)], 37, 366, dry_from=0.86),
        zalo=swipe([(16, 44), (46, 52), (74, 46), (108, 54)], 35, 372, fout=0.3),
        email=swipe([(106, 46), (76, 54), (44, 47), (14, 55)], 37, 368, fout=0.16, dry_from=0.86),
        linkedin=swipe([(15, 57), (46, 53), (76, 48), (106, 42)], 36, 364, fout=0.18),
        telegram=swipe([(16, 47), (44, 46), (76, 54), (108, 50)], 35, 385, fout=0.3),
    )
    out = {n: smooth_path(r, 4) for n, r in shapes.items()}
    # Đường tâm để mực chạy dọc theo vòng lặp
    out["loopSpine"] = "M" + "L".join(f"{x * 4:.0f} {y * 4:.0f}" for x, y in LOOP[::3] + LOOP[-1:])
    # Ba giọt mực "đang gõ", cùng hệ toạ độ với vòng lặp
    out["dots"] = [smooth_path([dot(x, 30, r, sd, 1.08)], 4) for x, r, sd in ((20, 9.6, 391), (50, 10.4, 392), (80, 9.2, 395))]
    out["channels"] = {}
    for n, jobs in glyphs.items():
        g = daub(jobs)
        if n == "linkedin":
            g.append(np.c_[31 + 6.6 * np.cos(np.linspace(0, 2 * np.pi, 13)[:-1]), 30 + 6 * np.sin(np.linspace(0, 2 * np.pi, 13)[:-1])])
        out["channels"][n] = dict(color=CONTACT[n], drop=smooth_path(daub([drops[n]], (120, 100)), 4), mark=smooth_path(g, 4))
    return out


# ── Ghi file ─────────────────────────────────────────────────────────────────


SEAM = {"sheet-top": (0, 2), "sheet-mid": (2, 2), "sheet-end": (2, 0)}


def data_uri(name, fill=None, k=2, shape=None):
    (w, h), R = shape or UI[name]
    # Mép nối của tấm sơn: cắt bớt 2px để hai mảnh chồng kín, không hở đường chỉ
    top, end = SEAM.get(name, (0, 0))
    paint = f" fill='%23{fill}'" if fill else ""
    return f"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 {top * k} {w * k} {(h - top - end) * k}' preserveAspectRatio='none'%3E%3Cpath{paint} d='{smooth_path(R, k)}'/%3E%3C/svg%3E\")"


def write(name, text, to=HOME):
    (to / name).write_text(text, encoding="utf8", newline="\n")


def main():
    for folder in (SHARED, HOME, FAB):
        folder.mkdir(parents=True, exist_ok=True)
    rows = [f"  --stroke-{n}: {data_uri(n)};" for n in UI]
    # Ảnh bìa có chữ: bỏ các khe trắng trong ruột, chỉ giữ mép xơ
    solid = max(photo(COVER, (960, 540)), key=lambda r: abs(area(r)))
    cover = data_uri("photo-cover", k=1, shape=((960, 540), [solid]))
    css = "/* File sinh tự động bởi scripts/brush-art.py, không sửa tay. */\n:root {\n" + "\n".join(rows)
    # Mực tô sẵn màu cho chỗ chỉ dùng được background: chữ trong dòng và ô nhập
    light = dict(title=("under2", "a9c0ff"), focus=("under3", "1c1c1a"), code=("btn2", "e8e9e4"), line=("line", "6385ea"), active=("line", "1d4ed8"), error=("line", "b91c1c"))
    dark = dict(title="2347a8", focus="f4f4f0", code="2b2c2a", line="3f63c4", active="4d82ff", error="f87171")
    inks = lambda paint: "\n".join(f"  --ink-{n}: {data_uri(light[n][0], c)};" for n, c in paint)
    css += f"\n{inks((n, c) for n, (_, c) in light.items())}\n}}\n.dark {{\n{inks(dark.items())}\n}}\n"
    # Ảnh bìa là nội dung chính của bài viết, phải hiện sớm: hình cắt nhúng thẳng vào
    # quy tắc, không qua file riêng hay biến CSS (đều làm ảnh hiện trễ)
    rule = ".brush-photo.brush-photo-cover"
    css += f"{rule}::before,\n{rule} > * {{\n  -webkit-mask-image: {cover};\n  mask-image: {cover};\n}}\n"
    write("strokes.css", css, SHARED)
    for i, jobs in enumerate(PHOTOS):
        write(f"photo-{i}.svg", svg((600, 400), f'<path d="{smooth_path(photo(jobs), 1)}"/>', 1).replace("<svg ", '<svg preserveAspectRatio="none" '), SHARED)

    I = icons()
    route = ground([(ROUTE, 0.62, 5, dict(N=26, fin=0.01, fout=0.07, dry=0.75, dry_from=0.35, pr=pressure((0, 0.7), (0.04, 1), (0.2, 0.6), (0.4, 0.95), (0.6, 0.55), (0.8, 0.9), (1, 0.12)), head=0.02))], (20, 14), 44, 0.7)
    pools = {n: puddle(sd) for n, _, sd in STATIONS}
    for i, n in enumerate(TOOL_ORDER):
        pools.setdefault("tile-" + n, puddle(201 + i * 3, 1.45 + 0.1 * (i % 3), 0.8 + 0.08 * (i % 2), 0.5))

    K = 104
    body = draw_ground(route, (0, 0), K, 0.34, "accent", 0.016) + "".join(draw_ground(pools[n], at, K, 0.3, eps=0.016) for n, at, _ in STATIONS)
    for n, at, _ in sorted(STATIONS, key=lambda s: sum(s[1])):
        body += "".join(draw_part(b, at, K, 0.014 if b["tone"].endswith("Hair") else 0.009) for b in I[n])
    write("pipeline.svg", svg((15.4, 9.2), body, K, (-7.7, -5.5)))
    for n in TOOL_ORDER:
        body = draw_ground(pools["tile-" + n], (0, 0), 64, 0.3, eps=0.014) + "".join(draw_part(b, (0, 0), 64, 0.014 if b["tone"].endswith("Hair") else 0.01) for b in I[n])
        write(f"tool-{n}.svg", svg((4.7, 3.7), body, 64, (-2.35, -2.75)))
        write(f"flat-{n}.svg", flat_icon([{**b, "rings": [simplify(r, 0.014) for r in b["rings"]]} for b in I[n]]))

    flat = lambda rings: shapes([np.c_[r[:, 0], -r[:, 1]] for r in rings], 0.016)
    data = dict(colors=COLOR, tools={n: model(I[n]) for n in TOOL_ORDER}, drop=model(drop()), route=flat(route), pools={n: flat(p) for n, p in pools.items()})
    write("models.json", json.dumps(data, separators=(",", ":")) + "\n")
    write("ink.json", json.dumps(contact(), indent=2) + "\n", FAB)


if __name__ == "__main__":
    main()
