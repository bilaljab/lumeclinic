"""Builds the hero loop from the first five frames of the generated source clip.

Later frames of the source open an eye, grow an orange flare on the throat and
tilt the face out of shot. The first five are clean and differ only in light,
so they are stretched into a 10 s seamless "breathing light" loop with one soft
highlight travelling across the frame.

Run: python scripts/generate-hero-film.py media-src/hero-loop.mp4   (needs ffmpeg + the deps of generate-results.py)
Writes public/videos/hero-light.mp4 and public/images/hero/hero-light.jpg (its first frame, used as poster).
"""
import importlib.util
import pathlib
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image

here = pathlib.Path(__file__).parent
spec = importlib.util.spec_from_file_location("results", here / "generate-results.py")
g = importlib.util.module_from_spec(spec)
spec.loader.exec_module(g)

W, H, FPS, SECONDS, SOURCE = 1920, 1080, 24, 10, 5
N = FPS * SECONDS

raw = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-frames:v", str(SOURCE), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                     capture_output=True, check=True).stdout
src = np.frombuffer(raw, np.uint8).reshape(SOURCE, H, W, 3)
src = [np.clip(g.lab2rgb(g.grade(g.rgb2lab(f.astype(np.float32) / 255).astype(np.float32))), 0, 1).astype(np.float32) for f in src]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
axis = (xx + 0.45 * yy) / W


def frame(i):
    phase = i / N
    breath = (1 - np.cos(2 * np.pi * phase)) / 2
    pos = breath * (SOURCE - 1)
    k = min(int(pos), SOURCE - 2)
    img = src[k] * (1 - (pos - k)) + src[k + 1] * (pos - k)
    # highlight crosses once per loop and is off-frame at the seam
    glow = 0.13 * np.exp(-(((axis - (-0.5 + 2.3 * phase)) / 0.17) ** 2))
    img = img + (1 - img) * glow[..., None] * np.array([1.0, 0.93, 0.84], np.float32)
    out = Image.fromarray((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8))
    z = 1 + 0.03 * breath
    return out.transform((W, H), Image.AFFINE, (1 / z, 0, W * 0.62 * (1 - 1 / z), 0, 1 / z, H * 0.45 * (1 - 1 / z)), Image.BICUBIC)


enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                        "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an",
                        "public/videos/hero-light.mp4"], stdin=subprocess.PIPE)
frame(0).save("public/images/hero/hero-light.jpg", quality=88, optimize=True, progressive=True)
with ThreadPoolExecutor(4) as pool:
    for start in range(0, N, 8):  # small batches keep memory flat
        for img in pool.map(frame, range(start, min(N, start + 8))):
            enc.stdin.write(img.tobytes())
enc.stdin.close()
sys.exit(enc.wait())
