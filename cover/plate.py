# Thirty-six relief maps, five before and after pairs and six vegetation maps, saved as cover/sheet.png.
# python cover/plate.py      every printed count is recomputed from its map before anything is saved
import csv
import sys
import numpy as np
from pathlib import Path
from PIL import Image, ImageColor, ImageDraw
from scipy.ndimage import binary_erosion, maximum_filter

HERE = Path(__file__).resolve().parent
ATLAS = HERE.parent.parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(ATLAS/'16-lakes/study'))
import plates as P                   # the same light, type and margins as the earlier sheets
NX, NY, M, G, INK, SOFT = P.NX, P.NY, P.MARGIN, P.GUTTER, P.INK, P.SOFT

COLS, K, GAP = 6, 2, 100             # relief maps across, pixels per cell in the vegetation maps, space between those
INNER = COLS*NX+(COLS-1)*G           # three vegetation maps and two gaps come to the same width
HEAD, TILE, PAIR, VEG = 250, 590, 720, 1190
BLOCK = 15                           # 604 m cells along one side of a vegetation cell
SEEDS = [s+n for s in (83000, 84000, 85000) for n in range(1, 13)]
PAIRS = [(83011, 'most peaks before'), (85010, 'second most before'), (83007, 'third most before'),
         (84005, 'owner example'), (84010, 'owner example')]
WILD = [(84004, 'plainest relief'), (83001, ''), (85006, 'most mixed'), (84010, ''), (83007, 'most rugged'), (84005, '')]
OCEAN = '#b4bbc1'
KINDS = {'A': ('Tropical forest', '#0b4f35'), 'B': ('Temperate or mixed forest', '#62b04c'), 'C': ('Boreal forest', '#1f7f9c'),
         'D': ('Savanna or parkland', '#e8982a'), 'E': ('Shrub', '#9a4f2c'), 'F': ('Grass', '#ece35c'),
         'G': ('Tundra', '#9b6cc8'), 'H': ('Desert, barren or ice', '#f6e3d8')}
COUNTING = ['Counts are isolated peaks, not verified volcanoes.',
            'A peak is a land point, sampled every 1.8 km, at least as high as its eight neighbours',
            'and at least 300 m above every sample in a ring 5.4 to 7.2 km away.',
            'The outer 7 km of each map is not counted.',
            'Both maps of a pair use the same seed and the same count.',
            'The fix changes the sequence of eruptions, so a land can also gain peaks, as 84010 does.']
NOTES = [['North is up. Every map covers the same 483 × 302 km box.', *P.LIGHT,
          'Relief maps use one pixel per 604 m cell.',
          'Vegetation cells are 9 km squares, drawn without interpolation. The black line is the 0 m shoreline.'],
         ['Exploratory broad potential vegetation, without fire, people or animals.',
          'In a check on real coasts 52% of cells matched a reference map. Savanna and grassland were weak.',
          'Vegetation model BIOME4 by Jed Kaplan.',
          'Climate data from CRU TS 4.09, Climatic Research Unit, University of East Anglia, and Met Office.',
          'Climate data also from NASA POWER.']]

def table(path, key):
    with open(path, encoding='utf-8', newline='') as f: return {r[key].removeprefix('all-'): r for r in csv.DictReader(f)}

def peaks(h):  # the centre-sampled land count of peaks.py
    a = h[1:498:3, 1:798:3].astype('f4')
    y, x = np.mgrid[-4:5, -4:5]; r = x*x+y*y
    ok = (maximum_filter(a, 3) == a) & (a-maximum_filter(a, footprint=(r >= 9) & (r <= 16)) >= 300) & (a > 0)
    return int(ok[4:-4, 4:-4].sum())

def relief(folder, seed, want):
    h = P.valid(np.fromfile(folder/f'all-{seed}.h', '<f4').reshape(NY, NX), seed)
    assert peaks(h) == int(want), f'{folder} seed {seed} has {peaks(h)} peaks, the table says {want}'
    return h

def mixed(veg):  # percentage of edges between two filled cells that join unlike kinds
    edges = unlike = 0
    for a in (veg, veg.T):
        ok = (a[1:] != '') & (a[:-1] != '')
        edges += ok.sum(); unlike += (ok & (a[1:] != a[:-1])).sum()
    return 100*unlike/edges

def paint(veg, h):  # the grid starts at the north-west corner and leaves 5 cells bare on the south and east
    n = np.zeros(veg.shape, int)
    for i, k in enumerate(KINDS, 1): n[veg == k] = i
    a = np.full((NY, NX, 3), ImageColor.getrgb(OCEAN), 'uint8')
    rgb = np.array([ImageColor.getrgb(c) for c in (OCEAN, *(c for _, c in KINDS.values()))], 'uint8')
    a[:33*BLOCK, :53*BLOCK] = rgb[P.big(n, BLOCK)]
    a = P.big(a, K); land = P.big(h > 0, K)
    a[land & ~binary_erosion(land, iterations=2, border_value=1)] = ImageColor.getrgb(INK)
    return a

def draw():
    lands, old, wild = table(HERE/'terrain.csv', 'seed'), table(HERE/'old-peaks.csv', 'box'), table(HERE/'generated.csv', 'seed')
    places = table(HERE.parent/'climates/coasts.csv', 'key')
    assert sorted(map(int, lands)) == SEEDS, 'terrain.csv must hold the 36 seeds once each'
    top3 = sorted(old, key=lambda s: -int(old[s]['centreLocal']))[:3]
    assert top3 == [str(s) for s, _ in PAIRS[:3]], f'most old peaks are on {top3}'
    new = {s: relief(HERE/'raw', s, lands[str(s)]['land']) for s in SEEDS}

    top = HEAD+180; y2 = top+6*TILE+30; y3 = y2+190+2*PAIR+20; y4 = y3+190; y5 = y4+160; end = y5+2*VEG+10
    im = Image.new('RGB', (INNER+2*M, end+350), 'white'); d = ImageDraw.Draw(im)
    def text(x, y, s, size, width, *a, **k):
        assert not set(s) & set(':;'), f'no colons or semicolons in visible prose, found in {s}'
        P.write(d, x, y, s, size, width, *a, **k)
    def pair(x, y, a, b, size, small, width):  # bold words, then a softer remark on the same line
        text(x, y, a, size, width, bold=True)
        w = d.textlength(a, P.font(size, True))+24
        text(x+w, y, b, small, width-w, SOFT)
    def section(y, title, sub):
        d.line((M, y, M+INNER-1, y), INK, 3)
        text(M, y+84, title, 72, INNER, bold=True)
        text(M, y+144, sub, 42, INNER, SOFT)

    text(M, 130, 'Thirty-six lands and their wild cover', 100, INNER, bold=True)
    text(M, 202, 'Invented coasts under one light, five of them before and after the volcano spacing fix, six with potential vegetation', 48, INNER, SOFT)
    section(HEAD, 'Unpainted relief, all 36 seeds', 'After the spacing fix. The number on the right counts isolated peaks on land, which are not verified volcanoes.')
    for i, s in enumerate(SEEDS):
        x, y = M+i%COLS*(NX+G), top+i//COLS*TILE+64
        pair(x, y-18, f'Seed {s}', lands[str(s)]['margin'], 48, 34, NX-200)
        text(x+NX, y-18, lands[str(s)]['land']+' peaks', 40, 190, anchor='rs')
        P.put(im, P.shade(new[s]), x, y)

    section(y2, 'Before and after the volcano spacing fix', 'The three lands with the most isolated peaks before the fix, then two examples chosen by the owner')
    wide = 2*NX+G
    for i, (s, remark) in enumerate(PAIRS):
        x, y = M+i%3*(wide+G), y2+190+i//3*PAIR
        a, b = old[str(s)]['centreLocal'], lands[str(s)]['land']
        pair(x, y+52, f'Seed {s}', remark, 64, 42, wide-420)
        text(x+wide, y+52, P.num(int(b)-int(a), '+d')+' peaks', 48, 400, anchor='rs')
        d.line((x, y+74, x+wide-1, y+74), SOFT, 2)
        for n, (name, c, h) in enumerate((('Before', a, relief(ATLAS/'35-years/years/raw', s, a)), ('After', b, new[s]))):
            pair(x+n*(NX+G), y+126, name, c+' isolated peaks', 46, 40, NX)
            P.put(im, P.shade(h), x+n*(NX+G), y+146)
    x, y = M+2*(wide+G), y2+190+PAIR
    text(x, y+52, 'What is counted', 64, wide, bold=True)
    d.line((x, y+74, x+wide-1, y+74), SOFT, 2)
    for n, s in enumerate(COUNTING): text(x, y+180+n*68, s, 42, wide, INK if n == 0 else SOFT, bold=n == 0)

    section(y3, 'Potential vegetation on six lands', 'Exploratory and broad. Mixed is the percentage of edges between neighbouring vegetation cells that join unlike kinds.')
    for i, (name, c) in enumerate([*KINDS.values(), ('Water or missing', OCEAN)]):
        x, y = M+i%5*(INNER//5), y4+i//5*70
        d.rectangle((x, y, x+69, y+43), c, SOFT, 2)
        text(x+92, y+37, name, 44, INNER//5-120)
    wide = K*NX
    for i, (s, remark) in enumerate(WILD):
        x, y, r = M+i%3*(wide+GAP), y5+i//3*VEG, wild[str(s)]
        veg = np.load(HERE/f'raw/{s}.cover.npy')
        n = {k: int((veg == k).sum()) for k in KINDS}
        assert veg.shape == (33, 53) and sum(n.values()) == (veg != '').sum(), f'seed {s} has an unexpected grid or kind'
        assert all(n[k] == int(r[k]) for k in KINDS) and abs(mixed(veg)-float(r['mixed'])) < .001, f'seed {s} does not match generated.csv'
        pair(x, y+52, f'Seed {s}', places[r['key']]['name']+' climate'+(remark and ', '+remark), 64, 42, wide-420)
        text(x+wide, y+52, P.num(mixed(veg), '.1f')+'% mixed', 48, 400, anchor='rs')
        P.put(im, paint(veg, new[s]), x, y+76)
        most = sorted((k for k in KINDS if n[k]), key=lambda k: -n[k])[:3]
        text(x, y+76+K*NY+54, '   '.join(f'{100*n[k]/sum(n.values()):.1f}% {KINDS[k][0].lower()}' for k in most), 40, wide, SOFT)

    d.line((M, end, M+INNER-1, end), INK, 3)
    for n, (k, s) in enumerate(((1, 'relief maps'), (K, 'vegetation maps'))):
        d.rectangle((M, end+56+n*100, M+round(1e5/P.D*k)-1, end+66+n*100), INK)
        text(M, end+104+n*100, f'100 km, {s}', 38, 560)
    for c, notes in enumerate(NOTES):
        for n, s in enumerate(notes): text(M+620+c*2200, end+72+n*52, s, 40, 2100, SOFT)
    im.save(HERE/'sheet.png', dpi=(300, 300)); print(HERE/'sheet.png', im.size)

if __name__ == '__main__':
    P.check()
    assert 3*K*NX+2*GAP == INNER, 'vegetation maps must line up with the relief maps'
    v = np.full((33, 53), '', 'U1'); v[0, :2] = 'A', 'B'; v[1, 0] = 'A'
    t = paint(v, np.ones((NY, NX)))
    assert mixed(v) == 50 and [tuple(t[0, x]) for x in (29, 30, 60)] == [ImageColor.getrgb(c) for c in (KINDS['A'][1], KINDS['B'][1], OCEAN)], 'vegetation cells must be 30 pixel squares from the north-west corner'
    draw()
