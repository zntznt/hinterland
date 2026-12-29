# How big the patches of different rock are, and how much their hardness shows in the slopes: real against grown. rocks.py <tiles> <rockdir> <lands>
import sys, os, csv, json, re, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import compare as C
from frames import R, Z
RD = sys.argv[4]; KEYS = ['loose', 'shale', 'sandstone', 'limestone', 'lava', 'schist', 'gneiss', 'granite', 'quartzite', 'other']
def kind(c, t, l, top, bot):
    l = l.lower(); big = ' '.join(re.findall(r'([a-z ]+?) \[(?:50|95)', l)) or l
    if top < 2.6 and bot < 6 and 'igneous' not in c: return 'loose'
    for k, w in (('granite', 'granit|granod|tonal|diorit|gabbro|plutonic|syenit|perido|dunite'), ('quartzite', 'quartzite|quartz aren'), ('gneiss', 'gneiss|migmat|amphibol|granul'), ('schist', 'schist|slate|phyll|metased|greenst'),
                 ('limestone', 'limest|dolom|carbonate|marble|chalk'), ('lava', 'basalt|andes|rhyol|dacit|volcan|tuff|basan|trachy|tephr'), ('sandstone', 'sandst|conglom|areni|greywacke|turbid'), ('shale', 'shale|mudst|marl|clayst|silt|flysch|clay|evap|gyps')):
        if re.search(w, big): return k
    return {'plutonic': 'granite', 'volcanic': 'lava', 'carbonate': 'limestone', 'metamorphic': 'schist', 'siliciclastic': 'sandstone'}.get(t, 'other')
code = {}
for r in csv.reader(open(f'{RD}/units.csv')):
    if len(r) >= 6:
        try: code[int(r[0])] = KEYS.index(kind(r[1], r[2], r[3], float(r[4] or 999), float(r[5] or 999)))
        except ValueError: pass
ids = np.array(sorted(code)); val = np.array([code[i] for i in ids]); tiles = {}
def tile(x, y):
    if (x, y) not in tiles:
        p = f'{RD}/{Z}-{x}-{y}.bil'; a = np.fromfile(p, '<i4').reshape(256, 256) if os.path.exists(p) else np.zeros((256, 256), int)
        j = np.clip(np.searchsorted(ids, a), 0, len(ids)-1); tiles[x, y] = np.where(ids[j] == a, val[j], -1), a
    return tiles[x, y]
def real(la, lo):
    x = (np.arange(800)+.5)/800*483e3-241.5e3; y = (np.arange(500)+.5)/500*302e3-151e3; X, LA = np.meshgrid(x, la-y/111320); lon = lo+X/111320/np.cos(np.radians(la))
    px = ((lon+180)/360*2**Z*256).astype(int); py = ((1-np.arcsinh(np.tan(np.radians(LA)))/np.pi)/2*2**Z*256).astype(int); out = np.full((500, 800), -1); unit = np.zeros((500, 800), int)
    for a in np.unique(px//256):
        for b in np.unique(py//256):
            m = (px//256 == a) & (py//256 == b); t = tile(a, b); out[m] = t[0][py[m] % 256, px[m] % 256]; unit[m] = t[1][py[m] % 256, px[m] % 256]
    return out, unit
def runs(k, ok): # mean length of ground of one rock, km, met along straight lines
    c = n = 0
    for a, o in ((k, ok), (k.T, ok.T)): n += o.sum(); c += ((a[:, 1:] != a[:, :-1]) & o[:, 1:] & o[:, :-1]).sum()
    return n/max(1, c)*.604
MINE = {'loose': 'loose', 'youngSand': 'sandstone', 'clay': 'shale', 'slate': 'schist', 'greenstone': 'schist'}
rows = {'REAL': [], 'MINE': []}; print(f"{'':17}{'patch km':>9}{'rocks':>7}  slope of each rock against the frame's own middle slope (share of land %)\n{'':33}"+''.join(f'{k:>12}' for k in KEYS[:-1]))
for name, h in C.F.items():
    if name.startswith('MINE'):
        d = name[5:]; m = json.load(open(f'{C.L}/{d}/meta.json')); a = np.fromfile(f'{C.L}/{d}/rock.f32', '<f4').reshape(1500, 2400)[1::3, 1::3].astype(int); lo = np.fromfile(f'{C.L}/{d}/loose.f32', '<f4').reshape(1500, 2400)[1::3, 1::3]
        t = np.array([KEYS.index(MINE.get(k, k)) for k in m['kinds']]); k = np.where(lo > 1, 0, t[np.clip(a, 0, len(t)-1)])
    else: k, _ = real(*R[name])
    ok = (h > 0) & (k >= 0) & (k < 9); gy, gx = np.gradient(h, C.D); s = np.hypot(gx, gy); mid = np.median(s[ok]); share = [np.mean(k[ok] == q) for q in range(9)]
    v = [np.median(s[ok & (k == q)])/mid if share[q] > .01 else np.nan for q in range(9)]; rows['MINE' if name[:4] == 'MINE' else 'REAL'].append([runs(k, ok), sum(q > .03 for q in share), *v])
    print(f'{name[:16]:17}{runs(k, ok):9.1f}{sum(q > .03 for q in share):7}'+'         '+''.join(f'{a:6.2f}({100*b:3.0f})' if a == a else f'{"":11}' for a, b in zip(v, share)))
import warnings; warnings.simplefilter('ignore')
for n, r in rows.items(): m = np.nanmedian(np.array(r), 0); print(f'{n+" middle":17}{m[0]:9.1f}{m[1]:7.0f}'+'         '+''.join(f'{a:6.2f}     ' for a in m[2:]))
