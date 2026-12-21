"""Build gnm_head_holo.glb for the DR GPT Hologram app from Google's GNM Head (Apache 2.0).

Average identity (not a real person), split into parts with morph targets for expressions.
Eyes are separate nodes pivoting on the GNM eye joints so the app can make them look at the viewer.
"""
import json, struct
import numpy as np
from gnm.shape import gnm_numpy, semantic_sampler

g = gnm_numpy.GNM.from_remote(version=gnm_numpy.GNMMajorVersion.V4, variant=gnm_numpy.GNMVariant.HEAD)
es = semantic_sampler.ExpressionSampler()
E = semantic_sampler.Expression
rng = np.random.default_rng(7)

TRI = np.asarray(g.triangles)
V0 = np.asarray(g(), dtype=np.float32)
JP = np.asarray(g.template_joint_positions, dtype=np.float32)  # neck, head, left_eye, right_eye

EXPR = [
    ('happy', E.HAPPY, 1.0), ('smile_wide', E.SMILE_WIDE, 1.0), ('surprise', E.SURPRISE, 1.0),
    ('wink_left', E.WINK_LEFT, 1.0), ('wink_right', E.WINK_RIGHT, 1.0), ('sad', E.CORNERS_DOWN, 1.0),
    ('pucker', E.PUCKER, 1.0), ('squint', E.SQUINT, 1.0),
]
targets = {}
for name, lab, k in EXPR:
    s = es.sample_expression(lab, num_samples=96, rng=rng).mean(0) * k
    targets[name] = np.asarray(g(expression=s), dtype=np.float32) - V0
# blink = both winks
targets['blink'] = targets['wink_left'] + targets['wink_right']

# talking shapes: lower face only, so the eyes and brows stay free
low = np.array([0.0 if ('eye' in str(n)) else 1.0 for n in g.expression_names], np.float32)
for name, lab, k in [('open', E.STRETCH_FACE, 1.0), ('round', E.FUNNELER, 1.0), ('wide', E.SMILE_WIDE, 1.0)]:
    s = es.sample_expression(lab, num_samples=96, rng=rng).mean(0) * k * low
    targets[name] = np.asarray(g(expression=s), dtype=np.float32) - V0

def vidx(name):
    return set(np.asarray(g.vertex_group_indices(name)).tolist())

cornea = vidx('eye_exteriors')
eyeL, eyeR = vidx('left_eye') - cornea, vidx('right_eye') - cornea
teeth, tongue = vidx('teeth') | vidx('gums') | vidx('upper_teeth_and_gums') | vidx('lower_teeth_and_gums'), vidx('tongue')
irisL = vidx('irises')
pupil = vidx('pupils')
lips = vidx('upper_lip') | vidx('lower_lip')
mouthin = vidx('mouth_sock')
skin_ext = vidx('skin_exterior')
# assign every triangle to one part by its first vertex
part_of_v = np.full(len(V0), 'skin', dtype=object)
for i in teeth: part_of_v[i] = 'teeth'
for i in tongue: part_of_v[i] = 'tongue'
for i in eyeL: part_of_v[i] = 'eye_l'
for i in eyeR: part_of_v[i] = 'eye_r'
for i in cornea: part_of_v[i] = 'cornea'

def normals(v, f):
    n = np.zeros_like(v)
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    for k in range(3):
        np.add.at(n, f[:, k], fn)
    l = np.linalg.norm(n, axis=1, keepdims=True); l[l == 0] = 1
    return (n / l).astype(np.float32)

blob = bytearray()
views, accs = [], []

def add_view(b, target=None):
    while len(blob) % 4: blob.append(0)
    off = len(blob); blob.extend(b)
    vw = {'buffer': 0, 'byteOffset': off, 'byteLength': len(b)}
    if target: vw['target'] = target
    views.append(vw); return len(views) - 1

def add_acc(arr, typ, ctype, target=None, minmax=False):
    arr = np.ascontiguousarray(arr)
    v = add_view(arr.tobytes(), target)
    a = {'bufferView': v, 'componentType': ctype, 'count': int(arr.shape[0]), 'type': typ}
    if minmax:
        a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
    accs.append(a); return len(accs) - 1

def add_sparse_delta(delta):
    mov = np.where(np.abs(delta).max(1) > 1e-6)[0].astype(np.uint32)
    a = {'componentType': 5126, 'count': int(len(delta)), 'type': 'VEC3',
         'min': delta.min(0).tolist(), 'max': delta.max(0).tolist()}
    if len(mov):
        iv = add_view(mov.tobytes()); vv = add_view(np.ascontiguousarray(delta[mov]).tobytes())
        a['sparse'] = {'count': int(len(mov)), 'indices': {'bufferView': iv, 'componentType': 5125},
                       'values': {'bufferView': vv}}
    accs.append(a); return len(accs) - 1

names = list(targets.keys())
meshes, nodes = [], []
PIVOT = {'eye_l': JP[2], 'eye_r': JP[3]}
for part in ['skin', 'teeth', 'tongue', 'eye_l', 'eye_r']:
    fmask = np.array([part_of_v[t[0]] == part for t in TRI])
    F = TRI[fmask]
    used = np.unique(F)
    remap = -np.ones(len(V0), dtype=np.int64); remap[used] = np.arange(len(used))
    f2 = remap[F].astype(np.uint32)
    piv = PIVOT.get(part, np.zeros(3, np.float32))
    pv = V0[used] - piv
    nv = normals(V0, TRI)[used]
    attrs = {'POSITION': add_acc(pv.astype(np.float32), 'VEC3', 5126, 34962, True),
             'NORMAL': add_acc(nv, 'VEC3', 5126, 34962)}
    if part in ('eye_l', 'eye_r'):
        col = np.tile(np.array([0.80, 0.95, 0.93], np.float32), (len(used), 1))
        for j, vi in enumerate(used):
            if vi in pupil: col[j] = (0.0, 0.01, 0.015)
            elif vi in irisL: col[j] = (0.02, 0.42, 0.46)
        attrs['COLOR_0'] = add_acc(col, 'VEC3', 5126, 34962)
    if part == 'skin':
        col = np.tile(np.array([0.10, 0.52, 0.47], np.float32), (len(used), 1))
        P = V0[used]
        # soft eyebrows: an arc above each eye, blended by distance
        ax = np.abs(P[:, 0]); t = np.clip((ax - 0.012) / 0.042, 0, 1)
        by = 0.3205 + 0.0075 * np.sin(np.pi * np.clip(t * 0.8 + 0.08, 0, 1)) - 0.004 * t
        half = 0.0036 * (1.05 - 0.55 * t)
        b = np.exp(-((P[:, 1] - by) / half) ** 2)
        b *= np.clip((ax - 0.009) / 0.005, 0, 1) * np.clip((0.057 - ax) / 0.006, 0, 1) * (P[:, 2] > 0.085)
        brow = np.array([0.01, 0.11, 0.12], np.float32)
        col = col * (1 - b[:, None]) + brow * b[:, None]
        for j, vi in enumerate(used):
            if vi in lips: col[j] = (0.60, 0.27, 0.25)
            elif vi in mouthin: col[j] = (0.03, 0.05, 0.06)
            elif vi not in skin_ext: col[j] = (0.05, 0.20, 0.19)
        attrs['COLOR_0'] = add_acc(col.astype(np.float32), 'VEC3', 5126, 34962)
    prim = {'attributes': attrs, 'indices': add_acc(f2.reshape(-1), 'SCALAR', 5125, 34963), 'mode': 4}
    tg = []
    for n in names:
        d = targets[n][used].astype(np.float32)
        tg.append({'POSITION': add_sparse_delta(d)})
    prim['targets'] = tg
    meshes.append({'name': part, 'primitives': [prim], 'weights': [0.0] * len(names), 'extras': {'targetNames': names}})
    nodes.append({'name': part, 'mesh': len(meshes) - 1, 'translation': piv.tolist()})

root = {'name': 'gnm_head', 'children': list(range(len(nodes)))}
nodes.append(root)
gltf = {'asset': {'version': '2.0', 'generator': 'DR GPT Hologram from Google GNM Head v4 (Apache 2.0)',
                  'copyright': 'GNM Head model by Google, Apache License 2.0'},
        'scene': 0, 'scenes': [{'nodes': [len(nodes) - 1]}], 'nodes': nodes, 'meshes': meshes,
        'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': 0}]}
while len(blob) % 4: blob.append(0)
gltf['buffers'][0]['byteLength'] = len(blob)
js = json.dumps(gltf, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
out = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob))
out += struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + bytes(blob)
open('gnm_head_holo_v3.glb', 'wb').write(out)
print('targets', names, 'bytes', len(out), 'joints', JP.tolist())
for n in names: print(n, float(np.abs(targets[n]).max()))
