"""Musique d'ambiance de la vidéo promo (60 s), synthétisée : aucune source sous droits.

Nappe grave en ré mineur, battements sourds de tambour sur cadre, accélération pendant le
montage rapide (34-39 s), passage lumineux en ré majeur à 39 s (« le Soleil renaît »),
résolution et fondu final. Sortie : audio/musique.wav (44,1 kHz, stéréo).
"""
import sys
import wave
from pathlib import Path

import numpy as np

SR = 44100
DUR = 60.0
OUT = Path(__file__).parent / "audio" / "musique.wav"
O = 1.5          # décalage : image d'ouverture de la vidéo (0-2,5 s) avant le premier plan
rng = np.random.default_rng(7)
t = np.arange(int(SR * DUR)) / SR


def env(points):
    """Enveloppe linéaire par morceaux : [(temps, valeur), ...]."""
    xs, ys = zip(*points)
    return np.interp(t, [x + O for x in xs], ys)


def lowpass(x, a):
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):           # filtre du premier ordre
        acc += a * (v - acc)
        y[i] = acc
    return y


def pad(freqs, amp_env, detune=0.15):
    s = np.zeros_like(t)
    for f in freqs:
        for d in (-detune, 0.0, detune):
            ph = rng.uniform(0, 2 * np.pi)
            s += np.sin(2 * np.pi * (f + d) * t + ph)
            s += 0.35 * np.sin(2 * np.pi * 2 * (f + d) * t + ph)   # harmonique douce
    s /= len(freqs) * 3
    lfo = 0.75 + 0.25 * np.sin(2 * np.pi * 0.11 * t)
    return s * lfo * amp_env


D2, A2, D3, F3, Fs3, A3, D4 = 73.42, 110.0, 146.83, 174.61, 185.0, 220.0, 293.66

# nappe mineure (0-40 s), puis majeure (39-60 s)
minor = pad([D2, A2, D3, F3], env([(-O, 0.35), (4, 0.55), (34, 0.7), (39, 0.8), (41, 0.0), (60, 0)]))
major = pad([D2, A2, D3, Fs3, A3, D4], env([(0, 0), (38.5, 0), (40, 0.85), (52, 0.7), (57, 0.5), (60, 0)]))

# souffle / vent : bruit filtré
wind = lowpass(rng.normal(0, 1, t.size), 0.02) * env([(0, 0), (3, 0.5), (36, 0.5), (40, 0.2), (58, 0.15), (60, 0)])

# scintillement aigu à l'aube
shimmer = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f in (1174.7, 1479.98, 1760.0))
shimmer *= (0.5 + 0.5 * np.sin(2 * np.pi * 3.1 * t)) * env([(0, 0), (39, 0), (40, 0.05), (50, 0.035), (58, 0.0), (60, 0)])


def drum(at, gain=1.0, f0=58.0):
    s = np.zeros_like(t)
    for a in at:
        i = int(a * SR)
        n = int(0.9 * SR)
        tt = np.arange(min(n, t.size - i)) / SR
        f = f0 * (1 + 0.6 * np.exp(-tt * 18))
        s[i:i + tt.size] += gain * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 5.5)
    return s


hits = list(np.arange(2.4, 33.9, 2.4))                    # pouls lent
hits += list(np.arange(34.0, 39.0, 0.625))               # montage rapide
hits = [h + O for h in hits] + [0.25]                   # coup d'ouverture sur l'image titre
drums = drum(hits, 0.9) + drum([39.0 + O], 1.6, 45.0)        # coup final à l'aube
drums += drum([45.0 + O, 52.5 + O], 1.0, 50.0)                    # couverture, carte finale

# goutte d'eau (Abydos)
def drop(at):
    s = np.zeros_like(t)
    i = int(at * SR)
    tt = np.arange(int(0.35 * SR)) / SR
    f = 900 + 1400 * np.exp(-tt * 30)
    s[i:i + tt.size] = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 14) * 0.5
    return s


mix = 0.55 * minor + 0.55 * major + 0.25 * wind + shimmer + 0.5 * drums + drop(22.6 + O)
mix *= np.interp(t, [0, 0.2, 58.5, 60], [0, 1, 1, 0])
mix /= np.max(np.abs(mix)) * 1.12

# léger élargissement stéréo
delay = int(0.012 * SR)
left = mix
right = np.concatenate([np.zeros(delay), mix[:-delay]])
st = np.stack([left, right], 1)
OUT.parent.mkdir(exist_ok=True)
with wave.open(str(OUT), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((st * 32767).astype("<i2").tobytes())
print("écrit", OUT, file=sys.stderr)
