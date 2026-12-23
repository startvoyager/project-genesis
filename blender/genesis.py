"""Shared Blender layer: loads what blender/export.mjs wrote and builds meshes,
rigs, materials, scatter systems and cameras. Works in Blender 4.0 and later and
with the bpy module."""
import bpy, json, math, os, random, sys
import numpy as np
from mathutils import Vector, Euler, Matrix

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.environ.get('GENESIS_BUILD', os.path.join(ROOT, 'build'))
raw = lambda name, t: np.fromfile(f'{BUILD}/{name}', dtype=t)
read = lambda name: json.load(open(f'{BUILD}/{name}.json'))

# ---------------------------------------------------------------- scene
def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; c = s.cycles
    c.device = 'CPU'; c.use_denoising = True
    try: c.denoiser = 'OPENIMAGEDENOISE'
    except TypeError: c.use_denoising = False      # some distribution builds ship without it
    c.use_adaptive_sampling = True; c.adaptive_threshold = 0.04
    c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 3; c.transparent_max_bounces = 40
    c.sample_clamp_indirect = 4; c.caustics_reflective = c.caustics_refractive = False
    s.view_settings.view_transform = 'AgX'
    try: s.view_settings.look = 'AgX - Medium High Contrast'
    except TypeError: pass
    s.world = bpy.data.worlds.new('Sky')
    return s

def collection(name):
    c = bpy.data.collections.get(name)
    if not c: c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c)
    return c

def mesh_object(name, verts, faces, where, smooth=True):
    m = bpy.data.meshes.new(name); verts = np.asarray(verts, np.float32).reshape(-1, 3); faces = np.asarray(faces, np.int32)
    k = faces.shape[1]
    m.vertices.add(len(verts)); m.vertices.foreach_set('co', verts.ravel())
    m.loops.add(faces.size); m.loops.foreach_set('vertex_index', faces.ravel())
    m.polygons.add(len(faces)); m.polygons.foreach_set('loop_start', np.arange(0, faces.size, k, dtype=np.int32))
    m.update(calc_edges=True)
    if smooth: m.polygons.foreach_set('use_smooth', np.ones(len(faces), bool))
    m.validate()
    o = bpy.data.objects.new(name, m); collection(where).objects.link(o)
    return o

def camera(loc, look, lens=35, focus=None, fstop=2.8):
    d = bpy.data.cameras.new('Camera'); o = bpy.data.objects.new('Camera', d); collection('Cameras').objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    d.lens = lens; d.clip_end = 1000; d.clip_start = 0.02
    if focus: d.dof.use_dof = True; d.dof.focus_distance = focus; d.dof.aperture_fstop = fstop
    bpy.context.scene.camera = o
    return o

def light(kind, loc, energy, color=(1, 1, 1), size=1.0, aim=None):
    d = bpy.data.lights.new(kind.title(), kind); d.energy = energy; d.color = color
    if kind == 'SUN': d.angle = size
    elif kind == 'AREA': d.size = size
    else: d.shadow_soft_size = size
    o = bpy.data.objects.new(d.name, d); o.location = loc; collection('Lights').objects.link(o)
    if aim is not None: o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o

def render(path, w=1920, h=816, samples=36):
    s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = w, h; s.render.resolution_percentage = 100
    s.cycles.samples = samples; s.render.filepath = path
    s.render.image_settings.file_format = 'JPEG' if path.endswith('.jpg') else 'PNG'
    if path.endswith('.jpg'): s.render.image_settings.quality = 95
    bpy.ops.render.render(write_still=True)

# ---------------------------------------------------------------- node helper
class Nodes:
    """Terse node-tree builder: n('ShaderNodeMath', a, b, operation='ADD') returns the first output."""
    def __init__(self, tree): self.t = tree; self.x = 0
    def __call__(self, kind, *inputs, out=0, **kw):
        # A falling 0-1 ramp is built as one minus the rising one.
        if kind == 'ShaderNodeMapRange' and inputs[1] > inputs[2]: assert tuple(inputs[3:5]) == (0.0, 1.0); return self.math('SUBTRACT', 1.0, self(kind, inputs[0], inputs[2], inputs[1], 0.0, 1.0))
        n = self.t.nodes.new(kind); self.x += 170; n.location = (self.x, -120 * (self.x // 170 % 5))
        named = {k[3:]: v for k, v in kw.items() if k.startswith('in_')}
        for k, v in kw.items():
            if not k.startswith('in_'): setattr(n, k, v)
        for i, v in enumerate(inputs): self.set(n.inputs[i], v)
        for k, v in named.items(): self.set(n.inputs[k.replace('_', ' ')], v)
        self.last = n
        return n.outputs[out] if n.outputs else n
    def set(self, sock, v):
        if v is None: return
        if isinstance(v, bpy.types.NodeSocket): self.t.links.new(v, sock)
        else: sock.default_value = v
    def math(self, op, a, b=None, c=None): return self('ShaderNodeMath', a, b, c, operation=op)
    def mix(self, f, a, b, mode='MIX'):
        n = self.t.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = mode; self.x += 170; n.location = (self.x, 0)
        self.set(n.inputs[0], f); self.set(n.inputs[6], a); self.set(n.inputs[7], b); return n.outputs[2]
    def ramp(self, f, stops):
        o = self('ShaderNodeValToRGB', f); r = self.last.color_ramp
        while len(r.elements) < len(stops): r.elements.new(0.5)
        for e, (p, c) in zip(r.elements, stops): e.position = p; e.color = (*c, 1) if len(c) == 3 else c
        return o
    def noise(self, scale, detail=6, rough=0.6, vec=None):
        n = self.t.nodes.new('ShaderNodeTexNoise'); self.x += 170; n.location = (self.x, 200); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough
        if vec: self.t.links.new(vec, n.inputs['Vector'])
        return n.outputs[0]

def material(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; m.node_tree.nodes.clear()
    return m, Nodes(m.node_tree)

# ---------------------------------------------------------------- atmosphere
# The sky and the fog share one node group, so distant ground dissolves into
# exactly the colour behind it. The fog is analytic: no volume rendering.
AIR = {}
def air(density, falloff, stops, sun_dir, sun_color, sun_power=0.6, sharp=10, strength=1.0):
    AIR.clear(); AIR.update(density=density, falloff=falloff)
    g = bpy.data.node_groups.new('Air colour', 'ShaderNodeTree')
    g.interface.new_socket('Direction', in_out='INPUT', socket_type='NodeSocketVector'); g.interface.new_socket('Color', in_out='OUTPUT', socket_type='NodeSocketColor')
    n = Nodes(g); d = n('NodeGroupInput'); z = n('ShaderNodeSeparateXYZ', d, out=2)
    base = n.ramp(n('ShaderNodeMapRange', z, -0.35, 1.0, 0.0, 1.0), stops)
    dot = n('ShaderNodeVectorMath', d, tuple(Vector(sun_dir).normalized()), out=1, operation='DOT_PRODUCT')
    glow = n.math('MULTIPLY', n.math('POWER', n.math('MAXIMUM', dot, 0.0), sharp), sun_power)
    n('NodeGroupOutput', n.mix(1.0, base, n.mix(glow, (0, 0, 0, 1), (*sun_color, 1)), 'ADD'))
    AIR['group'] = g
    w = bpy.context.scene.world; w.use_nodes = True; w.node_tree.nodes.clear(); k = Nodes(w.node_tree)
    gen = k('ShaderNodeTexCoord'); c = k('ShaderNodeGroup'); node = k.last; node.node_tree = g
    k.t.links.new(gen, node.inputs[0]) if node.inputs else None
    k('ShaderNodeOutputWorld', k('ShaderNodeBackground', node.outputs[0], strength))

def finish(n, shader, bump=None, fog=True):
    """Material output with distance fog for camera rays."""
    if fog and AIR:
        geo = n('ShaderNodeNewGeometry', out=4); view = n('ShaderNodeVectorMath', geo, (-1, -1, -1), operation='MULTIPLY')
        grp = n.t.nodes.new('ShaderNodeGroup'); grp.node_tree = AIR['group']; n.t.links.new(view, grp.inputs[0])
        dist = n('ShaderNodeCameraData', out=2); z = n('ShaderNodeSeparateXYZ', n('ShaderNodeNewGeometry'), out=2)
        thick = n.math('MULTIPLY', n.math('MULTIPLY', dist, AIR['density']), n.math('EXPONENT', n.math('MULTIPLY', n.math('MAXIMUM', z, -5.0), -1 / AIR['falloff'])))
        f = n.math('MULTIPLY', n.math('SUBTRACT', 1.0, n.math('EXPONENT', n.math('MULTIPLY', thick, -1.0))), n('ShaderNodeLightPath'))
        shader = n('ShaderNodeMixShader', f, shader, n('ShaderNodeEmission', grp.outputs[0], 1.0))
    n('ShaderNodeOutputMaterial', shader)

def bump(n, height, strength=0.4, distance=0.05, normal=None):
    return n('ShaderNodeBump', in_Strength=strength, in_Distance=distance, in_Height=height, in_Normal=normal)

# ---------------------------------------------------------------- organisms
LIGHT = '--blend' in sys.argv or 'blend' in sys.argv     # shared files carry 24,000 faces a body
def skin(name='Skin', wet=0.5, sss=0.0, glow=3.0, fog=True, deep=1.0):
    m, n = material(name)
    att = n('ShaderNodeAttribute', attribute_name='pigment'); node = n.last
    obj = n('ShaderNodeTexCoord', out=3)
    fine, broad = n.noise(26, 8, 0.65, obj), n.noise(4, 5, 0.6, obj)
    vor = n('ShaderNodeTexVoronoi', obj, None, 34.0, feature='DISTANCE_TO_EDGE'); scales = n.math('SMOOTH_MIN', n.math('MULTIPLY', vor, 4.0), 0.5, 0.1)
    # Cavities darken, ridges catch dust.
    point = n('ShaderNodeNewGeometry', out=7)
    col = n.mix(0.85, node.outputs[0], n.ramp(broad, [(0.28, (0.2, 0.17, 0.15)), (0.72, (0.85 * deep, 0.78 * deep, 0.68 * deep))]), 'MULTIPLY')
    col = n.mix(1.0, col, n.ramp(point, [(0.42, (0.25, 0.22, 0.2)), (0.5, (1, 1, 1)), (0.6, (1.35, 1.3, 1.2))]), 'MULTIPLY')
    b = bump(n, fine, 0.35, 0.03, bump(n, scales, 0.4, 0.035))
    rough = n('ShaderNodeMapRange', fine, 0.3, 0.7, 0.62 - 0.35 * wet, 0.85 - 0.35 * wet)
    p = n('ShaderNodeBsdfPrincipled', in_Base_Color=col, in_Roughness=rough, in_Normal=b, in_Coat_Weight=0.45 * wet, in_Coat_Roughness=0.18,
          in_Emission_Color=n.mix(0.35, node.outputs[0], (0.35, 0.9, 1, 1)), in_Emission_Strength=n.math('MULTIPLY', node.outputs[3], glow))
    if sss: n.last.inputs['Subsurface Weight'].default_value = sss; n.last.inputs['Subsurface Radius'].default_value = (0.25, 0.12, 0.08); n.last.inputs['Subsurface Scale'].default_value = 0.25
    finish(n, p, fog=fog); return m

def eye_material(fog=True):
    m, n = material('Eye'); f = n('ShaderNodeLayerWeight', 0.35, out=1)
    finish(n, n('ShaderNodeBsdfPrincipled', in_Base_Color=n.ramp(f, [(0.0, (0.004, 0.004, 0.005)), (0.2, (0.01, 0.008, 0.006)), (0.27, (0.26, 0.12, 0.03)), (0.55, (0.13, 0.045, 0.012)), (0.7, (0.02, 0.012, 0.01))]), in_Roughness=0.04, in_Coat_Weight=1.0), fog=fog); return m

def organism(id, where='Organisms', rig=True, mat=None, name=None):
    """Mesh, eyes, vertex groups and armature for one exported body."""
    info = read(id); name = name or id
    pos, idx = raw(f'{id}.pos', np.float32).reshape(-1, 3), raw(f'{id}.idx', np.uint32).reshape(-1, 3)
    o = mesh_object(name, pos, idx, where)
    col = o.data.color_attributes.new('pigment', 'FLOAT_COLOR', 'POINT'); col.data.foreach_set('color', raw(f'{id}.col', np.float32))
    o.data.materials.append(mat or bpy.data.materials.get('Skin') or skin())
    # Two passes of smoothing remove the grid signature that surface nets leave.
    sm = o.modifiers.new('Relax', 'CORRECTIVE_SMOOTH' if False else 'SMOOTH'); sm.factor = 0.5; sm.iterations = 5
    parts = [o]
    for i, e in enumerate(info['eyes']):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=e['r'], location=e['p']); q = bpy.context.view_layer.objects.active
        for c in q.users_collection: c.objects.unlink(q)
        collection(where).objects.link(q); q.name = f'{name}-eye{i}'; q.data.polygons.foreach_set('use_smooth', [True] * len(q.data.polygons))
        q.data.materials.append(bpy.data.materials.get('Eye') or eye_material()); parts.append(q)
    arm = None
    if rig:
        a = bpy.data.armatures.new(name + '-rig'); arm = bpy.data.objects.new(name + '-rig', a); collection(where).objects.link(arm)
        bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT'); eb = []
        for i, b in enumerate(info['bones']):
            e = a.edit_bones.new(f"{b['name']}"); e.head, e.tail = b['head'], b['tail']; eb.append(e)
            if b['parent'] >= 0: e.parent = eb[b['parent']]
            e.align_roll(Vector((0, 0, 1)))
        bpy.ops.object.mode_set(mode='OBJECT')
        J, W = raw(f'{id}.joint', np.uint16).reshape(-1, 4), raw(f'{id}.weight', np.float32).reshape(-1, 4)
        for i, b in enumerate(info['bones']):
            g = o.vertex_groups.new(name=b['name']); w = np.where(J == i, W, 0).sum(1)
            for lv in range(1, 21):       # quantised to 5% so whole batches share one call
                v = np.nonzero(np.round(w * 20).astype(int) == lv)[0]
                if len(v): g.add(v.tolist(), lv / 20, 'REPLACE')
        md = o.modifiers.new('Rig', 'ARMATURE'); md.object = arm; o.parent = arm
        while o.modifiers[0].name != 'Rig': bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_move_up(modifier='Rig')
        for q, e in zip(parts[1:], info['eyes']):
            q.parent = arm; q.parent_type = 'BONE'; q.parent_bone = info['bones'][e['bone']]['name']
            pb = a.bones[q.parent_bone]; q.matrix_parent_inverse = (arm.matrix_world @ pb.matrix_local @ Matrix.Translation((0, pb.length, 0))).inverted()
        arm['bones'] = json.dumps([{k: b.get(k) for k in ('name', 'role', 'side', 'order', 'radial')} for b in info['bones']])
    else:
        for q in parts[1:]: q.parent = o
    low = float(pos[:, 2].min())
    if LIGHT:
        bpy.context.view_layer.objects.active = o; d = o.modifiers.new('Decimate', 'DECIMATE'); d.ratio = min(1, 24000 / len(o.data.polygons))
        bpy.ops.object.modifier_move_to_index(modifier='Decimate', index=0); bpy.ops.object.modifier_apply(modifier='Decimate')
    return dict(id=id, mesh=o, parts=parts, rig=arm, root=arm or o, low=low, size=np.ptp(pos, axis=0), genome=info['genome'])

def animate(org, frames=48, start=1, keys=9, gain=1.0):
    """A looping swim, glide or walk driven by sines along the skeleton."""
    arm = org['rig']; bones = json.loads(arm['bones']); g = org['genome']; walking = g['stance'] > 0.55
    for k in range(keys):
        f = start + round(k * frames / (keys - 1)); ph = 2 * math.pi * k / (keys - 1)
        for i, b in enumerate(bones):
            pb = arm.pose.bones[b['name']]; pb.rotation_mode = 'XYZ'; r = [0, 0, 0]
            # Bone space: local Y runs along the bone, so Z and X swing it.
            if b['role'] == 'spine': r[2] = (0.03 if walking else 0.09) * math.sin(ph - i * 0.7)
            elif b['role'] == 'tail': r[2] = (0.1 if walking else 0.3) * math.sin(ph - 3.2 - (0.8 if b['name'].endswith('1') else 0))
            elif b['role'] == 'jaw': r[0] = -0.1 * max(0, math.sin(ph))
            elif b['role'] == 'limb':
                low = b['name'].endswith('b'); o = b['order'] or 0
                if b['radial']: r[0] = 0.16 * math.sin(ph - o * 0.5 - (0.9 if low else 0)); r[2] = 0.08 * math.cos(ph - o)
                elif walking:
                    p = ph + math.pi * ((o // 2 + o) % 2); s = 0.4 * math.sin(p) if not low else 0.45 * max(0, math.cos(p)); r[2 if False else 0] = s if not low else -s
                else: r[0] = (0.3 if not low else 0.38) * math.sin(ph - (o // 2) * 0.8 - (0.7 if low else 0))
            pb.rotation_euler = [v * gain for v in r]; pb.keyframe_insert('rotation_euler', frame=f)

def frozen(org, name, frame):
    """A static copy of a posed body, for crowds."""
    s = bpy.context.scene; s.frame_set(frame); dg = bpy.context.evaluated_depsgraph_get(); out = []
    inv = org['root'].matrix_world.inverted()
    for p in org['parts']:
        e = p.evaluated_get(dg); m = bpy.data.meshes.new_from_object(e); m.transform(inv @ e.matrix_world); q = bpy.data.objects.new(f'{name}-{p.name}', m); out.append(q)
        collection('Library').objects.link(q)
    c = bpy.context; ov = dict(active_object=out[0], object=out[0], selected_objects=out, selected_editable_objects=out)
    with c.temp_override(**ov): bpy.ops.object.join()
    out[0].hide_render = out[0].hide_viewport = True
    return out[0]

def crowd(src, spots, where='Organisms'):
    for loc, yaw, pitch, scale in spots:
        o = bpy.data.objects.new(src.name + '-copy', src.data); o.location = loc; o.rotation_euler = (0, pitch, yaw); o.scale = (scale,) * 3; collection(where).objects.link(o)

# ---------------------------------------------------------------- ground
class Ground:
    def __init__(self, id):
        self.id, self.c = id, read(id); n = self.n = self.c['n']; self.size = self.c['size']
        self.h, self.w, self.f = (raw(f'{id}.{k}', np.float32).reshape(n, n) for k in ('height', 'water', 'fertile'))
    def z(self, x, y, a=None):
        a = self.h if a is None else a; n = self.n
        u, v = min(n - 1.01, max(0, (x / self.size + .5) * (n - 1))), min(n - 1.01, max(0, (y / self.size + .5) * (n - 1))); i, j = int(u), int(v); p, q = u - i, v - j
        return float(a[j, i] * (1 - p) * (1 - q) + a[j, i + 1] * p * (1 - q) + a[j + 1, i] * (1 - p) * q + a[j + 1, i + 1] * p * q)
    def grid(self, name, z, mask=None, where='Terrain'):
        n = self.n; ax = (np.arange(n) / (n - 1) - .5) * self.size; X, Y = np.meshgrid(ax, ax); V = np.stack([X, Y, z], -1).reshape(-1, 3)
        I = np.arange(n * n).reshape(n, n); F = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4)
        if mask is not None:
            F = F[mask.reshape(-1)[F].any(1)]; used, inv = np.unique(F, return_inverse=True); V, F = V[used], inv.reshape(-1, 4); self.used = used
        else: self.used = np.arange(n * n)
        return mesh_object(name, V, F, where)
    def attribute(self, o, name, a):
        at = o.data.attributes.new(name, 'FLOAT', 'POINT'); at.data.foreach_set('value', np.asarray(a, np.float32).reshape(-1)[self.used])
    def clear(self, spots):
        """Keep plants off the camera path and the actors: [(x, y, radius)]."""
        ax = (np.arange(self.n) / (self.n - 1) - .5) * self.size; X, Y = np.meshgrid(ax, ax); k = np.ones_like(X)
        for x, y, r in spots: k *= np.clip((np.hypot(X - x, Y - y) - r) / 1.5, 0, 1)
        at = self.object.data.attributes['keep']; at.data.foreach_set('value', (at_old := np.zeros(self.n ** 2, np.float32), at.data.foreach_get('value', at_old))[0] * k.astype(np.float32).ravel()); self.object.data.update()
    def terrain(self, mat):
        o = self.grid('Terrain', self.h); d = self.size / (self.n - 1); gy, gx = np.gradient(self.h, d)
        self.slope = np.hypot(gx, gy); self.attribute(o, 'slope', self.slope); self.attribute(o, 'fertile', self.f); self.attribute(o, 'depth', self.w - self.h); self.attribute(o, 'keep', np.ones_like(self.h))
        o.data.materials.append(mat); self.object = o; return o
    def rocks(self, mat, kinds=None):
        out = []
        for i, l in enumerate(self.c['landmarks']):
            if kinds and l['type'] not in kinds: continue
            o = mesh_object(f"{l['type']}{i}", raw(f'{self.id}-rock{i}.pos', np.float32), raw(f'{self.id}-rock{i}.idx', np.uint32).reshape(-1, 3), 'Landmarks')
            o.location = (l['x'], l['y'], l['z']); o.rotation_euler = (0, 0, l.get('turn', 0)); o.data.materials.append(mat); out.append((l, o))
        return out

def scatter(ground, library, density, name, rule, scale=(0.6, 1.4), seed=1, tilt=0.12):
    """A Geometry Nodes scatter system: density per square unit, thinned by a rule
    built from the terrain's slope, fertility and depth attributes."""
    t = bpy.data.node_groups.new(name, 'GeometryNodeTree')
    t.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry'); t.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    n = Nodes(t); geo = n('NodeGroupInput')
    def attr(a):   # older versions list one output for each data type and enable one
        n('GeometryNodeInputNamedAttribute', a, data_type='FLOAT'); return next(q for q in n.last.outputs if q.enabled and q.type == 'VALUE')
    d = n.math('MULTIPLY', n.math('MULTIPLY', rule(n, attr), density), attr('keep'))
    n('GeometryNodeDistributePointsOnFaces', distribute_method='RANDOM'); pts = n.last
    n.set(pts.inputs['Mesh'], geo); n.set(pts.inputs['Density'], d); pts.inputs['Seed'].default_value = seed
    n('GeometryNodeCollectionInfo'); ci = n.last; ci.inputs['Collection'].default_value = library; ci.inputs['Separate Children'].default_value = True; ci.inputs['Reset Children'].default_value = True
    rot = n('FunctionNodeRandomValue', data_type='FLOAT_VECTOR'); r = n.last; pick = lambda node, kind: [q for q in node.inputs if q.enabled and q.type == kind]; lo, hi = pick(r, 'VECTOR')[:2]; lo.default_value = (-tilt, -tilt, 0); hi.default_value = (tilt, tilt, 6.283)
    n('FunctionNodeRandomValue', data_type='FLOAT'); q = n.last; lo, hi = pick(q, 'VALUE')[:2]; lo.default_value, hi.default_value = scale; q.inputs['Seed'].default_value = seed + 5
    n('GeometryNodeInstanceOnPoints'); ins = n.last
    n.set(ins.inputs['Points'], pts.outputs[0]); n.set(ins.inputs['Instance'], ci.outputs[0]); ins.inputs['Pick Instance'].default_value = True
    n.set(ins.inputs['Rotation'], [v for v in r.outputs if v.enabled and v.type == 'VECTOR'][0]); n.set(ins.inputs['Scale'], [v for v in q.outputs if v.enabled and v.type == 'VALUE'][0])
    n('NodeGroupOutput', ins.outputs[0])
    # The scatter lives on its own object that borrows the terrain mesh.
    o = bpy.data.objects.new(name, ground.object.data); collection('Vegetation').objects.link(o)
    md = o.modifiers.new(name, 'NODES'); md.node_group = t
    return o

def library(name, objects):
    c = bpy.data.collections.new(name)
    for o in objects:
        for k in list(o.users_collection): k.objects.unlink(o)
        c.objects.link(o)
    return c

# ---------------------------------------------------------------- flora (all from code)
def tube(points, radii, sides=8):
    P = np.asarray(points, float); V, F = [], []
    for i, (p, r) in enumerate(zip(P, radii)):
        t = P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]; t /= np.linalg.norm(t) + 1e-9
        u = np.cross(t, [0.3, 0.9, 0.1]); u /= np.linalg.norm(u) + 1e-9; w = np.cross(t, u); a = np.arange(sides) * 2 * np.pi / sides
        V.append(p + r * (np.cos(a)[:, None] * u + np.sin(a)[:, None] * w))
        if i: b = (i - 1) * sides; k = np.arange(sides); F.append(np.stack([b + k, b + (k + 1) % sides, b + sides + (k + 1) % sides, b + sides + k], -1))
    return np.concatenate(V), np.concatenate(F)
def leaf(base, yaw, length, width, rise, droop, seg=7):
    """A curved blade: two rows of quads folded along the midrib."""
    d = np.array([math.cos(yaw), math.sin(yaw), 0]); s = np.array([-d[1], d[0], 0]); V, F = [], []
    for i in range(seg + 1):
        u = i / seg; c = np.asarray(base) + d * length * u * (1 - 0.25 * droop * u) + np.array([0, 0, length * (rise * u - droop * u * u)]); w = width * math.sin(math.pi * min(1, 0.12 + 0.88 * u)) ** 0.8
        V += [c - s * w + [0, 0, 0.25 * w], c, c + s * w + [0, 0, 0.25 * w]]
        if i: b = 3 * i; F += [[b - 3, b - 2, b + 1, b], [b - 2, b - 1, b + 2, b + 1]]
    return np.array(V), np.array(F)
def merge(name, parts, mats, where='Library'):
    """parts: [(verts, faces, material index)]"""
    V, F, M, k = [], [], [], 0
    for v, f, m in parts: V.append(v); F.append(np.asarray(f) + k); M += [m] * len(f); k += len(v)
    o = mesh_object(name, np.concatenate(V), np.concatenate(F), where)
    for m in mats: o.data.materials.append(m)
    o.data.polygons.foreach_set('material_index', M); return o

def leaf_material(name, a, b, glow=None, trans=0.35):
    m, n = material(name); rnd = n('ShaderNodeObjectInfo', out=5); t = n.noise(3)
    c = n.mix(rnd, (*a, 1), (*b, 1)); c = n.mix(0.5, c, n.ramp(t, [(0.3, (0.5, 0.5, 0.45)), (0.7, (1.3, 1.3, 1.1))]), 'MULTIPLY')
    s = n('ShaderNodeMixShader', trans, n('ShaderNodeBsdfPrincipled', in_Base_Color=c, in_Roughness=0.5), n('ShaderNodeBsdfTranslucent', c))
    if glow: s = n('ShaderNodeAddShader', s, n('ShaderNodeEmission', (*glow[:3], 1), glow[3]))
    finish(n, s); return m
def plain(name, color, rough=0.8, scale=6, strength=0.5):
    m, n = material(name); t = n.noise(scale, 8, 0.65, n('ShaderNodeTexCoord', out=3))
    finish(n, n('ShaderNodeBsdfPrincipled', in_Base_Color=n.mix(t, (*[v * 0.4 for v in color], 1), (*[min(1, v * 1.5) for v in color], 1)), in_Roughness=rough, in_Normal=bump(n, t, strength, 0.08))); return m
def stones(mat, k=4, seed=3):
    r = random.Random(seed); out = []
    for i in range(k):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1); o = bpy.context.view_layer.objects.active; o.name = f'stone{i}'; v = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3)
        for _ in range(9):   # chip planes off a sphere
            d = np.array([r.gauss(0, 1) for _ in range(3)]); d /= np.linalg.norm(d); h = r.uniform(0.45, 0.85); over = np.maximum(0, v @ d - h); v -= over[:, None] * d * 0.92
        v *= [1, r.uniform(0.6, 0.9), r.uniform(0.45, 0.75)]; o.data.vertices.foreach_set('co', v.ravel()); o.data.materials.append(mat); o.data.update(); out.append(o)
    return out
