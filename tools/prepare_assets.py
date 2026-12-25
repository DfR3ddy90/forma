#!/usr/bin/env python3
"""Build optimized Forma imagery from curated Apple product renders.

Run from the project root: python3 tools/prepare_assets.py
Source files live in $TMPDIR (working downloads); the generated files in
public/assets are committed, so this script is only needed when re-curating.
"""
from __future__ import annotations

import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public" / "assets"
TMP = Path(os.environ.get("TMPDIR", "/tmp"))
CMP = TMP / "assets_cmp"
RAW = TMP / "assets_raw"
STORE = TMP / "forma_assets" / "raw"
WORK = TMP / "forma_work"
sys.path.insert(0, str(WORK))
from matte2 import matte  # noqa: E402


def save_webp(im: Image.Image, rel: str, quality: int = 82, maxw: int | None = None) -> None:
    out = PUBLIC / rel
    out.parent.mkdir(parents=True, exist_ok=True)
    if maxw and im.width > maxw:
        im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    if im.mode == "RGBA":
        im.save(out, "WEBP", quality=quality, method=6, exact=True)
    else:
        im.convert("RGB").save(out, "WEBP", quality=quality, method=6)


def white_normalized_card(src: Path, rel: str, flip: bool = False) -> None:
    """Normalise a product shot's studio backdrop to pure white and trim it.

    Collection cards use mix-blend-mode: multiply, so pure white disappears into
    the card colour while the product keeps its natural shading.
    """
    im = Image.open(src).convert("RGB")
    if im.width > 1600:
        im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32)
    border = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]], axis=0)
    bg = np.median(border, axis=0)
    # bring the backdrop to 255 without clipping product highlights
    scale = np.minimum(255.0 / np.maximum(bg, 1.0), 1.2)
    a = np.clip(a * scale, 0, 255)
    diff = 255.0 - a.min(axis=2)
    mask = diff > 9
    ys, xs = np.where(mask)
    if len(xs):
        pad = 14
        x0, x1 = max(0, xs.min() - pad), min(a.shape[1], xs.max() + pad + 1)
        y0, y1 = max(0, ys.min() - pad), min(a.shape[0], ys.max() + pad + 1)
        a = a[y0:y1, x0:x1]
    im = Image.fromarray(a.astype(np.uint8), "RGB")
    if flip:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    save_webp(im, rel, 84, 1000)


def trim_alpha(im: Image.Image, pad: int = 6) -> Image.Image:
    a = im.getchannel("A").point(lambda v: 255 if v > 8 else 0)
    box = a.getbbox()
    if not box:
        return im
    x0, y0, x1, y1 = box
    x0, y0 = max(0, x0 - pad), max(0, y0 - pad)
    x1, y1 = min(im.width, x1 + pad), min(im.height, y1 + pad)
    return im.crop((x0, y0, x1, y1))


def alpha_asset(src: Path, rel: str, maxw: int = 1200) -> None:
    im = Image.open(src).convert("RGBA")
    im = trim_alpha(im)
    if im.width > maxw:
        im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    save_webp(im, rel, 86)


def matte_asset(src: Path, rel: str, maxw: int = 1100, tol: int = 16, grad: int = 10, feather: float = 0.7, trim: bool = True) -> None:
    tmp_in = WORK / "_matte_in.png"
    tmp_out = WORK / "_matte_out.png"
    im = Image.open(src).convert("RGB")
    if im.width > maxw:
        im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    im.save(tmp_in)
    matte(str(tmp_in), str(tmp_out), tol=tol, maxw=maxw, grad_tol=grad, feather=feather)
    out = Image.open(tmp_out).convert("RGBA")
    if trim:
        out = trim_alpha(out)
    save_webp(out, rel, 86, maxw)


def crop_cover(im: Image.Image, box: tuple[int, int, int, int], size: tuple[int, int]) -> Image.Image:
    im = im.crop(box).convert("RGB")
    tw, th = size
    src_ratio = im.width / im.height
    dst_ratio = tw / th
    if src_ratio > dst_ratio:
        nw = round(im.height * dst_ratio)
        x = (im.width - nw) // 2
        im = im.crop((x, 0, x + nw, im.height))
    else:
        nh = round(im.width / dst_ratio)
        y = (im.height - nh) // 2
        im = im.crop((0, y, im.width, y + nh))
    return im.resize((tw, th), Image.LANCZOS)


def main() -> None:
    for sub in ("cards", "hero", "macro", "side"):
        (PUBLIC / sub).mkdir(parents=True, exist_ok=True)

    # ---------------------------------------------------------------- cards
    cards = {
        "iphone-18-pro": CMP / "iphone18pro_burgundy.jpg",
        "iphone-18-pro-max": CMP / "iphone18promax_burgundy.jpg",
        "iphone-17": CMP / "iphone17_lavender.jpg",
        "macbook-air-13": CMP / "macbook_air_skyblue.jpg",
        "macbook-air-15": CMP / "macbook_air_skyblue.jpg",
        "macbook-pro-14": CMP / "macbook_pro14_spaceblack.jpg",
        "macbook-pro-16": CMP / "macbook_pro14_spaceblack.jpg",
        "mac-studio": STORE / "mac-studio-chip-unselect-202608-gallery-3.jpg",
        "apple-watch-series-12": CMP / "watch_s12_black.jpg",
        "apple-watch-ultra-4": CMP / "watch_ultra_natural.jpg",
        "apple-watch-se-3": CMP / "watch_se3_midnight.jpg",
        "airpods-pro-3": STORE / "airpods-pro-3-hero-select-202509.jpg",
        "airpods-5": STORE / "airpods-5-hero-select-202609.jpg",
    }
    for slug, src in cards.items():
        white_normalized_card(src, f"cards/{slug}.webp")

    # ---------------------------------------------------------------- hero
    # iPhone 18 Pro — transparent official store renders for all four finishes
    upd = lambda n: STORE / f"iphone-18-pro-finish-select-{n}-202609.png"  # noqa: E731
    for finish in ("burgundy", "silver", "glacier", "black"):
        alpha_asset(upd(finish), f"hero/iphone-pro-{finish}.webp", 1100)
    # iPhone 18 Pro Max (for comparison sheet)
    for finish in ("burgundy", "silver", "glacier", "black"):
        alpha_asset(STORE / f"iphone-18-pro-max-finish-select-{finish}-202609.png", f"hero/iphone-promax-{finish}.webp", 1100)
    # iPhone 17 (hero/compare)
    alpha_asset(STORE / "iphone-17-finish-select-lavender-202509_GEO_US.png", "hero/iphone-17-lavender.webp", 1000)

    # MacBook Air 15 — side-profile transparent official hero render (sky blue)
    mba_side = Image.open(RAW / "macbook_hero_static.png").convert("RGBA")
    mba_side = trim_alpha(mba_side)
    save_webp(mba_side, "hero/macbook-air-side.webp", 88, 1900)

    # MacBook Air colour cutouts (fallback for swatches / quick view)
    for finish in ("skyblue", "silver", "midnight", "starlight"):
        matte_asset(CMP / f"macbook_air_{finish}.jpg", f"hero/macbook-air-{finish}.webp", 1100, tol=22, grad=10, feather=0.6)

    # Mac Studio top + front cutouts
    matte_asset(STORE / "mac-studio-chip-unselect-202608-gallery-3.jpg", "hero/mac-studio-top.webp", 1200, tol=14, grad=6, feather=0.6)
    matte_asset(STORE / "mac-studio-chip-unselect-202608-gallery-1.jpg", "hero/mac-studio-front.webp", 1200, tol=14, grad=6, feather=0.6)

    # Watch Ultra 4 hero plates (bg-watch-natural/black.webp) are composited
    # separately from watch_natural.jpg / watch_black.jpg on a 1920x1080 studio
    # backdrop, so the hero can animate without WebGL or blend-mode seams.

    # AirPods Pro 3 — transparent cutout
    alpha_asset(CMP / "airpods_pro3.png", "hero/airpods-pro-3.webp", 1000)

    # ---------------------------------------------------------------- macro triptych
    iphone_macro = Image.open(RAW / "iphone_burgundy.jpg")
    save_webp(crop_cover(iphone_macro, (1480, 0, 2760, 1520), (880, 1100)), "macro/iphone.webp", 86)
    watch_macro = Image.open(RAW / "watch_natural.jpg")
    save_webp(crop_cover(watch_macro, (1580, 40, 2820, 1520), (880, 1100)), "macro/watch.webp", 86)
    mba_rgba = Image.open(RAW / "macbook_hero_static.png").convert("RGBA")
    # keyboard area of the transparent side-profile MacBook, placed on a cool studio backdrop
    kb = mba_rgba.crop((1000, 430, 1720, 938))
    canvas = Image.new("RGBA", (880, 1100), (25, 34, 46, 255))
    grad = np.linspace(0, 1, 1100)[:, None]
    bg = np.zeros((1100, 880, 3), dtype=np.float32)
    bg[..., 0] = 22 + 28 * grad
    bg[..., 1] = 31 + 38 * grad
    bg[..., 2] = 42 + 46 * grad
    canvas = Image.fromarray(bg.astype(np.uint8), "RGB").convert("RGBA")
    kb.thumbnail((1000, 1100), Image.LANCZOS)
    # upscale and rotate slightly for a tighter macro feel
    kb = kb.resize((round(kb.width * 1.55), round(kb.height * 1.55)), Image.LANCZOS)
    kb = kb.rotate(8, expand=True, resample=Image.BICUBIC)
    canvas.alpha_composite(kb, ((880 - kb.width) // 2 - 30, (1100 - kb.height) // 2 + 40))
    save_webp(canvas, "macro/macbook.webp", 86)

    # ---------------------------------------------------------------- side-by-side phones
    for finish in ("silver", "burgundy", "glacier"):
        alpha_asset(upd(finish), f"side/iphone-{finish}.webp", 900)

    print("assets prepared in", PUBLIC)


if __name__ == "__main__":
    main()
