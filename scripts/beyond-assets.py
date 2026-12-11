"""Bilder für den Modus „Jenseits der Zeit“ aus dem BEYOND-Projekt übernehmen.

Quelle: das private Repo kr511/beyond (Ordner public/beyond/). Die Orte und Figuren sind dort
mit der ChatGPT-Bildgenerierung entstanden (siehe docs/beyond/ASSETS.md). Die Referenzbilder aus
figuren/ werden NICHT übernommen. Lumi und der erstarrte Fuchs (char-lumi.png, char-fox.png) kamen
am 06.12.2026 dazu, ebenfalls mit ChatGPT erzeugt, mit Yukis Bild als Stilvorlage. Henrik ohne Maske (char-henrik.png) kam am 11.12.2026 dazu,
ebenfalls ChatGPT, mit dem Chronisten als Stilvorlage. Das Archiv unter dem Brunnen (veyra-archive.png)
entstand am selben Tag mit dem Tempel als Stilvorlage, ebenso Brumo erwacht (char-brumo-awake.png,
Vorlage: Brumo).

    python scripts/beyond-assets.py ../spiel

- Orte: 1254 × 1254, als WebP nach public/beyond/rooms/
- Figuren: auf den sichtbaren Umriss zugeschnitten, 520 px hoch, als WebP nach public/beyond/figures/
Am Ende stehen die Maße der Figuren auf der Konsole (für game/beyond/figures.ts).
Braucht Pillow (pip install pillow).
"""
import json
import sys
from pathlib import Path

from PIL import Image

ROOMS = ["auralis-island", "auralis-workshop", "auralis-bridge", "veyra-village", "veyra-market", "veyra-archive", "elyndra-forest", "elyndra-temple", "elyndra-portal"]
FIGURES = ["yuki", "elara", "brumo", "piko", "chronist", "lumi", "fox", "henrik", "brumo-awake"]


def main():
    source = Path(sys.argv[1] if len(sys.argv) > 1 else "../spiel") / "public" / "beyond"
    target = Path(__file__).resolve().parent.parent / "public" / "beyond"
    (target / "rooms").mkdir(parents=True, exist_ok=True)
    (target / "figures").mkdir(parents=True, exist_ok=True)
    for name in ROOMS:
        image = Image.open(source / f"{name}.png").convert("RGB")
        image.save(target / "rooms" / f"{name}.webp", "WEBP", quality=82, method=6)
    sizes = {}
    for name in FIGURES:
        image = Image.open(source / f"char-{name}.png").convert("RGBA")
        alpha = image.getchannel("A").point(lambda value: 255 if value > 24 else 0)
        image = image.crop(alpha.getbbox())
        height = 520
        width = round(image.width * height / image.height)
        image = image.resize((width, height), Image.LANCZOS)
        image.save(target / "figures" / f"{name}.webp", "WEBP", quality=90, method=6)
        sizes[name] = [width, height]
    print(json.dumps(sizes))


if __name__ == "__main__":
    main()
