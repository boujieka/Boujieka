"""Mixage : voix off placée, musique atténuée sous la voix, normalisation -14 LUFS, mux avec l'image.
Usage : python3 mix.py main|short video_sans_son.mp4 sortie.mp4"""
import sys, subprocess
sys.argv += [] ; mode, vid, out = sys.argv[1:4]
import render
cfg = render.MAIN if mode == 'main' else render.SHORT
music = f'music_{mode}.wav'
inputs = ['-i', vid, '-i', music]
parts = []
for k, (t0, i) in enumerate(cfg['vo']):
    inputs += ['-i', f'vo_p/{i}.wav']
    ms = int(t0 * 1000)
    parts.append(f'[{k+2}:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay={ms}|{ms}[v{k}]')
n = len(cfg['vo'])
fc = ';'.join(parts)
fc += ';' + ''.join(f'[v{k}]' for k in range(n)) + f'amix=inputs={n}:normalize=0,apad=whole_dur={cfg["dur"]}[vo]'
fc += ';[vo]asplit[vo1][vo2]'
fc += ';[1:a]volume=0.55[mu]'
fc += ';[mu][vo1]sidechaincompress=threshold=0.04:ratio=6:attack=25:release=450:makeup=1[duck]'
fc += ';[duck][vo2]amix=inputs=2:normalize=0,atrim=0:' + str(cfg['dur']) + ',loudnorm=I=-14:TP=-1.0:LRA=9[a]'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *inputs, '-filter_complex', fc, '-map', '0:v', '-map', '[a]',
                '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-movflags', '+faststart', '-shortest', out],
               check=True)
print('ok', out)
