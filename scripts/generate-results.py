"""Builds the before/after pairs from a single frame of the hero film.

Both images in a pair come from the same pixels: the graded film frame
is "after"; "before" is that frame with synthetic pigment, redness, texture
and expression lines painted inside a feathered skin mask. Alignment is
therefore exact, which two independent image generations can never be.

Demo content only: the face is generated and the condition is simulated.

Run: python scripts/generate-results.py <frame.png>   (needs numpy, scipy, scikit-image, pillow)
Frame: ffmpeg -i media-src/hero-loop.mp4 -frames:v 1 frame.png
Coordinates below are hand-placed for that frame at 1920x1080.
"""
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_erosion, binary_fill_holes, label
from scipy.ndimage import gaussian_filter as blur
from skimage.color import lab2rgb, rgb2lab

OUT = "public/images/results"
W, H = 1920, 1080
rng = np.random.default_rng(7)

FACE = [(1130, 0), (1400, 0), (1425, 120), (1440, 300), (1385, 400), (1365, 560), (1345, 720), (1290, 850),
        (1160, 960), (1010, 850), (900, 760), (760, 760), (640, 720), (600, 660), (640, 590), (800, 560),
        (880, 400), (900, 300), (960, 200), (1040, 90)]
# x0, y0, x1, y1: brow, eye and lid, nostril, lips
KEEP = [(1020, 70, 1300, 265), (965, 150, 1265, 330), (680, 270, 875, 425), (610, 430, 810, 590)]


def shape(draw):
    img = Image.new("L", (W, H), 0)
    draw(ImageDraw.Draw(img))
    return np.asarray(img, np.float32) / 255


def noise(sigma):
    n = blur(rng.standard_normal((H, W)).astype(np.float32), sigma, mode="wrap")
    return n / n.std()


def smooth(x, lo, hi):
    t = np.clip((x - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def bump(cx, cy, rx, ry, deg=0.0):
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    t = np.deg2rad(deg)
    u, v = (x - cx) * np.cos(t) + (y - cy) * np.sin(t), -(x - cx) * np.sin(t) + (y - cy) * np.cos(t)
    return np.exp(-((u / rx) ** 2 + (v / ry) ** 2))


def grade(lab):
    """Warm the film's grey-green cast toward the site canvas and open the midtones."""
    lab = lab.copy()
    lab[..., 0] += 5 * np.sin(np.pi * np.clip(lab[..., 0], 0, 100) / 100)
    lab[..., 1] += 1.4
    lab[..., 2] += 2.2
    return clean_backdrop(lab)


def clean_backdrop(lab):
    """The source clip's compression leaves faint coloured blocks in the empty backdrop; melt them into one wash."""
    regions, _ = label(blur(lab[..., 0], 5) > 87)
    ids = np.unique(regions[:, 0])
    empty = np.isin(regions, ids[ids > 0])
    empty = binary_erosion(binary_fill_holes(empty), iterations=14, border_value=1)
    weight = blur(empty.astype(np.float32), 9)
    total = blur(empty.astype(np.float32), 70, mode="nearest") + 1e-4
    out = lab.copy()
    for c in range(3):
        wash = blur(lab[..., c] * empty, 70, mode="nearest") / total
        out[..., c] = lab[..., c] * (1 - weight) + wash * weight
    return out


def lines(paths, width):
    """Expression lines: a soft groove with a lit lower lip, so it reads as relief and not as a pencil mark."""
    groove = np.zeros((H, W), np.float32)
    for (x0, y0), (xc, yc), (x1, y1), strength in paths:
        t = np.linspace(0, 1, 90)
        xs = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * xc + t**2 * x1
        ys = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * yc + t**2 * y1 + 0.8 * np.sin(t * 9 + x1)
        for i, (x, y) in enumerate(zip(xs, ys)):
            fade = np.sin(np.pi * min(1, (i + 6) / 96)) ** 0.7
            groove[int(y), int(x)] += strength * fade
    g = blur(groove, width)
    g /= g.max()
    return g, np.roll(g, int(width * 1.8), axis=0)


def save(lab, box, name, size):
    rgb = np.clip(lab2rgb(lab), 0, 1)
    img = Image.fromarray((rgb * 255 + 0.5).astype(np.uint8)).crop(box).resize(size, Image.LANCZOS)
    img.save(f"{OUT}/{name}.jpg", quality=88, optimize=True, progressive=True)


def main(path):
    after = grade(rgb2lab(np.asarray(Image.open(path).convert("RGB"), np.float32) / 255).astype(np.float32))
    skin = blur(shape(lambda d: d.polygon(FACE, fill=255)), 40)
    keep = blur(np.maximum.reduce([shape(lambda d, k=k: d.ellipse(k, fill=255)) for k in KEEP]), 9)
    skin = skin * (1 - keep)

    # shared film grain hides the resampling difference between the two states
    grain = 0.6 * noise(0.8)

    cheek = np.clip(bump(1120, 470, 270, 130, 18) + 0.55 * bump(1340, 220, 110, 160) + 0.35 * bump(1010, 660, 210, 100), 0, 1)
    warp = noise(9) * 0.5 + noise(28) + noise(4) * 0.22
    patches = smooth(warp, 0.1, 1.5) * cheek

    spots = np.zeros((H, W), np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    wob = noise(5) * 0.22 + noise(2.5) * 0.12
    n = 0
    while n < 120:
        x, y = rng.integers(860, 1430), rng.integers(20, 860)
        if rng.random() > cheek[y, x] * 1.1 + 0.05:
            continue
        n += 1
        r = float(np.clip(rng.lognormal(1.3, 0.5), 2.2, 10))
        s = slice(max(0, y - 50), y + 50), slice(max(0, x - 50), x + 50)
        e = rng.uniform(0.7, 1.4)
        d = np.sqrt(((xx[s] - x) / (r * e)) ** 2 + ((yy[s] - y) / (r / e)) ** 2) + wob[s]
        spots[s] = np.maximum(spots[s], (1 - smooth(d, 0.55, 1.35)) * rng.uniform(0.2, 0.85))
    spots = blur(spots, 1.9)

    red = smooth(noise(38), -0.6, 1.6) * np.clip(bump(1080, 500, 260, 150, 10) + 0.5 * bump(760, 690, 90, 60), 0, 1)
    pores = noise(1.5) - noise(3.2) * 0.6

    # the film smooths skin; treated skin still has pores
    after[..., 0] += skin * 0.5 * pores * (0.4 + cheek)

    before = after.copy()
    L = before[..., 0]
    dull = 3.5 + 0.15 * np.clip(L - 60, 0, None)
    before[..., 0] = L - skin * (dull + 6.5 * patches + 15 * spots + 2 * red - 0.65 * pores * (0.4 + cheek))
    before[..., 1] += skin * (2.2 * patches + 4.5 * spots + 7.5 * red)
    before[..., 2] += skin * (4 * patches + 6.5 * spots + 1.5 * red + 1)

    major = [
        ((1200, 302), (1240, 286), (1290, 268), 0.8), ((1204, 316), (1250, 314), (1322, 304), 1.0),
        ((1198, 330), (1246, 342), (1306, 346), 0.9), ((1186, 342), (1226, 366), (1270, 384), 0.6),
        ((1040, 334), (1096, 362), (1176, 356), 0.7)]
    # fine secondary creases fanning out between the main ones
    minor = []
    for _ in range(26):
        t = rng.uniform(-0.55, 0.75)
        r0, r1 = rng.uniform(20, 70), rng.uniform(80, 150)
        cx, cy = 1172, 320
        minor.append(((cx + r0 * np.cos(t), cy + r0 * np.sin(t)), (cx + 0.55 * (r0 + r1) * np.cos(t), cy + 0.55 * (r0 + r1) * np.sin(t) + rng.uniform(-3, 3)),
                      (cx + r1 * np.cos(t + 0.05), cy + r1 * np.sin(t + 0.05)), rng.uniform(0.3, 1)))
    g1, l1 = lines(major, 3.1)
    g2, l2 = lines(minor, 1.7)
    lined = after.copy()
    tex = skin * (0.3 + bump(1240, 330, 170, 120))
    lined[..., 0] += -8 * g1 + 3.6 * l1 - 4.6 * g2 + 2 * l2 + tex * (0.6 * pores - 2)
    lined[..., 1] += 2 * g1
    lined[..., 2] += 1.5 * g1

    for img in (after, before, lined):
        img[..., 0] += grain

    full = (0, 0, W, H)
    save(before, full, "pigment-before", (1920, 1080))
    save(after, full, "pigment-after", (1920, 1080))
    peel = (880, 330, 1360, 930)
    save(before, peel, "peel-before", (960, 1200))
    save(after, peel, "peel-after", (960, 1200))
    eye = (900, 50, 1620, 590)  # the lines sit mid-frame, so a centred handle shows the difference
    save(lined, eye, "lines-before", (1200, 900))
    save(after, eye, "lines-after", (1200, 900))


if __name__ == "__main__":
    main(sys.argv[1])
