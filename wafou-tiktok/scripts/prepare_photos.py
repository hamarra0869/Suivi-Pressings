#!/usr/bin/env python3
"""Télécharge les photos et le logo depuis lewafou.com et prépare les cadrages du film.

    python3 scripts/prepare_photos.py

Les fichiers vont dans assets/photos/ (ignoré par git : ce sont les images du client).
Sélection : uniquement des photos sans personne ni animal (nature morte). Les recadrages
excluent aussi les tableaux représentant des visages.
Dépendance : Pillow (pip install pillow).
"""
import io
import json
import os
import urllib.request

from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "photos")
BASE = "https://www.lewafou.com/wp-content/uploads/"

# Fenêtre du cadre : 916 x 966. On prépare 1060 x 1118 (marge pour le zoom lent).
PW, PH = 1060, 1118
# Panoramas : hauteur 1060, largeur libre (le film fait un panoramique).
PANO_H = 1060

PHOTOS = {
    # nom          : (fichier sur le site, cadrage (x0, y0, x1, y1) ou "pano")
    "facade":      ("2024/08/ACCUEIL-HERO-IMAGE-01.jpg", "pano"),
    "paillote":    ("2024/08/ACCUEIL-HERO-IMAGE-04.jpg", "pano"),
    "piscine":     ("2024/08/ACCUEIL-HERO-IMAGE-02.jpg", "pano"),
    "jardin":      ("2024/08/ACCUEIL-HERO-IMAGE-03.jpg", (820, 0, 1484, 700)),   # partie droite, sans silhouette
    "clubs":       ("2024/07/HEBERGEMENT-CLUBS-01.jpg", (560, 0, 2056, 1578)),
    "luxes":       ("2024/07/HEBERGEMENT-LUXES-01.jpg", (300, 0, 1756, 1536)),
    "suites":      ("2024/07/HEBERGEMENT-SUITES-01.jpg", (760, 0, 2216, 1536)),
    "prestiges":   ("2024/07/HEBERGEMENT-PRESTIGES-01.jpg", (0, 420, 1150, 1633)),  # lit seul, tableau exclu
    "assiette":    ("2024/08/ACCUEIL-SLIDESHOW-02.jpg", (250, 0, 914, 700)),
    "diner":       ("2024/07/RESTAURATION-DINER-GALA-PERSONALISE.jpg", (420, 0, 1876, 1536)),
    # version courte buffet : centre de la table seulement (convives, mains et nageur hors cadre)
    "table-buffet": ("2024/07/CORPORATE-BREAKFAST.jpg", (865, 690, 1415, 1270)),
    # film S10 : haut des deux verres seulement (mains et silhouettes floues hors cadre)
    "cocktails":   ("2024/07/RESTAURATION-COCKTAILS-GOURMANDS.jpg", (640, 0, 1437, 840)),
    "s-paillote":  ("2024/07/EVENEMENTIEL-PAILLOTE-01.jpg", (120, 0, 768, 683)),
    "s-bandama":   ("2024/07/EVENEMENTIEL-BANDAMA-01.jpg", (420, 0, 1876, 1536)),
    "s-comoe":     ("2024/07/EVENEMENTIEL-COMOE-01.jpg", (700, 0, 2156, 1536)),
    "s-cavally":   ("2024/07/EVENEMENTIEL-CAVALLY-01.jpg", (150, 0, 798, 683)),
    "fond-marron": ("2024/06/Fond-Marron.jpg", "full"),
}
LOGO = "2024/08/lewafou_logo_600x600.png"


def get(path):
    req = urllib.request.Request(BASE + path, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return Image.open(io.BytesIO(r.read()))


def sharpen_if_upscaled(im, factor):
    return im.filter(ImageFilter.UnsharpMask(radius=1.4, percent=70, threshold=2)) if factor > 1.05 else im


def main():
    os.makedirs(OUT, exist_ok=True)
    meta = {}
    for name, (path, crop) in PHOTOS.items():
        src = get(path).convert("RGB")
        if crop == "pano":
            k = PANO_H / src.height
            im = src.resize((round(src.width * k), PANO_H), Image.LANCZOS)
        elif crop == "full":
            k = 1.0
            im = src
        else:
            im = src.crop(crop)
            k = PW / im.width
            im = im.resize((PW, PH), Image.LANCZOS)
        im = sharpen_if_upscaled(im, k)
        im.save(os.path.join(OUT, name + ".jpg"), quality=92, optimize=True)
        meta[name] = {"w": im.width, "h": im.height, "upscale": round(k, 2), "source": BASE + path}
        print(f"{name:12s} {im.width}x{im.height}  agrandissement x{k:.2f}")
    logo = get(LOGO).convert("RGB")
    logo.save(os.path.join(OUT, "logo.png"))
    meta["logo"] = {"w": logo.width, "h": logo.height, "source": BASE + LOGO}
    with open(os.path.join(OUT, "photos.json"), "w") as f:
        json.dump(meta, f, indent=1)
    print("logo         600x600 (fichier original du site)")


if __name__ == "__main__":
    main()
