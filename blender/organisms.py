"""Studio portraits, anatomy views, turntables and downloadable models.
  python3 blender/organisms.py beauty charon          media/renders/organism-charon.jpg
  python3 blender/organisms.py anatomy charon         wireframe, skeleton and profile
  python3 blender/organisms.py turn charon            build/turn-charon/0000.jpg ...
  python3 blender/organisms.py export                 assets/models/<id>.glb .stl
  python3 blender/organisms.py blend                  assets/models/organisms.blend (all ten, rigged)"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from genesis import *

IDS = ['protos', 'catena', 'velella', 'corona', 'charon', 'bovid', 'ferox', 'testudo', 'aeolid', 'oculus']
HOME = dict(protos='abyss', catena='abyss', velella='abyss', corona='abyss', charon='abyss', bovid='eden', ferox='eden', testudo='eden', aeolid='exogenesis', oculus='exogenesis')
KEY = dict(abyss=((0.72, 0.92, 1.0), (0.25, 0.75, 0.95)), eden=((1.0, 0.86, 0.68), (0.65, 0.78, 1.0)), exogenesis=((1.0, 0.76, 0.6), (0.4, 0.55, 1.0)))

def studio(id, mat=None, size=6.0, base=(0.012, 0.0125, 0.014)):
    s = fresh(); w = s.world; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.006, 0.0065, 0.008, 1) if 'Background' in w.node_tree.nodes else None
    AIR.clear(); key, rim = KEY[HOME[id]]; o = organism(id, mat=mat() if mat else skin(wet=0.25 if HOME[id] == 'eden' else 0.65, sss=0.06, glow=2.5, fog=False, deep=0.8)); animate(o); s.frame_set(8)
    eye = bpy.data.materials.get('Eye')
    k = max(o['size'][0], 1.6 * o['size'][2]) / 5; o['k'] = k
    light('AREA', (3.5 * k, -5 * k, 5 * k), 620 * k * k, key, 2.6 * k, (0, 0, 0)); light('AREA', (-5 * k, 4.5 * k, 3.2 * k), 900 * k * k, rim, 1.6 * k, (0, 0, 0)); light('AREA', (5 * k, 4 * k, -0.6 * k), 260 * k * k, (1, 0.45, 0.2), 1.4 * k, (0, 0, 0)); light('AREA', (-3 * k, -6 * k, (3 if HOME[id] == 'eden' else -1) * k), 60 * k * k, (0.7, 0.8, 1), 5 * k, (0, 0, 0))
    if HOME[id] == 'eden':
        m, n = material('Plinth'); t = n.noise(14, 6, 0.6); finish(n, n('ShaderNodeBsdfPrincipled', in_Base_Color=(*base, 1), in_Roughness=n('ShaderNodeMapRange', t, 0.3, 0.7, 0.22, 0.42)), fog=False); f = mesh_object('Floor', [(-2000, -2000, 0), (2000, -2000, 0), (2000, 2000, 0), (-2000, 2000, 0)], [[0, 1, 2, 3]], 'Set'); f.location.z = o['low'] + 0.02; f.data.materials.append(m)
    return s, o

def frame(o, yaw=-0.9, height=0.22, zoom=0.86, lens=70):
    k = o['k']; zoom *= 1.2 if o['id'] in ('bovid', 'testudo') else 1.08 if o['id'] == 'oculus' else 1; d = 13.2 * k * zoom * lens / 70; c = Vector((0, 0, (o['low'] + o['size'][2] / 2) if o['id'] in ('bovid', 'ferox', 'testudo') else 0.0)); l = c + Vector((math.cos(yaw) * d, math.sin(yaw) * d, height * d))
    return camera(l, c, lens, d * 0.97, 2.0)

def wire_material(color, back):
    m, n = material('Topology'); w = n('ShaderNodeWireframe', 0.0035); sh = n('ShaderNodeBsdfPrincipled', in_Base_Color=(*back, 1), in_Roughness=0.55)
    finish(n, n('ShaderNodeMixShader', w, sh, n('ShaderNodeEmission', (*color, 1), 1.1)), fog=False); return m

def glass():
    m, n = material('Glass skin')
    f = n('ShaderNodeLayerWeight', 0.32, out=1); finish(n, n('ShaderNodeMixShader', n.math('MULTIPLY', n.math('POWER', f, 1.6), 0.75), n('ShaderNodeBsdfTransparent'), n('ShaderNodeEmission', (0.42, 0.62, 0.68, 1), 0.7)), fog=False)
    return m

def decimate(o, faces): m = o['mesh'].modifiers.new('Decimate', 'DECIMATE'); m.ratio = min(1, faces / len(o['mesh'].data.polygons)); return m

def skeleton(o):
    """Bones as solid shapes, so the rig can be rendered in place."""
    m, n = material('Bone'); finish(n, n('ShaderNodeBsdfPrincipled', in_Base_Color=(0.86, 0.8, 0.7, 1), in_Roughness=0.4, in_Emission_Color=(1, 0.36, 0.12, 1), in_Emission_Strength=0.35), fog=False)
    for b in o['rig'].pose.bones:
        h, t = o['rig'].matrix_world @ b.head, o['rig'].matrix_world @ b.tail; L = (t - h).length; r = min(0.05, L * 0.11); p = lambda u: tuple(h.lerp(t, u))
        v, f = tube([p(0), p(0.14), p(1)], [r * 0.35, r, r * 0.25], 6); q = merge('bone', [(v, f, 0)], [m], 'Skeleton')
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r * 0.8, location=h, segments=16, ring_count=8); bpy.context.view_layer.objects.active.data.materials.append(m)

def still_body(entry, mat, where='Lineage'):
    p, i, c = raw(f"lineage/{entry['name']}.pos", np.float32), raw(f"lineage/{entry['name']}.idx", np.uint32).reshape(-1, 3), raw(f"lineage/{entry['name']}.col", np.float32)
    o = mesh_object(entry['name'], p, i, where); a = o.data.color_attributes.new('pigment', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', c); o.data.materials.append(mat); m = o.modifiers.new('Relax', 'SMOOTH'); m.factor = 0.5; m.iterations = 4
    for e in entry['eyes']:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=e['r'], location=e['p']); q = bpy.context.view_layer.objects.active; q.data.polygons.foreach_set('use_smooth', [True] * len(q.data.polygons)); q.data.materials.append(bpy.data.materials.get('Eye') or eye_material(False)); q.parent = o
    return o

def lineage_stage():
    s = fresh(); AIR.clear(); w = s.world; w.use_nodes = True; w.node_tree.nodes.clear(); k = Nodes(w.node_tree); k('ShaderNodeOutputWorld', k('ShaderNodeBackground', (0.006, 0.0065, 0.008, 1), 1.0)); return s, skin(wet=0.6, glow=2.5, fog=False, deep=0.9)

if __name__ == '__main__':
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    opt = lambda k, d, t=int: t(argv[argv.index(k) + 1]) if k in argv else d
    do = argv[0]; id = argv[1] if len(argv) > 1 and not argv[1].startswith('--') else None; out = opt('--out', f'{ROOT}/media/renders', str); W = opt('--size', 1200); S = opt('--samples', 40); os.makedirs(out, exist_ok=True)
    if do == 'beauty':
        for i in [id] if id else IDS: s, o = studio(i); frame(o); render(f'{out}/organism-{i}.png', W, round(W * 0.6), S)
    if do == 'anatomy':
        for i in [id] if id else IDS:
            if '--rig' not in argv: s, o = studio(i, lambda: wire_material((0.95, 0.9, 0.82), (0.02, 0.021, 0.024))); decimate(o, 9000); frame(o); render(f'{out}/wire-{i}.png', W, round(W * 0.6), S // 2)
            s, o = studio(i, glass); skeleton(o); c = frame(o, -math.pi / 2, 0.0, 1.06); render(f'{out}/rig-{i}.png', W, round(W * 0.6), S // 2)
    if do == 'reveal':     # one camera, skin and then skeleton, for a dissolve
        for tag in ('skin', 'bones'):
            s, o = studio(id, glass if tag == 'bones' else None)
            if tag == 'bones': skeleton(o)
            frame(o, -math.pi / 2, 0.02, 1.15); render(f'{out}/{id}-{tag}.png', W, round(W / 2.353 / 2) * 2, S)
    if do == 'turn':
        s, o = studio(id); s.render.use_persistent_data = True; n = opt('--frames', 72); d = f'{BUILD}/turn-{id}'; os.makedirs(d, exist_ok=True); c = frame(o)
        for k in range(n):
            f = f'{d}/{k:04d}.jpg'
            if os.path.exists(f): continue
            bpy.data.objects.remove(s.camera); frame(o, -0.9 + 2 * math.pi * k / n); s.frame_set(1 + (k * 2) % 48); render(f, W, round(W * 0.5625 / 2) * 2, S)
    if do == 'strip':      # seven ancestors, founder on the left
        s, m = lineage_stage(); L = read('lineage/index')
        for k, e in enumerate(L['stations']): o = still_body(e, m); o.location = ((k - 3) * 3.85, 0, 0); o.scale = (1.25,) * 3; o.rotation_euler = (0, 0, -0.95)
        light('AREA', (2, -12, 9), 5200, (1, 0.78, 0.62), 9, (0, 0, 0)); light('AREA', (0, 11, 7), 4200, (0.4, 0.6, 1), 14, (0, 0, 0)); light('AREA', (0, -8, -7), 260, (1, 0.45, 0.2), 14, (0, 0, 0))
        camera((0, -34, 5), (0, 0, -0.15), 45); render(f'{out}/lineage-strip.png', W, round(W * 0.2), S)
    if do == 'morph':
        L = read('lineage/index'); d = f'{BUILD}/morph'; os.makedirs(d, exist_ok=True); n = len(L['frames'])
        for k, e in enumerate(L['frames']):
            f = f'{d}/{k:04d}.jpg'
            if os.path.exists(f): continue
            s, m = lineage_stage(); o = still_body(e, m); light('AREA', (3.5, -5, 5), 620, (1, 0.78, 0.62), 2.6, (0, 0, 0)); light('AREA', (-5, 4.5, 3.2), 900, (0.4, 0.6, 1), 1.6, (0, 0, 0)); light('AREA', (5, 4, -0.6), 260, (1, 0.45, 0.2), 1.4, (0, 0, 0))
            a = -1.0 + 1.3 * k / (n - 1); camera((11.6 * math.cos(a), 11.6 * math.sin(a), 2.6), (0, 0, 0), 60); render(f, W, round(W * 0.5625 / 2) * 2, S)
    if do == 'export':
        os.makedirs(f'{ROOT}/assets/models', exist_ok=True)
        for i in [id] if id else IDS:
            fresh(); AIR.clear(); m, n = material('Skin'); a = n('ShaderNodeAttribute', attribute_name='pigment'); finish(n, n('ShaderNodeBsdfPrincipled', in_Base_Color=a, in_Roughness=0.5), fog=False)
            e, n = material('Eye'); finish(n, n('ShaderNodeBsdfPrincipled', in_Base_Color=(0.01, 0.01, 0.012, 1), in_Roughness=0.08), fog=False)
            o = organism(i, mat=m); b = o['mesh']; b.modifiers.remove(b.modifiers['Relax'])
            bpy.context.view_layer.objects.active = b; d = decimate(o, 26000)
            while b.modifiers[0].name != 'Decimate': bpy.ops.object.modifier_move_up(modifier='Decimate')
            bpy.ops.object.modifier_apply(modifier='Decimate'); animate(o); s = bpy.context.scene; s.frame_start, s.frame_end = 1, 49; s.render.fps = 24; o['rig'].animation_data.action.name = 'move'
            bpy.ops.export_scene.gltf(filepath=f'{ROOT}/assets/models/{i}.glb', export_format='GLB', export_animations=True, export_yup=True, export_frame_range=True)
            s.frame_set(1); bpy.ops.object.select_all(action='DESELECT'); [p.select_set(True) for p in o['parts']]; bpy.context.view_layer.objects.active = b
            k = 40.0      # one body unit prints as 40 mm
            (bpy.ops.wm.stl_export(filepath=f'{ROOT}/assets/models/{i}.stl', export_selected_objects=True, global_scale=k) if hasattr(bpy.ops.wm, 'stl_export') else bpy.ops.export_mesh.stl(filepath=f'{ROOT}/assets/models/{i}.stl', use_selection=True, global_scale=k)); print('exported', i, len(b.data.polygons))
    if do == 'blend':
        s = fresh(); AIR.clear(); m = skin(wet=0.5, glow=2.5, fog=False, deep=0.8)
        for k, i in enumerate(IDS): o = organism(i, where=i, mat=m); animate(o); o['root'].location = ((k % 5) * 8 - 16, (k // 5) * -8, 0)
        s.frame_end = 48; light('SUN', (0, 0, 10), 3, (1, 0.93, 0.85), 0.1, (4, 8, 0)); s.world.use_nodes = True; camera((0, -34, 17), (0, -3, 0), 38)
        bpy.ops.wm.save_as_mainfile(filepath=f'{ROOT}/assets/models/organisms.blend', compress=True)
