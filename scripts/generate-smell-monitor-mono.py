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
SECONDARY = (239, 232, 220)
BORDER = (215, 205, 186)
MID = (90, 87, 80)
INK = (26, 26, 23)
PALETTE = (PAPER, SECONDARY, BORDER, MID, INK)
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


def palette_lut():
    """Map inverted 8-bit grey straight to one of the five palette indices."""
    levels = [round(0.299 * r + 0.587 * g + 0.114 * b)
              for r, g, b in PALETTE]
    return [min(range(len(PALETTE)), key=lambda i: abs(v - levels[i]))
            for v in range(256)]


def mono_frame(frame, width, pal, lut):
    rgba = frame.convert("RGBA")
    paper = Image.new("RGBA", rgba.size, PAPER + (255,))
    paper.alpha_composite(rgba)
    rgb = paper.convert("RGB")
    if rgb.width != width:
        height = max(1, round(rgb.height * width / rgb.width))
        rgb = rgb.resize((width, height), Image.Resampling.LANCZOS)
    # The source is dark-background technical linework.  Invert it so the
    # page gets warm paper with ink drawing, not a black rectangle.
    grey = ImageOps.invert(ImageOps.autocontrast(rgb.convert("L"), cutoff=1))
    mono = grey.point(lut, mode="P")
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
    ap.add_argument("--frame-ms", type=int, default=55)
    ap.add_argument("--hold-ms", type=int, default=200)
    args = ap.parse_args()

    source = args.source.resolve()
    out = args.out.resolve()
    if not source.is_file():
        raise SystemExit("source GIF not found: %s" % source)
    if args.step < 1:
        raise SystemExit("--step must be >= 1")

    pal = palette_image()
    lut = palette_lut()
    frames = []
    with Image.open(source) as gif:
        for idx, frame in enumerate(ImageSequence.Iterator(gif)):
            if idx % args.step == 0:
                frames.append(mono_frame(frame, args.width, pal, lut))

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
