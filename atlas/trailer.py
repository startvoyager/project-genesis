"""Project Genesis: cinematic trailer. 1920x1080 with a 2.39:1 picture, 30 fps.
Shots are generated clips (media/trailer, made with Higgsfield from the project's
key art) plus one recorded render, the tree of life. Titles are set and animated
here, frame by frame: tracked capitals that open slowly, a serif italic accent
and a hairline rule.
  python3 atlas/trailer.py            builds plates/trailer.mp4
  python3 atlas/trailer.py c2 e       builds only those scenes and a still of each"""
import math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1920, 1080, 30
PH = 804; PY = (H - PH) // 2            # 2.39:1 picture
TMP, SRC = '/tmp/tr2', 'media/trailer'
INTER = '/usr/share/fonts/opentype/inter/'
SERIF = '/usr/share/fonts/truetype/google-fonts/ofl/crimsontext/CrimsonText-Italic.ttf'
_fonts = {}
def font(name, size):
    key = (name, size)
    if key not in _fonts: _fonts[key] = ImageFont.truetype(SERIF if name == 'serif' else INTER + name + '.otf', size)
    return _fonts[key]
ENC = ['-c:v', 'libx264', '-crf', '16', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', str(FPS), '-an']
LOOK = "eq=contrast=1.07:saturation=1.06,vignette=PI/5.5,noise=alls=7:allf=t+u"
IVORY, WHITE, EMBER, DIM = (239, 230, 216), (255, 255, 255), (255, 88, 39), (150, 146, 138)
ease = lambda p: 1 - (1 - min(1, max(0, p))) ** 3

def tracked(d, cx, y, parts, size, track, fill):
    """Draw text centred on cx with letter-spacing `track` (in em). parts: [(text, font name)]."""
    glyphs = [(ch, font(fn, size)) for txt, fn in parts for ch in txt]
    gap = track * size
    width = sum(f.getlength(ch) for ch, f in glyphs) + gap * (len(glyphs) - 1)
    x = cx - width / 2
    for ch, f in glyphs:
        d.text((x, y), ch, font=f, fill=fill)
        x += f.getlength(ch) + gap
    return width

def titles(name, dur, items):
    """Render a transparent PNG sequence for one scene.
    item: dict(text|parts, y, size, t0, t1, track=(a, b), font, color, rule, fade=(in, out))"""
    out = f'{TMP}/{name}-t'; os.makedirs(out, exist_ok=True)
    for k in range(int(round(dur * FPS))):
        t = k / FPS
        im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        for it in items:
            if not (it['t0'] <= t < it['t1']): continue
            fi, fo = it.get('fade', (0.7, 0.35))
            a = min(1, (t - it['t0']) / fi) * min(1, (it['t1'] - t) / fo)
            p = (t - it['t0']) / (it['t1'] - it['t0'])
            tr = it.get('track', (0, 0)); track = tr[0] + (tr[1] - tr[0]) * p
            layer = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
            parts = it.get('parts') or [(it['text'], it.get('font', 'InterDisplay-Light'))]
            col = it.get('color', WHITE) + (255,)
            cx = it.get('cx', W / 2)
            wdt = tracked(d, cx, it['y'], parts, it['size'], track, col)
            if it.get('rule'):
                rw = wdt * 0.5 * ease((t - it['t0']) / 1.2)
                ry = it['y'] + it['size'] * 1.42
                d.line([(cx - rw, ry), (cx + rw, ry)], fill=EMBER + (255,), width=2)
            blur = 16 * (1 - ease((t - it['t0']) / 0.8)) ** 2
            if blur > 0.4: layer = layer.filter(ImageFilter.GaussianBlur(blur))
            if it.get('shade', True):   # a soft dark halo so thin capitals hold over bright footage
                dark = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dark.putalpha(layer.getchannel('A').filter(ImageFilter.GaussianBlur(14)).point(lambda v: min(255, int(v * 2.2 * a))))
                im.alpha_composite(dark)
            if a < 1: layer.putalpha(layer.getchannel('A').point(lambda v: int(v * a)))
            im.alpha_composite(layer)
        im.save(f'{out}/{k:04d}.png', compress_level=1)
    return f'{out}/%04d.png'

def run(args, out):
    tmp = out.replace('.mp4', '.part.mp4')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + args + ENC + [tmp], check=True)
    os.replace(tmp, out)

def picture(src, start, dur, speed=1.0, dim=1.0):
    return (f"trim=start={start}:duration={dur * speed:.3f},setpts=(PTS-STARTPTS)/{speed},fps={FPS},"
            f"scale={W}:-2:flags=lanczos,crop={W}:{PH},eq=brightness={-(1 - dim) * 0.5:.3f}:contrast={0.5 + dim * 0.5:.3f},{LOOK},pad={W}:{H}:0:{PY}:black")

def scene(name, dur, base=None, items=(), fade_in=0.0, fade_out=0.0, flash=False):
    """base: None for a black card, or (src, start, speed[, dim])."""
    seq = titles(name, dur, list(items))
    fades = (f",fade=in:d={fade_in}" if fade_in else '') + (f",fade=out:st={dur - fade_out:.2f}:d={fade_out}" if fade_out else '')
    if flash: fades += ",fade=in:d=0.12:color=white"
    if base:
        fc = f"[0:v]{picture(base[0], base[1], dur, base[2], base[3] if len(base) > 3 else 1.0)}[v];[v][1:v]overlay{fades}[o]"
        ins = ['-i', base[0], '-framerate', str(FPS), '-i', seq]
    else:
        fc = f"[0:v][1:v]overlay{fades}[o]"
        ins = ['-f', 'lavfi', '-i', f'color=c=black:s={W}x{H}:r={FPS}:d={dur}', '-framerate', str(FPS), '-i', seq]
    run(ins + ['-filter_complex', fc, '-map', '[o]', '-t', f'{dur}'], f'{TMP}/{name}.mp4')

def tree_clip():
    """The one recorded shot: all 485 lives of world 735, turning. Rendered from evidence."""
    path = f'{TMP}/tree.mp4'
    if os.path.exists(path): return path
    sys.path.insert(0, 'atlas')
    import sculpt, io
    import matplotlib.pyplot as plt
    os.makedirs(f'{TMP}/tree', exist_ok=True)
    for k in range(30):
        fig = sculpt.frame(0.4 + 0.9 * k / 30, size=(19.2, 8.04), title=False, dpi=100)
        fig.axes[0].set_xlim(-300, 300); fig.axes[0].set_ylim(-118, 133)
        fig.savefig(f'{TMP}/tree/{k:04d}.png', facecolor='black'); plt.close(fig)
    run(['-framerate', '30', '-i', f'{TMP}/tree/%04d.png', '-vf', 'gblur=sigma=0.6'], path)
    return path

def montage(name):
    """Eight fast cuts. The first four carry the laws GPT-ADA sets."""
    cuts = [(f'{SRC}/first-light.mp4', 1.0, 'FOOD'), (f'{SRC}/division.mp4', 1.6, 'ENERGY'), (f'{SRC}/minds.mp4', 2.6, 'MUTATION'), (f'{SRC}/schools.mp4', 1.2, 'PREDATORS'),
            ('media/hero-source.mp4', 2.4, None), (tree_clip(), 0.0, None), (f'{SRC}/schools.mp4', 3.6, None), (f'{SRC}/creator.mp4', 3.9, None)]
    durs = [0.5] * 4 + [0.25] * 4
    parts = []
    for i, ((src, start, word), dur) in enumerate(zip(cuts, durs)):
        items = [dict(text=word, y=PY + PH / 2 - 105, size=170, t0=0, t1=dur, track=(0.16, 0.22), font='InterDisplay-ExtraLight', fade=(0.08, 0.06))] if word else []
        scene(f'{name}{i}', dur, (src, start, 1.8), items)
        parts.append(f'{name}{i}')
    return parts

LINE = dict(size=40, track=(0.30, 0.36), font='InterDisplay-Light', color=IVORY)
def build():
    # Cut to the score: its impacts fall at 6.2, 12.25, 18.3, 24.35 and 30.35 seconds.
    low = PY + PH - 120
    order = []
    def add(name, *a, **k): scene(name, *a, **k); order.append(name)
    add('a', 3.0, None, [dict(text='IN THE BEGINNING, THERE WAS NOTHING', y=H / 2 - 24, t0=0.4, t1=2.85, **LINE)])
    add('b', 3.2, (f'{SRC}/creator.mp4', 0.2, 1.4), [dict(text='AN EMPTY UNIVERSE', y=H / 2 - 24, cx=W * 0.3, t0=0.5, t1=3.0, **LINE)], fade_in=0.5)
    add('c1', 2.2, (f'{SRC}/ada-core.mp4', 1.0, 1.5), [], flash=True)                                   # 6.2
    add('c2', 3.85, (f'{SRC}/ada-core.mp4', 4.3, 0.17, 0.3), [
        dict(text='A NEW NEURAL NETWORK', y=H / 2 - 190, t0=0.25, t1=3.65, size=30, track=(0.42, 0.48), font='InterDisplay-Regular', color=DIM),
        dict(text='GPT-ADA', y=H / 2 - 120, size=190, t0=0.0, t1=3.7, track=(0.10, 0.17), font='InterDisplay-ExtraLight', rule=True, fade=(0.5, 0.3)),
        dict(text='the architect of universes', y=H / 2 + 168, size=58, t0=0.8, t1=3.65, font='serif', color=IVORY)])
    add('d', 3.05, (f'{SRC}/ada-laws.mp4', 0.3, 1.45), [dict(text='IT WRITES THE LAWS OF PHYSICS', y=low, t0=0.35, t1=2.9, **LINE)], flash=True)  # 12.25
    order.extend(montage('e'))                                                                         # 15.3
    add('f', 3.0, (f'{SRC}/minds.mp4', 0.0, 1.55), [dict(text='THEN LIFE DECIDES FOR ITSELF', y=low, t0=0.4, t1=2.8, **LINE)], flash=True)        # 18.3
    add('g', 3.05, (f'{SRC}/schools.mp4', 0.0, 1.55), [dict(text='IT HUNTS.  IT HIDES.  IT LEARNS.', y=low, t0=0.3, t1=2.85, **LINE)])
    add('h', 6.0, (f'{SRC}/multiverse.mp4', 0.0, 0.83), [                                                # 24.35
        dict(text='ONE CREATOR', y=low - 10, t0=0.5, t1=3.0, size=54, track=(0.30, 0.38), font='InterDisplay-Light'),
        dict(text='ENTIRE UNIVERSES', y=low - 10, t0=3.1, t1=5.7, size=54, track=(0.30, 0.38), font='InterDisplay-Light')], flash=True, fade_out=0.3)
    add('i', 8.15, ('media/hero-source.mp4', 0.0, 0.6, 0.22), [                                           # 30.35
        dict(parts=[('PROJECT ', 'InterDisplay-ExtraLight'), ('GENESIS', 'InterDisplay-SemiBold')], y=H / 2 - 110, size=124, t0=0.0, t1=8.15, track=(0.14, 0.2), rule=True, fade=(0.5, 0.01)),
        dict(text='universes written by GPT-ADA', y=H / 2 + 92, size=54, t0=3.0, t1=8.15, font='serif', color=IVORY, fade=(0.9, 0.01)),
        dict(text='GITHUB.COM/STARTVOYAGER/PROJECT-GENESIS', y=PY + PH - 70, size=24, t0=4.6, t1=8.15, track=(0.3, 0.32), font='InterDisplay-Regular', color=DIM, fade=(0.9, 0.01))],
        fade_in=0.25, fade_out=1.6)
    return order

if __name__ == '__main__':
    os.makedirs(TMP, exist_ok=True)
    only = [a for a in sys.argv[1:] if not a.startswith('--')]
    if only:
        real = scene
        def scene(name, *a, **k):
            if name in only or name.rstrip('0123456789') in only:
                real(name, *a, **k)
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(min(1.8, a[0] * 0.6)), '-i', f'{TMP}/{name}.mp4', '-frames:v', '1', f'{TMP}/{name}.jpg'], check=True)
        build(); sys.exit()
    order = build()
    open(f'{TMP}/list.txt', 'w').write(''.join(f"file '{TMP}/{n}.mp4'\n" for n in order))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{TMP}/list.txt', '-c', 'copy', f'{TMP}/silent.mp4'], check=True)
    total = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{TMP}/silent.mp4'], capture_output=True, text=True).stdout)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{TMP}/silent.mp4', '-i', f'{SRC}/score.mp3', '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-crf', '23', '-preset', 'slow', '-pix_fmt', 'yuv420p',
                    '-af', f'afade=in:d=0.3,afade=out:st={total - 2.5:.2f}:d=2.5', '-c:a', 'aac', '-b:a', '256k', '-t', f'{total:.3f}', '-movflags', '+faststart', 'plates/trailer.part.mp4'], check=True)
    os.replace('plates/trailer.part.mp4', 'plates/trailer.mp4')
    print('plates/trailer.mp4', round(total, 2), 's')
