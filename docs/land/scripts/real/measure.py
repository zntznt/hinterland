# What makes a real region varied, in numbers, and the same for grown lands. measure.py <frames.npz>
import sys, numpy as np
D = 483e3/800
def win(a, k, f): # value of f over k x k squares
    ny, nx = a.shape[0]//k*k, a.shape[1]//k*k; return f(f(a[:ny, :nx].reshape(ny//k, k, nx//k, k), 3), 1)
def one(h):
    land = h > 0; k = 8; full = win(land.astype(float), k, np.mean) > .6 # squares of 4.8 km
    lo, hi, me = win(np.where(land, h, np.nan), k, np.nanmin), win(np.where(land, h, np.nan), k, np.nanmax), win(np.where(land, h, np.nan), k, np.nanmean)
    rel = hi-lo; kind = np.digitize(rel, [30, 100, 300, 600, 1000]); high = np.digitize(me, [200, 500, 1000, 2000]); share = [np.mean(kind[full] == q) for q in range(6)]
    c = kind*10+high; v = c[full]; _, n = np.unique(v, return_counts=True); p = n/n.sum(); kinds = np.exp(-(p*np.log(p)).sum()) # how many kinds of country, evenly counted
    B = 10; loc = []                                                                       # the same inside 48 km squares
    for y in range(0, c.shape[0]-B+1, B):
        for x in range(0, c.shape[1]-B+1, B):
            m = full[y:y+B, x:x+B]
            if m.sum() > 60: _, n = np.unique(c[y:y+B, x:x+B][m], return_counts=True); q = n/n.sum(); loc.append(np.exp(-(q*np.log(q)).sum()))
    a, b = full[:, 1:] & full[:, :-1], full[1:] & full[:-1]; change = np.r_[(kind[:, 1:] != kind[:, :-1])[a], (kind[1:] != kind[:-1])[b]].mean()
    # width of valleys: ground within 40 m of the lowest within 3 km, in country with over 600 m of relief
    gy, gx = np.gradient(h, D); s = np.hypot(gx, gy); steep = np.repeat(np.repeat(rel > 600, k, 0), k, 1); sm = s[:steep.shape[0], :steep.shape[1]][steep & land[:steep.shape[0], :steep.shape[1]]]
    floor = np.mean(sm < .03) if len(sm) > 500 else np.nan
    # bent or straight: does one direction rule the slopes across the whole frame, and inside a 48 km square
    def rule(gx, gy): w = np.hypot(gx, gy); t = np.arctan2(gy, gx); return np.hypot((w*np.cos(2*t)).sum(), (w*np.sin(2*t)).sum())/max(w.sum(), 1e-9)
    r = [rule(gx[y:y+80, x:x+80][land[y:y+80, x:x+80]], gy[y:y+80, x:x+80][land[y:y+80, x:x+80]]) for y in range(0, 480, 80) for x in range(0, 800, 80) if land[y:y+80, x:x+80].mean() > .7]
    return [100*land.mean(), h.max(), *[100*q for q in share], kinds, np.mean(loc), 100*change, 100*floor, np.mean(r)]
if __name__ == '__main__':
    Z = np.load(sys.argv[1]); names = ['land%', 'top m', '<30', '<100', '<300', '<600', '<1000', '>1000', 'kinds', 'in 48km', 'change%', 'floor%', 'oneway']
    print(' '*18+''.join(f'{n:>9}' for n in names)); G = {'REAL': [], 'MINE': []}
    for k in Z.files:
        with np.errstate(all='ignore'):
            import warnings; warnings.simplefilter('ignore'); v = one(Z[k].astype(float))
        G['MINE' if k.startswith('MINE') else 'REAL'].append(v); print(f'{k:18}'+''.join(f'{q:9.2f}' if abs(q) < 10 else f'{q:9.0f}' for q in v))
    for k, v in G.items(): print(f'{k+" middle":18}'+''.join(f'{q:9.2f}' if abs(q) < 10 else f'{q:9.0f}' for q in np.nanmedian(v, 0)))
