#!/usr/bin/env python3
"""Create the still product frame for the OpenSmell web console.

The engineering animation is a labelled diagnostic figure.  This script takes
one enclosure close-up from its final assembly phase and remaps it to the
site's paper-and-ink palette.  Motion on the site is added deliberately in the
console component, not baked into a busy GIF.

Usage:
  python scripts/generate-smell-monitor-still.py \
    --source /path/to/smell-monitor/docs/figures/cad/assembly_animation.gif
"""
import argparse
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_OUT = ROOT / "public" / "smell-monitor" / "assembly-still.png"

# Warm paper field, from app/globals.css.
PAPER = (251, 248, 242)
SECONDARY = (239, 232, 220)
BORDER = (215, 205, 186)
MID = (90, 87, 80)
INK = (26, 26, 23)
PALETTE = (PAPER, SECONDARY, BORDER, MID, INK)

# Source 1600x1000 frame: excludes header, label panels and caption.
CROP = (340, 120, 1270, 929)
FINAL_FRAME = 86


def palette_image():
    pal = Image.new("P", (1, 1))
    flat = [channel for colour in PALETTE for channel in colour]
    flat.extend([0] * (768 - len(flat)))
    pal.putpalette(flat)
    return pal


def still_frame(frame, width, pal):
    rgb = frame.convert("RGB").crop(CROP)
    height = max(1, round(rgb.height * width / rgb.width))
    rgb = rgb.resize((width, height), Image.Resampling.LANCZOS)
    a = np.asarray(rgb, dtype=np.int16)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lum = 0.299 * r + 0.587 * g + 0.114 * b

    green = (g > r + 12) & (g > b + 4)
    warm = (r > g + 18) & (g > b + 8)
    blue = b > r + 10
    bright = ((lum >= 205)
              | ((g >= 185) & (b >= 175))
              | ((r >= 190) & (g >= 120)))

    out = np.full(lum.shape, 3, dtype=np.uint8)  # MID
    out[(lum < 68) & ~green] = 0                 # paper / grid
    out[blue & (lum >= 68) & (lum < 120)] = 4    # edge ink
    out[blue & (lum >= 120) & (lum < 190)] = 1   # shell
    out[blue & (lum >= 190)] = 2                 # lid
    out[green | warm] = 3                        # board and sensors
    out[bright] = 4                              # highlights and linework

    mono = Image.fromarray(out, mode="P")
    mono.putpalette(pal.getpalette())
    return mono.convert("RGB")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--source", type=Path, required=True,
                    help="canonical assembly_animation.gif")
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT)
    ap.add_argument("--width", type=int, default=720)
    ap.add_argument("--frame", type=int, default=FINAL_FRAME)
    args = ap.parse_args()

    source = args.source.resolve()
    out = args.out.resolve()
    if not source.is_file():
        raise SystemExit("source GIF not found: %s" % source)

    pal = palette_image()
    with Image.open(source) as gif:
        gif.seek(args.frame)
        image = still_frame(gif, args.width, pal)

    out.parent.mkdir(parents=True, exist_ok=True)
    image.save(out, format="PNG", optimize=True)
    print("wrote %s (%dx%d, %d bytes)"
          % (out, image.width, image.height, out.stat().st_size))


if __name__ == "__main__":
    main()
