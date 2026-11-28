#!/usr/bin/env python3
"""Optional: standardise product photos onto a clean white background with rembg (U^2-Net).

    pip install "rembg[cpu]" pillow
    python3 -I scripts/clean-images.py                       # all catalog-crop / supplier photos
    python3 -I scripts/clean-images.py ar-001a sg-101        # only these product folders
    python3 -I scripts/clean-images.py --src incoming/ --dry-run   # new supplier photos dropped in a folder

For each public/products/<slug>/main.webp (or each image in --src) it:
  1. cuts the product out with rembg (alpha matting off — hardware edges are crisp),
  2. centres it on a 1200x1200 white square at 80% fill with a soft contact shadow,
  3. writes main.webp in place, keeping the original as main.orig.webp (never overwritten).
Skips railing 3D renders (already clean) and slim-system lifestyle photos (must keep their scene).
The first run downloads the U^2-Net model (~176 MB) from GitHub into ~/.rembg/models/.
After running: `npm run validate:data && npm run build:catalogs` so PDFs pick up the new images.
"""
import argparse
import json
import sys
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
PRODUCTS = ROOT / "public" / "products"
SIZE, FILL = 1200, 0.8
SKIP_SUBS = {"swing-door-systems", "sliding-systems", "folding-systems", "shower-enclosures", "ghost-fitting"}


def eligible():
    """Product folders whose first image is a product photo (not a 3D render / lifestyle scene)."""
    for f in sorted((ROOT / "data" / "products").glob("*.json")):
        p = json.loads(f.read_text())
        if p.get("image_source") == "3d-render" or not p.get("images"):
            continue
        if p["category"] == "slim-profiles" and p["sub_category"] in SKIP_SUBS:
            continue
        yield PRODUCTS / Path(p["images"][0]).parent.name


def compose(cut: Image.Image) -> Image.Image:
    bbox = cut.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox()
    if not bbox:
        raise ValueError("empty cut-out")
    cut = cut.crop(bbox)
    k = SIZE * FILL / max(cut.size)
    cut = cut.resize((max(1, int(cut.width * k)), max(1, int(cut.height * k))), Image.LANCZOS)
    canvas = Image.new("RGBA", (SIZE, SIZE), (255, 255, 255, 255))
    x, y = (SIZE - cut.width) // 2, (SIZE - cut.height) // 2
    # soft contact shadow under the object
    shadow = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    sh = Image.new("RGBA", (cut.width, max(8, cut.height // 14)), (0, 0, 0, 40))
    shadow.paste(sh, (x, y + cut.height - sh.height // 2))
    canvas = Image.alpha_composite(canvas, shadow.filter(ImageFilter.GaussianBlur(18)))
    canvas.alpha_composite(cut, (x, y))
    return canvas.convert("RGB")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slugs", nargs="*", help="product folder names under public/products (default: all eligible)")
    ap.add_argument("--src", help="process every image in this folder instead (writes <name>.clean.webp next to it)")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    try:
        from rembg import new_session, remove
    except ImportError:
        sys.exit('rembg not installed: pip install "rembg[cpu]"')
    session = new_session("u2net")

    if a.src:
        jobs = [(f, f.with_suffix(".clean.webp")) for f in sorted(Path(a.src).iterdir()) if f.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}]
    else:
        dirs = [PRODUCTS / s for s in a.slugs] if a.slugs else list(eligible())
        jobs = []
        for d in dirs:
            orig, cur = d / "main.orig.webp", d / "main.webp"
            src = orig if orig.exists() else cur
            if src.exists():
                jobs.append((src, cur))
    print(f"{len(jobs)} image(s) to clean{' (dry run)' if a.dry_run else ''}")
    for src, out in jobs:
        try:
            img = Image.open(src).convert("RGB")
            res = compose(remove(img, session=session))
            if a.dry_run:
                print(f"  ok  {src.relative_to(ROOT) if src.is_relative_to(ROOT) else src}")
                continue
            if out.name == "main.webp" and not (out.parent / "main.orig.webp").exists():
                out.rename(out.parent / "main.orig.webp")
            res.save(out, "WEBP", quality=88, method=6)
            print(f"  ✓  {out.relative_to(ROOT) if out.is_relative_to(ROOT) else out}")
        except Exception as e:  # keep going; report at end
            print(f"  ✗  {src}: {e}")


if __name__ == "__main__":
    main()
