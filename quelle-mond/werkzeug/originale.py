#!/usr/bin/env python3
"""Originalseiten von 2006 für die Kamerafahrten vergrößern (dreifach, ohne etwas zu ändern): Auftaktseite, Startseite und
„Informationen über mich“ — die Bilder ld06_01.jpg bis ld06_03.jpg aus der Galerie auf loona-designs.de/portfolio.htm.
Aufruf: python3 originale.py <ordner mit ld06_01.jpg …> <zielordner>   (pillow)"""
import os, sys
from PIL import Image, ImageFilter
QUELLE, ZIEL = sys.argv[1:3]
for name, ziel, ausschnitt in (('ld06_01.jpg', '2006-auftakt.jpg', None), ('ld06_02.jpg', '2006-start.jpg', None), ('ld06_03.jpg', '2006-ueber-mich.jpg', (0, 0, 1137, 830))):
    i = Image.open(os.path.join(QUELLE, name)).convert('RGB')
    if ausschnitt: i = i.crop(ausschnitt)
    i.resize((i.width * 3, i.height * 3), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 60, 2)).save(os.path.join(ZIEL, ziel), quality=90, subsampling=0)
