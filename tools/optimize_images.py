"""
Kelo3D — Compressor de imagens da vitrine
=========================================

Lê as fotos originais dos produtos em:
    assets/images/PNG/<Produto>/*.png   (fonte preferida, sem perdas)
    assets/images/JPG/<Produto>/*.jpg   (usada se não houver PNG)

Gera versões otimizadas para web em:
    assets/images/optimized/<produto>/<foto>-480.webp
    assets/images/optimized/<produto>/<foto>-960.webp
    assets/images/optimized/<produto>/<foto>-960.jpg   (fallback universal)

E escreve o manifesto usado pela vitrine:
    assets/js/product-images.js

Uso:
    python tools/optimize_images.py           # processa só o que mudou
    python tools/optimize_images.py --force   # reprocessa tudo

Requer: Pillow  (pip install Pillow)
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import unicodedata
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:  # pragma: no cover
    sys.exit("Pillow não encontrado. Instale com: pip install Pillow")

ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / "assets" / "images"
SOURCES = [IMAGES / "PNG", IMAGES / "JPG"]  # ordem = prioridade
OUTPUT = IMAGES / "optimized"
MANIFEST = ROOT / "assets" / "js" / "product-images.js"

WIDTHS = (480, 960)
WEBP_QUALITY = 78
JPG_QUALITY = 80
FALLBACK_WIDTH = 960
EXTS = {".png", ".jpg", ".jpeg"}


def slugify(text: str) -> str:
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def collect_sources() -> dict[str, dict[str, Path]]:
    """{ 'Calendario': { 'Calendario-22': Path(...png) } } — PNG tem prioridade."""
    products: dict[str, dict[str, Path]] = {}
    for base in SOURCES:
        if not base.is_dir():
            continue
        for folder in sorted(p for p in base.iterdir() if p.is_dir()):
            photos = products.setdefault(folder.name, {})
            for file in sorted(folder.iterdir()):
                if file.suffix.lower() in EXTS and file.stem not in photos:
                    photos[file.stem] = file
    return products


def is_fresh(src: Path, outputs: list[Path]) -> bool:
    mtime = src.stat().st_mtime
    return all(o.exists() and o.stat().st_mtime >= mtime for o in outputs)


def average_color(img: Image.Image) -> str:
    r, g, b = img.resize((1, 1), Image.Resampling.BOX).getpixel((0, 0))[:3]
    return f"#{r:02x}{g:02x}{b:02x}"


def process(src: Path, dest_dir: Path, stem: str, force: bool) -> tuple[dict, int, int]:
    dest_dir.mkdir(parents=True, exist_ok=True)
    targets = [dest_dir / f"{stem}-{w}.webp" for w in WIDTHS]
    fallback = dest_dir / f"{stem}-{FALLBACK_WIDTH}.jpg"
    all_outputs = targets + [fallback]

    with Image.open(src) as raw:
        img = ImageOps.exif_transpose(raw).convert("RGB")
        width, height = img.size
        color = average_color(img)

        if force or not is_fresh(src, all_outputs):
            for w, path in zip(WIDTHS, targets):
                resized = img if width <= w else img.resize(
                    (w, round(height * w / width)), Image.Resampling.LANCZOS
                )
                resized.save(path, "WEBP", quality=WEBP_QUALITY, method=6)

            fb = img if width <= FALLBACK_WIDTH else img.resize(
                (FALLBACK_WIDTH, round(height * FALLBACK_WIDTH / width)),
                Image.Resampling.LANCZOS,
            )
            fb.save(fallback, "JPEG", quality=JPG_QUALITY, optimize=True, progressive=True)

    rel = dest_dir.relative_to(ROOT).as_posix()
    entry = {
        "base": f"{rel}/{stem}",
        "widths": list(WIDTHS),
        "fallback": f"{rel}/{fallback.name}",
        "ratio": round(width / height, 4),
        "color": color,
    }
    out_bytes = sum(p.stat().st_size for p in all_outputs)
    return entry, src.stat().st_size, out_bytes


def main() -> None:
    parser = argparse.ArgumentParser(description="Otimiza as imagens da vitrine Kelo3D.")
    parser.add_argument("--force", action="store_true", help="reprocessa todas as imagens")
    args = parser.parse_args()

    products = collect_sources()
    if not products:
        sys.exit("Nenhuma imagem encontrada em assets/images/PNG ou assets/images/JPG.")

    manifest: dict[str, list[dict]] = {}
    total_in = total_out = 0

    for name, photos in products.items():
        slug = slugify(name)
        entries = []
        for stem, src in photos.items():
            entry, size_in, size_out = process(src, OUTPUT / slug, slugify(stem), args.force)
            entries.append(entry)
            total_in += size_in
            total_out += size_out
        manifest[name] = entries
        print(f"  {name:<18} {len(entries)} foto(s)")

    MANIFEST.write_text(
        "/* Gerado automaticamente por tools/optimize_images.py — não edite à mão. */\n"
        f"window.KELO_IMAGES = {json.dumps(manifest, indent=2, ensure_ascii=False)};\n",
        encoding="utf-8",
    )

    saved = 100 - (total_out / total_in * 100) if total_in else 0
    print(
        f"\nOriginais: {total_in / 1024 / 1024:.1f} MB  ->  "
        f"Otimizadas (todas as variantes): {total_out / 1024 / 1024:.1f} MB  "
        f"({saved:.0f}% menor)"
    )
    print(f"Manifesto: {MANIFEST.relative_to(ROOT).as_posix()}")


if __name__ == "__main__":
    main()
