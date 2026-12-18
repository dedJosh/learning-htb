#!/usr/bin/env python3
"""Create web-optimised derivatives of the archive images.

The original archive is only read. Every output is written below
``assets/media`` (or ``assets/img/paths`` for learning-path logos).

Strategy:
* cap width (1600 px for content, 640 px for logos) with LANCZOS;
* try a 256-colour lossless WebP (excellent for UI screenshots/text) and a
  lossy WebP (quality 80), keep the smaller one when the palette version is
  visually faithful (PSNR >= 34 dB). WebP method 4 is used because method 6
  makes palette lossless encodes ~30x slower for <1% size gain;
* preserve alpha, animation and SVG;
* copy the original if WebP would make a small file larger.
"""
from __future__ import annotations

import json
import math
import os
import shutil
import sys
import time
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
BUILD = ROOT / "build"
JOBS_FILE = BUILD / "image-jobs.json"
RESULTS_FILE = BUILD / "image-results.jsonl"
TMP_SUFFIX = ".tmp"


def psnr(a: Image.Image, b: Image.Image) -> float:
    """PSNR on a small thumbnail so this stays cheap on large screenshots."""
    import numpy as np

    a = a.convert("RGB")
    b = b.convert("RGB")
    a.thumbnail((420, 420), Image.Resampling.LANCZOS)
    b.thumbnail((420, 420), Image.Resampling.LANCZOS)
    if a.size != b.size:
        b = b.resize(a.size, Image.Resampling.LANCZOS)
    arr_a = np.asarray(a, dtype=np.float32)
    arr_b = np.asarray(b, dtype=np.float32)
    mse = float(((arr_a - arr_b) ** 2).mean())
    return 99.0 if mse == 0 else 10.0 * math.log10((255.0 * 255.0) / mse)


def has_alpha(im: Image.Image) -> bool:
    if im.mode in ("RGBA", "LA"):
        return im.getchannel("A").getextrema()[0] < 255
    if im.mode == "P" and "transparency" in im.info:
        return im.convert("RGBA").getchannel("A").getextrema()[0] < 255
    return False


def encode_webp(im: Image.Image, quality: int, lossless: bool = False) -> bytes:
    from io import BytesIO

    buf = BytesIO()
    im.save(
        buf,
        "WEBP",
        quality=quality,
        method=4,
        lossless=lossless,
        alpha_quality=100 if im.mode in ("RGBA", "LA") else 0,
    )
    return buf.getvalue()


def process(job: dict) -> dict:
    src = Path(job["src"])
    out_base = ROOT / job["outBase"]
    max_width = int(job.get("maxWidth") or 1600)
    result = {
        "outBase": job["outBase"],
        "src": str(src),
        "out": None,
        "w": None,
        "h": None,
        "bytes": 0,
        "srcBytes": 0,
        "format": None,
        "error": None,
    }
    try:
        if not src.is_file():
            result["error"] = "source-missing"
            return result
        result["srcBytes"] = src.stat().st_size
        suffix = src.suffix.lower()

        if suffix == ".svg":
            out = out_base.with_suffix(".svg")
            out.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(src, out)
            result.update(out=out.relative_to(ROOT).as_posix(), bytes=out.stat().st_size, format="svg")
            return result

        with Image.open(src) as source:
            # Animated GIF/WebP: keep the original animation.
            if getattr(source, "is_animated", False) and suffix in (".gif", ".webp"):
                out = out_base.with_suffix(suffix)
                out.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(src, out)
                result.update(
                    out=out.relative_to(ROOT).as_posix(),
                    w=source.width,
                    h=source.height,
                    bytes=out.stat().st_size,
                    format=suffix.lstrip("."),
                )
                return result

            im = ImageOps.exif_transpose(source)
            im.load()
            width, height = im.size
            if width > max_width:
                new_size = (max_width, max(1, round(height * max_width / width)))
                im = im.resize(new_size, Image.Resampling.LANCZOS)
                width, height = im.size

            alpha = has_alpha(im)
            if alpha:
                im = im.convert("RGBA")
            else:
                im = im.convert("RGB")

            quality = 86 if job.get("kind") == "logo" else 80
            lossy = encode_webp(im, quality)

            chosen = lossy
            chosen_format = "webp"
            # Palette lossless WebP is superb for screenshots with flat colours.
            if not alpha and suffix in (".png", ".webp") and max(width, height) <= 2600:
                try:
                    palette = im.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
                    lossless = encode_webp(palette, 100, lossless=True)
                    if len(lossless) < len(lossy) and psnr(im, palette.convert("RGB")) >= 34.0:
                        chosen = lossless
                except Exception:
                    pass

            # Never make a tiny source noticeably bigger.
            if len(chosen) >= result["srcBytes"] * 1.02 and suffix in (".png", ".jpg", ".jpeg"):
                out = out_base.with_suffix(suffix)
                out.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(src, out)
                result.update(
                    out=out.relative_to(ROOT).as_posix(),
                    w=width,
                    h=height,
                    bytes=out.stat().st_size,
                    format=suffix.lstrip("."),
                )
                return result

            out = out_base.with_suffix(f".{chosen_format}")
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_bytes(chosen)
            result.update(
                out=out.relative_to(ROOT).as_posix(),
                w=width,
                h=height,
                bytes=len(chosen),
                format=chosen_format,
            )
            return result
    except Exception as exc:  # keep the build moving, report the failure
        result["error"] = f"{type(exc).__name__}: {exc}"
        return result


def load_done() -> set[str]:
    done: set[str] = set()
    if not RESULTS_FILE.exists():
        return done
    with RESULTS_FILE.open("r", encoding="utf-8") as handle:
        for line in handle:
            try:
                row = json.loads(line)
                if row.get("outBase") and row.get("out"):
                    done.add(row["outBase"])
            except Exception:
                continue
    return done


def main() -> int:
    if not JOBS_FILE.exists():
        print("image-jobs.json not found; run the Node scan first.", file=sys.stderr)
        return 1
    jobs = json.loads(JOBS_FILE.read_text(encoding="utf-8"))["jobs"]
    BUILD.mkdir(parents=True, exist_ok=True)
    done = load_done()
    pending = [job for job in jobs if job["outBase"] not in done]
    print(f"images: {len(jobs)} total, {len(done)} already done, {len(pending)} pending")

    if not pending:
        return 0

    workers = max(2, min(8, (os.cpu_count() or 4)))
    started = time.time()
    ok = failed = 0
    with RESULTS_FILE.open("a", encoding="utf-8") as results, ProcessPoolExecutor(max_workers=workers) as pool:
        futures = {pool.submit(process, job): job for job in pending}
        for index, future in enumerate(as_completed(futures), 1):
            row = future.result()
            results.write(json.dumps(row, ensure_ascii=False) + "\n")
            results.flush()
            if row.get("error"):
                failed += 1
            else:
                ok += 1
            if index % 100 == 0 or index == len(pending):
                elapsed = time.time() - started
                rate = index / elapsed if elapsed else 0
                remaining = (len(pending) - index) / rate if rate else 0
                print(
                    f"  {index}/{len(pending)} · ok {ok} · gagal {failed} · "
                    f"{rate:.1f} img/s · sisa ±{remaining/60:.1f} menit",
                    flush=True,
                )

    print(f"images done in {(time.time()-started)/60:.1f} minutes: {ok} ok, {failed} failed")
    return 0 if failed == 0 else 2


if __name__ == "__main__":
    raise SystemExit(main())
