import bpy
import sys
import os
import mathutils

# args after "--"
argv = sys.argv[sys.argv.index("--") + 1:]
out_path = argv[0]
target_size = float(argv[1]) if len(argv) > 1 else 2.0
target_tris = int(argv[2]) if len(argv) > 2 else 0  # 0 = no decimation

# find the mesh object (each source file has exactly one)
mesh_obj = None
for obj in bpy.data.objects:
    if obj.type == 'MESH':
        mesh_obj = obj
        break

if mesh_obj is None:
    raise RuntimeError("No mesh object found in blend file")

bpy.context.view_layer.objects.active = mesh_obj
if bpy.context.object.mode != 'OBJECT':
    bpy.ops.object.mode_set(mode='OBJECT')

bpy.ops.object.select_all(action='DESELECT')
mesh_obj.select_set(True)
bpy.context.view_layer.objects.active = mesh_obj

# Some source files carry a leftover animation action with keyframed
# location. transform_apply() bakes the *current* pose into the mesh fine,
# but a keyframed F-curve keeps re-asserting its value on every dependency
# graph evaluation — including the one the glTF exporter triggers internally
# — so a manual `obj.location = (0, 0, 0)` reset gets silently overwritten
# by the animation system by the time export actually runs. Clearing the
# action up front removes that stale authority for good.
mesh_obj.animation_data_clear()

# decimate first, in local space, before any transform baking
tri_count = len(mesh_obj.data.polygons)
if target_tris and tri_count > target_tris:
    ratio = target_tris / tri_count
    dec = mesh_obj.modifiers.new(name="Decimate", type='DECIMATE')
    dec.ratio = ratio
    bpy.ops.object.modifier_apply(modifier=dec.name)
    print(f"Decimated {tri_count} -> {len(mesh_obj.data.polygons)} tris (ratio {ratio:.4f})")

# bake the object's existing location/rotation/scale into the mesh data so the
# vertex coordinates reflect its real world pose
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

# Center + normalize by transforming the mesh data directly, rather than via
# origin_set + object.location. origin_set is a 3D-viewport-oriented operator
# and was found to silently leave a stale translation on the exported node
# when run in `blender -b` background mode (no window/screen context) — the
# mesh geometry itself was fine, but the object carried a leftover offset of
# dozens of units, placing it far outside the camera frustum on export.
# Mesh.transform() operates purely on the mesh data and has no such
# dependency, so it's reliable in background mode.
mesh = mesh_obj.data
verts = mesh.vertices
min_v = mathutils.Vector((
    min(v.co.x for v in verts),
    min(v.co.y for v in verts),
    min(v.co.z for v in verts),
))
max_v = mathutils.Vector((
    max(v.co.x for v in verts),
    max(v.co.y for v in verts),
    max(v.co.z for v in verts),
))
center = (min_v + max_v) / 2
size = max_v - min_v
max_dim = max(size.x, size.y, size.z)
scale_factor = target_size / max_dim if max_dim > 0 else 1.0

mesh.transform(mathutils.Matrix.Translation(-center))
mesh.transform(mathutils.Matrix.Diagonal((scale_factor, scale_factor, scale_factor, 1.0)).to_4x4())
mesh.update()

# object transform must stay identity — all the centering/scaling above is
# already baked into the mesh data itself
mesh_obj.location = (0.0, 0.0, 0.0)
mesh_obj.rotation_euler = (0.0, 0.0, 0.0)
mesh_obj.scale = (1.0, 1.0, 1.0)

# sanity-check the result before exporting
verts = mesh.vertices
check_min = mathutils.Vector((min(v.co.x for v in verts), min(v.co.y for v in verts), min(v.co.z for v in verts)))
check_max = mathutils.Vector((max(v.co.x for v in verts), max(v.co.y for v in verts), max(v.co.z for v in verts)))
print(f"Final local bounds: min={tuple(round(c,4) for c in check_min)} max={tuple(round(c,4) for c in check_max)}")
print(f"Object transform: loc={tuple(mesh_obj.location)} rot={tuple(mesh_obj.rotation_euler)} scale={tuple(mesh_obj.scale)}")

os.makedirs(os.path.dirname(out_path), exist_ok=True)

bpy.ops.export_scene.gltf(
    filepath=out_path,
    export_format='GLB',
    use_selection=True,
    export_apply=True,
    export_yup=True,
    export_draco_mesh_compression_enable=True,
    export_draco_mesh_compression_level=6,
    export_materials='EXPORT',
    export_cameras=False,
    export_lights=False,
)

print(f"Exported to {out_path}")
