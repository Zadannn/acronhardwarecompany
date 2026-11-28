#!/usr/bin/env python3
"""AI image enhancement for catalog-sourced product photos (run after `npm run data:build`).

    pip install "opencv-contrib-python-headless<5" "rembg[cpu]" scipy pillow numpy
    models: .models/EDSR_x4.pb, .models/EDSR_x2.pb  (see README; github.com/Saafke/EDSR_Tensorflow)
    python3 -I scripts/enhance-images.py              # all eligible products
    python3 -I scripts/enhance-images.py ar-001a sg-101   # only these folders
    python3 -I scripts/enhance-images.py --no-cutout  # skip rembg, just upscale + studio frame

Pipeline per product (image_source == "catalog-crop"):
  extracted/_crops/<folder>.png (raw cleaned crop from build_products.py)
    -> EDSR x2 super-resolution + Lanczos x2 (cached in extracted/_upscaled/)
    -> rembg cut-out (u2net); falls back to the plain upscale if the cut-out loses >30% of the product
    -> 1200x1200 white studio frame, 80% fill, soft contact shadow -> public/products/<folder>/main.webp
Slim-system lifestyle photos (main.webp < 1800 px wide) get EDSR x2 for sharper heroes.
Idempotent: re-running reuses the upscale cache; photos already >= 1800 px are left alone.
"""
import argparse
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
CROPS = ROOT / "extracted" / "_crops"
CACHE = ROOT / "extracted" / "_upscaled"
PUB = ROOT / "public" / "products"
SIZE, FILL = 1200, 0.8

_sr = {}


def upscale(img_bgr, scale):
    if scale not in _sr:
        sr = cv2.dnn_superres.DnnSuperResImpl_create()
        sr.readModel(str(ROOT / ".models" / f"EDSR_x{scale}.pb"))
        sr.setModel("edsr", scale)
        _sr[scale] = sr
    return _sr[scale].upsample(img_bgr)


def ink_mask(rgb, thr=236):
    return np.asarray(rgb.convert("L")) < thr


def studio(cut_rgba: Image.Image) -> Image.Image:
    a = cut_rgba.getchannel("A").point(lambda v: 255 if v > 20 else 0)
    bbox = a.getbbox()
    cut = cut_rgba.crop(bbox)
    k = SIZE * FILL / max(cut.size)
    cut = cut.resize((max(1, round(cut.width * k)), max(1, round(cut.height * k))), Image.LANCZOS)
    canvas = Image.new("RGBA", (SIZE, SIZE), (255, 255, 255, 255))
    x, y = (SIZE - cut.width) // 2, (SIZE - cut.height) // 2
    # soft elliptical contact shadow under the object
    sh = Image.new("L", (SIZE, SIZE), 0)
    ew, eh = int(cut.width * 0.9), max(10, cut.height // 12)
    ell = Image.new("L", (ew, eh), 0)
    from PIL import ImageDraw
    ImageDraw.Draw(ell).ellipse((0, 0, ew - 1, eh - 1), fill=70)
    sh.paste(ell, (x + (cut.width - ew) // 2, y + cut.height - eh // 2))
    sh = sh.filter(ImageFilter.GaussianBlur(22))
    canvas = Image.composite(Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 255)), canvas, sh.point(lambda v: v * 0.5))
    canvas.alpha_composite(cut, (x, y))
    return canvas.convert("RGB")


def white_to_alpha(rgb: Image.Image) -> Image.Image:
    """Fallback cut-out: background is already white, so derive alpha from distance to white."""
    arr = np.asarray(rgb.convert("RGB")).astype(np.int16)
    dist = 255 - arr.min(axis=2)
    alpha = np.clip(dist * 6, 0, 255).astype("uint8")
    out = rgb.convert("RGBA")
    out.putalpha(Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(0.6)))
    return out


def drop_backdrop_card(rgb, sil):
    """Some catalog photos sit on a grey card that rembg keeps. If the silhouette is ~rectangular,
    remove pixels matching the card colour (sampled along its edges), flood-filled from the edges."""
    from scipy import ndimage
    ys, xs = np.where(sil)
    if not len(ys):
        return sil
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    if sil[y0:y1 + 1, x0:x1 + 1].mean() < 0.9:
        return sil
    box = rgb[y0:y1 + 1, x0:x1 + 1].astype(int)
    edge = np.concatenate([box[3], box[-4], box[:, 3], box[:, -4]])
    card = np.median(edge, axis=0)
    near = np.abs(box - card).max(axis=2) < 22
    lab, _ = ndimage.label(near)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    out = sil.copy()
    out[y0:y1 + 1, x0:x1 + 1] &= ~bg
    out = ndimage.binary_opening(out, iterations=2)
    out = ndimage.binary_fill_holes(ndimage.binary_closing(out, iterations=4))
    return out if out.sum() > sil.sum() * 0.25 else sil


def enhance_crop(folder: str, session, use_cutout=True):
    src = CROPS / f"{folder}.png"
    if not src.exists():
        return "no-crop"
    CACHE.mkdir(parents=True, exist_ok=True)
    up_f = CACHE / f"{folder}.png"
    if not up_f.exists() or up_f.stat().st_mtime < src.stat().st_mtime:
        bgr = cv2.imread(str(src))
        bgr = cv2.copyMakeBorder(bgr, 6, 6, 6, 6, cv2.BORDER_CONSTANT, value=(255, 255, 255))
        up2 = upscale(bgr, 2)  # EDSR x2 (≈4x faster than x4 on CPU) + Lanczos x2 = 4x total
        cv2.imwrite(str(up_f), cv2.resize(up2, None, fx=2, fy=2, interpolation=cv2.INTER_LANCZOS4))
    up = Image.open(up_f).convert("RGB")
    how = "upscale"
    cut = white_to_alpha(up)
    if use_cutout and session is not None:
        from rembg import remove
        from scipy import ndimage
        rb = np.asarray(remove(up, session=session, only_mask=True)) > 128
        # rembg drops specular chrome highlights; rebuild a solid silhouette:
        # rembg mask + product-coloured pixels close to it, closed and hole-filled.
        near = ndimage.binary_dilation(rb, iterations=18)
        gray = np.asarray(up.convert("L"))
        sil = rb | ((gray > 205) & (gray < 250) & near)  # recover dropped chrome highlights, not grey backdrops
        sil = ndimage.binary_closing(sil, iterations=6)
        sil = ndimage.binary_fill_holes(sil)
        sil = ndimage.binary_opening(sil, iterations=2)
        sil = drop_backdrop_card(np.asarray(up), sil)
        ref = ink_mask(up).sum()
        if ref and sil.sum() >= ref * 0.7:
            alpha = Image.fromarray((sil * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(1.2))
            cut = up.convert("RGBA")
            cut.putalpha(alpha)
            how = "cutout"
    studio(cut).save(PUB / folder / "main.webp", "WEBP", quality=88, method=6)
    return how


def enhance_lifestyle(folder: str):
    f = PUB / folder / "main.webp"
    im = Image.open(f).convert("RGB")
    if im.width >= 1800:
        return "skip"
    up = upscale(cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2BGR), 2)
    Image.fromarray(cv2.cvtColor(up, cv2.COLOR_BGR2RGB)).save(f, "WEBP", quality=84, method=6)
    return "x2"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("folders", nargs="*")
    ap.add_argument("--no-cutout", action="store_true")
    ap.add_argument("--lifestyle", action="store_true", help="also EDSR x2 the slim lifestyle photos (slow: ~10 min each on CPU)")
    a = ap.parse_args()
    session = None
    if not a.no_cutout:
        from rembg import new_session
        session = new_session("u2net")
    stats = {}
    for f in sorted((ROOT / "data" / "products").glob("*.json")):
        p = json.loads(f.read_text())
        if not p.get("images"):
            continue
        folder = Path(p["images"][0]).parent.name
        if a.folders and folder not in a.folders:
            continue
        if p.get("image_source") == "catalog-crop" and p["category"] != "slim-profiles":
            r = enhance_crop(folder, session, not a.no_cutout)
        elif a.lifestyle and p["category"] == "slim-profiles" and p.get("image_source") == "catalog-crop":
            r = enhance_lifestyle(folder)
        else:
            continue
        stats[r] = stats.get(r, 0) + 1
        print(f"  {r:8} {folder}", flush=True)
    print("done", stats)


if __name__ == "__main__":
    main()
