#!/usr/bin/env python3
"""Make the clean product hero from the canonical CAD animation.

The engineering animation is a labelled, gridded diagnostic figure.  This
script takes only the enclosure close-up from its final assembly phase and
remaps it to the OpenSmell paper-and-ink palette: background and grid become
paper, shell and lid stay light, board/sensors become mid tones, and edges and
highlights become ink.

Usage:
  python scripts/generate-smell-monitor-hero.py \
    --source /path/to/smell-monitor/docs/figures/cad/assembly_animation.gif
"""
import argparse
from pathlib import Path

import numpy as np
from PIL import Image, ImageSequence

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_OUT = ROOT / "public" / "smell-monitor" / "assembly-hero.gif"

# The site's warm paper field, from app/globals.css.
PAPER = (251, 248, 242)
SECONDARY = (239, 232, 220)
BORDER = (215, 205, 186)
MID = (90, 87, 80)
INK = (26, 26, 23)
PALETTE = (PAPER, SECONDARY, BORDER, MID, INK)

# Source 1600x1000 frame: excludes the header, both label panels and the
# bottom caption, leaving the enclosure close-up only.
CROP = (340, 120, 1270, 929)

COMMENT = (
    "OpenSmell v1.1 OSM-1 enclosure close-up; paper-and-ink web derivative "
    "of the gated engineering animation"
)


def palette_image():
    pal = Image.new("P", (1, 1))
    flat = [channel for colour in PALETTE for channel in colour]
    flat.extend([0] * (768 - len(flat)))
    pal.putpalette(flat)
    return pal


def hero_frame(frame, width, pal):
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
    paper = (lum < 68) & ~green
    out[paper] = 0
    out[blue & (lum >= 68) & (lum < 120)] = 4    # edge ink
    out[blue & (lum >= 120) & (lum < 190)] = 1   # shell
    out[blue & (lum >= 190)] = 2                 # lid
    out[green | warm] = 3                        # board and sensors
    out[bright] = 4                              # highlights and linework

    mono = Image.fromarray(out, mode="P")
    mono.putpalette(pal.getpalette())
    return mono


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--source", type=Path, required=True,
                    help="canonical assembly_animation.gif")
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT)
    ap.add_argument("--width", type=int, default=720)
    ap.add_argument("--start", type=int, default=60)
    ap.add_argument("--end", type=int, default=86)
    ap.add_argument("--frame-ms", type=int, default=70)
    ap.add_argument("--hold-ms", type=int, default=300)
    args = ap.parse_args()

    source = args.source.resolve()
    out = args.out.resolve()
    if not source.is_file():
        raise SystemExit("source GIF not found: %s" % source)
    if args.start > args.end:
        raise SystemExit("--start must be <= --end")

    pal = palette_image()
    frames = []
    with Image.open(source) as gif:
        for idx in range(args.start, args.end + 1):
            gif.seek(idx)
            frames.append(hero_frame(gif, args.width, pal))

    durations = [args.frame_ms] * len(frames)
    durations[-1] = args.hold_ms
    out.parent.mkdir(parents=True, exist_ok=True)
    frames[0].save(
        out,
        save_all=True,
        append_images=frames[1:],
        duration=durations,
        loop=0,
        disposal=2,
        optimize=False,
        comment=COMMENT,
    )
    print("wrote %s (%d frames, %d bytes)"
          % (out, len(frames), out.stat().st_size))


if __name__ == "__main__":
    main()
