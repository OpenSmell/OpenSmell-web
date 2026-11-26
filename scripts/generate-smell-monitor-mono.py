#!/usr/bin/env python3
"""Make the warm monochrome web derivative of the canonical CAD animation.

The engineering animation stays colour-coded in the hardware release.  This
script only remaps it onto the OpenSmell paper-and-ink palette for the public
smell-monitor page.

Usage:
  python scripts/generate-smell-monitor-mono.py \
    --source /path/to/smell-monitor/docs/figures/cad/assembly_animation.gif
"""
import argparse
from pathlib import Path

from PIL import Image, ImageOps, ImageSequence

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_OUT = ROOT / "public" / "smell-monitor" / "assembly-mono.gif"

# The site's warm paper field, from app/globals.css.
PAPER = (251, 248, 242)
BORDER = (215, 205, 186)
MID = (90, 87, 80)
INK = (26, 26, 23)
PALETTE = (PAPER, BORDER, MID, INK)
COMMENT = (
    "OpenSmell v1.1 OSM-1 parametric assembly; monochrome web derivative "
    "of the gated engineering animation"
)


def palette_image():
    pal = Image.new("P", (1, 1))
    flat = [channel for colour in PALETTE for channel in colour]
    flat.extend([0] * (768 - len(flat)))
    pal.putpalette(flat)
    return pal


def mono_frame(frame, width, pal):
    rgba = frame.convert("RGBA")
    paper = Image.new("RGBA", rgba.size, PAPER + (255,))
    paper.alpha_composite(rgba)
    rgb = paper.convert("RGB")
    if rgb.width != width:
        height = max(1, round(rgb.height * width / rgb.width))
        rgb = rgb.resize((width, height), Image.Resampling.LANCZOS)
    grey = ImageOps.autocontrast(rgb.convert("L"), cutoff=1)
    mono = grey.quantize(palette=pal, dither=Image.Dither.NONE)
    mono.putpalette(pal.getpalette())
    return mono


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--source", type=Path, required=True,
                    help="canonical assembly_animation.gif")
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT)
    ap.add_argument("--width", type=int, default=640)
    ap.add_argument("--step", type=int, default=2,
                    help="keep one frame per N source frames")
    args = ap.parse_args()

    source = args.source.resolve()
    out = args.out.resolve()
    if not source.is_file():
        raise SystemExit("source GIF not found: %s" % source)
    if args.step < 1:
        raise SystemExit("--step must be >= 1")

    pal = palette_image()
    frames, durations = [], []
    pending = 0
    with Image.open(source) as gif:
        total = getattr(gif, "n_frames", 1)
        for idx, frame in enumerate(ImageSequence.Iterator(gif)):
            pending += frame.info.get("duration", 75) or 75
            if idx % args.step == 0:
                frames.append(mono_frame(frame, args.width, pal))
                durations.append(0)
            if (idx + 1) % args.step == 0 or idx + 1 == total:
                durations[-1] = pending
                pending = 0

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
