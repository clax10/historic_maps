"""Cut an image into a Deep Zoom (DZI) pyramid. usage: dzi.py src.jpg outdir name [maxside]"""
import sys, math, os
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
src, outdir, name = sys.argv[1], sys.argv[2], sys.argv[3]
maxside = int(sys.argv[4]) if len(sys.argv) > 4 else 12000
TS, OV, Q = 2046, 1, 80
im = Image.open(src).convert("RGB")
if max(im.size) > maxside:
    k = maxside / max(im.size)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
W, H = im.size
os.makedirs(outdir, exist_ok=True)
maxlvl = math.ceil(math.log2(max(W, H)))
files = folder = os.path.join(outdir, name + "_files")
n = 0
cur = im
for lvl in range(maxlvl, -1, -1):
    w, h = cur.size
    d = os.path.join(folder, str(lvl)); os.makedirs(d, exist_ok=True)
    for c in range(math.ceil(w / TS)):
        for r in range(math.ceil(h / TS)):
            x0 = max(0, c * TS - OV); y0 = max(0, r * TS - OV)
            x1 = min(w, (c + 1) * TS + OV); y1 = min(h, (r + 1) * TS + OV)
            cur.crop((x0, y0, x1, y1)).save(os.path.join(d, f"{c}_{r}.jpg"), quality=Q, optimize=True)
            n += 1
    if lvl:
        cur = cur.resize((max(1, math.ceil(w / 2)), max(1, math.ceil(h / 2))), Image.LANCZOS)
with open(os.path.join(outdir, name + ".dzi"), "w") as f:
    f.write(f'<?xml version="1.0" encoding="UTF-8"?><Image xmlns="http://schemas.microsoft.com/deepzoom/2008" Format="jpg" Overlap="{OV}" TileSize="{TS}"><Size Width="{W}" Height="{H}"/></Image>')
# small preview for the strip and for locating features
pv = im.copy(); pv.thumbnail((1400, 1400)); pv.save(os.path.join(outdir, name + "_preview.jpg"), quality=78)
print(name, W, H, "tiles", n)
