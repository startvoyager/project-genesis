"""Cuts media/cinematic/worlds.mp4 to the score. One file per shot, joined
without re-encoding.   python3 atlas/worlds-film.py [--stills]"""
import os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
C, TMP, W, H = 'media/cinematic', '/tmp/worlds-film', 1920, 816
F = lambda n, s: ImageFont.truetype(f'/usr/share/fonts/opentype/inter/{n}.otf', s)
# (source, start, length, speed, title, title size, height of the title 0-1[, centre 0-1]). None is black.
# Shots in WHOLE keep their full frame on the film's black instead of being cropped to 2.35.
WHOLE = ('lineage', 'observatory')
SHOTS = [
    (None, 0, 2.1, 1, 'It starts with a seed.', 46, .5),
    (f'{C}/world-formation.mp4', 0, 6.45, 1, None, 0, 0),              # rivers and green arrive on the 6.2 s impact
    (f'{C}/eden-motion.mp4', .3, 3.7, 1, 'Eden', 58, .86),
    (f'{C}/abyss-motion.mp4', .1, 4.55, 1, 'Abyss', 58, .86),          # 12.25
    (f'{C}/abyss-live.mp4', 1.0, 1.5, 1, None, 0, 0),
    (f'{C}/hunt.mp4', 1.35, 3.6, 1, None, 0, 0),                       # 18.3
    (f'{C}/exogenesis-live.mp4', 1.2, 2.45, 1, None, 0, 0),
    (f'{C}/exogenesis-motion.mp4', 0, 6.0, .86, 'Exogenesis', 58, .86), # 24.35
    (f'{C}/lineage.mp4', 0, 4.0, 1, 'Thirty-eight generations', 40, .5, .2), # 30.35
    (f'{C}/reveal.mp4', .2, 2.3, 1, None, 0, 0),
    (f'{C}/observatory.mp4', 1.1, 2.4, 1, None, 0, 0),
    (None, 0, 2.98, 1, 'Project Genesis', 104, .5),
]
def title(k, text, size, y, x=.5):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); f = F('InterDisplay-Medium', size); w = d.textlength(text, font=f); at = (W * x - w / 2, H * y - size * .62)
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).text(at, text, font=f, fill=(0, 0, 0, 190)); im = Image.alpha_composite(sh.filter(ImageFilter.GaussianBlur(14)), im)
    ImageDraw.Draw(im).text(at, text, font=f, fill=(239, 230, 216, 255)); im.save(f'{TMP}/t{k}.png')
def shot(k, src, start, n, speed, text, size, y, x=.5):
    inp = ['-ss', f'{start}', '-i', src] if src else ['-f', 'lavfi', '-i', f'color=0x08090a:s={W}x{H}:r=30']
    v = f'[0:v]setpts=(PTS-STARTPTS)/{speed},' + ('minterpolate=fps=30:mi_mode=blend,' if speed != 1 else 'fps=30,') + (f'scale={W}:{H}:force_original_aspect_ratio=decrease:flags=lanczos,pad={W}:{H}:-1:-1:0x040507' if src and any(w in src for w in WHOLE) else f'scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H}') + ',setsar=1,format=yuv420p'
    if src: v += ',tpad=stop_mode=clone:stop_duration=1'
    if text:
        title(k, text, size, y, x); inp += ['-loop', '1', '-framerate', '30', '-i', f'{TMP}/t{k}.png']; a, b = (.35, n - .5) if src else (.25, n - .45)
        v += f'[p];[1:v]format=rgba,fade=in:st={a}:d=0.5:alpha=1,fade=out:st={b if k < len(SHOTS) - 1 else 99}:d=0.4:alpha=1[t];[p][t]overlay=shortest=0,format=yuv420p'
    if k == 1: v += ',fade=in:d=0.5'
    if k == len(SHOTS) - 1: v += f',fade=out:st={n - .9}:d=0.9'
    out = f'{TMP}/{k:02d}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', v + '[v]', '-map', '[v]', '-frames:v', str(round(n * 30)), '-c:v', 'libx264', '-crf', '23', '-preset', 'medium', '-r', '30', '-video_track_timescale', '15360', f'{TMP}/part.mp4'], check=True); os.replace(f'{TMP}/part.mp4', out); return out
os.makedirs(TMP, exist_ok=True); only = [int(a) for a in sys.argv[1:]]; files = []
for k, s in enumerate(SHOTS): f = f'{TMP}/{k:02d}.mp4'; files.append(f if only and k not in only else shot(k, *s))
open(f'{TMP}/list.txt', 'w').write(''.join(f"file '{f}'\n" for f in files)); total = sum(round(s[2] * 30) for s in SHOTS) / 30
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{TMP}/list.txt', '-i', 'media/trailer/score.mp3', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', f'afade=out:st={total - 2}:d=2', '-c:a', 'aac', '-b:a', '224k', '-t', f'{total}', '-movflags', '+faststart', f'{C}/worlds.mp4'], check=True)
print('seconds', total)
