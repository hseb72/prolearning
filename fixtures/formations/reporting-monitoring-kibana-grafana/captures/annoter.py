#!/usr/bin/env python3
"""Pose les repères numérotés sur les captures et écrit les images de `assets/`.

    python3 annoter.py <dossier-des-captures> [id ...]

Pour chaque <id>.png / <id>.json produits par `capturer.cjs` : un cadre orange
(#E07A2E, la couleur de la marque) autour de chaque élément cité, une pastille
numérotée à son coin, puis découpe de la zone utile et réduction à 1 600 pixels
de large au plus. Sortie : ../assets/<id>.webp. Demande Pillow.
"""

import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(os.path.dirname(HERE), "assets")
ORANGE = (224, 122, 46)
ECHELLE = 2  # densité des captures
LARGEUR_MAX = 1600
POLICES = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    "/Library/Fonts/Arial Bold.ttf",
]


def police(taille):
    for chemin in POLICES:
        if os.path.exists(chemin):
            return ImageFont.truetype(chemin, taille)
    return ImageFont.load_default(taille)


def annoter(dossier, ident):
    image = Image.open(os.path.join(dossier, ident + ".png")).convert("RGB")
    with open(os.path.join(dossier, ident + ".json"), encoding="utf-8") as f:
        info = json.load(f)
    W, H = image.size
    s = ECHELLE
    # zone gardée, calculée d'abord pour placer les pastilles hors des cadres
    cx0, cy0, cx1, cy1 = 0, 0, W, H
    zone = info.get("zone")
    if zone:
        m = info.get("marge", 24)
        x0, y0 = zone["x"], zone["y"]
        x1, y1 = zone["x"] + zone["w"], zone["y"] + zone["h"]
        for r in info["reperes"]:  # la zone englobe toujours les repères
            x0, y0 = min(x0, r["x"] - m), min(y0, r["y"] - m)
            x1, y1 = max(x1, r["x"] + r["w"] + m), max(y1, r["y"] + r["h"] + m)
        cx0, cy0, cx1, cy1 = max(0, int(x0 * s)), max(0, int(y0 * s)), min(W, int(x1 * s)), min(H, int(y1 * s))
    d = ImageDraw.Draw(image)
    f = police(26)
    cadres = []
    for r in info["reperes"]:
        x0, y0 = r["x"] * s - 6, r["y"] * s - 6
        x1, y1 = (r["x"] + r["w"]) * s + 6, (r["y"] + r["h"]) * s + 6
        x0, y0, x1, y1 = max(x0, cx0 + 3), max(y0, cy0 + 3), min(x1, cx1 - 4), min(y1, cy1 - 4)
        d.rounded_rectangle([x0, y0, x1, y1], radius=10, outline=ORANGE, width=6)
        cadres.append((r["n"], x0, y0, x1, y1))
    R = 22
    for n, x0, y0, x1, y1 in cadres:
        # pastille au-dessus du cadre, à droite (les libellés sont à gauche) ; sinon à gauche, à droite, sinon sur le coin
        if y0 - 2 * R - 6 >= cy0:
            cx, cy = x1 - R, y0 - R - 4
        elif x0 - 2 * R - 8 >= cx0:
            cx, cy = x0 - R - 6, min(y0 + R + 2, y1 - R) if y1 - y0 > 2 * R else (y0 + y1) / 2
        elif x1 + 2 * R + 8 <= cx1:
            cx, cy = x1 + R + 6, min(y0 + R + 2, y1 - R) if y1 - y0 > 2 * R else (y0 + y1) / 2
        else:
            cx, cy = x0 + R, y0 + R
        cx = min(max(cx, cx0 + R + 2), cx1 - R - 2)
        cy = min(max(cy, cy0 + R + 2), cy1 - R - 2)
        d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=ORANGE, outline=(255, 255, 255), width=3)
        d.text((cx, cy), str(n), font=f, fill=(255, 255, 255), anchor="mm")
    if (cx0, cy0, cx1, cy1) != (0, 0, W, H):
        image = image.crop((cx0, cy0, cx1, cy1))
    if image.width > LARGEUR_MAX:
        image = image.resize((LARGEUR_MAX, round(image.height * LARGEUR_MAX / image.width)), Image.LANCZOS)
    os.makedirs(ASSETS, exist_ok=True)
    sortie = os.path.join(ASSETS, ident + ".webp")
    image.save(sortie, "WEBP", quality=82, method=6)
    return sortie, image.size, os.path.getsize(sortie)


def main():
    dossier = sys.argv[1]
    idents = sys.argv[2:] or sorted(n[:-5] for n in os.listdir(dossier) if n.endswith(".json"))
    for ident in idents:
        print(ident, end="  ", flush=True)
        sortie, (w, h), taille = annoter(dossier, ident)
        print(f"{os.path.relpath(sortie)}  {w}x{h}  {taille // 1024} Ko")


if __name__ == "__main__":
    main()
