"""White-balances every product still and portrait to one shared ivory, so separately generated
backgrounds (cold grey, blue, pure white) read as a single shoot. Grading twice over-brightens,
so it only touches the files you name.

Run: python scripts/grade-stills.py <image.jpg> ...   (needs numpy, pillow)
"""
import sys

import numpy as np
from PIL import Image

IVORY = np.array([239, 232, 223], np.float32)  # one step under --color-canvas, so plates still read on the page

for path in sys.argv[1:]:
    img = np.asarray(Image.open(path).convert("RGB"), np.float32)
    s = 70
    corners = np.concatenate([img[:s, :s], img[:s, -s:]]).reshape(-1, 3)
    gain = IVORY / np.median(corners, axis=0)
    gain *= min(1, 1.05 / gain.max())  # correct the cast, never blow the highlights
    out = np.clip(img * gain, 0, 255)
    # keep neutral shadows neutral: apply the cast in proportion to luminance
    k = (img.mean(2, keepdims=True) / 255) ** 0.8
    out = img * (1 - k) + out * k
    Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(path, quality=90, optimize=True, progressive=True)
    print(path, gain.round(2))
