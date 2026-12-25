#!/usr/bin/env python3
"""Porträts von 2006 und 2009 nachzeichnen: Die Originale auf loona-designs.de sind klein (160×240 und 640×375), bestehen aber
schon aus Farbflächen. Das Skript bestimmt diese Flächen, rechnet ihre Umrisse weich hoch und trennt sie wieder scharf — nichts wird
dazugemalt. Aufruf: python3 portraets.py <ordner mit dcx07.jpg und about_splash_2009.jpg> <zielordner>   (numpy, opencv, pillow)"""
import sys, os
import numpy as np, cv2
from PIL import Image
QUELLE, ZIEL = sys.argv[1:3]
def kmeans(px, k, seed=3):
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 80, 0.1); cv2.setRNGSeed(seed)
    return cv2.kmeans(px.astype(np.float32), k, None, crit, 8, cv2.KMEANS_PP_CENTERS)[2]
def zeichne(img, k, up, sig, flach=7.0):
    a = np.asarray(img.convert('RGB')); h, w, _ = a.shape; L = cv2.cvtColor(a, cv2.COLOR_RGB2LAB).astype(np.float32)
    g = np.zeros((h, w), np.float32)
    for c in range(3): g = np.maximum(g, cv2.morphologyEx(L[..., c], cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)))
    cen = kmeans(L[g < flach], k)  # Farbmitten nur aus ruhigen Flächen, sonst werden Kanten zu eigenen Farben
    ss = 2; H, W = h * up * ss, w * up * ss
    d = np.stack([((L - c) ** 2).sum(-1) for c in cen], -1); wgt = np.exp(-(d - d.min(-1, keepdims=True)) / (2 * 8.0**2)); wgt /= wgt.sum(-1, keepdims=True)
    score = np.full((H, W), -1.0, np.float32); idx = np.zeros((H, W), np.uint8)
    for i in range(k):
        m = cv2.GaussianBlur(cv2.resize(wgt[..., i], (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), sig * up * ss); t = m > score; score[t] = m[t]; idx[t] = i
    rgb = cv2.cvtColor(np.clip(cen, 0, 255).astype(np.uint8)[None], cv2.COLOR_LAB2RGB)[0]
    return cv2.resize(rgb[idx], (W // ss, H // ss), interpolation=cv2.INTER_AREA)
r06 = zeichne(Image.open(os.path.join(QUELLE, 'dcx07.jpg')).crop((0, 1, 160, 240)), 8, 6, 0.6)
A = np.clip((r06.max(-1).astype(np.float32) - 6) / 22, 0, 1)  # Schwarz wird durchsichtig
Image.fromarray(np.dstack([r06, (A * 255).astype(np.uint8)])).save(os.path.join(ZIEL, 'portrait-2006.png'))
p09 = Image.open(os.path.join(QUELLE, 'about_splash_2009.jpg')).crop((0, 3, 208, 375)); a09 = np.asarray(p09.convert('RGB')); r09 = zeichne(p09, 18, 5, 0.55)
hsv = cv2.cvtColor(a09, cv2.COLOR_RGB2HSV); hell = cv2.morphologyEx(((hsv[..., 1] < 34) & (hsv[..., 2] > 168)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
lab = cv2.connectedComponents(hell, connectivity=4)[1]; grund = lab == lab[8, 200]  # heller Grund rechts oben = freistellen
m = cv2.GaussianBlur(cv2.resize((~grund).astype(np.float32), (r09.shape[1] * 2, r09.shape[0] * 2), interpolation=cv2.INTER_CUBIC), (0, 0), 6.0)
A = cv2.resize(np.clip((m - 0.66) / 0.05, 0, 1), (r09.shape[1], r09.shape[0]), interpolation=cv2.INTER_AREA)
Image.fromarray(np.dstack([r09, (A * 255).astype(np.uint8)])).save(os.path.join(ZIEL, 'portrait-2009.png'))
