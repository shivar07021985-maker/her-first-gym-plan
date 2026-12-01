"""
Renders every exercise as a looping clip of a smooth grey mannequin with the
working muscles tinted red. Poses come from blender/animations.json, which is
exported from the app's own keyframe data (src/data/animations.ts).

Run headless:
  blender -b --python blender/gym_render.py -- --data blender/animations.json \
      --out out --engine EEVEE --only legPress --views side,front

Everything (figure, rig, props, lights, camera) is built procedurally, so the
output is original work with no third-party assets.
"""
import argparse
import json
import math
import os
import sys

import bpy
from mathutils import Matrix, Vector

# ----------------------------------------------------------------------------
# Config
# ----------------------------------------------------------------------------
U = 0.014  # SVG units -> metres (thigh of 30 units = 0.42 m)
FPS = 24
RES = 480

# Radii in metres per body part (used for the mesh and for floor contact)
RADIUS = {
    "torsoLower": 0.105,
    "torsoUpper": 0.095,
    "neck": 0.045,
    "head": 0.10,
    "thigh": 0.08,
    "shin": 0.06,
    "foot": 0.038,
    "upperArm": 0.05,
    "forearm": 0.042,
    "hand": 0.042,
}
Y_LEG = 0.085
Y_ARM = 0.165


def argv_after_dashes():
    if "--" in sys.argv:
        return sys.argv[sys.argv.index("--") + 1 :]
    return []


# ----------------------------------------------------------------------------
# Pose maths (port of src/animation/engine.ts)
# ----------------------------------------------------------------------------
def ease(t):
    return 2 * t * t if t < 0.5 else 1 - ((-2 * t + 2) ** 2) / 2


def pose_at(view, base, t):
    frames = sorted(view["keyframes"], key=lambda k: k["t"])
    full = [{"t": f["t"], "pose": {**base, **f["pose"]}} for f in frames]
    cycle = view["cycle"]
    if full[-1]["t"] < cycle:
        full.append({"t": cycle, "pose": full[0]["pose"]})
    time = (t % cycle + cycle) % cycle
    a, b = full[0], full[-1]
    for i in range(len(full) - 1):
        if full[i]["t"] <= time <= full[i + 1]["t"]:
            a, b = full[i], full[i + 1]
            break
    span = b["t"] - a["t"]
    k = 0 if span <= 0 else ease((time - a["t"]) / span)
    pose = {}
    for key in a["pose"]:
        av = a["pose"].get(key, 0) or 0
        bv = b["pose"].get(key, av)
        if bv is None:
            bv = av
        pose[key] = av + (bv - av) * k
    return pose


def limb_dir(angle_deg, plane):
    """Angle measured from straight down. side plane: forward = +X. front plane: screen-right = +Y."""
    a = math.radians(angle_deg)
    if plane == "front":
        return Vector((0.0, math.sin(a), -math.cos(a)))
    return Vector((math.sin(a), 0.0, -math.cos(a)))


def joints_3d(pose, limb, plane):
    """Returns dict name -> Vector (metres). N/F limbs resolved to R/L sides."""
    if plane == "front":
        hip = Vector((0.0, (pose["hipX"] - 120) * U, (170 - pose["hipY"]) * U))
        n_side, f_side = "L", "R"
    else:
        hip = Vector(((pose["hipX"] - 120) * U, 0.0, (170 - pose["hipY"]) * U))
        n_side, f_side = "R", "L"
    yoff = {"L": 1.0, "R": -1.0}
    d = lambda a: limb_dir(a, plane)
    spine = hip + d(pose["torso"]) * (limb["torso"] / 2 * U)
    shoulder = spine + d(pose["torso"] + pose.get("spine", 0) or 0) * (limb["torso"] / 2 * U)
    head = shoulder + d(pose["head"]) * ((limb["neck"] + limb["headR"]) * U)
    j = {"hip": hip, "spine": spine, "shoulder": shoulder, "head": head}
    for tag, side in (("N", n_side), ("F", f_side)):
        yl = Vector((0, Y_LEG * yoff[side], 0))
        ya = Vector((0, Y_ARM * yoff[side], 0))
        h = hip + yl
        knee = h + d(pose["thigh" + tag]) * (limb["thigh"] * U)
        ankle = knee + d(pose["shin" + tag]) * (limb["shin"] * U)
        toe = ankle + d(pose["foot" + tag]) * (limb["foot"] * U)
        s = shoulder + ya
        elbow = s + d(pose["arm" + tag]) * (limb["upperArm"] * U)
        hand = elbow + d(pose["fore" + tag]) * (limb["forearm"] * U)
        j.update({f"hip{side}": h, f"knee{side}": knee, f"ankle{side}": ankle, f"toe{side}": toe,
                  f"shoulder{side}": s, f"elbow{side}": elbow, f"hand{side}": hand})
    return j


BONES = [
    # name, from joint, to joint, part
    ("spineL", "hip", "spine", "torsoLower"),
    ("spineU", "spine", "shoulder", "torsoUpper"),
    ("neck", "shoulder", "head", "neck"),
    ("thighL", "hipL", "kneeL", "thigh"),
    ("shinL", "kneeL", "ankleL", "shin"),
    ("footL", "ankleL", "toeL", "foot"),
    ("thighR", "hipR", "kneeR", "thigh"),
    ("shinR", "kneeR", "ankleR", "shin"),
    ("footR", "ankleR", "toeR", "foot"),
    ("armL", "shoulderL", "elbowL", "upperArm"),
    ("foreL", "elbowL", "handL", "forearm"),
    ("armR", "shoulderR", "elbowR", "upperArm"),
    ("foreR", "elbowR", "handR", "forearm"),
]


def floor_shift(j):
    """Vertical shift so the lowest body surface touches the floor."""
    lowest = 1e9
    for name, a, b, part in BONES:
        r = RADIUS[part]
        lowest = min(lowest, j[a].z - r, j[b].z - r)
    lowest = min(lowest, j["head"].z - RADIUS["head"])
    return -lowest


# ----------------------------------------------------------------------------
# Scene building
# ----------------------------------------------------------------------------
def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def material(name, color, rough=0.5, emission=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = rough
    if emission > 0:
        bsdf.inputs["Emission Color"].default_value = (*color, 1)
        bsdf.inputs["Emission Strength"].default_value = emission
    try:
        bsdf.inputs["Subsurface Weight"].default_value = 0.08
        bsdf.inputs["Subsurface Radius"].default_value = (0.1, 0.05, 0.03)
    except KeyError:
        pass
    return m


def add_capsule(a, b, r, scale_y=1.0, name="cap"):
    """Cylinder from a to b with spheres at both ends; returns list of objects."""
    objs = []
    v = b - a
    length = v.length
    if length > 1e-6:
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=r, depth=length, location=(a + b) / 2)
        cyl = bpy.context.active_object
        cyl.rotation_mode = "QUATERNION"
        cyl.rotation_quaternion = v.to_track_quat("Z", "Y")
        cyl.scale = (1, scale_y, 1)
        objs.append(cyl)
    for p in (a, b):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=r, location=p)
        s = bpy.context.active_object
        s.scale = (1, scale_y, 1)
        objs.append(s)
    return objs


def build_body(rest_joints, muscles):
    """Builds one smooth mannequin mesh in the rest pose and tags muscle faces."""
    parts = []
    for name, a, b, part in BONES:
        r = RADIUS[part]
        sy = 1.2 if part in ("torsoLower", "torsoUpper") else 1.0
        parts += add_capsule(rest_joints[a], rest_joints[b], r, sy)
    # Hands and feet
    for side in ("L", "R"):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=RADIUS["hand"], location=rest_joints[f"hand{side}"])
        parts.append(bpy.context.active_object)
    # Head and hair bun
    h = rest_joints["head"]
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=24, radius=RADIUS["head"], location=h)
    head = bpy.context.active_object
    head.scale = (1.0, 0.92, 1.12)
    parts.append(head)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.055, location=h + Vector((-0.085, 0, 0.06)))
    parts.append(bpy.context.active_object)
    # Hips/pelvis volume
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.12, location=rest_joints["hip"] + Vector((-0.02, 0, 0.02)))
    pelvis = bpy.context.active_object
    pelvis.scale = (1.0, 1.22, 0.85)
    parts.append(pelvis)
    # Chest volume
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.12, location=rest_joints["shoulder"] + Vector((0.0, 0, -0.08)))
    chest = bpy.context.active_object
    chest.scale = (0.9, 1.25, 1.1)
    parts.append(chest)
    for side in ("L", "R"):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.065, location=rest_joints[f"shoulder{side}"])
        parts.append(bpy.context.active_object)

    bpy.ops.object.select_all(action="DESELECT")
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    body = bpy.context.active_object
    body.name = "Body"
    mod = body.modifiers.new("Remesh", "REMESH")
    mod.mode = "VOXEL"
    mod.voxel_size = 0.022
    mod.use_smooth_shade = True
    bpy.ops.object.modifier_apply(modifier="Remesh")
    sm = body.modifiers.new("Smooth", "SMOOTH")
    sm.factor = 0.9
    sm.iterations = 6
    bpy.ops.object.modifier_apply(modifier="Smooth")
    bpy.ops.object.shade_smooth()

    body.data.materials.append(skin_material())
    paint_muscles(body, rest_joints, muscles)
    return body


def skin_material():
    """Grey clay that blends to red where the 'muscle' colour attribute is 1."""
    m = bpy.data.materials.new("Skin")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    attr = nt.nodes.new("ShaderNodeVertexColor")
    attr.layer_name = "muscle"
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs[0].default_value = 0.0
    mix.inputs[6].default_value = (0.58, 0.58, 0.62, 1)  # A: grey
    mix.inputs[7].default_value = (0.80, 0.10, 0.07, 1)  # B: red
    nt.links.new(attr.outputs["Color"], mix.inputs[0])
    nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
    emit = nt.nodes.new("ShaderNodeMix")
    emit.data_type = "RGBA"
    emit.inputs[6].default_value = (0, 0, 0, 1)
    emit.inputs[7].default_value = (0.9, 0.12, 0.08, 1)
    nt.links.new(attr.outputs["Color"], emit.inputs[0])
    nt.links.new(emit.outputs[2], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.35
    bsdf.inputs["Roughness"].default_value = 0.48
    try:
        bsdf.inputs["Subsurface Weight"].default_value = 0.1
        bsdf.inputs["Subsurface Radius"].default_value = (0.1, 0.05, 0.03)
    except KeyError:
        pass
    return m


def smoothstep(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def seg_param(p, a, b):
    ab = b - a
    l2 = ab.length_squared
    if l2 < 1e-9:
        return 0.0, (p - a).length
    t = max(0.0, min(1.0, (p - a).dot(ab) / l2))
    return t, (p - (a + ab * t)).length


def muscle_regions(j, muscles):
    regions = []
    for m in muscles:
        if m == "glutes":
            regions.append(("ell", j["hip"] + Vector((-0.07, 0, -0.01)), Vector((0.10, 0.17, 0.10))))
        elif m == "shoulder":
            for s in ("L", "R"):
                regions.append(("ell", j[f"shoulder{s}"] + Vector((0, 0, 0.01)), Vector((0.085, 0.085, 0.085))))
        elif m == "torsoUpper":
            regions.append(("seg", j["spine"], j["shoulder"], 0.16, 0.15, 0.95))
        elif m == "torsoLower":
            regions.append(("seg", j["hip"] + Vector((0.03, 0, 0)), j["spine"], 0.16, 0.1, 0.9))
        elif m == "thigh":
            for s in ("L", "R"):
                regions.append(("seg", j[f"hip{s}"], j[f"knee{s}"], RADIUS["thigh"] + 0.03, 0.12, 0.85))
        elif m == "shin":
            for s in ("L", "R"):
                regions.append(("seg", j[f"knee{s}"], j[f"ankle{s}"], RADIUS["shin"] + 0.03, 0.15, 0.75))
        elif m == "upperArm":
            for s in ("L", "R"):
                regions.append(("seg", j[f"shoulder{s}"], j[f"elbow{s}"], RADIUS["upperArm"] + 0.03, 0.2, 0.9))
        elif m == "forearm":
            for s in ("L", "R"):
                regions.append(("seg", j[f"elbow{s}"], j[f"hand{s}"], RADIUS["forearm"] + 0.03, 0.15, 0.85))
    return regions


def region_weight(p, reg, soft=0.045):
    if reg[0] == "ell":
        _, cen, rad = reg
        d = p - cen
        e = math.sqrt((d.x / rad.x) ** 2 + (d.y / rad.y) ** 2 + (d.z / rad.z) ** 2)
        return smoothstep((1.3 - e) / 0.3)
    _, a, b, r, t0, t1 = reg
    t, dist = seg_param(p, a, b)
    seg_len = (b - a).length
    radial = smoothstep((r + soft - dist) / soft)
    axial = smoothstep((min(t - t0, t1 - t) * seg_len + soft) / soft)
    return radial * axial


def paint_muscles(body, j, muscles):
    mesh = body.data
    attr = mesh.color_attributes.new(name="muscle", type="FLOAT_COLOR", domain="POINT")
    regions = muscle_regions(j, muscles)
    mw = body.matrix_world
    for i, v in enumerate(mesh.vertices):
        w = 0.0
        if regions:
            p = mw @ v.co
            for reg in regions:
                w = max(w, region_weight(p, reg))
                if w >= 0.999:
                    break
        attr.data[i].color = (w, w, w, 1.0)


def build_armature(rest_joints):
    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
    arm = bpy.context.active_object
    arm.name = "Rig"
    eb = arm.data.edit_bones
    for b in list(eb):
        eb.remove(b)
    for name, a, b, part in BONES:
        bone = eb.new(name)
        bone.head = rest_joints[a]
        bone.tail = rest_joints[b]
        bone.use_deform = True
    bpy.ops.object.mode_set(mode="OBJECT")
    for pb in arm.pose.bones:
        pb.rotation_mode = "QUATERNION"
    return arm


def skin(body, arm):
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True)
    arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")


def set_pose(arm, j, frame):
    for name, a, b, part in BONES:
        pb = arm.pose.bones[name]
        head = j[a]
        d = (j[b] - j[a])
        if d.length < 1e-6:
            d = Vector((0, 0, -1))
        q = d.normalized().to_track_quat("Y", "Z")
        pb.matrix = Matrix.Translation(head) @ q.to_matrix().to_4x4()
        pb.keyframe_insert("location", frame=frame)
        pb.keyframe_insert("rotation_quaternion", frame=frame)


# ----------------------------------------------------------------------------
# Props
# ----------------------------------------------------------------------------
PROP_MAT = None


def prop_box(center, size, name="prop", rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=center)
    o = bpy.context.active_object
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2)
    o.rotation_euler = rot
    o.name = name
    o.data.materials.append(PROP_MAT)
    return o


def prop_cyl(a, b, r, name="bar"):
    v = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=r, depth=max(v.length, 0.001), location=(a + b) / 2)
    o = bpy.context.active_object
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = v.to_track_quat("Z", "Y")
    o.name = name
    o.data.materials.append(PROP_MAT)
    return o


def prop_sphere(c, r, name="handle"):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=c)
    o = bpy.context.active_object
    o.name = name
    o.data.materials.append(PROP_MAT)
    return o


def place_cyl(o, a, b):
    v = b - a
    o.location = (a + b) / 2
    o.rotation_quaternion = v.to_track_quat("Z", "Y")
    o.scale = (1, 1, max(v.length, 0.001) / 1.0)


def make_cyl_unit(r, name):
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=r, depth=1.0, location=(0, 0, 0))
    o = bpy.context.active_object
    o.rotation_mode = "QUATERNION"
    o.name = name
    o.data.materials.append(PROP_MAT)
    return o


def seat_under(j, dx=0.02, name="seat"):
    hip = j["hip"]
    P = [prop_box((hip.x + dx, 0, hip.z - 0.17), (0.46, 0.5, 0.06), name)]
    if hip.z - 0.2 > 0.08:
        P.append(prop_box((hip.x + dx, 0, (hip.z - 0.2) / 2), (0.12, 0.12, hip.z - 0.2), "post"))
    return P


def backrest_along(j, gap=0.16, length=0.75, name="backrest"):
    hip, sh = j["hip"], j["shoulder"]
    u = (sh - hip).normalized()
    n = Vector((-u.z, 0, u.x))
    if n.x > 0:
        n = -n
    c = (hip + sh) / 2 + n * gap + u * 0.05
    ang = math.atan2(u.x, u.z)  # rotation about Y so the box follows the torso
    return [prop_box(c, (0.07, 0.5, length), name, rot=(0, ang, 0))]


def static_props(ex_id, j):
    """Static scenery per exercise, in metres, placed relative to the first-frame joints."""
    P = []
    hip = j["hip"]
    if ex_id in ("catCow", "childsPose", "openBook", "hipFlexorStretch", "ninetyNinety", "hamstringStretch",
                 "gluteBridge", "deadBug", "birdDog"):
        P.append(prop_box((hip.x, 0, 0.006), (1.9, 0.75, 0.012), "mat"))
    if ex_id == "treadmill":
        P.append(prop_box((hip.x + 0.05, 0, 0.05), (1.5, 0.6, 0.1), "deck", rot=(0, math.radians(-5), 0)))
        for y in (-0.3, 0.3):
            P.append(prop_cyl(Vector((hip.x + 0.78, y, 0.1)), Vector((hip.x + 0.78, y, 1.15)), 0.02, "post"))
            P.append(prop_cyl(Vector((hip.x + 0.78, y, 1.0)), Vector((hip.x + 0.3, y, 1.0)), 0.015, "rail"))
        P.append(prop_box((hip.x + 0.78, 0, 1.2), (0.12, 0.7, 0.1), "console"))
    if ex_id == "ankleRocks":
        P.append(prop_box((hip.x + 0.72, 0, 1.0), (0.05, 1.2, 2.0), "wall"))
    if ex_id == "wallSlides":
        P.append(prop_box((hip.x - 0.16, 0, 1.0), (0.05, 1.4, 2.0), "wall"))
    if ex_id == "deepSquatHold":
        P.append(prop_cyl(Vector((hip.x + 0.62, 0, 0)), Vector((hip.x + 0.62, 0, 1.9)), 0.02, "pole"))
        P.append(prop_box((hip.x + 0.62, 0, 0.02), (0.4, 0.4, 0.04), "base"))
    if ex_id == "boxSquat":
        P.append(prop_box((hip.x - 0.5, 0, 0.21), (0.5, 0.45, 0.42), "bench"))
    if ex_id == "inclinePushup":
        for y in (-0.9, 0.9):
            P.append(prop_cyl(Vector((hip.x + 0.85, y, 0)), Vector((hip.x + 0.85, y, 2.1)), 0.025, "post"))
        P.append(prop_cyl(Vector((hip.x + 0.85, -0.9, 0.95)), Vector((hip.x + 0.85, 0.9, 0.95)), 0.016, "smithbar"))
    if ex_id == "legPress":
        P += backrest_along(j, gap=0.15, length=0.8)
        P.append(prop_box((hip.x + 0.06, 0, hip.z - 0.15), (0.4, 0.5, 0.07), "seat", rot=(0, math.radians(-12), 0)))
        P.append(prop_box((hip.x + 0.2, 0, 0.06), (1.7, 0.7, 0.12), "frame"))
    if ex_id in ("legCurl", "chestPress", "shoulderPress", "hipAbductor", "latPulldown", "cableRow"):
        P += seat_under(j)
    if ex_id in ("legCurl", "chestPress", "shoulderPress", "hipAbductor"):
        P += backrest_along(j, gap=0.15, length=0.7)
    if ex_id == "latPulldown":
        P.append(prop_box((hip.x, 0, 2.05), (0.2, 0.8, 0.08), "top"))
        P.append(prop_box((hip.x + 0.1, 0, hip.z + 0.17), (0.25, 0.55, 0.07), "thighpad"))
    if ex_id == "cableRow":
        P.append(prop_box((hip.x + 0.85, 0, 0.3), (0.06, 0.5, 0.5), "footplate", rot=(0, math.radians(15), 0)))
        P.append(prop_box((hip.x + 1.15, 0, 0.5), (0.12, 0.5, 1.0), "stack"))
    return P


def dynamic_props(ex_id, j0):
    """Returns list of (kind, object, spec) updated every frame."""
    D = []
    if ex_id == "legPress":
        o = prop_box((0, 0, 0), (0.06, 0.55, 0.5), "platform")
        D.append(("platform", o, None))
    if ex_id == "latPulldown":
        D.append(("between", make_cyl_unit(0.016, "bar"), ("handL", "handR", 0.25)))
        D.append(("anchor", make_cyl_unit(0.006, "cable"), ("handL", "handR", Vector((0, 0, 2.0)))))
    if ex_id == "cableRow":
        D.append(("sphere", prop_sphere(Vector((0, 0, 0)), 0.045, "handle"), "handR"))
        D.append(("anchor1", make_cyl_unit(0.006, "cable"), ("handR", Vector((j0["hip"].x + 1.05, 0, 0.35)))))
    if ex_id == "legCurl":
        D.append(("sphere", prop_sphere(Vector((0, 0, 0)), 0.06, "pad"), "ankleR"))
        D.append(("sphere", prop_sphere(Vector((0, 0, 0)), 0.06, "pad"), "ankleL"))
    if ex_id in ("chestPress", "shoulderPress"):
        D.append(("sphere", prop_sphere(Vector((0, 0, 0)), 0.045, "handle"), "handR"))
        D.append(("sphere", prop_sphere(Vector((0, 0, 0)), 0.045, "handle"), "handL"))
    if ex_id == "hipAbductor":
        D.append(("sphere", prop_sphere(Vector((0, 0, 0)), 0.07, "pad"), "kneeR"))
        D.append(("sphere", prop_sphere(Vector((0, 0, 0)), 0.07, "pad"), "kneeL"))
    if ex_id == "hamstringStretch":
        D.append(("between", make_cyl_unit(0.008, "towel"), ("handR", "ankleR", 0.0)))
    if ex_id == "hipHinge":
        D.append(("stick", make_cyl_unit(0.012, "stick"), None))
    return D


def update_dynamic(D, j, frame):
    for kind, o, spec in D:
        if kind == "sphere":
            o.location = j[spec]
        elif kind == "platform":
            a = j["ankleR"]
            d = (a - j["hipR"]).normalized()
            o.location = a + d * 0.05
            o.rotation_mode = "QUATERNION"
            o.rotation_quaternion = d.to_track_quat("X", "Z")
            o.keyframe_insert("rotation_quaternion", frame=frame)
        elif kind == "between":
            a_name, b_name, extend = spec
            a, b = j[a_name], j[b_name]
            v = (b - a)
            if v.length < 1e-4:
                v = Vector((0, 1, 0)) * 0.01
            ext = v.normalized() * extend
            place_cyl(o, a - ext, b + ext)
            o.keyframe_insert("rotation_quaternion", frame=frame)
            o.keyframe_insert("scale", frame=frame)
        elif kind == "anchor":
            a_name, b_name, anchor = spec
            mid = (j[a_name] + j[b_name]) / 2
            place_cyl(o, mid, anchor)
            o.keyframe_insert("rotation_quaternion", frame=frame)
            o.keyframe_insert("scale", frame=frame)
        elif kind == "anchor1":
            a_name, anchor = spec
            place_cyl(o, j[a_name], anchor)
            o.keyframe_insert("rotation_quaternion", frame=frame)
            o.keyframe_insert("scale", frame=frame)
        elif kind == "stick":
            a, b = j["hip"], j["head"]
            d = (b - a).normalized()
            n = Vector((-d.z, 0, d.x))  # perpendicular in XZ, pointing behind the back
            if n.x > 0:
                n = -n
            off = n * 0.13
            place_cyl(o, a + off - d * 0.25, b + off + d * 0.25)
            o.keyframe_insert("rotation_quaternion", frame=frame)
            o.keyframe_insert("scale", frame=frame)
        o.keyframe_insert("location", frame=frame)


# ----------------------------------------------------------------------------
# Explicit 3D poses for the two exercises authored as top views in the app.
# Each keyframe gives joint positions directly (metres).
# ----------------------------------------------------------------------------
def explicit_joints(ex_id, limb, t, cycle):
    """Returns joints dict for openBook / ninetyNinety, or None."""
    TH, SH, TO, UA, FA, NK = (limb["thigh"] * U, limb["shin"] * U, limb["torso"] * U,
                              limb["upperArm"] * U, limb["forearm"] * U, (limb["neck"] + limb["headR"]) * U)

    def lerp(a, b, k):
        return a + (b - a) * k

    def phase(times):
        """Piecewise ease between keyframe times; returns (idx, k)."""
        tt = t % cycle
        for i in range(len(times) - 1):
            if times[i] <= tt <= times[i + 1]:
                span = times[i + 1] - times[i]
                return i, (ease((tt - times[i]) / span) if span > 0 else 0)
        return len(times) - 2, 1.0

    if ex_id == "openBook":
        # Lying on the left side, head toward -X, facing -Y. Top arm (right) opens from front to back.
        hip = Vector((0.0, 0, 0.17))
        j = {"hip": hip}
        j["spine"] = hip + Vector((-TO / 2, 0, 0))
        j["shoulder"] = hip + Vector((-TO, 0, 0.0))
        j["head"] = j["shoulder"] + Vector((-NK, 0, 0))
        # knees bent forward (-Y), shins back (+X)
        for s, z in (("L", 0.09), ("R", 0.27)):
            h = hip + Vector((0, 0, z - 0.17))
            j[f"hip{s}"] = h
            j[f"knee{s}"] = h + Vector((0.22, -0.36, 0))
            j[f"ankle{s}"] = j[f"knee{s}"] + Vector((0.40, 0.0, 0))
            j[f"toe{s}"] = j[f"ankle{s}"] + Vector((0.1, -0.08, 0))
        shL = j["shoulder"] + Vector((0, 0, -0.06))
        shR = j["shoulder"] + Vector((0, 0, 0.13))
        j["shoulderL"], j["shoulderR"] = shL, shR
        j["elbowL"] = shL + Vector((0, -UA, 0))
        j["handL"] = j["elbowL"] + Vector((0, -FA, 0))
        # right arm angle: 0 = front (-Y, on the left hand), 180 = back (+Y)
        times = [0, 2.5, 3.5, 6]
        angles = [0, 175, 175, 0]
        i, k = phase(times)
        ang = math.radians(lerp(angles[i], angles[i + 1], k))
        d = Vector((0, -math.cos(ang), math.sin(ang)))
        j["elbowR"] = shR + d * UA
        j["handR"] = j["elbowR"] + d * FA
        return j

    if ex_id == "ninetyNinety":
        # Sitting on the floor, torso leaning back on the hands, facing +X.
        hip = Vector((0, 0, 0.16))
        j = {"hip": hip}
        j["spine"] = hip + Vector((-0.08, 0, TO / 2 - 0.01))
        j["shoulder"] = j["spine"] + Vector((-0.08, 0, TO / 2 - 0.01))
        j["head"] = j["shoulder"] + Vector((-0.03, 0, NK))
        for s, y in (("L", Y_ARM), ("R", -Y_ARM)):
            sh = j["shoulder"] + Vector((0, y, 0))
            j[f"shoulder{s}"] = sh
            j[f"elbow{s}"] = sh + Vector((-0.17, y * 0.3, -0.2))
            j[f"hand{s}"] = j[f"elbow{s}"] + Vector((-0.12, y * 0.2, -0.18))
        # Leg angles in the horizontal plane: thigh direction and shin direction (2D top view)
        times = [0, 1, 3.5, 4.5, 6]
        # (thighL, shinL, thighR, shinR) in degrees: 0 = +X (forward), 90 = +Y (left), -90 = -Y (right)
        keys = [(0, -90, -90, 180), (0, -90, -90, 180), (90, 0, 0, -90), (90, 0, 0, -90), (0, -90, -90, 180)]
        i, k = phase(times)
        vals = [lerp(keys[i][n], keys[i + 1][n], k) for n in range(4)]

        def hd(a):
            a = math.radians(a)
            return Vector((math.cos(a), math.sin(a), 0))

        for s, y, ti, si in (("L", Y_LEG, 0, 1), ("R", -Y_LEG, 2, 3)):
            h = hip + Vector((0, y, -0.03))
            j[f"hip{s}"] = h
            j[f"knee{s}"] = h + hd(vals[ti]) * TH
            j[f"ankle{s}"] = j[f"knee{s}"] + hd(vals[si]) * SH
            j[f"toe{s}"] = j[f"ankle{s}"] + hd(vals[si]) * 0.1
        return j
    return None


# ----------------------------------------------------------------------------
# Lights, camera, render
# ----------------------------------------------------------------------------
def setup_world_and_lights():
    world = bpy.data.worlds.new("World")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (0.94, 0.94, 0.97, 1)
    bg.inputs[1].default_value = 0.45
    bpy.ops.object.light_add(type="SUN", location=(2, -3, 5))
    sun = bpy.context.active_object
    sun.data.energy = 2.2
    sun.data.angle = math.radians(12)
    sun.rotation_euler = (math.radians(45), math.radians(15), math.radians(-35))
    bpy.ops.object.light_add(type="AREA", location=(-2.5, -2.5, 2.5))
    fill = bpy.context.active_object
    fill.data.energy = 70
    fill.data.size = 3
    fill.rotation_euler = (math.radians(55), 0, math.radians(-45))
    bpy.ops.object.light_add(type="AREA", location=(0, 3, 2.5))
    rim = bpy.context.active_object
    rim.data.energy = 60
    rim.data.size = 3
    rim.rotation_euler = (math.radians(-55), 0, 0)
    bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 0, 0))
    floor = bpy.context.active_object
    floor.name = "Floor"
    floor.data.materials.append(material("Floor", (0.86, 0.86, 0.90), 0.9))


def fit_camera(view_name, bbox_min, bbox_max):
    center = (bbox_min + bbox_max) / 2
    size = bbox_max - bbox_min
    bpy.ops.object.camera_add()
    cam = bpy.context.active_object
    cam.data.lens = 55
    cam.data.sensor_width = 36
    fov = 2 * math.atan(18 / 55)
    if view_name == "side":
        extent = max(size.x, size.z * 1.05, size.y * 0.6) * 1.08 + 0.12
        dist = (extent / 2) / math.tan(fov / 2)
        # camera 22 degrees toward the front, 14 degrees above
        az = math.radians(22)
        el = math.radians(30 if size.z < 0.75 else 14)
        cam.location = (center.x + dist * math.sin(az) * math.cos(el), center.y - dist * math.cos(az) * math.cos(el), center.z + dist * math.sin(el))
    elif view_name == "front":
        extent = max(size.y, size.z * 1.05, size.x * 0.6) * 1.08 + 0.12
        dist = (extent / 2) / math.tan(fov / 2)
        az = math.radians(22)
        el = math.radians(14)
        cam.location = (center.x + dist * math.cos(az) * math.cos(el), center.y - dist * math.sin(az) * math.cos(el), center.z + dist * math.sin(el))
    else:  # top: high three-quarter view
        extent = max(size.x, size.y) * 1.15 + 0.15
        dist = (extent / 2) / math.tan(fov / 2)
        cam.location = (center.x + dist * 0.35, center.y - dist * 0.45, center.z + dist * 0.85)
    look = Vector((center.x, center.y, center.z - size.z * 0.02))
    direction = look - Vector(cam.location)
    cam.rotation_mode = "QUATERNION"
    cam.rotation_quaternion = direction.to_track_quat("-Z", "Y")
    bpy.context.scene.camera = cam
    return cam


def configure_render(engine, out_dir):
    sc = bpy.context.scene
    sc.render.resolution_x = RES
    sc.render.resolution_y = RES
    sc.render.fps = FPS
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"
    sc.render.film_transparent = False
    if engine == "CYCLES":
        sc.render.engine = "CYCLES"
        sc.cycles.samples = 48
        sc.cycles.use_denoising = True
        sc.cycles.device = "GPU"
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for t in ("OPTIX", "CUDA"):
            try:
                prefs.compute_device_type = t
                prefs.get_devices()
                for d in prefs.devices:
                    d.use = d.type != "CPU"
                break
            except Exception:
                continue
    elif engine == "WORKBENCH":
        sc.render.engine = "BLENDER_WORKBENCH"
    else:
        sc.render.engine = "BLENDER_EEVEE"
        try:
            sc.eevee.taa_render_samples = 24
            sc.eevee.use_shadows = True
        except Exception:
            pass
    try:
        sc.view_settings.view_transform = "Standard"
        sc.view_settings.look = "None"
        sc.view_settings.exposure = -0.35
    except Exception:
        pass
    sc.render.filepath = out_dir


# ----------------------------------------------------------------------------
# Main
# ----------------------------------------------------------------------------
def main():
    global PROP_MAT
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--engine", default="EEVEE")
    ap.add_argument("--only", default="")
    ap.add_argument("--views", default="side,front")
    ap.add_argument("--maxframes", type=int, default=0)
    args = ap.parse_args(argv_after_dashes())

    with open(args.data) as f:
        data = json.load(f)
    limb = data["limb"]
    standing = data["standing"]
    only = set(filter(None, args.only.split(",")))
    wanted_views = args.views.split(",")

    for ex in data["exercises"]:
        if only and ex["id"] not in only:
            continue
        ex_id = ex["id"]
        views = ex["views"]
        if not views:
            continue
        # The app's primary view decides which plane the angles live in.
        primary_name = next(iter(views))
        view = views[primary_name]
        plane = "front" if primary_name == "front" else "side"
        explicit = primary_name == "top"
        cycle = view["cycle"]
        nframes = int(round(cycle * FPS))
        if args.maxframes:
            nframes = min(nframes, args.maxframes)
        base = {**standing, **view["base"]}

        # Precompute joints for every frame.
        frames = []
        for fi in range(nframes):
            t = fi / FPS
            if explicit:
                j = explicit_joints(ex_id, limb, t, cycle)
            else:
                j = joints_3d(pose_at(view, base, t), limb, plane)
            frames.append(j)
        shift = min(floor_shift(j) for j in frames)
        # Lift (or lower) the whole clip so the lowest surface sits on the floor.
        for j in frames:
            for k in j:
                j[k] = j[k] + Vector((0, 0, shift))

        for cam_name in wanted_views:
            if cam_name == "top" and not explicit:
                continue
            clear_scene()
            PROP_MAT = material("Prop", (0.42, 0.40, 0.52), 0.6)
            setup_world_and_lights()
            rest = joints_3d(standing, limb, "side")
            rest_shift = floor_shift(rest)
            for k in rest:
                rest[k] = rest[k] + Vector((0, 0, rest_shift))
            body = build_body(rest, ex["muscles"])
            arm = build_armature(rest)
            skin(body, arm)
            static = static_props(ex_id, frames[0])
            dyn = dynamic_props(ex_id, frames[0])
            sc = bpy.context.scene
            sc.frame_start = 1
            sc.frame_end = nframes
            bbox_min = Vector((1e9, 1e9, 1e9))
            bbox_max = Vector((-1e9, -1e9, -1e9))
            for fi, j in enumerate(frames):
                frame = fi + 1
                sc.frame_set(frame)
                set_pose(arm, j, frame)
                update_dynamic(dyn, j, frame)
                for p in j.values():
                    bbox_min = Vector((min(bbox_min.x, p.x), min(bbox_min.y, p.y), min(bbox_min.z, p.z)))
                    bbox_max = Vector((max(bbox_max.x, p.x), max(bbox_max.y, p.y), max(bbox_max.z, p.z)))
            for o in static:
                for v in o.bound_box:
                    p = o.matrix_world @ Vector(v)
                    bbox_min = Vector((min(bbox_min.x, p.x), min(bbox_min.y, p.y), min(bbox_min.z, p.z)))
                    bbox_max = Vector((max(bbox_max.x, p.x), max(bbox_max.y, p.y), max(bbox_max.z, p.z)))
            bbox_min.z = min(bbox_min.z, 0)
            # Pad for limb thickness
            bbox_min -= Vector((0.12, 0.12, 0.0))
            bbox_max += Vector((0.12, 0.12, 0.12))
            fit_camera(cam_name, bbox_min, bbox_max)
            out_dir = os.path.join(args.out, ex_id, cam_name)
            os.makedirs(out_dir, exist_ok=True)
            configure_render(args.engine, os.path.join(out_dir, "f_"))
            print(f"RENDER {ex_id} {cam_name} frames={nframes}", flush=True)
            bpy.ops.render.render(animation=True)
            print(f"DONE {ex_id} {cam_name}", flush=True)


if __name__ == "__main__":
    main()
