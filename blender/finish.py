"""Finishing: a restrained grade, then web-sized JPEGs in media/renders.
Nothing is painted in; the grade changes tone only.   python3 blender/finish.py"""
import glob, os, sys, cv2, numpy as np
GRADE = dict(eden=(1.16, 1.12, 0.95), abyss=(1.08, 1.05, 1.0), exogenesis=(1.12, 1.1, 0.98), organism=(1.05, 1.03, 1.0), wire=(1, 1, 1), rig=(1, 1, 1), lineage=(1.05, 1.03, 1))
def grade(img, kind):
    c, s, lift = GRADE[kind]; x = np.arange(256) / 255; pivot = 0.42
    lut = np.clip(pivot * (x / pivot) ** c * (x < pivot) + (1 - (1 - pivot) * ((1 - x) / (1 - pivot)) ** c) * (x >= pivot), 0, 1); img = cv2.LUT(img, (lut * 255 * 1.0).astype(np.uint8))
    if s != 1: h = cv2.cvtColor(img, cv2.COLOR_BGR2HSV); h[..., 1] = cv2.LUT(h[..., 1], np.clip(np.arange(256) * s, 0, 255).astype(np.uint8)); img = cv2.cvtColor(h, cv2.COLOR_HSV2BGR)
    if kind in ('eden', 'abyss', 'exogenesis'):
        H, W = img.shape[:2]; y, x = np.mgrid[-1:1:H * 1j, -1:1:W * 1j]; v = (255 * (1 - 0.2 * np.clip(x * x * 0.6 + y * y * 0.7 - 0.25, 0, 1))).astype(np.uint8); img = cv2.multiply(img, cv2.merge([v] * 3), scale=1 / 255)
    return img
if __name__ == '__main__':
    os.makedirs('media/renders', exist_ok=True)
    for f in sorted(glob.glob('build/*.png')):
        n = os.path.basename(f)[:-4]; k = n.split('-')[0]
        if k in GRADE: cv2.imwrite(f'media/renders/{n}.jpg', grade(cv2.imread(f), k), [cv2.IMWRITE_JPEG_QUALITY, 90])
    # Ten portraits on one plate.
    ids = ['protos', 'catena', 'velella', 'corona', 'charon', 'aeolid', 'oculus', 'bovid', 'ferox', 'testudo']; tiles = [cv2.imread(f'media/renders/organism-{i}.jpg') for i in ids]
    if all(t is not None for t in tiles):
        S = (400, 240); plate = np.vstack([np.hstack([cv2.resize(t, S, interpolation=cv2.INTER_AREA) for t in tiles[a:a + 5]]) for a in (0, 5)]); cv2.imwrite('media/renders/organisms.jpg', plate, [cv2.IMWRITE_JPEG_QUALITY, 91])
