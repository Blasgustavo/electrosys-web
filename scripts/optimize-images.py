from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PRES = ROOT / "assets" / "presentation"
MOVIL = ROOT / "assets" / "movil"

def export(src: Path, out_dir: Path, widths=(800, 1600)):
    out_dir.mkdir(parents=True, exist_ok=True)
    im = Image.open(src).convert("RGB")
    for w in widths:
        h = round(im.height * w / im.width)
        resized = im.resize((w, h), Image.LANCZOS)
        base = src.stem
        resized.save(out_dir / f"{base}-{w}.webp", "WEBP", quality=78, method=6)
        resized.save(out_dir / f"{base}-{w}.avif", "AVIF", quality=55)

for p in sorted(list(PRES.glob("*.jpg")) + list(PRES.glob("*.png"))):
    export(p, PRES / "opt")
for p in sorted(MOVIL.glob("*.jpg")):
    export(p, MOVIL / "opt", widths=(600, 1000))

logo = Image.open(ROOT / "assets" / "logo.png").convert("RGBA")
logo.thumbnail((192, 192), Image.LANCZOS)
logo.save(ROOT / "assets" / "logo-192.png", optimize=True)
print("OK optimized")
