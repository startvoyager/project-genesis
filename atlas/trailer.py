"""Project Genesis trailer. 1920x1080, 30 fps, about 34 seconds.
Cinematic clips (generated with Higgsfield from the chapter key art) are cut
together with recorded simulation footage from plates/. Run from the repo root:
  python3 atlas/trailer.py          builds plates/trailer.mp4
  python3 atlas/trailer.py --stills writes one preview frame per scene to /tmp/tr
Clips are read from media/trailer/*.mp4, music from media/trailer/music.mp3."""
import subprocess, sys, os
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageSequence

W, H, FPS = 1920, 1080, 30
TMP = '/tmp/tr'
SRC = 'media/trailer'
F = '/usr/share/fonts/opentype/inter/'
font = lambda n, s: ImageFont.truetype(F + n + '.otf', s)
ENC = ['-c:v', 'libx264', '-crf', '17', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', str(FPS), '-an']
ORANGE, CREAM, GREY, MINT = (255, 88, 39, 255), (239, 230, 216, 255), (138, 135, 127, 255), (155, 238, 221, 255)

def overlay(name, caption=None, sub=None, tag=None, sub_color=ORANGE, shade=True, mast=True, sub_y=988):
    """Transparent 1920x1080 layer: masthead, caption over the picture, line in the lower bar."""
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if shade and caption:
        g = Image.linear_gradient('L').resize((W, 330)).point(lambda v: int(v * .8))
        im.paste(Image.new('RGBA', (W, 330), (0, 0, 0, 255)), (0, 621), g)
    if mast: d.text((70, 48), 'PROJECT GENESIS', font=font('Inter-SemiBold', 26), fill=CREAM)
    if tag: d.text((W - 70, 48), tag, font=font('Inter-Regular', 26), fill=GREY, anchor='ra')
    if caption:
        lines = caption.split('\n'); y0 = 880 - 84 * len(lines)
        soft = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sd = ImageDraw.Draw(soft)
        for k, ln in enumerate(lines): sd.text((70, y0 + 84 * k), ln, font=font('InterDisplay-SemiBold', 74), fill=(0, 0, 0, 255), stroke_width=10, stroke_fill=(0, 0, 0, 255))
        im.alpha_composite(soft.filter(ImageFilter.GaussianBlur(18)))
        d = ImageDraw.Draw(im)
        for k, ln in enumerate(lines): d.text((70, y0 + 84 * k), ln, font=font('InterDisplay-SemiBold', 74), fill=(255, 255, 255, 255))
    if sub: d.text((72, sub_y), sub, font=font('Inter-Medium', 28), fill=sub_color)
    im.save(f'{TMP}/{name}.png'); return f'{TMP}/{name}.png'

def run(args, out):
    tmp = out.replace('.mp4', '.part.mp4')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + args + ENC + [tmp], check=True)
    os.replace(tmp, out)

def text_chain(dur, start=0.35):
    return f"loop=-1:1,trim=duration={dur},format=rgba,fade=in:st={start}:d=0.4:alpha=1,fade=out:st={dur-.3:.2f}:d=0.25:alpha=1"

def clip(name, src, dur, speed, png, start=0.0, wide=True):
    """One scene from a clip. wide: 21:9 picture letterboxed; else the frame fills 16:9."""
    pic = f"scale={W}:822:flags=lanczos,pad={W}:{H}:0:129:black" if wide else f"scale={W}:{H}:flags=lanczos"
    fc = (f"[0:v]trim=start={start}:duration={dur*speed:.3f},setpts=(PTS-STARTPTS)/{speed},fps={FPS},{pic}[v];"
          f"[1:v]{text_chain(dur)}[t];[v][t]overlay,fade=in:d=0.18,fade=out:st={dur-.15:.2f}:d=0.15[o]")
    run(['-i', src, '-framerate', str(FPS), '-i', png, '-filter_complex', fc, '-map', '[o]', '-t', str(dur)], f'{TMP}/{name}.mp4')

def bodies(name, dur):
    """Recorded visuals: the lineage film and the turning tree of life, side by side."""
    lin = [f.convert('RGB') for f in ImageSequence.Iterator(Image.open('plates/lineage.webp'))]
    sys.path.insert(0, 'atlas')
    import sculpt, math, io
    import matplotlib.pyplot as plt
    tree = []
    for k in range(42):
        fig = sculpt.frame(2 * math.pi * k / 42, size=(7.5, 7.5), title=False, dpi=100)
        buf = io.BytesIO(); fig.savefig(buf, format='png', facecolor='#08090a'); plt.close(fig)
        tree.append(Image.open(buf).convert('RGB'))
    panel = Image.new('L', (750, 750), 0); ImageDraw.Draw(panel).rounded_rectangle([0, 0, 749, 749], 28, fill=255)
    os.makedirs(f'{TMP}/{name}', exist_ok=True)
    n = int(dur * FPS)
    for k in range(n):
        im = Image.new('RGB', (W, H), (8, 9, 10))
        a = lin[min(len(lin) - 1, int(k / n * len(lin)))].resize((582, 750), Image.LANCZOS)
        b = tree[int(k / 3) % len(tree)].resize((750, 750), Image.LANCZOS)
        im.paste(a, (250, 190)); im.paste(b, (980, 190), panel)
        ImageDraw.Draw(im).rounded_rectangle([980, 190, 1729, 939], 28, outline=(38, 38, 42), width=2)
        im.save(f'{TMP}/{name}/{k:04d}.jpg', quality=92)
    png = overlay(name + '-t', sub='Recorded simulation data.  Left: four generations of world 735.  Right: all 485 lives of that world.', sub_color=GREY, tag='Bodies and lineages')
    d = Image.open(png); dd = ImageDraw.Draw(d)
    dd.text((70, 100), 'Every body is computed from its DNA.', font=font('InterDisplay-SemiBold', 58), fill=(255, 255, 255, 255)); d.save(png)
    fc = f"[1:v]{text_chain(dur, 0.2)}[t];[0:v][t]overlay,fade=in:d=0.18,fade=out:st={dur-.15:.2f}:d=0.15[o]"
    run(['-framerate', str(FPS), '-i', f'{TMP}/{name}/%04d.jpg', '-framerate', str(FPS), '-i', png, '-filter_complex', fc, '-map', '[o]', '-t', str(dur)], f'{TMP}/{name}.mp4')

def pool(name, dur, png):
    """The eternal pool: the key art turned slowly about the centre of the pool."""
    import cv2, numpy as np
    art = cv2.imread('media/art/eternal.jpg')
    art = cv2.resize(art, (W, 823), interpolation=cv2.INTER_AREA)[:822]
    cx, cy = 0.665 * W, 0.5 * 822
    os.makedirs(f'{TMP}/{name}', exist_ok=True)
    n = int(dur * FPS)
    for k in range(n):
        M = cv2.getRotationMatrix2D((cx, cy), -9.0 * k / FPS, 1.0 + 0.035 * k / n)
        fr = cv2.warpAffine(art, M, (W, 822), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
        full = np.zeros((H, W, 3), np.uint8); full[129:951] = fr
        cv2.imwrite(f'{TMP}/{name}/{k:04d}.jpg', full, [cv2.IMWRITE_JPEG_QUALITY, 93])
    fc = f"[1:v]{text_chain(dur)}[t];[0:v][t]overlay,fade=in:d=0.18,fade=out:st={dur-.15:.2f}:d=0.15[o]"
    run(['-framerate', str(FPS), '-i', f'{TMP}/{name}/%04d.jpg', '-framerate', str(FPS), '-i', png, '-filter_complex', fc, '-map', '[o]', '-t', str(dur)], f'{TMP}/{name}.mp4')

def endcard(name, dur):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    g = Image.linear_gradient('L').rotate(90).resize((900, H)).point(lambda v: int(255 * min(1, max(0, (v / 255 - .1) / .55))))
    im.paste(Image.new('RGBA', (900, H), (0, 0, 0, 255)), (0, 0), Image.eval(g, lambda v: 255 - v))
    d.text((100, 330), 'ATTRACTOR AI', font=font('Inter-Medium', 24), fill=ORANGE)
    d.text((94, 372), 'PROJECT', font=font('InterDisplay-Light', 132), fill=(255, 255, 255, 255))
    d.text((92, 498), 'GENESIS', font=font('InterDisplay-Bold', 132), fill=(255, 255, 255, 255))
    d.text((100, 672), 'An empty universe. A model. Life.', font=font('Inter-Regular', 40), fill=CREAM)
    d.text((100, 988), 'github.com/startvoyager/project-genesis', font=font('Inter-Medium', 28), fill=GREY)
    im.save(f'{TMP}/{name}.png')
    fc = (f"[0:v]trim=start=0.3:duration={dur},setpts=PTS-STARTPTS,fps={FPS},scale={W}:822:flags=lanczos,pad={W}:{H}:0:129:black[v];"
          f"[1:v]loop=-1:1,trim=duration={dur},format=rgba,fade=in:st=0.3:d=0.6:alpha=1[t];[v][t]overlay,fade=in:d=0.3,fade=out:st={dur-.9:.2f}:d=0.9[o]")
    run(['-i', 'media/hero-source.mp4', '-framerate', str(FPS), '-i', f'{TMP}/{name}.png', '-filter_complex', fc, '-map', '[o]', '-t', str(dur)], f'{TMP}/{name}.mp4')

SCENES = [
    ('s1', lambda: clip('s1', f'{SRC}/creator.mp4', 4.0, 1.2, overlay('s1-t', 'Start with an empty universe.', tag='01'))),
    ('s2', lambda: clip('s2', f'{SRC}/first-light.mp4', 3.6, 1.35, overlay('s2-t', 'A model writes its laws of physics.', '23 constants. Food, energy, mutation, predators.', tag='02'))),
    ('s3', lambda: clip('s3', 'media/hero-source.mp4', 3.4, 1.4, overlay('s3-t', 'Evolution does the rest.', tag='03'))),
    ('s4', lambda: clip('s4', f'{SRC}/minds.mp4', 3.6, 1.35, overlay('s4-t', 'Each cell steers with a neural brain.\nNobody wrote a rule for fear.', tag='04'))),
    ('s5', lambda: clip('s5', 'plates/arena.mp4', 4.6, 2.7, overlay('s5-t', sub='Recorded simulation.  Fear evolved in 29 of 32 worlds.', shade=False, mast=False, sub_y=1016), wide=False)),
    ('s6', lambda: clip('s6', f'{SRC}/schools.mp4', 3.6, 1.35, overlay('s6-t', 'They hunt. They school. They adapt.', tag='05'))),
    ('s7', lambda: bodies('s7', 4.2)),
    ('s8', lambda: pool('s8', 3.6, overlay('s8-t', 'One universe never restarts.', 'Running since 21 December 2026.', tag='06'))),
    ('s9', lambda: endcard('s9', 4.6)),
]

if __name__ == '__main__':
    os.makedirs(TMP, exist_ok=True)
    only = [a for a in sys.argv[1:] if not a.startswith('--')]
    for name, build in SCENES:
        if only and name not in only: continue
        build()
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '1.6', '-i', f'{TMP}/{name}.mp4', '-frames:v', '1', f'{TMP}/{name}.jpg'], check=True)
    if '--stills' in sys.argv or only: sys.exit()
    open(f'{TMP}/list.txt', 'w').write(''.join(f"file '{TMP}/{n}.mp4'\n" for n, _ in SCENES))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{TMP}/list.txt', '-c', 'copy', f'{TMP}/silent.mp4'], check=True)
    total = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{TMP}/silent.mp4'], capture_output=True, text=True).stdout)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{TMP}/silent.mp4', '-i', f'{SRC}/music.mp3', '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                    '-af', f'afade=in:d=0.4,afade=out:st={total-2.2:.2f}:d=2.2', '-c:a', 'aac', '-b:a', '192k', '-t', f'{total:.3f}', '-movflags', '+faststart', 'plates/trailer.part.mp4'], check=True)
    os.replace('plates/trailer.part.mp4', 'plates/trailer.mp4')
    print('plates/trailer.mp4', round(total, 2), 's')
