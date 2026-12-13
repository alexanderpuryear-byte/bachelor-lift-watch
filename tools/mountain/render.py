# Renders Mt. Bachelor from the north in the Bachelor Lift Watch palette and writes lift positions for the page.
import json, math, subprocess, sys
import numpy as np, cv2

P = dict(tilt=21.0, ve=1.5, az=300.0, alt=30.0, out_w=int(sys.argv[1]) if len(sys.argv) > 1 else 1600, ss=2,
         crop=(560, 1460, 300, 1000))   # col0, col1, row0, row1 in the elevation grid
dem_full = np.load('dem.npy'); meta = json.load(open('dem_meta.json'))
mpp = meta['mpp']; n = 2 ** meta['z']
c0, c1, r0, r1 = P['crop']
dem = cv2.GaussianBlur(dem_full[r0:r1, c0:c1].astype(np.float32), (0, 0), 0.8)
H, W = dem.shape

def grid(lat, lon):
    gx = (lon + 180) / 360 * n * 256 - meta['x0'] * 256
    gy = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n * 256 - meta['y0'] * 256
    return gx - c0, gy - r0

tilt = math.radians(P['tilt']); sn, cs = math.sin(tilt), math.cos(tilt); ve = P['ve']
def proj(c, r, z):
    """Screen position in meters (before scaling): x grows to the west, y grows upward."""
    return (-c) * mpp, r * mpp * sn + z * ve * cs

# Screen bounds from the grid's projected extent.
cc, rr = np.meshgrid(np.arange(W), np.arange(H))
sx_m, sy_m = proj(cc, rr, dem)
xmin, xmax, ymin, ymax = sx_m.min(), sx_m.max(), sy_m.min(), sy_m.max()
OW = P['out_w'] * P['ss']
scale = OW / (xmax - xmin)
sky_m = float(sys.argv[2]) * (ymax - ymin) if len(sys.argv) > 2 else 0.45 * (ymax - ymin)  # room above the summit
OH = int(round((ymax + sky_m - ymin) * scale))
col0 = -xmin / mpp               # so that x starts at 0
Y0 = (ymax + sky_m) * scale
dem.tofile('crop.f32')
subprocess.run(['./raster', 'crop.f32', str(W), str(H), str(mpp), str(ve), str(P['tilt']), str(scale), str(col0), str(Y0), str(OW), str(OH), 'screen.f32'], check=True)
buf = np.fromfile('screen.f32', np.float32).reshape(3, OH, OW)
mx, my, depth = buf[0], buf[1], buf[2]
land = mx >= 0

# ---------- grid-space layers ----------
zs = dem * ve
zsm = cv2.GaussianBlur(zs, (0, 0), 1.8)
gy, gx = np.gradient(zsm, mpp)
az, alt = math.radians(P['az']), math.radians(P['alt'])
L = np.array([math.sin(az) * math.cos(alt), math.cos(az) * math.cos(alt), math.sin(alt)])
nx, ny, nz = -gx, gy, np.ones_like(zs)
nn = np.sqrt(nx * nx + ny * ny + 1)
lam = (nx * L[0] + ny * L[1] + nz * L[2]) / nn
# Cast shadows: march toward the sun across the grid.
dcol, drow = math.sin(az), -math.cos(az)
rise = math.tan(alt) * mpp
shadow = np.zeros_like(zs, bool)
for k in range(1, 260):
    sc_, sr_ = int(round(k * dcol)), int(round(k * drow))
    shifted = np.full_like(zs, -1e9)
    ys = slice(max(0, -sr_), min(H, H - sr_)); yd = slice(max(0, sr_), min(H, H + sr_))
    xs = slice(max(0, -sc_), min(W, W - sc_)); xd = slice(max(0, sc_), min(W, W + sc_))
    shifted[ys, xs] = zs[yd, xd]
    shadow |= shifted > zs + k * rise + 2.0
shadow = cv2.GaussianBlur(shadow.astype(np.float32), (0, 0), 1.2)
# Gullies and ridges: difference of blurs.
relief = cv2.GaussianBlur(zs, (0, 0), 6) - zs
ao = np.clip(1 - relief / 40.0, 0.55, 1.15)
# Forest mask at twice the grid resolution.
U = 2
def to_px(pts):
    return np.array([[(grid(a, b)[0]) * U, (grid(a, b)[1]) * U] for a, b in pts], np.float32)
f = json.load(open('osm_features.json'))
tree = np.zeros((H * U, W * U), np.uint8)
for ring in f['wood']:
    cv2.fillPoly(tree, [np.round(to_px(ring) * 4).astype(np.int32)], 255, cv2.LINE_AA, shift=2)
for ring in f['wood_holes']:
    cv2.fillPoly(tree, [np.round(to_px(ring) * 4).astype(np.int32)], 0, cv2.LINE_AA, shift=2)
cut = np.zeros_like(tree)
px_m = mpp / U
for p in f['pistes']:
    if p['kind'] != 'downhill' or p['closed']:
        continue
    cv2.polylines(cut, [np.round(to_px(p['pts']) * 4).astype(np.int32)], False, 255, max(2, int(round(46 / px_m))), cv2.LINE_AA, shift=2)
for l in f['lifts']:
    if l['kind'] in ('chair_lift', 'magic_carpet'):
        cv2.polylines(cut, [np.round(to_px(l['pts']) * 4).astype(np.int32)], False, 255, max(2, int(round(18 / px_m))), cv2.LINE_AA, shift=2)
for b in f['buildings']:
    cv2.fillPoly(cut, [np.round(to_px(b['pts']) * 4).astype(np.int32)], 255, cv2.LINE_AA, shift=2)
for ring in f['parking']:
    cv2.fillPoly(cut, [np.round(to_px(ring) * 4).astype(np.int32)], 255, cv2.LINE_AA, shift=2)
for rd in f['roads']:
    if rd['kind'] in ('secondary', 'tertiary', 'unclassified', 'service'):
        cv2.polylines(cut, [np.round(to_px(rd['pts']) * 4).astype(np.int32)], False, 255, max(2, int(round(14 / px_m))), cv2.LINE_AA, shift=2)
ski = np.zeros_like(tree)
for ring in f['ski_area']:
    cv2.fillPoly(ski, [np.round(to_px(ring) * 4).astype(np.int32)], 255, cv2.LINE_AA, shift=2)
zU = cv2.resize(dem, (W * U, H * U), interpolation=cv2.INTER_LINEAR)
rng0 = np.random.default_rng(3)
wob = cv2.GaussianBlur(rng0.standard_normal((H * U, W * U)).astype(np.float32), (0, 0), 14) * 260
outside = (zU + wob < 2290).astype(np.uint8) * 255
outside[ski > 127] = 0
tree = np.maximum(tree, outside)
tree[zU > 2470] = 0
tree = cv2.subtract(tree, cut)
treef = cv2.GaussianBlur(tree.astype(np.float32) / 255, (0, 0), 0.9)
# Tree crowns: speckle texture.
rng = np.random.default_rng(7)
spk = rng.random((H * U, W * U)).astype(np.float32)
spk = cv2.GaussianBlur(spk, (0, 0), 0.6)
spk = (spk - spk.mean()) / spk.std()

# ---------- sample layers at the visible surface ----------
def samp(layer, k=1):
    return cv2.remap(layer.astype(np.float32), mx * k, my * k, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
lam_s = samp(lam); sh_s = samp(shadow); ao_s = samp(ao); z_s = samp(dem)
tree_s = samp(treef, U) * land; spk_s = samp(spk, U)

def hexrgb(h):
    h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255
def ramp(t, stops):
    t = np.clip(t, 0, 1); out = np.zeros(t.shape + (3,), np.float32)
    xs = [s[0] for s in stops]; cols = [hexrgb(s[1]) for s in stops]
    for ch in range(3):
        out[..., ch] = np.interp(t, xs, [c[ch] for c in cols])
    return out

light = np.clip(lam_s, 0, 1) * (1 - 0.72 * sh_s)
light = np.clip((0.16 + 0.9 * light) * ao_s, 0, 1)
snow = ramp(light, [(0.0, '#5A53B6'), (0.22, '#7D77CC'), (0.42, '#ADA8E2'), (0.6, '#D6D2F1'), (0.78, '#F1EEF9'), (0.92, '#FFFBF6'), (1.0, '#FFF4E2')])
glow = np.clip((light - 0.7) / 0.3, 0, 1) * np.clip((z_s - 2200) / 450, 0, 1)
snow = snow * (1 - 0.22 * glow[..., None]) + hexrgb('#FFD9A0') * 0.22 * glow[..., None]
forest = ramp(np.clip(light * 0.8 + 0.14 * spk_s, 0, 1), [(0.0, '#0B0838'), (0.4, '#141056'), (0.75, '#231D78'), (1.0, '#3A339A')])
col = snow * (1 - tree_s[..., None]) + forest * tree_s[..., None]
# Haze with distance.
d = np.where(land, depth, np.nan)
dn = (depth - np.nanmin(d)) / (np.nanmax(d) - np.nanmin(d))
haze = np.clip(dn, 0, 1) ** 1.8 * 0.42
col = col * (1 - haze[..., None]) + hexrgb('#4A43B5') * haze[..., None]
# Sky: page navy at the top, indigo toward the horizon, a low warm glow on the sunny side (right, west).
hy = Y0 - ymax * scale                      # screen row of the summit
hz = (Y0 - (ymax - 0.55 * (ymax - ymin)) * scale)  # roughly the far horizon
yy = (np.arange(OH, dtype=np.float32)[:, None] - 0) / max(hz, 1) * np.ones((1, OW), np.float32)
sky = ramp(yy, [(0, '#16115E'), (0.45, '#1B1570'), (0.8, '#2C2594'), (1.0, '#3D35AE')])
xx = np.linspace(0, 1, OW, dtype=np.float32)[None, :]
warm = np.exp(-((yy - 0.95) / 0.22) ** 2) * np.exp(-((xx - 0.82) / 0.32) ** 2) * 0.55
sky = sky * (1 - warm[..., None]) + hexrgb('#FF8F5E') * warm[..., None]
gold = np.exp(-((yy - 1.0) / 0.1) ** 2) * np.exp(-((xx - 0.8) / 0.18) ** 2) * 0.35
sky = sky * (1 - gold[..., None]) + hexrgb('#FFC85C') * gold[..., None]
# Below the near edge of the terrain: night ground, so the picture fades into the page.
below = np.maximum.accumulate(land[::1, :].astype(np.uint8), axis=0).astype(bool) & ~land
sky[below] = hexrgb('#100C4A')
landm = cv2.GaussianBlur(land.astype(np.float32), (0, 0), 0.7)[..., None]
img = col * landm + sky * (1 - landm)
fade = np.clip((np.arange(OH, dtype=np.float32) / OH - 0.86) / 0.14, 0, 1)[:, None, None] ** 1.5
img = img * (1 - fade) + hexrgb('#16115E') * fade
img = np.clip(img * 255, 0, 255).astype(np.uint8)
final = cv2.resize(img, (OW // P['ss'], OH // P['ss']), interpolation=cv2.INTER_AREA)
cv2.imwrite('mountain.png', cv2.cvtColor(final, cv2.COLOR_RGB2BGR))

# ---------- lift lines in page coordinates (0..1) ----------
names = {'Summit Express': 'summit', 'Sunrise Express': 'sunrise', 'Pine Marten Express': 'pine-marten', 'Northwest Express': 'northwest',
         'Outback Express': 'outback', 'Skyliner Express': 'skyliner', 'Little Pine': 'little-pine', 'Red Chair': 'red-chair',
         'Alpenglow': 'alpenglow', 'Rainbow Chair': 'rainbow', 'Cloudchaser': 'cloudchaser', 'Early Riser': 'early-riser',
         'Lava Tube Carpet': 'lava-tube', 'Otter Mountain Carpet': 'chipmunk'}
def zat(c, r):
    return float(cv2.remap(dem, np.array([[c]], np.float32), np.array([[r]], np.float32), cv2.INTER_LINEAR)[0, 0])
def scr(lat, lon, lift=8.0):
    c, r = grid(lat, lon); z = zat(c, r) + lift
    x, y = proj(c, r, z)
    X = (x - xmin) * scale; Y = Y0 - y * scale
    return X / OW, Y / OH, z
lifts = {}
for l in f['lifts']:
    lid = names.get(l['name'])
    if not lid or l['kind'] not in ('chair_lift', 'magic_carpet'): continue
    a = scr(*l['pts'][0]); b = scr(*l['pts'][-1])
    lo, hi = (a, b) if a[2] < b[2] else (b, a)
    lifts[lid] = [round(lo[0], 4), round(lo[1], 4), round(hi[0], 4), round(hi[1], 4)]
places = {}
for name, lat, lon in [('Summit', 43.9793848, -121.6885078), ('West Village', 44.0022, -121.6790), ('Sunrise', 43.9921, -121.6600), ('Pine Marten Lodge', 43.9898, -121.6866)]:
    x, y, z = scr(lat, lon, 0)
    places[name] = [round(x, 4), round(y, 4), round(z * 3.28084)]
json.dump({'w': OW // P['ss'], 'h': OH // P['ss'], 'lifts': lifts, 'places': places}, open('mountain.json', 'w'))
print('image', OW // P['ss'], 'x', OH // P['ss'], 'lifts', len(lifts))
