"""Musique et bruitages synthétisés (aucun échantillon externe).
Usage : python3 music.py main|short sortie.wav"""
import sys, json
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 48000
rng = np.random.default_rng(7)

def note(n):  # n = nom MIDI
    return 440.0 * 2 ** ((n - 69) / 12)

def env_segment(N, t0, t1, att=1.5, rel=1.5):
    t = np.arange(N) / SR
    e = np.clip((t - t0) / att, 0, 1) * np.clip((t1 - t) / rel, 0, 1)
    return 0.5 - 0.5 * np.cos(np.pi * e)

def pad(N, t0, t1, notes, gain, bright=900):
    t = np.arange(N) / SR
    sig = np.zeros(N)
    for k, n in enumerate(notes):
        f = note(n)
        for det in (-0.12, 0.0, 0.13):
            ff = f * 2 ** (det / 12)
            ph = rng.uniform(0, 2 * np.pi)
            # dent de scie douce (6 harmoniques)
            for h in range(1, 7):
                sig += np.sin(2 * np.pi * ff * h * t + ph * h) / (h ** 1.6)
    sig *= (1 + 0.12 * np.sin(2 * np.pi * 0.11 * t))  # respiration lente
    sos = butter(2, bright, 'low', fs=SR, output='sos')
    sig = sosfilt(sos, sig)
    sig /= (np.max(np.abs(sig)) + 1e-9)
    return sig * env_segment(N, t0, t1, 2.0, 2.0) * gain

def noise_band(N, t0, t1, lo, hi, gain, mod=0.0, att=1.0, rel=1.0):
    n = rng.standard_normal(N)
    sos = butter(2, [lo, hi], 'band', fs=SR, output='sos')
    n = sosfilt(sos, n); n /= np.max(np.abs(n)) + 1e-9
    if mod:
        # ruissellement : modulation aléatoire rapide
        m = sosfilt(butter(1, mod, 'low', fs=SR, output='sos'), rng.standard_normal(N))
        m = np.clip(m / (np.std(m) + 1e-9), 0, None)
        n *= 0.3 + m
        n /= np.max(np.abs(n)) + 1e-9
    return n * env_segment(N, t0, t1, att, rel) * gain

def hit(N, t0, gain, f0=110, f1=42, dec=0.55):
    i0 = int(t0 * SR); L = int(2.5 * SR)
    t = np.arange(L) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 18)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / dec)
    click = sosfilt(butter(2, 2500, 'low', fs=SR, output='sos'), rng.standard_normal(L)) * np.exp(-t * 60) * 0.5
    s = (body + click) * gain
    out = np.zeros(N)
    j = min(N, i0 + L)
    out[i0:j] = s[: j - i0]
    return out

def render(cfg, out):
    D = cfg['dur']; N = int(D * SR)
    L = np.zeros(N); R = np.zeros(N)
    for p in cfg['pads']:
        s = pad(N, *p)
        L += s; R += np.roll(s, int(0.011 * SR))  # léger élargissement stéréo
    for w in cfg.get('wind', []):
        s = noise_band(N, w[0], w[1], 250, 1400, w[2], mod=0.6, att=2, rel=2)
        L += s; R += np.roll(s, 900)
    for w in cfg.get('water', []):
        s = noise_band(N, w[0], w[1], 1800, 7000, w[2], mod=14, att=0.6, rel=1.2)
        L += s * 0.9; R += np.roll(s, 400)
    for h in cfg.get('hits', []):
        s = hit(N, *h)
        L += s; R += s
    # réverbération simple (échos multiples décroissants)
    for d, g in ((0.043, 0.30), (0.071, 0.24), (0.113, 0.18), (0.167, 0.13), (0.233, 0.09)):
        k = int(d * SR)
        L[k:] += R[:-k] * g; R[k:] += L[:-k] * g * 0.9
    # fondu final
    fo = int(cfg.get('fadeout', 2.0) * SR)
    ramp = np.linspace(1, 0, fo) ** 2
    L[-fo:] *= ramp; R[-fo:] *= ramp
    st = np.stack([L, R], 1)
    st /= np.max(np.abs(st)) + 1e-9
    wavfile.write(out, SR, (st * 0.89 * 32767).astype(np.int16))

D_MIN = [38, 45, 50, 53]          # ré mineur
BB = [34, 46, 50, 53]             # si bémol
C = [36, 48, 52, 55]              # do
A_ = [33, 45, 49, 52]             # la majeur (tension)
D_FIN = [38, 45, 50, 54, 57]      # ré majeur (résolution, tierce picarde)

CFG = {
  'main': {
    'dur': 88.0, 'fadeout': 2.5,
    'pads': [
      (0.0, 11.5, D_MIN, 0.30, 500), (10.5, 37.8, D_MIN, 0.42, 800),
      (37.0, 49.8, [38, 45, 50, 53, 62], 0.48, 900),          # Rê et Isis, chœur tenu
      (49.4, 52.2, BB, 0.55, 1200), (51.9, 54.2, C, 0.58, 1300), (53.9, 57.3, A_, 0.62, 1500),
      (57.6, 73.2, D_MIN, 0.38, 700), (72.6, 79.2, [38, 45], 0.22, 400),
      (78.8, 88.0, D_FIN, 0.55, 1400)],
    'wind': [(0.0, 11.5, 0.10)],
    'water': [(57.4, 65.0, 0.10)],
    'hits': [(9.35, 1.0), (49.5, 0.7), (52.0, 0.8), (54.0, 0.85), (55.3, 0.6, 140, 60, 0.3),
             (55.9, 0.6, 140, 60, 0.3), (56.4, 0.7, 140, 60, 0.3), (56.8, 1.0, 120, 38, 0.9),
             (78.9, 0.55, 90, 36, 1.2)],
  },
  'short': {
    'dur': 30.0, 'fadeout': 2.0,
    'pads': [(0.0, 9.3, D_MIN, 0.40, 800), (8.8, 15.2, [38, 45, 50, 53, 62], 0.46, 900),
             (14.6, 19.6, A_, 0.50, 1200), (19.0, 30.0, D_FIN, 0.55, 1400)],
    'wind': [(0.0, 3.5, 0.08)],
    'water': [(15.0, 19.4, 0.08)],
    'hits': [(2.05, 1.0), (14.8, 0.6), (19.2, 0.55, 90, 36, 1.2)],
  },
}

if __name__ == '__main__':
    render(CFG[sys.argv[1]], sys.argv[2])
