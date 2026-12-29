# Real regions and grown lands, one frame size, one drawing, heights only. compare.py <tiles> <lands> <out>
import sys, os, json, math, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from frames import R, Z, W as SW, H as SH
from PIL import Image, ImageDraw
T, L, O = sys.argv[1:4]; NX, NY, D = 800, 500, SW/800
cache = {}
def tile(x, y):
    if (x, y) not in cache:
        p = f'{T}/{Z}-{x}-{y}.png'; a = np.asarray(Image.open(p).convert('RGB')).astype(float); cache[x, y] = a[..., 0]*256 + a[..., 1] + a[..., 2]/256 - 32768
    return cache[x, y]
def real(la, lo):
    out = np.zeros((NY*2, NX*2)); y = (np.arange(NY*2)+.5)/(NY*2)*SH - SH/2; x = (np.arange(NX*2)+.5)/(NX*2)*SW - SW/2
    lat = la - y/111320; X, LA = np.meshgrid(x, lat); lon = lo + X/111320/math.cos(math.radians(la))
    px = (lon+180)/360*2**Z*256; py = (1-np.arcsinh(np.tan(np.radians(LA)))/math.pi)/2*2**Z*256; ix, iy = px.astype(int), py.astype(int)
    for k in {(a, b) for a, b in zip((ix//256).ravel()[::7], (iy//256).ravel()[::7])} | {(a, b) for a in np.unique(ix//256) for b in np.unique(iy//256)}:
        m = (ix//256 == k[0]) & (iy//256 == k[1])
        if m.any(): out[m] = tile(*k)[iy[m] % 256, ix[m] % 256]
    return out.reshape(NY, 2, NX, 2).mean((1, 3))
def grown(d):
    return np.fromfile(f'{L}/{d}/h.f32', '<f4').reshape(1500, 2400).astype(float).reshape(NY, 3, NX, 3).mean((1, 3))
RAMP = [(-6000, (70,110,150)), (-2000, (95,145,180)), (-200, (130,180,205)), (-1, (185,215,225)), (0, (120,160,110)), (150, (165,190,130)), (400, (215,215,160)), (900, (215,190,135)), (1700, (185,150,115)), (2700, (175,160,155)), (3800, (245,245,248)), (9000, (255,255,255))]
def draw(h):
    e = [a for a, _ in RAMP]; c = np.stack([np.interp(h, e, [q[k] for _, q in RAMP]) for k in range(3)], -1)
    gy, gx = np.gradient(h, D); gx, gy = gx*7, gy*7; m = 1/np.sqrt(gx*gx+gy*gy+1); s = (.55*(gx+gy)*.707*1 + .77)*m; s = np.where(h > 0, s/.77, 1 + (s/.77-1)*.35)
    return np.clip(c*np.clip(s, .3, 1.35)[..., None], 0, 255).astype('uint8')
F = {**{k: real(*c) for k, c in R.items()}, **{'MINE '+d: grown(d) for d in ('past-or-11','past-nz-12','past-ws-13','past-nz-14','past-or-15')}}
if __name__ == '__main__':
    np.savez_compressed(f'{O}/frames.npz', **{k.replace(' ', '_'): v.astype('f4') for k, v in F.items()})
    ks = list(F)
    for n, part in (('a', ks[:6]), ('b', ks[6:12]), ('c', ks[12:])):
        im = Image.new('RGB', (1620, 1530), 'white')
        for i, k in enumerate(part):
            im.paste(Image.fromarray(draw(F[k])), ((i % 2)*810, i//2*510)); ImageDraw.Draw(im).text(((i % 2)*810+8, i//2*510+6), k, fill='black', stroke_width=2, stroke_fill='white')
        im.save(f'{O}/cmp1-{n}.png')
