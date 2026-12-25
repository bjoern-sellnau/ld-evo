#!/usr/bin/env python3
"""Mond-Texturen für den Film: Nahseite (±100° Länge) in der Teilung einer 8192er-Weltkarte.
  mond-farbe.jpg   Helligkeit und Farbe (USGS/Clementine, gemeinfrei; aus Stellarium: moon_4k.jpg)
  mond-relief.png  Rot/Grün = Steigung nach Osten/Norden (aus Stellarium: moon_normals.png, GPL v2+), Blau = Mare-Anteil
  mond-hoehe.png   Höhe in 16 Bit (Rot = obere, Grün = untere 8 Bit), aus den Steigungen zurückgerechnet — für den Schattenwurf
  mond-masse.json  Höhenbereich in Mondradien
Unterhalb der Kartenauflösung ergänzt das Skript Kleinkrater nach dem Größengesetz echter Mondkrater (fester Zufall).
Aufruf: python3 mond-karte.py <stellarium/textures> <zielordner>   (numpy, opencv, pillow). Die Texturen stecken im Debian/Ubuntu-Paket
stellarium-data (hier 23.4), Ordner usr/share/stellarium/textures."""
import numpy as np, sys, time, os
from PIL import Image
import cv2
Image.MAX_IMAGE_PIXELS = None
t0 = time.time()
d, ziel = os.path.join(sys.argv[1], ''), os.path.join(sys.argv[2], '')
n = np.asarray(Image.open(d + 'moon_normals.png').convert('RGB')).astype(np.float32) / 255 * 2 - 1
H, W, _ = n.shape
nx, ny, nz = n[..., 0], n[..., 1], np.maximum(n[..., 2], 0.2)
lat = (0.5 - (np.arange(H) + 0.5) / H) * np.pi
for a, b in ((0, 100), (100, 250), (250, 400), (400, 624), (624, 800), (800, 924), (924, 1024)):
    print(f'Breite {np.degrees(lat[a]):6.1f}…{np.degrees(lat[b-1]):6.1f}: Streuung nx {nx[a:b].std():.3f} ny {ny[a:b].std():.3f}')
gx = -nx / nz; gy = ny / nz  # dh/dx je Texel; Bildrichtung nach unten: dh/dy_bild = -(dh/dNord) = +ny/nz
gx -= gx.mean(1, keepdims=True)
gx2 = np.concatenate([gx, gx[::-1]], 0); gy2 = np.concatenate([gy, -gy[::-1]], 0)
fx = np.fft.fftfreq(W)[None, :] * 2 * np.pi; fy = np.fft.fftfreq(2 * H)[:, None] * 2 * np.pi
k2 = fx**2 + fy**2; k2[0, 0] = 1
h = np.real(np.fft.ifft2((-1j * fx * np.fft.fft2(gx2) - 1j * fy * np.fft.fft2(gy2)) / k2))[:H].astype(np.float32)
# langwelligen Fehler der Integration entfernen (große Becken bleiben über die Farbe sichtbar)
low = cv2.GaussianBlur(np.concatenate([h[:, -400:], h, h[:, :400]], 1), (0, 0), 42)[:, 400:-400]
h = h - low
print('Höhe nach Hochpass: Streuung %.3f Texel = %.2f km' % (h.std(), h.std() * 2 * np.pi / W * 1737))
# Nahseite ausschneiden, auf 8192er-Teilung hochrechnen
UP = 4; RAND = 100
c0 = int(W / 2 - W * RAND / 360) - 8; c1 = int(W / 2 + W * RAND / 360) + 8
hn = h[:, c0:c1]
hh = cv2.resize(hn, None, fx=UP, fy=UP, interpolation=cv2.INTER_CUBIC) * UP  # Höhe jetzt in feinen Texeln
off = 8 * UP; hh = hh[:, off:-off]
HH, WW = hh.shape; print('Raster', WW, HH)
col = Image.open(d + 'moon_4k.jpg').convert('RGB'); cw, ch = col.size
cc0 = cw / 2 - cw * RAND / 360; cc1 = cw / 2 + cw * RAND / 360
col = col.resize((WW, HH), Image.LANCZOS, box=(cc0, 0, cc1, ch))
C = np.asarray(col).astype(np.float32) / 255; lum = C.mean(-1)
meer = np.clip((0.60 - cv2.GaussianBlur(lum, (0, 0), 14)) / 0.14, 0, 1)  # 1 = Mare (dunkel), 0 = Hochland
print('Mare-Anteil', meer.mean())
latf = (0.5 - (np.arange(HH) + 0.5) / HH) * np.pi; cosl = np.maximum(np.cos(latf), 0.08)
# Kleinkrater: Größen nach Potenzgesetz, im Hochland dicht, im Mare selten; Profil: Schüssel, Wall, auslaufender Auswurf
rng = np.random.default_rng(2001)
N = 120000; rmin, rmax = 1.5, 12.0; u = rng.random(N)
r = (rmin**-2.3 + u * (rmax**-2.3 - rmin**-2.3)) ** (-1 / 2.3)
cy = np.arccos(1 - 2 * rng.random(N)) / np.pi * HH; cx = rng.random(N) * WW; keep = rng.random(N); alt = rng.random(N)  # alt = Verwitterung
add = np.zeros_like(hh); done = 0
for i in np.argsort(-r):
    y, x, ri = cy[i], cx[i], r[i]; iy = int(y); ix = int(x)
    if keep[i] > 1 - 0.955 * meer[min(iy, HH - 1), min(ix, WW - 1)]: continue
    cl = cosl[min(iy, HH - 1)]; ry = int(ri * 2.4) + 2; rx = int(ri * 2.4 / cl) + 2
    if rx > 160: continue
    y0, y1, x0, x1 = max(0, iy - ry), min(HH, iy + ry + 1), max(0, ix - rx), min(WW, ix + rx + 1)
    if y1 - y0 < 3 or x1 - x0 < 3: continue
    yy = (np.arange(y0, y1) - y)[:, None]; xx = ((np.arange(x0, x1) - x) * cl)[None, :]
    q = np.sqrt(yy**2 + xx**2) / ri
    frisch = 0.16 + 0.84 * alt[i] ** 2.4; depth = 0.27 * ri * frisch
    wall = 0.075 * ri * frisch; prof = np.where(q < 1, (q**2.2 - 1) * depth + wall, wall * np.exp(-((q - 1) / 0.42) ** 2))
    add[y0:y1, x0:x1] += prof; done += 1
print('Kleinkrater', done, '%.1fs' % (time.time() - t0))
def rausch(sig, amp):
    z = cv2.GaussianBlur(rng.standard_normal(hh.shape).astype(np.float32), (0, 0), sig); return z / z.std() * amp
grob = rausch(1.4, 0.08) + rausch(3.5, 0.15) + rausch(8, 0.24)
hh = hh + add + grob * (1 - 0.8 * meer)
# Steigungen (physikalisch: Ost-Abstand schrumpft mit cos Breite)
sx = np.zeros_like(hh); sx[:, 1:-1] = (hh[:, 2:] - hh[:, :-2]) / 2 / cosl[:, None]
sy = np.zeros_like(hh); sy[1:-1] = -(hh[2:] - hh[:-2]) / 2
print('Steigung Streuung Ost %.3f Nord %.3f' % (sx[600:-600].std(), sy[600:-600].std()))
R = np.stack([np.clip(sx / 2 + 0.5, 0, 1), np.clip(sy / 2 + 0.5, 0, 1), np.clip(meer, 0, 1)], -1)
Image.fromarray((R * 255 + 0.5).astype(np.uint8)).save(ziel + 'mond-relief.png', compress_level=6)
# Höhe in Radien: Texel * (2π/8192)
rad = 2 * np.pi / (W * UP); hr = hh * rad; lo, hi = np.percentile(hr, 0.01), np.percentile(hr, 99.99)
q = np.clip((hr - lo) / (hi - lo), 0, 1); q16 = (q * 65535 + 0.5).astype(np.uint16)
q16s = cv2.resize(q16, (WW // 2, HH // 2), interpolation=cv2.INTER_AREA)
P = np.zeros((HH // 2, WW // 2, 3), np.uint8); P[..., 0] = q16s >> 8; P[..., 1] = q16s & 255
Image.fromarray(P).save(ziel + 'mond-hoehe.png', compress_level=6)
Image.fromarray((np.clip(C, 0, 1) * 255 + 0.5).astype(np.uint8)).save(ziel + 'mond-farbe.jpg', quality=92, subsampling=0)
print('hmin %.6f hmax %.6f (Radien) = %.2f…%.2f km' % (lo, hi, lo * 1737, hi * 1737), '%.1fs' % (time.time() - t0))
open(ziel + 'mond-masse.json', 'w').write('{"lo":%.7f,"hi":%.7f,"rand":%d,"w":%d,"h":%d}' % (lo, hi, RAND, WW, HH))
