#!/usr/bin/env python3
"""Musik zum Trailer „Zunehmend seit 2001.“ — 80 BPM, 32 Takte zu 3 Sekunden, d-Moll nach D-Dur.
Das Leitmotiv der loona!-Trailer (Dm · B♭ · F · C) neu gesetzt für Klavier, Streicher, Horn, Harfe und Celesta.
Klänge: MuseScore General (MIT, Teile gemeinfrei/CC0) über FluidSynth; Geräusche (Modem, Klick, Rauschen) selbst erzeugt.
Aufruf: python3 partitur.py <soundfont.sf2> <ausgabe.wav> [arbeitsordner]"""
import sys, os, subprocess, random, math
from concurrent.futures import ThreadPoolExecutor
import numpy as np, mido, soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt, sosfiltfilt
SR = 48000; BPM = 80; B = 60 / BPM; BARS = 32; LEN = BARS * 4 * B
random.seed(2001); rng = np.random.default_rng(2001)
bt = lambda bar, beat=1.0: (bar - 1) * 4 + (beat - 1)            # Takt/Schlag -> Schläge ab 0

# ---------- Stimmen ----------
class St:
    """Eine Stimme: Klang (Bank, Programm), Noten, Regler. exp = Klang mit Dynamik über CC2."""
    def __init__(s, name, bank, prog, gain=0.0, pan=0.0, wet=0.3, hp=30, lp=20000, drum=False, exp=False, hum=0.008):
        s.name, s.bank, s.prog, s.gain, s.pan, s.wet, s.hp, s.lp, s.drum, s.exp, s.hum = name, bank, prog, gain, pan, wet, hp, lp, drum, exp, hum; s.n = []; s.c = []
    def note(s, t, d, p, v): s.n.append((t, d, p, v))
    def akk(s, t, d, ps, v): [s.note(t, d, p, v) for p in ps]
    def dyn(s, pts, cc=None):
        cc = cc or (2 if s.exp else 11)
        for (t0, a), (t1, b) in zip(pts, pts[1:]):
            k = max(1, int((t1 - t0) * 8))
            for i in range(k): s.c.append((t0 + (t1 - t0) * i / k, cc, a + (b - a) * i / k))
        s.c.append((pts[-1][0], cc, pts[-1][1]))
    def midi(s, path):
        m = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); m.tracks.append(tr); ch = 9 if s.drum else 0
        ev = [(0, 0, mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(BPM))), (0, 1, mido.Message('control_change', channel=ch, control=0, value=s.bank if not s.drum else 0)), (0, 2, mido.Message('program_change', channel=ch, program=s.prog))]
        for t, cc, v in s.c: ev.append((int(max(0, t) * 960), 3, mido.Message('control_change', channel=ch, control=cc, value=int(max(0, min(127, v))))))
        je = {}
        for t, d, p, v in s.n:
            j = random.gauss(0, s.hum) / B; a = int(max(0, t + j) * 960) + 1; je.setdefault(p, []).append([a, a + int(max(0.05, d) * 960), int(max(1, min(127, v + random.gauss(0, 2.2))))])
        for p, L in je.items():  # derselbe Ton darf sich nicht selbst abschneiden: Ende vor den nächsten Anschlag legen
            L.sort()
            for x, y in zip(L, L[1:]): x[1] = min(x[1], y[0] - 12)
            for a, e, vv in L:
                if e > a: ev.append((a, 5, mido.Message('note_on', channel=ch, note=p, velocity=vv))); ev.append((e, 4, mido.Message('note_off', channel=ch, note=p, velocity=0)))
        ev.sort(key=lambda x: (x[0], x[1])); last = 0
        for t, _, msg in ev: msg.time = t - last; last = t; tr.append(msg)
        tr.append(mido.MetaMessage('end_of_track', time=960 * 8)); m.save(path)

klavier = St('klavier', 0, 0, 3.0, -0.05, 0.34, 40)
bass    = St('baesse', 51, 49, 1.0, 0.18, 0.28, 28, exp=True)
celli   = St('celli', 41, 49, 0.5, 0.22, 0.34, 45, exp=True)
bratsche= St('bratschen', 31, 49, 0.0, 0.08, 0.36, 80, exp=True)
geige1  = St('geigen1', 21, 49, 0.0, -0.24, 0.38, 120, exp=True)
geige2  = St('geigen2', 26, 49, 0.0, -0.10, 0.38, 120, exp=True)
trem    = St('tremolo', 21, 44, -2.0, -0.2, 0.42, 160, exp=True)
celloS  = St('cello-solo', 17, 42, 3.0, 0.10, 0.34, 60, exp=True)
geigeS  = St('geige-solo', 18, 40, 6.5, -0.12, 0.40, 150, exp=True)
ost1    = St('ostinato-hoch', 25, 48, -1.0, -0.18, 0.26, 120)
ost2    = St('ostinato-mitte', 30, 48, -0.5, 0.12, 0.26, 90)
ost3    = St('ostinato-tief', 40, 48, 1.0, 0.24, 0.24, 45)
bassF   = St('baesse-kurz', 50, 48, 1.5, 0.12, 0.2, 28)
pizz    = St('pizzicato', 20, 45, 9.0, -0.15, 0.34, 100)
pizzT   = St('pizzicato-tief', 40, 45, 9.0, 0.2, 0.32, 45)
celesta = St('celesta', 0, 8, 6.0, 0.16, 0.40, 200)
dose    = St('spieldose', 0, 10, 1.0, -0.28, 0.42, 250)
harfe   = St('harfe', 0, 46, 1.0, 0.30, 0.42, 70)
glock   = St('glockenspiel', 0, 9, -7.0, 0.22, 0.5, 400)
horn    = St('hoerner', 17, 60, 0.0, -0.22, 0.46, 60, exp=True)
tromp   = St('trompeten', 17, 56, -5.0, 0.18, 0.46, 120, exp=True)
pos     = St('posaunen', 17, 57, -3.5, 0.16, 0.42, 45, exp=True)
chor    = St('chor', 17, 52, -3.0, 0.0, 0.55, 120, exp=True)
glas    = St('glas', 17, 92, -3.0, 0.0, 0.6, 250, exp=True)
pauke   = St('pauken', 0, 47, 0.0, 0.06, 0.4, 35)
trommel = St('trommeln', 128, 48, 0.0, 0.0, 0.36, 28, drum=True, hum=0.004)
ALLE = [klavier, bass, celli, bratsche, geige1, geige2, trem, celloS, geigeS, ost1, ost2, ost3, bassF, pizz, pizzT, celesta, dose, harfe, glock, horn, tromp, pos, chor, glas, pauke, trommel]

MOT = {'Dm': [(0, 69, 1.5), (1.5, 74, .5), (2, 72, 1), (3, 69, 1)], 'Bb': [(0, 65, 1.5), (1.5, 70, .5), (2, 69, 2)], 'F': [(0, 69, 1.5), (1.5, 72, .5), (2, 77, 1), (3, 76, 1)],
       'C': [(0, 76, 1.5), (1.5, 74, .5), (2, 72, 1), (3, 67, 1)], 'Gm': [(0, 67, 1.5), (1.5, 70, .5), (2, 74, 2)], 'A': [(0, 69, 1.5), (1.5, 73, .5), (2, 76, 2)], 'D': [(0, 69, 1.5), (1.5, 74, .5), (2, 78, 2)]}
def motiv(st, bar, ch, okt, v, leg=1.03, weg=()):
    for t, p, d in MOT[ch]:
        if t in weg: continue
        st.note(bt(bar) + t, d * leg, p + okt, v + (4 if t == 0 else 0))
def arp(st, bar, noten, v, schritt=0.5, d=None, von=1, bis=5, dv=0):
    n = int((bis - von) / schritt)
    for i in range(n): st.note(bt(bar, von) + i * schritt, d or schritt * 1.8, noten[i % len(noten)], v + dv * i / max(1, n) + (5 if i % 4 == 0 else 0))

# ---------- I. Dunkel (Takt 1–4) ----------
bass.dyn([(0, 8), (bt(2), 30), (bt(4), 44), (bt(5), 62)]); bass.note(0, 4.1, 38, 80); bass.note(bt(2), 4.1, 38, 80); bass.note(bt(3), 4.1, 36, 80); bass.note(bt(4), 4.0, 36, 80)
celli.dyn([(0, 6), (bt(2), 26), (bt(4), 40), (bt(5), 64)]); celli.note(0.5, 3.6, 45, 80); celli.akk(bt(2), 4.1, [46, 53], 80); celli.akk(bt(3), 4.1, [48, 53], 80); celli.akk(bt(4), 2.05, [48, 53], 80); celli.akk(bt(4, 3), 2, [48, 55], 80)
glas.dyn([(0, 4), (bt(1, 4), 34), (bt(3), 40), (bt(5), 58)]); glas.akk(1, 3.2, [81, 86], 70); glas.akk(bt(2), 4, [77, 86], 70); glas.akk(bt(3), 4, [77, 84], 70); glas.akk(bt(4), 4, [79, 84], 70)
for b, k, p, v, d in [(1, 3, 69, 44, 3), (2, 1, 74, 50, 2.4), (2, 1, 50, 40, 4), (2, 3, 72, 46, 1.6), (2, 4, 69, 42, 2.4), (3, 2, 65, 44, 2), (3, 3, 69, 46, 2), (3, 1, 53, 40, 4), (4, 1, 67, 50, 1.5), (4, 1, 48, 42, 4), (4, 2, 72, 52, 1.4), (4, 3, 74, 56, 1.4), (4, 4, 76, 60, 1.2)]: klavier.note(bt(b, k), d, p, v)
trem.dyn([(bt(3), 6), (bt(4), 30), (bt(4, 4), 66), (bt(5), 84), (bt(5, 1.6), 0)]); trem.akk(bt(3), 4, [77, 81], 70); trem.akk(bt(4), 4.2, [76, 79, 84], 74)
for i, p in enumerate([48, 50, 52, 55, 57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84]): harfe.note(bt(4, 3) + i * 0.125, 1.8, p, 44 + i * 2.2)
# ---------- II. 2006 (5–8): hell, leicht, ein wenig Spieluhr ----------
harfe.akk(bt(5), 3, [53, 65, 77, 89], 66); celesta.note(bt(5), 2, 89, 60)
for bar, ch in ((5, 'F'), (6, 'C'), (7, 'Dm'), (8, 'Bb')): motiv(celesta, bar, ch, 12, 66 if bar < 7 else 54, 1.2)
D8 = {5: [77, 84, 81, 84], 6: [76, 84, 79, 84], 7: [74, 81, 77, 81], 8: [74, 82, 77, 82]}
for bar in (5, 6, 7, 8): arp(dose, bar, D8[bar], 52 if bar < 7 else 42, 0.5, 0.9)
for bar, tief, mitte in ((5, (41, 48), (65, 69, 72)), (6, (40, 48), (64, 67, 72))):
    for k in (1, 3): pizzT.note(bt(bar, k), .5, tief[(k - 1) // 2], 74)
    for k in (2, 4): pizz.akk(bt(bar, k), .4, mitte, 58)
    klavier.akk(bt(bar), 3.6, [tief[0] + 12, *mitte[:2]], 42)
pizzT.note(bt(7), .5, 38, 70); pizz.akk(bt(7, 2), .4, (62, 65, 69), 46); pizzT.note(bt(7, 3), .5, 45, 56)
bratsche.dyn([(bt(6, 3), 10), (bt(7), 36), (bt(8), 46), (bt(9), 40), (bt(11), 46), (bt(12), 62), (bt(13), 92)]); bratsche.akk(bt(7), 4.1, [57, 62, 65], 74); bratsche.akk(bt(8), 4.1, [58, 62, 65], 74)
celli.dyn([(bt(6, 4), 8), (bt(7), 38), (bt(8), 48), (bt(9), 36)]); celli.note(bt(7), 4.1, 50, 78); celli.note(bt(8), 4.1, 46, 78)
klavier.akk(bt(7), 3.8, [50, 57, 60, 65], 44); klavier.akk(bt(8), 3.8, [46, 53, 60, 62], 44); motiv(klavier, 8, 'Bb', 0, 48, 1.4)
# ---------- III. Bjoern (9–10): Cello singt das Motiv ----------
celloS.dyn([(bt(8, 4.5), 30), (bt(9), 74), (bt(9, 3), 92), (bt(10), 78), (bt(10, 3), 96), (bt(10, 4.8), 52)])
motiv(celloS, 9, 'Dm', -12, 92, 1.02); motiv(celloS, 10, 'Bb', -12, 92, 1.0)
arp(klavier, 9, [50, 57, 62, 65, 69, 65, 62, 57], 47); arp(klavier, 10, [46, 53, 58, 62, 65, 62, 58, 53], 48)
bratsche.akk(bt(9), 4.1, [57, 62, 65], 72); bratsche.akk(bt(10), 4.1, [58, 62, 65], 72); bass.dyn([(bt(8, 4.5), 24), (bt(9), 66), (bt(11), 66), (bt(12), 74), (bt(13), 96)]); bass.note(bt(9), 4, 38, 80); bass.note(bt(10), 4, 34, 80)
geige2.dyn([(bt(9, 3), 8), (bt(10), 34), (bt(11), 44), (bt(12), 60), (bt(13), 90)]); geige2.akk(bt(9, 3), 2, [69, 74], 70); geige2.akk(bt(10), 4, [70, 74], 70)
# ---------- IV. Beruf (11–12): der Puls setzt ein ----------
arp(ost2, 11, [60, 65, 69, 65], 56, 0.5, 0.42, dv=8); arp(ost2, 12, [60, 64, 67, 64], 64, 0.5, 0.42, dv=14); arp(ost3, 11, [53, 53, 48, 53], 60, 0.5, 0.42, dv=8); arp(ost3, 12, [48, 48, 43, 48], 68, 0.5, 0.42, dv=14)
arp(ost1, 12, [72, 76, 79, 76], 52, 0.25, 0.22, von=3, dv=22)
geige1.dyn([(bt(10, 4.5), 20), (bt(11), 58), (bt(11, 3), 74), (bt(12), 72), (bt(12, 4), 92), (bt(13), 108), (bt(14), 104), (bt(14, 4), 84), (bt(15), 30)])
motiv(geige1, 11, 'F', 0, 90); motiv(geige1, 12, 'C', 0, 92)
horn.dyn([(bt(11), 26), (bt(12), 50), (bt(12, 4), 78), (bt(13), 108), (bt(14), 104), (bt(14, 4), 78), (bt(15), 20)]); horn.akk(bt(11), 4, [53, 57, 60], 84); horn.akk(bt(12), 4, [52, 55, 60], 88)
bass.note(bt(11), 4, 41, 82); bass.note(bt(12), 4, 36, 84); bratsche.akk(bt(11), 4, [60, 65], 74); bratsche.akk(bt(12), 4, [60, 64], 76); geige2.akk(bt(11), 4, [65, 69], 74); geige2.akk(bt(12), 4, [67, 72], 76)
klavier.akk(bt(11), 3.8, [41, 53, 60, 65], 52); klavier.akk(bt(12), 3.8, [36, 48, 55, 64], 58); pauke.note(bt(11), 1, 41, 48); pauke.note(bt(11, 3), 1, 41, 40); pauke.note(bt(12), 1, 36, 54)
for i in range(16): pauke.note(bt(12, 3) + i * 0.125, 0.2, 41 if i % 2 else 41, 34 + i * 3.4)
for i in range(12): trommel.note(bt(12, 2) + i * 0.25, 0.4, 59, 18 + i * 5)
# ---------- V. Gold (13–14) ----------
geige1.akk(bt(13), 4, [82, 86], 100); geige1.akk(bt(14), 4, [79, 84], 98); geige2.akk(bt(13), 4, [74, 77], 96); geige2.dyn([(bt(14), 90), (bt(14, 4), 70), (bt(15), 26)]); geige2.akk(bt(14), 4, [72, 76], 94)
bratsche.dyn([(bt(13), 92), (bt(14, 3), 84), (bt(15), 34), (bt(16, 4), 48), (bt(17), 50)]); bratsche.akk(bt(13), 4, [62, 65, 70], 92); bratsche.akk(bt(14), 4, [60, 64, 67], 90)
bass.dyn([(bt(13), 96), (bt(14, 3), 84), (bt(15), 34), (bt(16), 40), (bt(17), 52)]); bass.akk(bt(13), 4, [34, 46], 96); bass.akk(bt(14), 4, [36, 48], 92)
horn.akk(bt(13), 1.5, [58, 62, 65], 104); horn.akk(bt(13, 2.5), .5, [58, 62, 65], 98); horn.akk(bt(13, 3), 2, [62, 65, 70], 106); horn.akk(bt(14), 1.5, [60, 64, 67], 104); horn.akk(bt(14, 2.5), .5, [60, 62, 67], 98); horn.akk(bt(14, 3), 1.8, [60, 64, 72], 100)
tromp.dyn([(bt(13), 88), (bt(13, 3), 100), (bt(14), 92), (bt(14, 4), 60)]); 
for t, p, d in [(0, 65, 1.5), (1.5, 70, .5), (2, 74, 2), (4, 76, 1.5), (5.5, 74, .5), (6, 72, 1.8)]: tromp.note(bt(13) + t, d, p, 98)
pos.dyn([(bt(13), 84), (bt(14, 4), 60)]); pos.akk(bt(13), 4, [46, 53], 92); pos.akk(bt(14), 3.6, [48, 55], 90)
for bar, ns in ((13, [82, 86, 89, 94]), (14, [84, 88, 91, 96])):
    arp(glock, bar, ns, 58, 0.25, 0.8, bis=4.5, dv=-22); arp(harfe, bar, [n - 24 for n in ns] + [n - 12 for n in ns], 62, 0.25, 1.4, dv=-18)
arp(ost2, 13, [58, 62, 65, 62], 74, 0.5, 0.42); arp(ost2, 14, [60, 64, 67, 64], 72, 0.5, 0.42, dv=-22); arp(ost3, 13, [46, 46, 53, 46], 80, 0.5, 0.42); arp(ost3, 14, [48, 48, 43, 48], 76, 0.5, 0.42, dv=-26)
trommel.note(bt(13), 3, 57, 92); trommel.note(bt(13), 2, 36, 104); trommel.note(bt(14), 2, 36, 84); pauke.note(bt(13), 1.5, 46, 100); pauke.note(bt(13, 3), 1, 41, 70); pauke.note(bt(14), 1.5, 36, 88)
klavier.akk(bt(13), 3.8, [34, 46, 58, 65, 70, 74], 78); klavier.akk(bt(14), 3.8, [36, 48, 60, 67, 72, 76], 72)
# ---------- VI. Licht (15–16): das Cello gibt die Phrase an die Geige weiter ----------
celloS.dyn([(bt(14, 4.7), 26), (bt(15), 70), (bt(15, 3), 94), (bt(15, 4.9), 60), (bt(16), 44), (bt(16, 3), 26)]); motiv(celloS, 15, 'Gm', -12, 92, 1.02); celloS.note(bt(16), 2.6, 57, 80)
geigeS.dyn([(bt(15, 4.7), 22), (bt(16), 66), (bt(16, 3), 92), (bt(16, 4.8), 66), (bt(17, 1.5), 0)]); motiv(geigeS, 16, 'A', 0, 92, 1.02)
arp(harfe, 15, [43, 55, 58, 62, 65, 62, 58, 55], 50); arp(harfe, 16, [45, 52, 57, 61, 64, 61, 57, 52], 50, bis=3); arp(harfe, 16, [45, 52, 57, 61, 64, 69, 73, 76], 52, von=3, dv=8)
bratsche.akk(bt(15), 4.1, [58, 62, 65], 72); bratsche.akk(bt(16), 4.05, [57, 61, 64], 72); bass.note(bt(15), 4, 43, 80); bass.note(bt(16), 4, 45, 80)
celesta.akk(bt(16), 2.5, [81, 88], 58); glock.note(bt(16), 2, 100, 40); klavier.note(bt(15), 3.6, 43, 44); klavier.note(bt(16), 3.6, 45, 46)
# ---------- VII. Über 300 Vollmonde (17–18): der Zeitraffer zieht an ----------
arp(ost3, 17, [50, 50, 45, 50], 60, 0.5, 0.4, dv=12); arp(ost2, 17, [62, 65, 69, 65], 54, 0.5, 0.4, dv=14); arp(ost1, 17, [74, 77, 81, 77], 46, 0.25, 0.22, von=3, dv=14)
arp(ost3, 18, [46, 46, 53, 46], 74, 0.5, 0.4, bis=3); arp(ost3, 18, [48, 48, 55, 48], 82, 0.25, 0.22, von=3, bis=4.75, dv=18)
arp(ost2, 18, [58, 62, 65, 62], 70, 0.25, 0.22, bis=3, dv=8); arp(ost2, 18, [60, 64, 67, 64], 80, 0.25, 0.22, von=3, bis=4.75, dv=18); arp(ost1, 18, [70, 74, 77, 74], 64, 0.25, 0.22, bis=3, dv=8); arp(ost1, 18, [72, 76, 79, 76], 74, 0.25, 0.22, von=3, bis=4.75, dv=20)
arp(pizz, 17, [74, 81, 77, 81], 50, 0.25, 0.3, dv=16); arp(dose, 17, [86, 93, 89, 93], 44, 0.25, 0.4, dv=14); arp(dose, 18, [84, 91, 88, 91], 58, 0.25, 0.4, bis=4.75, dv=14)
trem.dyn([(bt(17), 12), (bt(18), 46), (bt(18, 4.6), 100), (bt(18, 4.8), 0)]); trem.akk(bt(17), 4, [77, 81], 78); trem.akk(bt(18), 2, [82, 86], 84); trem.akk(bt(18, 3), 1.75, [84, 88], 92)
bass.dyn([(bt(17), 46), (bt(18), 70), (bt(18, 4.6), 100), (bt(18, 4.8), 0)]); bass.note(bt(17), 4, 38, 84); bass.note(bt(18), 2, 34, 88); bass.note(bt(18, 3), 1.75, 36, 92)
horn.dyn([(bt(17, 3), 14), (bt(18), 46), (bt(18, 4.6), 100), (bt(18, 4.8), 0)]); horn.akk(bt(17, 3), 2, [57, 62], 86); horn.akk(bt(18), 2, [58, 62, 65], 90); horn.akk(bt(18, 3), 1.75, [60, 64, 67], 96)
for i in range(30): pauke.note(bt(18) + i * 0.125, 0.2, 38 if i < 16 else 36, 26 + i * 2.9)
for i in range(22): trommel.note(bt(18, 2) + i * 0.125, 0.2, 38, 14 + i * 3.4)
for k, v in ((1, 60), (3, 66)): trommel.note(bt(17, k), 1, 36, v)
trommel.note(bt(18), 1, 36, 78); trommel.note(bt(18, 2.5), 1, 36, 82); trommel.note(bt(18, 3.5), 1, 36, 88); [trommel.note(bt(18, 3) + i * .25, 0.4, 59, 24 + i * 11) for i in range(7)]
# ---------- VIII. Labor (19–23): volles Orchester mit Puls ----------
AK = {19: ('Dm', 38, [62, 65, 69], [74, 77, 81]), 20: ('Bb', 34, [58, 62, 65], [70, 74, 77]), 21: ('F', 41, [60, 65, 69], [72, 77, 81]), 22: ('C', 36, [60, 64, 67], [72, 76, 79])}
def puls(bar, von, bis, wurzel, mitte, hoch, v):
    arp(ost2, bar, [mitte[0], mitte[2], mitte[1], mitte[2]], v, 0.25, 0.23, von=von, bis=bis); arp(ost1, bar, [hoch[0], hoch[2], hoch[1], hoch[2]], v - 8, 0.25, 0.23, von=von, bis=bis)
    n = int((bis - von) * 2)
    for i in range(n): ost3.note(bt(bar, von) + i * .5, .42, wurzel + 12, v + (12 if i % 4 == 0 else 2)); bassF.note(bt(bar, von) + i * .5, .42, wurzel, v + (12 if i % 4 == 0 else 2))
for bar, (ch, w, m, h) in AK.items(): puls(bar, 1, 5, w, m, h, 88)
puls(23, 1, 3, 34, [58, 62, 65], [70, 74, 77], 92); puls(23, 3, 5, 36, [60, 64, 67], [72, 76, 79], 98)
geige1.dyn([(bt(19), 112), (bt(23), 118), (bt(24), 124), (bt(26), 118), (bt(26, 3.5), 96), (bt(27), 0)]); horn.dyn([(bt(19), 104), (bt(23), 112), (bt(24), 122), (bt(26), 116), (bt(26, 3.5), 84), (bt(27), 0)])
for bar, ch in ((19, 'Dm'), (20, 'Bb'), (21, 'F'), (22, 'C')): motiv(geige1, bar, ch, 12, 112); motiv(geige1, bar, ch, 0, 104); motiv(horn, bar, ch, -12, 106)
for t, p, d in [(0, 77, 1.5), (1.5, 74, .5), (2, 76, 1), (3, 79, 1)]: geige1.note(bt(23) + t, d * 1.03, p, 114); geige1.note(bt(23) + t, d * 1.03, p + 12 if p < 77 else p - 12, 104); horn.note(bt(23) + t, d * 1.03, p - 12, 108)
pos.dyn([(bt(19), 92), (bt(24), 104), (bt(26), 100), (bt(26, 3.5), 70), (bt(27), 0)]); [pos.akk(bt(b), 3.8, [w + 12, w + 19, {19: 65, 20: 62, 21: 57, 22: 52}[b]], 98) for b, (_, w, _, _) in AK.items()]; pos.akk(bt(23), 1.9, [46, 53], 100); pos.akk(bt(23, 3), 1.9, [48, 55], 104)
bass.dyn([(bt(19), 104), (bt(24), 114), (bt(26), 106), (bt(26, 3.5), 80), (bt(27), 0)]); [bass.note(bt(b), 3.9, w, 100) for b, (_, w, _, _) in AK.items()]; bass.note(bt(23), 1.95, 34, 104); bass.note(bt(23, 3), 1.95, 36, 106)
for bar in range(19, 24):
    for k, v in ((1, 116), (2.5, 88), (3, 104), (4.5, 84)): trommel.note(bt(bar, k), 1, 36, v)
    for k, v in ((2, 72), (4, 80)): trommel.note(bt(bar, k), .5, 40, v)
    for i in range(16): trommel.note(bt(bar) + i * .25, .1, 70, 40 + (18 if i % 4 == 2 else 0))
    pauke.note(bt(bar), 1, {19: 38, 20: 46, 21: 41, 22: 36, 23: 46}[bar], 104); pauke.note(bt(bar, 3), .5, {19: 45, 20: 41, 21: 48, 22: 43, 23: 36}[bar], 84)
trommel.note(bt(19), 4, 57, 108); trommel.note(bt(21), 4, 49, 84); trommel.note(bt(23), 4, 57, 78); [trommel.note(bt(23, 3) + i * .125, .2, 38, 30 + i * 4.6) for i in range(16)]; [trommel.note(bt(23, 3) + i * .25, .4, 59, 24 + i * 10) for i in range(8)]
[klavier.akk(bt(b), 3.8, [w, w + 12, *m], 84) for b, (_, w, m, _) in AK.items()]; horn.akk(bt(19), 3.8, [57, 65], 92); horn.akk(bt(20), 3.8, [58, 62], 92)
# ---------- IX. Derselbe Satz (24–26): breit ----------
for bar, ch, w, m in ((24, 'F', 41, [60, 65, 69]), (25, 'Bb', 34, [58, 62, 65]), (26, 'C', 36, [60, 64, 67])):
    motiv(geige1, bar, ch, 12, 118, 1.03); motiv(geige1, bar, ch, 0, 108, 1.03); motiv(horn, bar, ch, -12, 112, 1.03); pos.akk(bt(bar), 3.9, [w + 12, w + 19], 106); bass.akk(bt(bar), 3.9, [w, w + 12] if w > 34 else [w, 46], 106)
    trommel.note(bt(bar), 3, 57, 100 if bar == 24 else 80); trommel.note(bt(bar), 2, 36, 120); trommel.note(bt(bar, 3), 1.5, 36, 92); pauke.note(bt(bar), 1.6, {41: 41, 34: 46, 36: 36}[w], 112); pauke.note(bt(bar, 3), 1, {41: 48, 34: 41, 36: 43}[w], 84)
    arp(harfe, bar, [m[0] - 12, m[1] - 12, m[2] - 12, m[0], m[1], m[2], m[0] + 12, m[1] + 12], 70, 0.25, 1.4); klavier.akk(bt(bar), 3.9, [w, w + 12, *m, m[0] + 12], 92); arp(glock, bar, [m[2] + 24, m[1] + 24, m[2] + 24, m[0] + 36], 44, 0.5, 1)
    for i in range(8): ost3.note(bt(bar) + i * .5, .45, w + 12, 78); bassF.note(bt(bar) + i * .5, .45, w, 78)
chor.dyn([(bt(23, 3), 30), (bt(24), 100), (bt(26), 96), (bt(26, 3.5), 66), (bt(27), 0)]); chor.akk(bt(24), 4, [65, 69, 72, 77], 100); chor.akk(bt(25), 4, [65, 70, 74, 77], 100); chor.akk(bt(26), 3.6, [64, 67, 72, 76], 98)
geige2.dyn([(bt(24), 108), (bt(26), 104), (bt(26, 3.5), 80), (bt(27), 0)]); geige2.akk(bt(24), 4, [72, 77], 100); geige2.akk(bt(25), 4, [70, 74], 100); geige2.akk(bt(26), 3.7, [72, 76], 98)
bratsche.dyn([(bt(24), 104), (bt(26, 3.5), 74), (bt(27), 0)]); bratsche.akk(bt(24), 4, [60, 65, 69], 98); bratsche.akk(bt(25), 4, [58, 62, 65], 98); bratsche.akk(bt(26), 3.7, [60, 64, 67], 96)
# ---------- X. Halb voll (27–28): nur Klavier ----------
motiv(klavier, 27, 'Dm', 12, 66, 1.6); klavier.note(bt(27), 4.4, 50, 46); klavier.note(bt(27, 1.5), 3.6, 57, 38); klavier.note(bt(27, 2), 3, 65, 38)
motiv(klavier, 28, 'Bb', 12, 64, 1.6); klavier.note(bt(28), 4.4, 46, 46); klavier.note(bt(28, 1.5), 3.6, 53, 38); klavier.note(bt(28, 2), 3, 62, 38)
bratsche.dyn([(bt(27, 4), 4), (bt(28, 3), 30), (bt(29), 44), (bt(29, 4.5), 84), (bt(30), 104), (bt(31), 92), (bt(32), 70), (bt(33), 10)]); bratsche.akk(bt(28), 4, [58, 65], 70)
# ---------- XI. Zeichen (29–32): der Mond nimmt zu, D-Dur ----------
celli.dyn([(bt(28, 4), 10), (bt(29), 42), (bt(29, 4.5), 86), (bt(30), 104), (bt(31), 90), (bt(32), 66), (bt(33), 6)]); celli.note(bt(29), 2.05, 55, 80); celli.note(bt(29, 3), 2, 57, 84); celli.akk(bt(30), 4.05, [50, 57], 98); celli.akk(bt(31), 4.05, [50, 59], 92); celli.akk(bt(32), 4.6, [50, 57], 84)
bass.dyn([(bt(28, 4), 6), (bt(29), 40), (bt(29, 4.5), 84), (bt(30), 108), (bt(31), 90), (bt(32), 66), (bt(33), 4)]); bass.note(bt(29), 2, 43, 80); bass.note(bt(29, 3), 2, 45, 84); bass.akk(bt(30), 4, [38, 50], 100); bass.akk(bt(31), 4, [38, 50], 92); bass.note(bt(32), 4.6, 38, 84)
bratsche.akk(bt(29), 2, [58, 62, 65], 74); bratsche.akk(bt(29, 3), 1, [57, 62, 64], 78); bratsche.akk(bt(29, 4), 1, [57, 61, 64], 82); bratsche.akk(bt(30), 4.05, [57, 62, 66], 96); bratsche.akk(bt(31), 4.05, [59, 62, 67], 90); bratsche.akk(bt(32), 4.6, [57, 62, 66], 82)
geige2.dyn([(bt(29), 24), (bt(29, 4.5), 84), (bt(30), 104), (bt(31), 90), (bt(32), 66), (bt(33), 4)]); geige2.akk(bt(29), 2, [70, 74], 78); geige2.akk(bt(29, 3), 2, [69, 76], 84); geige2.akk(bt(30), 4.05, [69, 74], 98); geige2.akk(bt(31), 4.05, [71, 74], 92); geige2.akk(bt(32), 4.6, [69, 74], 84)
geige1.dyn([(bt(28, 4.5), 10), (bt(29), 40), (bt(29, 4.5), 92), (bt(30), 112), (bt(31), 100), (bt(32), 74), (bt(33), 4)])
for t, p, d in [(0, 74, 1.5), (1.5, 77, .5), (2, 76, 1), (3, 73, 1), (4, 69, 1.5), (5.5, 74, .5), (6, 78, 2), (8, 79, 1.5), (9.5, 78, .5), (10, 76, 1), (11, 74, 1), (12, 78, 4.6)]: geige1.note(bt(29) + t, d * 1.03, p, 104); geige1.note(bt(29) + t, d * 1.03, p + 12, 92)
horn.dyn([(bt(29), 20), (bt(29, 4.5), 84), (bt(30), 108), (bt(31), 88), (bt(32), 56), (bt(33), 0)]); horn.akk(bt(29), 2, [55, 58, 62], 88); horn.akk(bt(29, 3), 1, [57, 62, 64], 90); horn.akk(bt(29, 4), 1, [57, 61, 64], 94); motiv(horn, 30, 'D', -12, 108); horn.akk(bt(30), 4, [50, 57], 100); horn.akk(bt(31), 4, [55, 59, 62], 92); horn.akk(bt(32), 4.4, [50, 57, 62], 84)
chor.dyn([(bt(29, 3), 14), (bt(30), 88), (bt(31), 74), (bt(32), 46), (bt(33), 0)]); chor.akk(bt(29, 3), 1, [64, 69, 74], 88); chor.akk(bt(29, 4), 1, [64, 69, 73], 92); chor.akk(bt(30), 4, [66, 69, 74], 98); chor.akk(bt(31), 4, [67, 71, 74], 92); chor.akk(bt(32), 4.4, [66, 69, 74], 84)
arp(klavier, 29, [55, 62, 65, 70, 74, 70, 65, 62], 50, bis=3); arp(klavier, 29, [57, 64, 69, 73, 76, 73, 69, 64], 58, von=3, dv=10); klavier.akk(bt(30), 4, [38, 50, 62, 66, 69, 74], 84); arp(klavier, 31, [43, 50, 59, 62, 67, 62, 59, 50], 54, dv=-10)
klavier.note(bt(32), 5, 50, 46); klavier.note(bt(32), 5, 57, 40); klavier.note(bt(32, 1), 1.8, 81, 52); klavier.note(bt(32, 2.5), .7, 86, 50); klavier.note(bt(32, 3), 5, 90, 50)
for i, p in enumerate([45, 49, 52, 57, 61, 64, 69, 73, 76, 81, 85, 88]): harfe.note(bt(29, 4) + i * 0.0833, 1.5, p, 46 + i * 3)
arp(harfe, 30, [50, 57, 62, 66, 69, 74, 78, 81], 68, .25, 2, dv=-12); arp(harfe, 31, [50, 55, 59, 62, 67, 71, 74, 79], 56, .25, 2, dv=-16); arp(glock, 30, [90, 93, 98, 102], 50, .25, 1.4, bis=3, dv=-16); celesta.akk(bt(30), 3, [86, 90, 93], 62)
[pauke.note(bt(29) + i * .125, .2, 45, 16 + i * 2.5) for i in range(31)]; pauke.note(bt(30), 2, 38, 104); trommel.note(bt(30), 2, 36, 104); trommel.note(bt(30), 4, 57, 86); [trommel.note(bt(29, 2) + i * .25, .4, 59, 12 + i * 6) for i in range(12)]; pauke.note(bt(31), 1.6, 38, 52)

# ---------- Geräusche ----------
t_ = lambda n: np.arange(n) / SR
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo / (SR / 2), min(.98, hi / (SR / 2))], 'band', output='sos'), x)
def rauschen(n): return rng.standard_normal(n)
def hue(n, a, r): e = np.ones(n); na, nr = int(a * SR), int(r * SR); e[:na] = np.linspace(0, 1, na) ** 2; e[-nr:] = np.linspace(1, 0, nr) ** 2; return e
def modem():
    """Einwahl nach alter Art: Wähltöne, Antwortton, Rauschen des Aushandelns — selbst erzeugt, keine echte Nummer."""
    f1 = dict(zip('123456789*0#', [697] * 3 + [770] * 3 + [852] * 3 + [941] * 3)); f2 = dict(zip('123456789*0#', [1209, 1336, 1477] * 4)); out = np.zeros(int(3.3 * SR)); p = 0
    for z in '2001':
        n = int(.085 * SR); s = (np.sin(2 * np.pi * f1[z] * t_(n)) + np.sin(2 * np.pi * f2[z] * t_(n))) * .5 * hue(n, .004, .01); out[p:p + n] += s; p += n + int(.05 * SR)
    p += int(.22 * SR); n = int(.62 * SR); ph = 2 * np.pi * 2100 * t_(n) + np.pi * np.floor(t_(n) / .21); out[p:p + n] += np.sin(ph) * .42 * hue(n, .02, .03); p += n
    for f, d in ((1375, .16), (2002, .16), (1375, .1), (2002, .1)): n = int(d * SR); out[p:p + n] += np.sin(2 * np.pi * f * t_(n)) * .4 * hue(n, .008, .01); p += n
    n = len(out) - p; r = bp(rauschen(n), 600, 3000); r /= np.abs(r).max(); tr = np.sin(2 * np.pi * 1800 * t_(n)) * .2; out[p:] += (r * .55 + tr) * (0.75 + .25 * np.sign(np.sin(2 * np.pi * 9 * t_(n)))) * hue(n, .03, .8)
    return bp(out, 320, 3300, 3)
def klick():
    n = int(.03 * SR); a = bp(rauschen(n), 1500, 6000) * np.exp(-t_(n) * 380); b = np.zeros(int(.11 * SR)); b[:n] += a; b[int(.075 * SR):int(.075 * SR) + n] += a * .55; return b / np.abs(b).max()
def wusch(d, lo=250, hi=5200, spitze=.62):
    n = int(d * SR); x = rauschen(n); y = np.zeros(n); N = 2048; hop = 512; w = np.hanning(N)
    for i in range(0, n - N, hop):
        k = i / n; fc = lo + (hi - lo) * np.sin(np.pi * min(1, k / spitze) / 2) ** 2 * (1 if k < spitze else max(.1, 1 - (k - spitze) / (1 - spitze))); F = np.fft.rfft(x[i:i + N] * w); fr = np.fft.rfftfreq(N, 1 / SR); y[i:i + N] += np.fft.irfft(F * np.exp(-((np.log2(np.maximum(fr, 20) / fc)) / .75) ** 2)) * w
    e = np.where(np.linspace(0, 1, n) < spitze, (np.linspace(0, 1, n) / spitze) ** 2.4, np.maximum(0, 1 - (np.linspace(0, 1, n) - spitze) / (1 - spitze)) ** 1.7); y *= e; return y / np.abs(y).max()
def tief(d=2.2, f0=74, f1=34):
    n = int(d * SR); f = f1 + (f0 - f1) * np.exp(-t_(n) * 9); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t_(n) * 2.1); s[:int(.004 * SR)] *= np.linspace(0, 1, int(.004 * SR)); return np.tanh(s * 1.4) / 1.0
GER = []  # (Zeit in s, Signal, dB, Lage, Hall)
def ger(t, x, db, pan=0., wet=.15): GER.append((t, x, db, pan, wet))
Z = lambda bar, beat=1.0: bt(bar, beat) * B
ger(Z(3) - .1, modem(), -30, .15, .22)
ger(Z(3), tief(2.6, 60, 36), -13); ger(Z(4), tief(2.4, 58, 34), -14)
ger(Z(5) - 1.15, wusch(1.8), -19, 0, .4); ger(Z(5), tief(2, 70, 38), -11)
ger(Z(5, 4.35), klick(), -15, .05, .08); ger(Z(6, 4.6), klick(), -16, -.05, .08)
ger(19.75, wusch(1.7, 200, 3200), -24, -.2, .4); ger(26.65, wusch(1.6, 200, 3600), -21, -.3, .4); ger(29.3, wusch(1.5, 180, 3000), -22, .2, .4)
ger(Z(13) - 1.1, wusch(1.7, 300, 6500), -18, 0, .45); ger(Z(13), tief(2.6, 80, 38), -8)
ger(41.0, wusch(1.4, 180, 2400), -23, .2, .5); ger(43.7, wusch(1.5, 900, 5200, .8), -30, .35, .6)
ger(Z(18, 1), wusch(3.0, 200, 8000, .94), -13, 0, .3)
for b, d in ((19, -4), (20, -9), (21, -7), (22, -8), (23, -9), (24, -4), (25, -9), (26, -8)): ger(Z(b), tief(2.4, 88, 36), d)
for t0 in (56.55, 59.55, 62.6): ger(t0, wusch(.95, 400, 5200), -20, .2, .3)
ger(71.75, wusch(1.3, 250, 3600), -23, -.2, .35)
ger(Z(24) - 1.2, wusch(1.9, 250, 7000), -16, 0, .4)
ger(Z(29), wusch(3.1, 160, 5200, .95), -21, 0, .5); ger(Z(30), tief(3.2, 72, 36.7), -6)

def unter(ton, schlaege, v=1.0):
    """Sinus unter den Bässen — gibt Tiefe, wo die Aufnahme der Kontrabässe wenig Grundton hat."""
    n = int(schlaege * B * SR); f = 440 * 2 ** ((ton - 69) / 12); x = np.sin(2 * np.pi * f * t_(n)) + .18 * np.sin(4 * np.pi * f * t_(n)); return np.tanh(x * hue(n, .05, .16)) * v
for bar, beat, ton, d, db in [(9, 1, 38, 4, -24), (10, 1, 34, 4, -24), (11, 1, 41, 4, -21), (12, 1, 36, 4, -19), (13, 1, 34, 4, -15), (14, 1, 36, 4, -17), (15, 1, 31, 4, -26), (16, 1, 33, 4, -26), (17, 1, 38, 4, -22), (18, 1, 34, 2, -18), (18, 3, 36, 1.7, -16),
                              (19, 1, 38, 4, -14), (20, 1, 34, 4, -14), (21, 1, 41, 4, -14), (22, 1, 36, 4, -14), (23, 1, 34, 2, -14), (23, 3, 36, 2, -14), (24, 1, 41, 4, -13), (25, 1, 34, 4, -13), (26, 1, 36, 3.2, -14), (29, 1, 31, 2, -20), (29, 3, 33, 2, -18), (30, 1, 38, 4, -13), (31, 1, 38, 4, -16), (32, 1, 38, 4, -19)]: ger(Z(bar, beat), unter(ton, d), db - (7 if bar >= 29 else 5), 0, .04)

# ---------- Rechnen und Mischen ----------
def hall(sec=3.4, seed=7):
    r = np.random.default_rng(seed); n = int(sec * SR); out = []
    for ch in range(2):
        x = r.standard_normal(n); y = np.zeros(n)
        for lo, hi, rt in ((40, 250, 2.7), (250, 1200, 2.4), (1200, 4000, 1.9), (4000, 12000, 1.05)): y += bp(x, lo, hi) * np.exp(-6.91 * t_(n) / rt)
        y[:int(.012 * SR)] *= np.linspace(0, 1, int(.012 * SR)); ir = np.zeros(n + int(.024 * SR)); ir[int(.024 * SR):] = y * .9
        for k in range(9): d = int((.007 + .0085 * k + r.uniform(0, .004)) * SR); ir[d] += (1 if r.random() > .5 else -1) * 2.2 * .8 ** k
        out.append(ir)
    ir = np.stack(out, 1); return ir / np.sqrt((ir**2).sum(0)).mean()
def main(sfpath, ziel, tmp):
    os.makedirs(tmp, exist_ok=True); N = int((LEN + 6) * SR)
    for s in ALLE:  # Noten nacheinander schreiben: Die kleinen Ungenauigkeiten kommen aus einem festen Zufall, so klingt jeder Lauf gleich
        if s.n: s.midi(f'{tmp}/{s.name}.mid')
    def rend(s):
        if not s.n: return s, None
        mp = f'{tmp}/{s.name}.mid'; wp = f'{tmp}/{s.name}.wav'
        subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '0.7', '-r', str(SR), '-O', 'float', '-T', 'wav', '-F', wp, '-o', 'synth.midi-bank-select=gs', '-o', 'synth.polyphony=512', sfpath, mp], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        x, _ = sf.read(wp, dtype='float32', always_2d=True); return s, x
    with ThreadPoolExecutor(4) as ex: erg = list(ex.map(rend, ALLE))
    dry = np.zeros((N, 2)); send = np.zeros((N, 2)); info = []
    def lege(x, t, db, pan, wet, mono=False):
        g = 10 ** (db / 20); i = int(t * SR)
        if x.ndim == 1: x = np.stack([x, x], 1)
        l = math.cos((pan + 1) * math.pi / 4) * 1.414; r = math.sin((pan + 1) * math.pi / 4) * 1.414; y = x * g * np.array([l, r]); n = min(len(y), N - i)
        if i < 0: y = y[-i:]; n = min(len(y), N); i = 0
        dry[i:i + n] += y[:n] * (1 - wet * .35); send[i:i + n] += y[:n] * wet
    for s, x in erg:
        if x is None: continue
        y = sosfiltfilt(butter(1, s.hp / (SR / 2), 'high', output='sos'), x, axis=0)
        if s.lp < 20000: y = sosfilt(butter(1, s.lp / (SR / 2), 'low', output='sos'), y, axis=0)
        info.append((s.name, 20 * math.log10(np.sqrt((y**2).mean()) + 1e-9), 20 * math.log10(np.abs(y).max() + 1e-9))); lege(y, 0, s.gain, s.pan, s.wet)
        if '--stimmen' in sys.argv: sf.write(f'{tmp}/{s.name}-trocken.wav', y, SR)
    mus = np.sqrt((dry**2).mean())
    for t, x, db, pan, wet in GER: lege(x * .5, t, db + 8, pan, wet)
    ZIEL = [-31, -28, -26, -22, -20, -20.5, -22, -22, -20, -19.5, -19, -16, -12.4, -14, -19.5, -19.5, -20, -14.5, -12.6, -12.8, -12.5, -12.6, -12, -10.8, -11, -12.6, -24, -24, -18, -12, -15.5, -21]
    ir = hall(); w = np.stack([fftconvolve(send[:, c], ir[:, c])[:N] for c in range(2)], 1); w = sosfilt(butter(1, 140 / (SR / 2), 'high', output='sos'), w, axis=0)
    mix = dry + w * .95
    for n, r, p in info: print(f'{n:18s} RMS {r:6.1f}  Spitze {p:6.1f} dB')
    import pyloudnorm; m = pyloudnorm.Meter(SR); tk = 4 * B; pkt = []
    for i, z in enumerate(ZIEL):
        y = mix[int(i * tk * SR):int((i + 1) * tk * SR)]; pkt.append(((i + .5) * tk, float(np.clip(z - m.integrated_loudness(y), -7, 9))))
    # Sprünge der Musik (Gold, Labor, Stille) bleiben Sprünge: Der Regler wechselt dort in 60 ms, sonst gleitet er über den Takt
    HART = {5, 9, 13, 15, 19, 24, 27, 30}; tt = np.arange(len(mix)) / SR; xs, ys = [], []
    for i, (c, g) in enumerate(pkt):
        a, e = i * tk, (i + 1) * tk
        xs += [a + .03 if (i + 1) in HART else a + .7, e - .03 if (i + 2) in HART else e - .7]; ys += [g, g]
    mix *= (10 ** (np.interp(tt, xs, ys) / 20))[:, None]; print('Regler dB', ' '.join(f'{g:.0f}' for _, g in pkt))
    # etwas Luft oben (Höhenregal +3 dB ab 5 kHz)
    mix += sosfilt(butter(1, 5000 / (SR / 2), 'high', output='sos'), mix, axis=0) * .41
    n = int(LEN * SR); mix = mix[:n]; f = int(1.4 * SR); mix[-f:] *= (np.cos(np.linspace(0, np.pi, f)) * .5 + .5)[:, None]
    sf.write(ziel, mix.astype(np.float32), SR, subtype='FLOAT'); print('Mischung', ziel, 'Spitze %.2f' % np.abs(mix).max())
if __name__ == '__main__': main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 and not sys.argv[3].startswith('--') else '/tmp/partitur')
