"""The three worlds as Blender scenes. Every scene is rebuilt from code.
  python3 blender/worlds.py abyss wide              one still
  python3 blender/worlds.py eden wide --size 960 --samples 12 --out /tmp/x.png
  python3 blender/worlds.py exogenesis --blend      save assets/worlds/exogenesis.blend
  python3 blender/worlds.py abyss fly --frames 0 71 frames of the moving shot"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from genesis import *

def rock_material(name, dark, light, dust=None, strata=0.0, scale=0.35):
    m, n = material(name); co = n('ShaderNodeTexCoord', out=3); geo = n('ShaderNodeNewGeometry')
    a, b = n.noise(scale, 9, 0.62, geo), n.noise(scale * 9, 8, 0.7, geo)
    z = n('ShaderNodeSeparateXYZ', geo, out=2); band = n.noise(1.0, 3, 0.5, n('ShaderNodeCombineXYZ', n.math('MULTIPLY', a, 1.4), 0.0, n.math('MULTIPLY', z, 2.6)))
    c = n.mix(n.ramp(a, [(0.32, (0, 0, 0)), (0.68, (1, 1, 1))]), (*dark, 1), (*light, 1)); c = n.mix(0.6, c, n.ramp(b, [(0.3, (0.45,) * 3), (0.72, (1.4,) * 3)]), 'MULTIPLY')
    if strata: c = n.mix(strata, c, n.ramp(band, [(0.35, (0.4, 0.33, 0.3)), (0.5, (1, 0.9, 0.8)), (0.62, (1.5, 1.3, 1.1))]), 'MULTIPLY')
    if dust:
        up = n('ShaderNodeSeparateXYZ', n('ShaderNodeNewGeometry', out=1), out=2)
        c = n.mix(n.ramp(n.math('ADD', up, n.math('MULTIPLY', n.math('SUBTRACT', b, 0.5), 0.5)), [(0.72, (0, 0, 0)), (0.93, (1, 1, 1))]), c, (*dust, 1))
    nrm = bump(n, b, 0.55, 0.16, bump(n, a, 0.6, 1.2))
    finish(n, n('ShaderNodeBsdfPrincipled', in_Base_Color=c, in_Roughness=0.88, in_Normal=nrm)); return m

# ================================================================ ABYSS
def abyss(shot):
    air(0.026, 90, [(0.0, (0.0015, 0.007, 0.012)), (0.24, (0.004, 0.022, 0.034)), (0.5, (0.012, 0.07, 0.1)), (1.0, (0.05, 0.3, 0.4))], (0.05, 0.45, 1), (0.08, 0.32, 0.36), 0.4, 4)
    G = Ground('abyss'); basalt = rock_material('Basalt', (0.012, 0.014, 0.017), (0.075, 0.075, 0.075), (0.11, 0.115, 0.11))
    G.terrain(basalt)
    crust = rock_material('Sulphide crust', (0.03, 0.02, 0.014), (0.2, 0.14, 0.07), (0.32, 0.27, 0.18), scale=1.2)
    rocks = G.rocks(crust, ['vent']); light('SUN', (0, 0, 40), 2.6, (0.3, 0.78, 1.0), 0.5, (6, 14, 0))
    # Vent mouths: hot stone, a glow that falls on the crust, and a plume.
    hot, n = material('Vent heat'); f = n.noise(5); finish(n, n('ShaderNodeEmission', n.ramp(f, [(0.35, (0.5, 0.05, 0.0)), (0.65, (1, 0.35, 0.06))]), 7.0))
    smoke, n = material('Plume'); co = n('ShaderNodeTexCoord', out=3); z = n('ShaderNodeSeparateXYZ', co, out=2)
    face = n.math('POWER', n('ShaderNodeLayerWeight', 0.5, out=1), 0.8); a = n.math('MULTIPLY', n.math('SUBTRACT', 1.0, face), n('ShaderNodeMapRange', z, 0.0, 7.0, 0.32, 0.0)); a = n.math('MULTIPLY', a, n.ramp(n.noise(1.3, 6, 0.6, co), [(0.35, (0, 0, 0)), (0.65, (1, 1, 1))]))
    finish(n, n('ShaderNodeMixShader', a, n('ShaderNodeBsdfTransparent'), n('ShaderNodeBsdfDiffuse', (0.22, 0.2, 0.17, 1))), fog=False)
    rnd = random.Random(8)
    for l, o in rocks:
        for i, (x, y, zt, w) in enumerate(l['mouths']):
            v, fa = tube([(0, 0, 0), (0, 0, 0.12)], [w * 0.3, w * 0.24], 14); q = merge('mouth', [(v, fa, 0)], [hot], 'Landmarks'); q.location = o.location + Vector((x, y, zt - 0.35))
            if i < 3:
                pts = [(0.5 * math.sin(k * 0.55 + i) * k / 12, 0.4 * math.cos(k * 0.5 + 2 * i) * k / 12, k * 0.75) for k in range(14)]
                for shell in range(2): v, fa = tube(pts, [w * (0.2 + 0.13 * k) * (0.55 + 0.4 * shell) for k in range(14)], 18); q = merge('plume', [(v, fa, 0)], [smoke], 'Plumes'); q.location = o.location + Vector((x, y, zt)); q.visible_shadow = False
        light('POINT', o.location + Vector((l['mouths'][0][0], l['mouths'][0][1] - 0.4, l['height'] + 0.9)), 700, (1, 0.38, 0.1), 0.35)
    # Sessile life: tube worms by the vents, sea fans on the rock, stones everywhere.
    white = plain('Tube', (0.5, 0.47, 0.4), 0.6, 9); plume = leaf_material('Gill', (0.42, 0.03, 0.02), (0.6, 0.09, 0.04), (0.9, 0.12, 0.05, 0.12)); worms = []
    for s in range(4):
        r = random.Random(s); parts = []
        for k in range(16):
            x, y, h = r.gauss(0, 0.4), r.gauss(0, 0.4), r.uniform(0.6, 1.9); b = (r.gauss(0, 0.25), r.gauss(0, 0.25))
            P = [(x + b[0] * u * u, y + b[1] * u * u, h * u) for u in np.linspace(0, 1, 6)]; v, fa = tube(P, [0.05] * 5 + [0.06], 7); parts.append((v, fa, 0))
            for j in range(9): v, fa = leaf(P[-1], j * 0.7 + r.random(), r.uniform(0.16, 0.26), 0.025, 1.3, 0.6, 4); parts.append((v, fa, 1))
        worms.append(merge(f'worms{s}', parts, [white, plume]))
    fan = leaf_material('Sea fan', (0.3, 0.12, 0.17), (0.1, 0.16, 0.22), (0.15, 0.5, 0.6, 0.05)); fans = []
    for s in range(3):
        r = random.Random(20 + s); parts = []
        def grow(p, a, l, w, d):
            e = (p[0] + l * math.sin(a), p[1] + r.gauss(0, 0.05), p[2] + l * math.cos(a)); v, fa = tube([p, e], [w, w * 0.75], 5); parts.append((v, fa, 0))
            if d: [grow(e, a + t + r.gauss(0, 0.12), l * 0.8, w * 0.72, d - 1) for t in (-0.42, 0.38)]
        grow((0, 0, 0), 0, 0.42, 0.045, 6); fans.append(merge(f'fan{s}', parts, [fan]))
    scatter(G, library('Worm library', worms), 0.0, 'Worm beds', lambda n, a: 0.0)
    bpy.data.objects.remove(bpy.data.objects['Worm beds'])
    for l, o in rocks:
        for k in range(15): t, d = rnd.uniform(0, 6.28), l['radius'] * rnd.uniform(1.7, 4.2); x, y = l['x'] + d * math.cos(t), l['y'] + d * math.sin(t); q = bpy.data.objects.new('worms', worms[k % 4].data); q.location = (x, y, G.z(x, y) - 0.1); q.rotation_euler = (0, 0, t); q.scale = (rnd.uniform(0.6, 1.3),) * 3; collection('Vegetation').objects.link(q)
    scatter(G, library('Fan library', fans), 0.05, 'Sea fans', lambda n, a: n('ShaderNodeMapRange', a('slope'), 0.35, 0.9, 0.0, 1.0), (0.7, 2.2), 4)
    scatter(G, library('Stone library', stones(basalt)), 0.3, 'Rubble', lambda n, a: n('ShaderNodeMapRange', a('slope'), 0.0, 1.2, 0.25, 1.0), (0.08, 0.55), 2, 0.6)
    # Marine snow.
    flake, n = material('Snow'); finish(n, n('ShaderNodeEmission', (0.3, 0.6, 0.68, 1), 0.16)); sp = random.Random(5); V, F = [], []
    A = {'wide': (-3, -44), 'school': (2, -8), 'cavern': (-2, -30), 'macro': (0, 0), 'fly': (-3, -44)}[shot]
    for k in range(2600):
        c = np.array([A[0] + sp.uniform(-22, 22), A[1] + sp.uniform(-3, 46), sp.uniform(0.5, 26)]); q = c + sp.uniform(0.006, 0.02) * np.array([[1, 0, 0], [-.5, .9, 0], [-.5, -.9, 0], [0, 0, 1.3]]); b = len(V) * 4; V.append(q); F += [[b, b + 1, b + 2], [b, b + 3, b + 1], [b + 1, b + 3, b + 2], [b + 2, b + 3, b]]
    mesh_object('Marine snow', np.concatenate(V), F, 'Water').data.materials.append(flake)
    skin(wet=0.8, glow=3)
    V0 = min(rocks, key=lambda t: math.hypot(t[0]['x'] + 3, t[0]['y'] + 22))[0]
    vel = organism('velella'); animate(vel); poses = [frozen(vel, f'v{f}', f) for f in (1, 13, 25, 37)]
    def school(center, k, spread, heading, seed, scale=(0.5, 0.8)):
        r = random.Random(seed)
        for i in range(k):
            t = r.gauss(0, 1); x = Vector((center[0] + t * spread * math.cos(heading) + r.gauss(0, 0.3) * spread * math.sin(heading), center[1] + t * spread * math.sin(heading) + r.gauss(0, 0.3) * spread * math.cos(heading), center[2] + r.gauss(0, 0.32) * spread + 0.6 * math.sin(t * 1.3)))
            if x.z > G.z(x.x, x.y) + 1: crowd(poses[i % 4], [(x, heading + 0.25 * math.cos(t) + r.gauss(0, 0.1), r.gauss(0, 0.1), r.uniform(*scale))])
    move = lambda o, loc, yaw, s=1, pitch=0: (setattr(o['root'], 'location', loc), setattr(o['root'], 'rotation_euler', (0, pitch, yaw)), setattr(o['root'], 'scale', (s,) * 3))
    if shot in ('wide', 'fly'):
        move(vel, (V0['x'] - 6, V0['y'] - 9, V0['z'] + 6.2), 0.35, 0.75); school((V0['x'] + 3, V0['y'] + 2, V0['z'] + 9.5), 90, 5.5, 0.3, 1)
        ch = organism('charon'); animate(ch); move(ch, (V0['x'] - 11, V0['y'] - 3, V0['z'] + 8), 0.3, 1.5, 0.05)
        cor = organism('corona'); animate(cor); move(cor, (V0['x'] + 8.5, V0['y'] - 9, V0['z'] + 4.6), 2.2, 0.9, -0.9)
        c0, c1 = Vector((V0['x'] - 2.5, V0['y'] - 23, V0['z'] + 3.3)), Vector((V0['x'] + 5, V0['y'] - 17, V0['z'] + 5.2)); aim = Vector((V0['x'] - 0.5, V0['y'], V0['z'] + 6.2))
        return dict(path=lambda u: (c0.lerp(c1, u), aim), lens=27, focus=20, fstop=1.2)
    if shot == 'school':
        L = V0; z = L['z'] + 7; school((L['x'] + 1, L['y'] + 1, z), 105, 5.2, 0.15, 3, (0.34, 0.56)); ch = organism('charon'); animate(ch); move(ch, (L['x'] - 8.4, L['y'] - 4.6, z + 0.2), 0.5, 1.15, 0.02); bpy.context.scene.frame_set(16); move(vel, (L['x'] - 0.6, L['y'] - 6.5, z + 0.5), 0.3, 0.7)
        light('AREA', (L['x'] - 8, L['y'] - 12, z + 5), 260, (0.45, 0.85, 1), 4, (L['x'] - 4, L['y'] - 5, z))
        return dict(path=lambda u: (Vector((L['x'] - 5.2, L['y'] - 14.5, z - 0.8)), Vector((L['x'] - 2.6, L['y'], z + 0.3))), lens=38, focus=8.8, fstop=0.9)
    if shot == 'cavern':
        i = next(k for k, l in enumerate(G.c['landmarks']) if l['type'] == 'cavern'); o = mesh_object('Cavern', raw(f'abyss-rock{i}.pos', np.float32), raw(f'abyss-rock{i}.idx', np.uint32).reshape(-1, 3), 'Landmarks'); o.data.materials.append(basalt)
        L = next(t[0] for t in rocks if abs(t[0]['y'] + 11.2) < 0.1); o.location = (L['x'], L['y'] - 17, L['z'] - 1.5); C = Vector((L['x'], L['y'] - 17, L['z'])); school((C.x + 1.5, C.y + 6, C.z + 6.4), 80, 3.0, 0.15, 6, (0.35, 0.6))
        cor = organism('corona'); animate(cor); move(cor, C + Vector((-3.4, -3, 5.0)), 0.7, 0.75, -0.9); move(vel, C + Vector((3.0, -6, 3.2)), 2.7, 0.62)
        light('AREA', C + Vector((0, 13, 13)), 5200, (0.25, 0.8, 1.0), 7, C + Vector((0, 0, 1))); light('AREA', C + Vector((7, -14, 7)), 420, (0.35, 0.8, 1.0), 5, C + Vector((-2, -3, 4)))
        return dict(path=lambda u: (C + Vector((1.2, -15.5, 3.4)), C + Vector((0, 2, 5.4))), lens=22, focus=12, fstop=1.4, exposure=1.1)
    # macro: microscopic life, lit from behind
    z = 60.0; pr = organism('protos'); animate(pr); move(pr, (0, 0, z), 0.5, 0.55); ca = organism('catena'); animate(ca); move(ca, (-2.3, 1.7, z + 0.35), -0.3, 0.7, 0.25); co = organism('corona'); animate(co); move(co, (2.7, 2.6, z - 0.1), 2.5, 0.65, -0.5)
    r = random.Random(4); crowd(frozen(pr, 'p', 10), [((r.uniform(-8, 8), r.uniform(3, 13), z + r.uniform(-3, 3)), r.uniform(0, 6), r.uniform(-1, 1), r.uniform(0.14, 0.4)) for _ in range(46)])
    light('AREA', (3.5, 5, z + 4.5), 420, (0.6, 0.92, 1), 2.4, (0, 0, z)); light('AREA', (-5, -3, z + 1), 90, (1, 0.62, 0.36), 2.2, (0, 0, z)); light('AREA', (0, -5, z - 4), 24, (0.4, 0.8, 1), 5, (0, 0, z))
    return dict(path=lambda u: (Vector((0.15, -5.4, z + 0.55)), Vector((0.1, 0.4, z + 0.05))), lens=46, focus=5.3, fstop=0.55)

# ================================================================ EDEN
def eden(shot):
    sun = (-0.8, 0.12, 0.6)
    air(0.0034, 34, [(0.0, (0.5, 0.47, 0.42)), (0.25, (0.95, 0.76, 0.55)), (0.36, (0.5, 0.6, 0.68)), (0.6, (0.13, 0.27, 0.48)), (1.0, (0.03, 0.09, 0.24))], sun, (1.0, 0.6, 0.28), 1.0, 14, 1.15)
    G = Ground('eden'); m, n = material('Ground'); geo = n('ShaderNodeNewGeometry')
    att = lambda k: n('ShaderNodeAttribute', attribute_name=k, out=2)
    big, fine = n.noise(0.16, 7, 0.6, geo), n.noise(2.6, 9, 0.7, geo); z = n('ShaderNodeSeparateXYZ', geo, out=2)
    rock = n.mix(n.ramp(fine, [(0.3, (0, 0, 0)), (0.7, (1, 1, 1))]), (0.05, 0.047, 0.044, 1), (0.23, 0.21, 0.185, 1))
    moss = n.mix(big, (0.028, 0.045, 0.013, 1), (0.12, 0.115, 0.035, 1)); moss = n.mix(0.6, moss, n.ramp(fine, [(0.3, (0.5,) * 3), (0.7, (1.4,) * 3)]), 'MULTIPLY')
    steep = n.ramp(n.math('ADD', att('slope'), n.math('MULTIPLY', n.math('SUBTRACT', fine, 0.5), 0.9)), [(0.62, (0, 0, 0)), (0.86, (1, 1, 1))]); c = n.mix(steep, moss, rock)
    snow = n.math('MULTIPLY', n('ShaderNodeMapRange', n.math('ADD', z, n.math('MULTIPLY', big, 9.0)), 23.0, 27.0, 0.0, 1.0), n('ShaderNodeMapRange', att('slope'), 1.25, 0.8, 0.0, 1.0)); c = n.mix(snow, c, (0.72, 0.75, 0.8, 1))
    bank = n('ShaderNodeMapRange', att('depth'), -0.55, 0.05, 0.0, 1.0); c = n.mix(n.math('MULTIPLY', bank, 0.85), c, (0.06, 0.05, 0.036, 1))
    finish(n, n('ShaderNodeBsdfPrincipled', in_Base_Color=c, in_Roughness=n('ShaderNodeMapRange', bank, 0.0, 1.0, 0.9, 0.4), in_Normal=bump(n, fine, 0.6, 0.2, bump(n, n.noise(0.7, 8, 0.65, geo), 0.55, 0.8))))
    G.terrain(m)
    w, n = material('River'); wave = n.noise(2.2, 4, 0.55, n('ShaderNodeVectorMath', n('ShaderNodeNewGeometry'), (1.0, 0.35, 1.0), operation='MULTIPLY'))
    finish(n, n('ShaderNodeBsdfPrincipled', in_Base_Color=(0.012, 0.03, 0.028, 1), in_Roughness=0.06, in_IOR=1.33, in_Normal=bump(n, wave, 0.12, 0.08))); mask = G.w > G.h - 0.02; W = np.where(mask, G.w, G.h - 0.25); G.grid('River', W, mask, 'Water').data.materials.append(w)
    light('SUN', (0, 0, 60), 11, (1, 0.77, 0.54), 0.012, Vector((0, 0, 60)) - Vector(sun) * 50)
    # Flora: crowned frond trees, ferns and grass, all built from curved blades.
    bark = plain('Bark', (0.1, 0.07, 0.048), 0.9, 5); green = leaf_material('Frond', (0.045, 0.1, 0.015), (0.16, 0.2, 0.035)); gold = leaf_material('Grass', (0.13, 0.17, 0.025), (0.36, 0.3, 0.075), trans=0.5); red = leaf_material('Bracken', (0.05, 0.07, 0.014), (0.2, 0.09, 0.025))
    trees, ferns, grass = [], [], []
    for s in range(5):
        r = random.Random(40 + s); h = r.uniform(3.2, 6); lean = (r.gauss(0, 0.5), r.gauss(0, 0.5)); P = [(lean[0] * u * u, lean[1] * u * u, h * u) for u in np.linspace(0, 1, 7)]
        v, f = tube(P, [0.24 * (1 - 0.65 * u) + 0.1 * (u == 0) for u in np.linspace(0, 1, 7)], 9); parts = [(v, f, 0)]
        for k in range(r.randint(5, 8)):
            t = r.uniform(0, 6.28); base = np.array(P[r.choice([4, 5, 6])]); L = r.uniform(0.9, 2.0); end = base + [L * math.cos(t), L * math.sin(t), r.uniform(0.5, 1.4)]; v, f = tube([base, (base + end) / 2 + [0, 0, 0.12], end], [0.09, 0.06, 0.035], 6); parts.append((v, f, 0))
            for j in range(26): v, f = leaf(end + np.array([r.gauss(0, 0.22), r.gauss(0, 0.22), r.gauss(0, 0.12)]), r.uniform(0, 6.28), r.uniform(0.6, 1.15), 0.085, r.uniform(0.1, 0.9), r.uniform(0.5, 1.2), 4); parts.append((v, f, 1))
        trees.append(merge(f'tree{s}', parts, [bark, green]))
    for s in range(4):
        r = random.Random(60 + s); ferns.append(merge(f'fern{s}', [(*leaf((0, 0, 0), k * 0.52 + r.gauss(0, 0.2), r.uniform(0.5, 1.0), 0.09, r.uniform(0.8, 1.4), r.uniform(0.8, 1.3), 6), 0) for k in range(13)], [red if s % 2 else green]))
        grass.append(merge(f'grass{s}', [(*leaf((r.gauss(0, 0.16), r.gauss(0, 0.16), 0), r.uniform(0, 6.28), r.uniform(0.25, 0.62), 0.012, r.uniform(1.6, 3.2), r.uniform(0.6, 1.4), 3), 0) for k in range(46)], [gold]))
    land = lambda n, a: n('ShaderNodeMapRange', a('depth'), -0.12, -0.35, 0.0, 1.0)
    flat = lambda n, a, lo, hi: n('ShaderNodeMapRange', a('slope'), hi, lo, 0.0, 1.0)
    scatter(G, library('Tree library', trees), 0.085, 'Frond trees', lambda n, a: n.math('MULTIPLY', n.math('MULTIPLY', land(n, a), flat(n, a, 0.45, 0.9)), n('ShaderNodeMapRange', a('fertile'), 0.02, 0.3, 0.12, 1.0)), (0.55, 1.25), 3, 0.07)
    scatter(G, library('Fern library', ferns), 1.0, 'Ferns', lambda n, a: n.math('MULTIPLY', n.math('MULTIPLY', land(n, a), flat(n, a, 0.6, 1.0)), n('ShaderNodeMapRange', a('fertile'), 0.03, 0.4, 0.05, 1.0)), (0.5, 1.3), 7, 0.2)
    scatter(G, library('Grass library', grass), 6.5, 'Grass', lambda n, a: n.math('MULTIPLY', land(n, a), flat(n, a, 0.5, 0.95)), (0.6, 1.4), 9, 0.2)
    scatter(G, library('Stone library', stones(rock_material('Stone', (0.06, 0.056, 0.05), (0.27, 0.25, 0.22), (0.06, 0.08, 0.025), scale=1.5))), 0.12, 'Stones', lambda n, a: n('ShaderNodeMapRange', a('slope'), 0.1, 1.2, 0.3, 1.0), (0.1, 0.85), 11, 0.6)
    skin(wet=0.1, glow=0, deep=0.5); R = random.Random(2)
    def stand(o, x, y, yaw, s=1.0): o['root'].location = (x, y, G.z(x, y) - o['low'] * s - 0.05); o['root'].rotation_euler = (0, 0, yaw); o['root'].scale = (s,) * 3
    def bankside(x0, y0, need=0.3):   # nearest dry, level ground
        best = None
        for k in range(900):
            a, d = k * 2.4, 0.16 * math.sqrt(k) * 3; x, y = x0 + d * math.cos(a), y0 + d * math.sin(a)
            if abs(x) < 58 and abs(y) < 58 and G.z(x, y, G.w) < G.z(x, y) - need and G.z(x, y, G.slope) < 0.42: return x, y
        return x0, y0
    river = np.argwhere(mask & (G.w < 9)); ax = lambda i: (i / (G.n - 1) - .5) * G.size
    bx, by = bankside(-6, -34)
    if shot in ('wide', 'fly'):
        ob = organism('bovid'); animate(ob); poses = [frozen(ob, f'b{f}', f) for f in (1, 13, 25, 37)]; spots = []
        for i in range(15): x, y = bankside(bx + R.gauss(2, 6), by + 9 + R.gauss(0, 5)); crowd(poses[i % 4], [((x, y, G.z(x, y) - ob['low'] * 0.8 - 0.05), R.gauss(0.5, 0.5), 0, R.uniform(0.6, 0.9))])
        stand(ob, *bankside(bx + 1.5, by + 4.5), 0.6, 0.85)
        G.clear([(bx - 4 + 1.4 * k, by - 9 + 2.6 * k, 4 + 0.55 * k) for k in range(9)])
        h = max(G.z(bx, by), G.z(bx - 3, by - 6)) ; c0, c1 = Vector((bx - 4, by - 9, h + 4.6)), Vector((bx + 3, by - 4, h + 5.6)); aim = Vector((2, 26, 5.2))
        return dict(path=lambda u: (c0.lerp(c1, u), aim), lens=26, exposure=0.5)
    if shot == 'herd':
        ob = organism('bovid'); animate(ob); poses = [frozen(ob, f'b{f}', f) for f in (1, 13, 25, 37)]; x, y = bankside(bx, by + 6)
        for i in range(9): a, b = bankside(x + R.gauss(3, 4.5), y + 6 + R.gauss(0, 4)); crowd(poses[i % 4], [((a, b, G.z(a, b) - ob['low'] * 0.9 - 0.05), R.gauss(0.2, 0.6), 0, R.uniform(0.75, 1))])
        stand(ob, x, y, 0.35, 1.0); te = organism('testudo'); animate(te); tx, ty = bankside(x + 7, y - 1.5, 0.15); stand(te, tx, ty, 2.7, 0.95); G.clear([(x + 1, y - 12.5, 3), (x + 2, y - 8, 4), (x + 2.5, y - 4, 5), (tx, ty, 2.5)])
        return dict(path=lambda u: (Vector((x + 1, y - 12.5, max(G.z(x + 1, y - 12.5), G.z(x, y)) + 2.3)), Vector((x + 4, y + 1.5, G.z(x, y) + 1.7))), lens=31, focus=12.5, fstop=1.0, exposure=0.55)
    if shot == 'hunt':
        fe = organism('ferox'); animate(fe, gain=1.4); ob = organism('bovid'); animate(ob, gain=1.4); x, y = bankside(bx + 4, by + 12); stand(fe, x, y, 0.2, 1.1); a, b = bankside(x + 5.6, y + 1.8); stand(ob, a, b, 0.35, 0.9); G.clear([(x + 5.5, y - 9.5, 3), (x + 4, y - 5, 5), (x + 2, y - 1, 4), (a, b, 3)]); bpy.context.scene.frame_set(13)
        return dict(path=lambda u: (Vector((x + 5.5, y - 9.5, max(G.z(x + 5.5, y - 9.5), G.z(x, y)) + 1.5)), Vector((x + 2.7, y + 1, G.z(x, y) + 1.75))), lens=32, focus=9.6, fstop=0.9, exposure=0.55)
    te = organism('testudo'); animate(te); x, y = bankside(bx - 2, by + 16); stand(te, x, y, -0.5, 1.0); G.clear([(x + 4.2, y - 6.4, 2.5), (x + 2, y - 3, 3), (x, y, 2.8)])
    return dict(path=lambda u: (Vector((x + 4.2, y - 6.4, max(G.z(x + 4.2, y - 6.4), G.z(x, y)) + 1.3)), Vector((x + 0.2, y, G.z(x, y) + 1.25))), lens=40, focus=7, fstop=0.8, exposure=0.55)

# ================================================================ EXOGENESIS
def exogenesis(shot):
    sun = (0.62, 0.7, 0.26)
    air(0.012, 30, [(0.0, (0.2, 0.115, 0.1)), (0.26, (0.52, 0.27, 0.19)), (0.38, (0.36, 0.2, 0.2)), (0.62, (0.09, 0.1, 0.17)), (1.0, (0.018, 0.035, 0.075))], sun, (1.0, 0.5, 0.3), 1.0, 14, 0.8)
    G = Ground('exogenesis'); mesa = rock_material('Mesa', (0.11, 0.05, 0.036), (0.36, 0.2, 0.125), (0.42, 0.29, 0.2), 0.8, 0.22); G.terrain(mesa); G.rocks(rock_material('Arch stone', (0.12, 0.055, 0.04), (0.36, 0.2, 0.13), (0.4, 0.28, 0.2), 0.9, 0.3))
    light('SUN', (0, 0, 60), 9, (1, 0.62, 0.42), 0.02, Vector((0, 0, 60)) - Vector(sun) * 50); light('SUN', (0, 0, 50), 0.35, (0.3, 0.55, 0.8), 0.5, (20, 30, 0))
    # A ringed neighbour in the sky.
    m, n = material('Neighbour'); nz = n('ShaderNodeSeparateXYZ', n('ShaderNodeTexCoord', out=3), out=2); band = n.noise(2.4, 5, 0.6, n('ShaderNodeCombineXYZ', 0.0, 0.0, nz)); lit = n('ShaderNodeVectorMath', n('ShaderNodeNewGeometry', out=1), (0.0, 0.0, 1.0), out=1, operation='DOT_PRODUCT')
    lamp = n.last; finish(n, n('ShaderNodeEmission', n.mix(n('ShaderNodeMapRange', lit, -0.1, 0.9, 0.0, 1.0), (0.13, 0.105, 0.125, 1), n.ramp(band, [(0.35, (0.36, 0.23, 0.18)), (0.5, (0.72, 0.5, 0.36)), (0.65, (0.5, 0.33, 0.26))])), 0.75), fog=False)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=62, location=(-150, 400, 150)); P = bpy.context.view_layer.objects.active; P.data.materials.append(m); P.data.polygons.foreach_set('use_smooth', [True] * len(P.data.polygons)); P.rotation_euler = (0.35, 0.3, 0); P.visible_shadow = False
    ring, n = material('Ring'); rr = n('ShaderNodeVectorMath', n('ShaderNodeTexCoord', out=3), out=1, operation='LENGTH'); a = n.ramp(n.noise(0.35, 4, 0.7, n('ShaderNodeCombineXYZ', rr, 0.0, 0.0)), [(0.38, (0, 0, 0)), (0.62, (0.55,) * 3)]); finish(n, n('ShaderNodeMixShader', a, n('ShaderNodeBsdfTransparent'), n('ShaderNodeEmission', (0.62, 0.45, 0.34, 1), 0.6)), fog=False)
    a = np.linspace(0, 2 * np.pi, 161); V = np.concatenate([np.stack([r * np.cos(a), r * np.sin(a), 0 * a], -1) for r in (80, 128)]); hoop = mesh_object('Ring', V, [[i, i + 1, i + 162, i + 161] for i in range(160)], 'Sky'); hoop.location = P.location; hoop.rotation_euler = (0.42, 0.34, 0); hoop.data.materials.append(ring); hoop.visible_shadow = False
    # Flora: parasols that lift their discs toward the spores, whips and glow pods.
    stalk = plain('Stalk', (0.2, 0.13, 0.16), 0.6, 8); cap = leaf_material('Parasol', (0.09, 0.16, 0.19), (0.24, 0.1, 0.17), trans=0.55); pod = leaf_material('Pod', (0.1, 0.4, 0.4), (0.16, 0.5, 0.42), (0.2, 0.85, 0.75, 0.35)); whip = leaf_material('Whip', (0.2, 0.09, 0.08), (0.34, 0.17, 0.09)); tall, small = [], []
    for s in range(5):
        r = random.Random(80 + s); parts = []
        for k in range(r.randint(2, 4)):
            h, x, y = r.uniform(2.2, 6.5), r.gauss(0, 0.8), r.gauss(0, 0.8); pt = [(x + 0.5 * math.sin(u * 2 + k), y + 0.35 * math.cos(u * 2.4 + k) - 0.35, h * u) for u in np.linspace(0, 1, 8)]; v, f = tube(pt, [0.11 - 0.06 * u for u in np.linspace(0, 1, 8)], 8); parts.append((v, f, 0))
            for lvl in range(r.randint(1, 3)):
                c = np.array(pt[-1 - 2 * lvl]); R0 = r.uniform(0.8, 1.7) * (1 - 0.18 * lvl); rad = [0.05, 0.35, 0.7, 0.93, 1.0]; hz = [0.1, 0.16, 0.08, -0.08, -0.22]; sd = 22; aa = np.arange(sd) * 2 * np.pi / sd; V = np.concatenate([np.stack([c[0] + R0 * q * (1 + 0.05 * np.cos(11 * aa)) * np.cos(aa), c[1] + R0 * q * (1 + 0.05 * np.cos(11 * aa)) * np.sin(aa), np.full(sd, c[2] + R0 * z)], -1) for q, z in zip(rad, hz)]); ii = np.arange(sd); F = np.concatenate([np.stack([b * sd + ii, b * sd + (ii + 1) % sd, (b + 1) * sd + (ii + 1) % sd, (b + 1) * sd + ii], -1) for b in range(4)]); parts.append((V, F, 1))
                for j in range(9): t = j * 0.7; p0 = c + [R0 * 0.8 * math.cos(t), R0 * 0.8 * math.sin(t), -0.03 * R0]; v, f = tube([p0, p0 + [0, 0, -0.28], p0 + [0.02, 0, -0.5]], [0.008, 0.008, 0.035], 5); parts.append((v, f, 2))
        tall.append(merge(f'parasol{s}', parts, [stalk, cap, pod]))
    for s in range(4):
        r = random.Random(95 + s); parts = [(*leaf((r.gauss(0, 0.1), r.gauss(0, 0.1), 0), r.uniform(0, 6.28), r.uniform(0.5, 1.4), 0.018, r.uniform(1.2, 2.6), r.uniform(0.4, 1.5), 6), 0) for _ in range(26)]
        for _ in range(3): x, y, h = r.gauss(0, 0.2), r.gauss(0, 0.2), r.uniform(0.2, 0.5); v, f = tube([(x, y, 0), (x, y, h), (x, y, h + 0.05), (x, y, h + 0.12), (x, y, h + 0.17)], [0.012, 0.01, 0.05, 0.05, 0.005], 8); parts.append((v, f, 1))
        small.append(merge(f'whip{s}', parts, [whip, pod]))
    flat = lambda n, a, lo, hi: n('ShaderNodeMapRange', a('slope'), hi, lo, 0.0, 1.0)
    scatter(G, library('Parasol library', tall), 0.035, 'Parasols', lambda n, a: flat(n, a, 0.25, 0.7), (0.5, 1.3), 3, 0.08); scatter(G, library('Whip library', small), 1.5, 'Whips', lambda n, a: flat(n, a, 0.3, 0.9), (0.4, 1.3), 5, 0.25); scatter(G, library('Stone library', stones(mesa)), 0.28, 'Stones', lambda n, a: 1.0, (0.06, 0.6), 7, 0.6)
    spore, n = material('Spore'); finish(n, n('ShaderNodeEmission', (1, 0.72, 0.45, 1), 0.9)); r = random.Random(3); V, F = [], []
    skin(wet=0.35, glow=2.2); arch = max((l for l in G.c['landmarks']), key=lambda l: l['height'] * l['radius']); X, Y, Z = arch['x'], arch['y'], arch['z']
    look = Vector((math.sin(arch['turn']), -math.cos(arch['turn']), 0)); look = look if look.y < 0 else -look; side = Vector((-look.y, look.x, 0))
    for k in range(1100):
        c = np.array([X, Y, Z + 7]) + np.array([r.gauss(0, 12), r.gauss(0, 12), r.gauss(0, 4)]); q = c + r.uniform(0.012, 0.04) * np.array([[1, 0, 0], [-.5, .9, 0], [-.5, -.9, 0], [0, 0, 1.3]]); b = len(V) * 4; V.append(q); F += [[b, b + 1, b + 2], [b, b + 3, b + 1], [b + 1, b + 3, b + 2], [b + 2, b + 3, b]]
    mesh_object('Spores', np.concatenate(V), F, 'Air').data.materials.append(spore)
    ae = organism('aeolid'); animate(ae); poses = [frozen(ae, f'a{f}', f) for f in (1, 13, 25, 37)]
    def put(o, p, yaw, s=1.0, pitch=0): o['root'].location = p; o['root'].rotation_euler = (0, pitch, yaw); o['root'].scale = (s,) * 3
    base = Vector((X, Y, Z)); up = Vector((0, 0, 1)); yaw = math.atan2(side.y, side.x); lamp.inputs[1].default_value = tuple((look * 0.45 - side * 0.7 + up * 0.55).normalized()); P.location = hoop.location = base - look * 400 - side * 150 + up * 128
    if shot in ('wide', 'fly', 'arch'):
        for i in range(30): t = r.gauss(0, 1); p = base + side * (t * 9) + look * r.uniform(-14, 7) + up * (8 + r.gauss(0, 2.6)); crowd(poses[i % 4], [(p, yaw + r.gauss(0, 0.35), r.gauss(0, 0.12), r.uniform(0.6, 1.1))])
        put(ae, base + look * 13 + side * 2.5 + up * 6.6, yaw + 0.25, 1.15, -0.05); oc = organism('oculus'); animate(oc)
        g = lambda p: G.z(p.x, p.y); q = base + look * 15 - side * 4.5; put(oc, Vector((q.x, q.y, g(q) + 3.0)), yaw - 0.4, 0.9, -1.1)
        if shot == 'arch':
            p = base + look * 13 - side * 5; G.clear([(p.x, p.y, 3.5)]); return dict(path=lambda u: (Vector((p.x, p.y, g(p) + 1.0)), base + side * 0.8 + up * 7.6), lens=21)
        a, b = base + look * 33 - side * 8, base + look * 25 + side * 5; G.clear([(v.x, v.y, 5) for v in (a, b, a.lerp(b, .5), a.lerp(base, .25), b.lerp(base, .25), b.lerp(base, .5))]); top = max(g(a), g(b), g(a.lerp(b, .5))) + 5.5
        return dict(path=lambda u: (a.lerp(b, u) * 1 + up * (top - a.lerp(b, u).z), base + up * 8.5), lens=26)
    if shot == 'glider':
        p = base + look * 9 + up * 9; put(ae, p, yaw + 0.5, 1.2, -0.08)
        for i in range(14): crowd(poses[i % 4], [(p + side * r.uniform(-7, 9) - look * r.uniform(4, 18) + up * r.gauss(0.5, 2.2), yaw + 0.4 + r.gauss(0, 0.2), r.gauss(0, 0.1), r.uniform(0.7, 1.1))])
        return dict(path=lambda u: (p + look * 9.5 - side * 1.0 + up * 1.4, p + side * 0.8 + up * 0.1), lens=36, focus=9.4, fstop=0.8, exposure=0.35)
    oc = organism('oculus'); animate(oc); q = base + look * 11 + side * 6; z = G.z(q.x, q.y); G.clear([(q.x + look.x * d, q.y + look.y * d, 2.2) for d in (1, 3, 5, 7)]); put(oc, Vector((q.x, q.y, z + 2.5)), yaw + 0.3, 1.1, -1.05)
    return dict(path=lambda u: (Vector((q.x, q.y, z)) + look * 9 - side * 2 + up * 1.6, Vector((q.x, q.y, z + 2.7)) - side * 1.0), lens=34, focus=9.1, fstop=0.8, exposure=0.35)

SCENES = dict(abyss=(abyss, ['wide', 'school', 'cavern', 'macro']), eden=(eden, ['wide', 'herd', 'hunt', 'armor']), exogenesis=(exogenesis, ['wide', 'arch', 'glider', 'sentinel']))

def stage(world, shot):
    fresh(); cam = SCENES[world][0](shot); s = bpy.context.scene
    at = lambda u: camera(*cam['path'](u), cam['lens'], cam.get('focus'), cam.get('fstop', 2.8))
    c = at(0.35 if shot != 'fly' else 0.0); s['shot'] = f'{world}/{shot}'; s.view_settings.exposure = cam.get('exposure', 0.15)
    return cam, c

if __name__ == '__main__':
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    opt = lambda k, d, t=int: t(argv[argv.index(k) + 1]) if k in argv else d
    world = argv[0]; shot = argv[1] if len(argv) > 1 and not argv[1].startswith('--') else 'wide'
    cam, c = stage(world, shot); s = bpy.context.scene; W = opt('--size', 1920); H = round(W / 2.353 / 2) * 2
    if '--blend' in argv:
        s.frame_end = 48; bpy.ops.wm.save_as_mainfile(filepath=opt('--out', f'{ROOT}/assets/worlds/{world}.blend', str), compress=True)
    elif shot == 'fly':
        a, b, total = opt('--from', 0), opt('--to', 71), opt('--total', 72); out = opt('--out', f'{BUILD}/{world}-fly', str); os.makedirs(out, exist_ok=True); s.render.use_persistent_data = True
        for k in range(a, b + 1):
            if os.path.exists(f'{out}/{k:04d}.jpg'): continue
            u = k / (total - 1); u = u * u * (3 - 2 * u); p, look = cam['path'](u); c.location = p; c.rotation_euler = (Vector(look) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); s.frame_set(1 + (k * 2) % 48)
            render(f'{out}/{k:04d}.jpg', W, H, opt('--samples', 10))
    else: render(opt('--out', f'{ROOT}/media/renders/{world}-{shot}.jpg', str), W, H, opt('--samples', 36))
