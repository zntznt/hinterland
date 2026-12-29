# How much shape there is at each size: ups and downs of land between two widths, metres, and against the widest. bands.py <frames.npz>
import sys, numpy as np
Z = np.load(sys.argv[1]); B = [(2.5, 5), (5, 10), (10, 20), (20, 40), (40, 80), (80, 160), (160, 480)]; G = {'REAL': [], 'MINE': []}
print(' '*17+''.join(f'{a:g}-{b:g} km'.rjust(12) for a, b in B))
fy, fx = np.meshgrid(np.fft.fftfreq(1000, .604), np.fft.rfftfreq(1600, .604), indexing='ij'); f = np.hypot(fx, fy)
for k in Z.files:
    h = Z[k].astype(float); land = h > 0; g = np.maximum(h, 0); m = np.block([[g, g[:, ::-1]], [g[::-1], g[::-1, ::-1]]]); F = np.fft.rfft2(m) # mirrored, so the edges make no false shape
    v = [np.fft.irfft2(F*((f <= 1/a) & (f > 1/b)), s=m.shape)[:500, :800][land].std() for a, b in B]; G['MINE' if k[:4] == 'MINE' else 'REAL'].append(v); print(f'{k[:16]:17}'+''.join(f'{q:12.0f}' for q in v))
for n, v in G.items(): v = np.array(v); print(f'{n+" middle":17}'+''.join(f'{q:12.0f}' for q in np.median(v, 0))); print(f'{"  share of widest":17}'+''.join(f'{q:12.2f}' for q in np.median(v/v[:, -1:], 0)))
