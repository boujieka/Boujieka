#!/usr/bin/env python3
"""Voix de studio (Runway, eleven_v4 en dialogue) pour le motion comic.

1. export  : écrit WORK/runway/chunks.json, un appel « dialogue » par planche
             (moins de 2 000 caractères, 10 voix au plus).
2. (hors script) chaque bloc est généré avec generate_speech, puis le MP3 est
   déposé dans WORK/runway/<chunk>.mp3.
3. split   : découpe chaque MP3 réplique par réplique, par alignement de la
             transcription (faster-whisper), et écrit WORK/<chapitre>/<case>_<i>.wav,
             là où render.py va chercher ses voix. Une réplique mal alignée est
             signalée et laissée à Piper.

TTS_ENGINE=runway WORK=... python3 runway_voice.py export|split|report
"""
import json, os, re, subprocess, sys, difflib

os.environ.setdefault('TTS_ENGINE', 'runway')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render as R  # noqa: E402

VOICE_ID = {
    'NARRATEUR': 'wQjKP9DkO6pDLKdaqFn6',   # Bass, chaude et grave
    'LECTEUR': 'kAaAVwPabSvpW2dL3FGu',     # Frederic Nyobe, autoritaire
    'AMANI': 'ZYOBieLaunTiQrTrvNQq',       # Morgane, très expressive
    'NÉO': '0A3E10Jixa9t7sGTSjr7',         # Ali Alioum, jeune, accent africain
    'MARIAM': 'Vza9yt3uSx3RXnRx6YfI',      # Fatou, chaleureuse, accent africain
    'NAYA': 'EMuO6fFLrXKOryHzij6K',        # Grandma Clo, aînée
    'CHEPSI': 'kRnE5e47lbU8Zg2MPQPm',      # Moussa, grave et posé
}
MALE_ID = 'cEjGxRhK5rId1bacJPJr'    # Bakumba
FEMALE_ID = '4SFJvuIUvxaPLgk8FoK3'  # Alimata
CHILD_ID = '9qHFNMkdW4zmfco5eps2'   # Mayama, douce
RDIR = os.path.join(R.WORK, 'runway')
EPISODES = sys.argv[2:] or ['P', 'I', 'II', 'III', 'IV', 'V', 'VI']


def voice_for(role, spec):
    if role in VOICE_ID:
        return VOICE_ID[role]
    if spec == R.CHILD:
        return CHILD_ID
    return FEMALE_ID if spec == R.FEMALE else MALE_ID


def export():
    os.makedirs(RDIR, exist_ok=True)
    chunks = []
    for ch in EPISODES:
        for p in [p for p in R.PL if p['chapitre'] == ch]:
            if not os.path.exists(os.path.join(R.SRC, p['id'] + '.png')):
                continue
            cur = []; n = 0
            for k, c in enumerate(p['cases'], 1):
                cid = f"{p['id']}_{k}"
                for i, tx in enumerate(c['textes']):
                    if tx['qui'] in ('SON', 'TITRE'):
                        continue
                    role, spec = R.cast_for(tx['qui'])
                    say = R.speakable(tx['texte'])
                    if not say:
                        continue
                    if n + len(say) > 1900 and cur:
                        chunks.append({'id': f"{p['id']}_{len([x for x in chunks if x['planche'] == p['id']])}",
                                       'ep': ch, 'planche': p['id'], 'lines': cur}); cur = []; n = 0
                    cur.append({'cid': cid, 'i': i, 'role': role, 'voiceId': voice_for(role, spec), 'text': say})
                    n += len(say)
            if cur:
                chunks.append({'id': f"{p['id']}_{len([x for x in chunks if x['planche'] == p['id']])}",
                               'ep': ch, 'planche': p['id'], 'lines': cur})
    json.dump(chunks, open(os.path.join(RDIR, 'chunks.json'), 'w'), ensure_ascii=False, indent=1)
    tot = sum(len(l['text']) for c in chunks for l in c['lines'])
    print(f'{len(chunks)} blocs, {sum(len(c["lines"]) for c in chunks)} répliques, {tot} caractères')


def split():
    import numpy as np, soundfile as sf
    chunks = json.load(open(os.path.join(RDIR, 'chunks.json')))
    asr = R._asr(); bad = []
    for c in chunks:
        mp3 = os.path.join(RDIR, c['id'] + '.mp3')
        W = os.path.join(R.WORK, c['ep']); os.makedirs(W, exist_ok=True)
        if not os.path.exists(mp3):
            continue
        if all(os.path.exists(os.path.join(W, f"{l['cid']}_{l['i']}.wav")) for l in c['lines']):
            continue
        wav = mp3[:-4] + '.wav'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-ac', '1', '-ar', '16000', wav], check=True)
        a, sr = sf.read(wav); a = a.astype(np.float32)
        segs, _ = asr.transcribe(a, language='fr', word_timestamps=True, beam_size=5)
        words = [(R._norm(R.spell_out(w.word)), w.start, w.end) for s in segs for w in (s.words or [])]
        words = [w for w in words if w[0]]
        heard = ''.join(w[0] for w in words)
        # position (en caractères normalisés) de la fin de chaque mot entendu
        ends = []; acc = 0
        for w in words:
            acc += len(w[0]); ends.append(acc)
        sm = difflib.SequenceMatcher(None, ''.join(R._norm(l['text']) for l in c['lines']), heard, autojunk=False)
        blocks = sm.get_matching_blocks()

        def map_pos(pos):  # position dans le texte attendu -> position dans l'entendu
            best = None
            for b in blocks:
                if b.size and b.a <= pos <= b.a + b.size:
                    return b.b + (pos - b.a)
                if b.size and b.a + b.size <= pos:
                    best = b.b + b.size
            return best or 0

        def time_at(hpos, start):  # temps d'une frontière dans l'entendu
            for k, e in enumerate(ends):
                if e >= hpos:
                    if start:
                        return words[k][1] if e - len(words[k][0]) >= hpos - 1 else words[k][1]
                    return words[k][2]
            return len(a) / sr

        tpos = 0; cuts = []
        for l in c['lines']:
            ln = len(R._norm(l['text']))
            h0, h1 = map_pos(tpos), map_pos(tpos + ln)
            ratio = difflib.SequenceMatcher(None, R._norm(l['text']), heard[h0:h1], autojunk=False).ratio()
            t0 = 0.0
            for k, e in enumerate(ends):
                if e > h0:
                    t0 = words[k][1]; break
            t1 = time_at(h1, False)
            cuts.append((l, t0, t1, ratio)); tpos += ln
        full = mp3[:-4] + '.48k.wav'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-ac', '1', '-ar', '48000', full], check=True)
        for k, (l, t0, t1, ratio) in enumerate(cuts):
            out = os.path.join(W, f"{l['cid']}_{l['i']}.wav")
            if ratio < float(os.environ.get('MIN_RATIO', '0.8')) or t1 <= t0:
                bad.append((c['id'], l['cid'], round(ratio, 2), l['text'][:60])); continue
            nxt = cuts[k + 1][1] if k + 1 < len(cuts) else t1 + 0.4
            prev = cuts[k - 1][2] if k else 0.0
            s0 = max(0.0, t0 - 0.15, prev + 0.03); s1 = min(t1 + 0.22, (t1 + nxt) / 2) if nxt > t1 else t1 + 0.12
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', full, '-ss', f'{s0:.3f}', '-to', f'{s1:.3f}',
                            '-af', 'afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse,loudnorm=I=-18:TP=-2',
                            '-ar', '48000', '-ac', '1', out], check=True)
        print(c['id'], ' '.join(f'{r:.2f}' for (_, _, _, r) in cuts), flush=True)
    json.dump(bad, open(os.path.join(RDIR, 'bad.json'), 'w'), ensure_ascii=False, indent=1)
    print('répliques non alignées (Piper en secours) :', len(bad))
    for b in bad:
        print('  ', b)


if __name__ == '__main__':
    {'export': export, 'split': split}[sys.argv[1]]()
