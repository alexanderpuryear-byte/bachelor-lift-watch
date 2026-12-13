# Builds the elevation grid from the downloaded terrain tiles (terrarium encoding, zoom 14).
import json, math
import numpy as np
from PIL import Image
T = '/home/claude/mapbranch/mapdata/tiles/'
idx = json.load(open(T + 'index.json'))
z, x0, x1, y0, y1 = idx['z'], idx['x0'], idx['x1'], idx['y0'], idx['y1']
W, H = (x1 - x0 + 1) * 256, (y1 - y0 + 1) * 256
dem = np.zeros((H, W), np.float32)
for x in range(x0, x1 + 1):
    for y in range(y0, y1 + 1):
        a = np.asarray(Image.open(f'{T}{z}_{x}_{y}.png').convert('RGB')).astype(np.float32)
        e = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
        dem[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = e
n = 2 ** z
def px(lat, lon):
    """Global pixel coordinates at this zoom -> local grid coordinates (col, row)."""
    gx = (lon + 180) / 360 * n * 256
    gy = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n * 256
    return gx - x0 * 256, gy - y0 * 256
mpp = 156543.03392 * math.cos(math.radians(43.985)) / n  # meters per pixel near the mountain
np.save('dem.npy', dem)
json.dump({'z': z, 'x0': x0, 'y0': y0, 'W': W, 'H': H, 'mpp': mpp}, open('dem_meta.json', 'w'))
sc, sr = px(43.9793848, -121.6885078)
print('grid', W, H, 'm/px %.2f' % mpp, 'elev range %.0f..%.0f' % (dem.min(), dem.max()), 'summit cell', round(sc), round(sr), 'elev there %.0f' % dem[int(sr), int(sc)])
