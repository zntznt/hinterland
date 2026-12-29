# Looks for things that make no sense on finished lands. python3 -I sense.py <land folder>...
# "never" lines are contradictions; "rare" lines are beyond what the Earth is known to do (general knowledge, for a second look).
import sys, json, os, numpy as np
def inner(a): # edges between two cells are blended when drawn: look only 600 m inside
    for _ in range(3): a = a & np.roll(a, 1, 0) & np.roll(a, -1, 0) & np.roll(a, 1, 1) & np.roll(a, -1, 1)
    return a
KM2 = 483 * 302 / (2400 * 1500)
for D in sys.argv[1:]:
    m = json.load(open(D + '/meta.json')); W, H = m['W'], m['H']; g = {f[:-4]: np.nan_to_num(np.fromfile(f'{D}/{f}', '<f4')).reshape(H, W) for f in os.listdir(D) if f.endswith('.f32')}
    G = lambda k: g[k]; land = (G('sea') < .5); lake = G('lake') > .5; dry = land & ~lake; steep = G('steep') > 15; out = []
    def say(kind, what, mask, of=None, over=.001):
        mask = inner(mask); s = mask.sum() / max(1, (of if of is not None else dry).sum())
        if s > over: out.append((s, f'  {kind}: {what}: {100 * s:.1f}% ({mask.sum() * KM2:,.0f} km2)'))
    aridity = G('rain') / np.maximum(1, G('thirst')); marsh = (G('marsh') > .5) & dry; salt = (G('brine') > .5) & land
    say('never', 'marsh on ground steeper than 5 degrees', marsh & (G('steep') > 5), marsh, .02)
    say('never', 'marsh in desert (rain under a fifth of thirst) with no river within 3 km', marsh & (aridity < .2) & (G('reach') > 1), marsh, .02)
    say('never', 'salt pans where rain beats thirst', salt & (aridity > 1), salt, .02)
    say('never', 'forest where rain is under a fifth of thirst', dry & (G('tree') > .5) & (aridity < .2))
    say('never', 'trees where the warm season is below 6 C', dry & (G('tree') > .3) & (G('warm') < 6))
    say('never', 'timber growing without trees', dry & (G('wood') > .5) & (G('tree') < .05))
    say('never', 'wheat above 1 t/ha where the warm season is below 9 C', dry & (G('wheat') > 1) & (G('warm') < 9))
    say('never', 'wheat above 1 t/ha on slopes over 15 degrees', dry & (G('wheat') > 1) & steep)
    say('never', 'wheat above 1 t/ha in marsh', marsh & (G('wheat') > 1), marsh, .02)
    say('never', 'trees or wheat on lasting snow', dry & (G('firn') > 0) & ((G('tree') > .3) | (G('wheat') > 1)))
    say('never', 'coal deeper than the ground was searched', land & (G('coal') > 0) & (G('coalDeep') > 1775))
    say('rare', 'more than 40 Mt of coal under a km2', land & (G('coal') > 40)); say('rare', 'rain over 6 m a year', dry & (G('rain') > 6000), over=.01); say('rare', 'higher than 6,000 m', dry & (G('h') > 6000)); say('rare', 'more than 3 km of young gravel and mud', dry & (G('loose') > 3000)); say('rare', 'deep lakes, over 700 m', lake & (G('lake') > 700))
    dx, dy = np.abs(np.diff(G('rain'), axis=1)), np.abs(np.diff(G('rain'), axis=0)); j = max(dx.max(), dy.max()); (j > 400) and out.append((.5, f'  rare: rain jumps {j:.0f} mm between neighbours 200 m apart'))
    t = np.abs(np.diff(G('h'), axis=0)).max(); out.append((0, f'  steepest step between neighbours {t:.0f} m in 200 m')) if t > 400 else 0
    # rivers: growing, and ending somewhere (that they run downhill is counted in grow.mjs, on the exact heights)
    at = lambda k, p: g[k][min(H - 1, max(0, int(p[1] / 302e3 * H))), min(W - 1, max(0, int(p[0] / 483e3 * W)))]; tot = shrink = stop = big = 0; ends = {}
    pts = {(q[0], q[1]) for r in m['rivers'] for q in r[:-1]}
    for r in m['rivers']:
        tot += len(r); shrink += sum(r[k + 1][2] < .69 * r[k][2] for k in range(len(r) - 1))
        e = r[-1]; edge = min(e[0], e[1], 483e3 - e[0], 302e3 - e[1]) < 2500
        if e[2] > 42: big += 1; bad = not (edge or any(at(k, (e[0] + a, e[1] + b)) > .2 for k in ('sea', 'lake', 'brine', 'marsh') for a in (-600, 0, 600) for b in (-600, 0, 600)) or (e[0], e[1]) in pts); stop += bad; bad and print('  ends dry at', e)
    if shrink: out.append((.01, f'  rare: places where a river loses over half its water at once: {shrink}'))
    if stop: out.append((.01, f'  never: rivers over 20 m3/s that end on dry land: {stop} of {big}'))
    F = json.load(open(D + '/finds.json')); wet = [f for f in F if at('sea', (f['x'], f['y'])) > .5 or at('lake', (f['x'], f['y'])) > .5]; 
    if wet: out.append((.01, f'  never: finds under sea or lake: {len(wet)} of {len(F)}'))
    n = {}; [n.__setitem__(f['metal'], n.get(f['metal'], 0) + 1) for f in F if f['metal'] not in ('oil', 'gas')]; many = {k: v for k, v in n.items() if v > 150}; many and out.append((.02, f'  rare: finds of one metal, over 150 in an area like Greece: {many}'))
    print(os.path.basename(D), '-', m['setting']); print('\n'.join(t for _, t in sorted(out, key=lambda o: ('never' not in o[1], -o[0]))) or '  nothing')
