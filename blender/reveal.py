"""Dissolves a skin render into the skeleton render from the same camera.
  python3 blender/organisms.py reveal ferox --size 1920 --out build && python3 blender/reveal.py build ferox"""
import subprocess, sys, cv2, numpy as np
d, id = sys.argv[1:3]; a, b = (cv2.imread(f'{d}/{id}-{t}.png') for t in ('skin', 'bones')); H, W = a.shape[:2]; N, FPS = 150, 30
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'media/cinematic/reveal.mp4'], stdin=subprocess.PIPE)
x = np.arange(W); ease = lambda t: t * t * (3 - 2 * t); edge = 260
for k in range(N):      # out over 1.5 s, held, and back, so that the clip loops
    t = k / FPS; u = ease(min(1, max(0, (t - .35) / 1.5))) if t < 3.1 else 1 - ease(min(1, (t - 3.1) / 1.4))
    m = np.clip((u * (W + 2 * edge) - edge - x) / edge + .5, 0, 1); m = np.repeat((255 * ease(m)).astype(np.uint8)[None, :], H, 0); m = cv2.merge([m] * 3)
    f = cv2.add(cv2.multiply(b, m, scale=1 / 255), cv2.multiply(a, cv2.bitwise_not(m), scale=1 / 255))
    p.stdin.write(f.tobytes())
p.stdin.close(); p.wait()
