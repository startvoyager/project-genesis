"""Opens the real Blender interface on one of the project's scenes, for
production screenshots. First build the file, then open it on a display (or Xvfb):
  blender -b --python blender/desk.py -- wire      writes build/desk-wire.blend
  blender build/desk-wire.blend --python blender/desk.py -- wire
Views: wire, material, nodes, rig, environment, final."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
view = sys.argv[sys.argv.index('--') + 1]; sys.argv = ['desk']
import bpy
from genesis import *
import organisms as O, worlds as W

wm = bpy.context.window_manager
def area(kind): return next((a for a in wm.windows[0].screen.areas if a.type == kind), None)
def setup():
    s = bpy.context.scene; v = area('VIEW_3D'); sp = v.spaces.active; r3 = sp.region_3d; region = next(r for r in v.regions if r.type == 'WINDOW'); sp.clip_end = 2000
    with bpy.context.temp_override(window=wm.windows[0], area=v, region=region):
        if view in ('wire', 'material', 'rig'):
            o = SUBJECT['mesh'] if view != 'rig' else SUBJECT['rig']; bpy.ops.object.select_all(action='DESELECT'); SUBJECT['mesh'].select_set(True); bpy.context.view_layer.objects.active = SUBJECT['mesh']
            bpy.ops.view3d.view_selected(); r3.view_rotation = Euler((1.25, 0, 0.62 if view != 'rig' else 0.0)).to_quaternion(); r3.view_distance *= 0.8
        if view in ('wire', 'material', 'rig'): sp.overlay.show_extras = False; sp.overlay.show_relationship_lines = False
        if view in ('wire', 'material', 'rig'): SUBJECT['rig'].hide_set(view != 'rig')
        if view in ('wire', 'rig'): bpy.data.objects['Floor'].hide_set(True)
        if view == 'wire': bpy.ops.object.mode_set(mode='EDIT'); sp.overlay.show_face_center = False
        if view == 'material': sp.shading.type = 'MATERIAL'
        if view == 'rig':
            a = SUBJECT['rig']; a.show_in_front = True; bpy.ops.object.select_all(action='DESELECT'); a.select_set(True); bpy.context.view_layer.objects.active = a; bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.select_all(action='SELECT'); sp.shading.type = 'SOLID'; sp.shading.show_xray = True; sp.shading.xray_alpha = 0.35
        if view in ('environment', 'final'): r3.view_perspective = 'CAMERA'; sp.shading.type = 'SOLID' if view == 'environment' else 'RENDERED'
        if view == 'environment': sp.shading.color_type = 'MATERIAL'; sp.shading.show_cavity = True
    t = area('DOPESHEET_EDITOR')
    if view == 'nodes':
        s.frame_set(8); v.type = 'NODE_EDITOR'; v.ui_type = 'GeometryNodeTree'; o = bpy.data.objects['Grass']; bpy.context.view_layer.objects.active = o; o.select_set(True)
        def fit():
            with bpy.context.temp_override(window=wm.windows[0], area=v, region=next(r for r in v.regions if r.type == 'WINDOW')): bpy.ops.node.view_all()
        bpy.app.timers.register(fit, first_interval=2)
    print('DESK READY', flush=True)

ORG = 'testudo' if view == 'wire' else 'ferox'
if bpy.app.background:
    if view in ('wire', 'material', 'rig'):
        s, o = O.studio(ORG); O.decimate(o, 14000)
        if view == 'wire': bpy.context.view_layer.objects.active = o['mesh']; bpy.ops.object.modifier_move_to_index(modifier='Decimate', index=0); bpy.ops.object.modifier_apply(modifier='Decimate')
    else: W.stage('eden', 'herd'); bpy.context.scene.cycles.preview_samples = 24
    bpy.context.scene.frame_end = 48; bpy.ops.wm.save_as_mainfile(filepath=f'{BUILD}/desk-{view}.blend')
else:
    SUBJECT = dict(mesh=bpy.data.objects.get(ORG), rig=bpy.data.objects.get(ORG + '-rig')); bpy.app.timers.register(setup, first_interval=3)
