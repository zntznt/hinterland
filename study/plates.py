# Unpainted comparison sheets, from study/raw/*.h to study/*.png.
# python study/plates.py [finished] [rock] [shore] [lake]    no names = all four; missing maps are named and left out
import sys
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
RAW = HERE/'raw'
REAL = HERE.parent.parent/'wheel-1206e17/output/frames.npz'
NX, NY, D = 800, 500, 604            # every map: cells across, cells down, metres per cell
MARGIN, GUTTER, HEAD = 90, 40, 230
INK, SOFT, MARK = '#181818', '#5c5c5c', '#e0301e'
CHANGE = ['#0e3d7e', '#338ced', '#efefef', '#ec4647', '#7d1213']  # lower, zero, higher
SIDE = .55/.77                       # wheel-1206e17/draw.py light: upper left, 54 degrees high, slopes x7
LIGHT = ['One light from the upper left, 54° high, slopes steepened 7×, one fixed tone scale.',
         'Shading is softened below 0 m. Heights are unpainted.']
CREDIT = 'Real terrain data: Mapzen / AWS Terrain Tiles.'

def shade(h):
    gy, gx = np.gradient(h, D); gx, gy = gx*7, gy*7
    q = (1 + SIDE*(gx+gy)*np.sqrt(.5))/np.sqrt(gx*gx+gy*gy+1)
    q = np.where(h > 0, q, 1+(q-1)*.35)
    t = (q+SIDE)/(np.hypot(1, SIDE)+SIDE)  # fixed over every value this light can give
    return np.rint(15+235*np.clip(t, 0, 1)**1.6).astype('uint8')

def big(a, k): return a.repeat(k, 0).repeat(k, 1)  # square cells, no smoothing

def shoreline(h, k):  # enlarged relief with a one-pixel line between cells above 0 m and the rest
    land = big(h > 0, k); edge = np.zeros_like(land)
    edge[:, 1:] |= land[:, 1:] != land[:, :-1]
    edge[1:] |= land[1:] != land[:-1]
    a = np.repeat(big(shade(h), k)[..., None], 3, -1)
    a[edge] = [int(MARK[i:i+2], 16) for i in (1, 3, 5)]
    return a

def tint(t, stops):
    c = np.array([[int(s[i:i+2], 16) for i in (1, 3, 5)] for s in stops])
    return np.stack([np.interp(t, np.linspace(0, 1, len(c)), c[:, k]) for k in range(3)], -1).round().astype('uint8')

def nice(v):  # round number at or above v
    if v <= 0: return 1.
    p = 10.**np.floor(np.log10(v))
    return float(next((m*p for m in (1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8) if m*p >= v), 10*p))

def num(v, f=',.0f'): return format(v, f).replace('-', '−')

def font(size, bold=False):
    try: return ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', size, index=int(bold))
    except OSError: return ImageFont.load_default(size)

def write(d, x, y, s, size, width, fill=INK, bold=False, anchor='ls'):
    while d.textlength(s, font(size, bold)) > width: size -= 1
    d.text((x, y), s, fill, font(size, bold), anchor=anchor)  # y is the baseline

def put(im, a, x, y): im.paste(Image.fromarray(a).convert('RGB'), (x, y))

def valid(a, name):
    assert a.shape == (NY, NX), f'{name}: shape {a.shape}, need {(NY, NX)}'
    assert np.isfinite(a).all(), f'{name}: heights missing'
    return a.astype(float)

def load(key):
    p = RAW/f'{key}.h'
    if not p.exists(): print('missing', p); return None
    a = np.fromfile(p, '<f4')
    assert a.size == NX*NY, f'{p}: {a.size} values, need {NX*NY}'
    return valid(a.reshape(NY, NX), p)

def real(key):
    with np.load(REAL) as f: return valid(f[key], key)

def sheet(title, sub, rows, notes, k=1, km=100, room=None, z=1):
    # rows of (picture, name, detail), all pictures one size; k pixels per cell; room = width left for the notes
    # z = whole-number text scale, for sheets wide enough to be viewed reduced
    H, W = rows[0][0][0].shape[:2]; tall = H+130*z
    cols = max(map(len, rows)); inner = max(cols*W+(cols-1)*GUTTER, 2*NX+GUTTER)
    im = Image.new('RGB', (inner+2*MARGIN, HEAD*z+tall*len(rows)+max(90+42*len(notes), 230)*z), 'white')
    d = ImageDraw.Draw(im)
    write(d, MARGIN, 118*z, title, 64*z, inner, bold=True)
    write(d, MARGIN, 172*z, sub, 34*z, inner, SOFT)
    y = HEAD*z
    for row in rows:
        for i, (a, name, detail) in enumerate(row):
            x = MARGIN+i*(W+GUTTER); put(im, a, x, y)
            write(d, x, y+H+42*z, name, 32*z, W, bold=True)
            write(d, x, y+H+80*z, detail, 27*z, W, SOFT)
        y += tall
    d.line((MARGIN, y, MARGIN+inner-1, y), INK, 3*z)
    d.rectangle((MARGIN, y+48*z, MARGIN+round(km*1e3/D*k)-1, y+56*z-1), INK)
    write(d, MARGIN, y+92*z, f'{km} km', 27*z, 300*z)
    for i, s in enumerate(notes): write(d, MARGIN+340*z, y+(58+42*i)*z, s, 27*z, (room or inner)-340*z, SOFT)
    return im, d, y

def save(im, name): im.save(HERE/name, dpi=(300, 300)); print(HERE/name, im.size)

def finished():
    places = {'oregon': ('Oregon', '44.4°N, 121.8°W', 'cool coast with wet winters'),
              'south-island': ('South Island', '44.0°S, 170.4°E', 'wet windy coast'),
              'caucasus-georgia': ('Caucasus, Georgia', '42.2°N, 43.6°E', 'monsoon coast')}
    rows = []
    for seed, key in ((11, 'oregon'), (12, 'south-island'), (13, 'caucasus-georgia'), (14, 'south-island'), (15, 'oregon')):
        h = load(seed)
        if h is None: continue
        name, where, setting = places[key]
        rows.append([(shade(h), f'Ours, seed {seed}', f'Finished land, {setting} setting'),
                     (shade(real(key)), name, f'Real terrain, {where}'+(' (geographic comparison)' if seed == 13 else ''))])
    if not rows: return print('finished.png skipped')
    im, *_ = sheet('Finished lands beside real regions', 'Ours on the left, real ground on the right, same light and same scale', rows, [
        'North is up. Every panel is 483 × 302 km, one pixel per 604 m cell.', *LIGHT,
        'Real places are visual references, not targets. Seeds 11 and 15 share one, as do 12 and 14.', CREDIT])
    save(im, 'finished.png')

def rock():
    a, b = load('13'), load('13-equal')
    if a is None or b is None: return print('rock.png skipped, it needs both maps')
    g = b-a; size = np.abs(g)
    lim = nice(np.percentile(size, 99) or size.max())
    im, d, y = sheet('What varied rock does to seed 13', 'The same land grown twice: with its own rocks, and with one resistance for all bedrock', [[
        (shade(a), 'Varied rock', 'Seed 13, finished height'),
        (shade(b), 'Equal rock', 'Seed 13, finished height. Loose sediment keeps its own resistance.'),
        (tint((g/lim+1)/2, CHANGE), 'Difference in height, equal minus varied',
         f'From {num(g.min(), "+,.0f")} to {num(g.max(), "+,.0f")} m. {100*(size > lim).mean():.1f}% of cells exceed the colour scale.')]], [
        'North is up. Every panel is 483 × 302 km, one pixel per 604 m cell.', *LIGHT,
        'Equal rock uses the mean erodibility of the varied run, weighted by land area and time.'], room=2*NX+GUTTER)
    x = MARGIN+2*(NX+GUTTER)
    write(d, x, y+58, 'Difference in height (m)', 27, NX, bold=True)
    put(im, np.tile(tint(np.linspace(0, 1, NX), CHANGE), (28, 1, 1)), x, y+78)
    d.rectangle((x, y+78, x+NX-1, y+105), outline=SOFT)
    labels = ['≤ '+num(-lim, ',.6g'), num(-lim/2, ',.6g'), '0', num(lim/2, '+,.6g'), '≥ '+num(lim, '+,.6g')]
    for i, s in enumerate(labels):
        p = x+round(i*(NX-1)/4)
        d.line((p, y+106, p, y+114), SOFT, 2)
        write(d, p, y+142, s, 27, 300, anchor='ls' if i == 0 else 'rs' if i == 4 else 'ms')
    write(d, x, y+184, 'Blue is lower with equal rock, red is higher', 27, NX, SOFT)
    save(im, 'rock.png')

def shore():
    K, cut = 3, np.s_[100*3:400*3, 620*3:800*3]
    one = 'This correction alone'
    panels = []
    for key, name, detail in (('before', 'Before', 'No corrections'), ('rim', 'Normal rim', one),
                              ('forward', 'Forward only', one), ('limit', 'Marine limit', one), ('sills', 'Moving sills', one),
                              ('wet-only', 'Projected wet only', 'Diagnostic decoupling'),
                              ('wet', 'Sills + projected wet', 'These two corrections together'), ('after', 'After', 'All five corrections')):
        h = load('shore-'+key)
        if h is not None: panels.append((shoreline(h, K)[cut], name, detail))
    if not panels: return print('shore.png skipped')
    bight = np.s_[100*K:400*K, 490*K:670*K]  # same size, moved west onto the measured Canterbury Bight reach
    panels.append((shoreline(real('south-island'), K)[bight], 'Real Canterbury Bight', 'Shifted crop, reach rows 235 to 299'))
    im, *_ = sheet('Eastern shore of seed 311', 'The same strip of coast under each correction, beside a real coast',
                   [panels[i:i+3] for i in range(0, len(panels), 3)], [
        'North is up. Every panel is 109 × 181 km, a 3 × 3 pixel square per 604 m cell, no smoothing.',
        'Seed 311: columns 620 to 799, rows 100 to 399, reach measured over rows 180 to 280.',
        'The right side of the seed 311 panels is the edge of the map.',
        'Projected wet only is a diagnostic. The solver itself allows projected wet only with moving sills.',
        'Real South Island: columns 490 to 669, rows 100 to 399, reach measured over rows 235 to 299.',
        'The red line is the 0 m shoreline, traced along cell edges. It also rings inland ground below 0 m.', *LIGHT,
        'The real coast is a visual reference, not a target. '+CREDIT], K, 50)
    save(im, 'shore.png')

def lake():
    K, rows = 8, []
    for seed, x, y in ((311, 180, 410), (548, 525, 450), (548, 724, 115)):
        row, cut = [], np.s_[y-50:y+50, x-50:x+50]
        for key, name in (('path', 'Routed'), ('level', 'Deepest first'), ('mixed', 'Mixed'),
                          ('shared', 'Shared capacity'), ('storage', 'Brune storage'), ('sections', 'Cross sections')):
            h = load(f'lake-{seed}-{key}')
            if h is not None: row.append((big(shade(h)[cut], K), name, f'Seed {seed}, column {x}, row {y}'))
        if row: rows.append(row)
    if not rows: return print('lake.png skipped')
    im, *_ = sheet('Lake ground by sediment placement and trapping rule',
                   'Parent terrain only, before the regional pass. The same place across each row, enlarged.', rows, [
        'North is up. Every panel is 60 × 60 km around the named cell, an 8 × 8 pixel square per 604 m cell, no smoothing of the squares.',
        'The parent grid has 1,500 m cells, resampled here to 604 m. The bottom of the column 525 panels is the edge of the map.',
        'Routed: trapped sediment stays on the path that carried it. Deepest first: it fills the lowest lake floor first, as a control.',
        'Mixed: half stays on the path, half spreads over the connected pool in proportion to remaining depth.',
        'Shared capacity: as Mixed, but each pool has one shared limit on what it can trap.',
        'Brune storage: as Shared capacity, with trapping set by the pool’s remaining storage and outflow.',
        'Cross sections: as Mixed, but the path half spreads across cells equally far from the pool’s outlet.',
        *LIGHT], K, 20, z=2)
    save(im, 'lake.png')

def check():
    ramp = np.tile(np.arange(5)*60.+1, (5, 1))
    assert shade(ramp)[2, 2] > shade(ramp*0+1)[2, 2] > shade(ramp[:, ::-1])[2, 2], 'light must come from the left'
    assert shade(ramp.T)[2, 2] > shade(ramp.T[::-1])[2, 2], 'light must come from the north'
    assert tuple(tint(.5, CHANGE)) == (239, 239, 239), 'zero difference must be neutral'
    red = (shoreline(ramp-100, 3) == (224, 48, 30)).all(-1)  # cells 0 and 1 are below 0 m
    assert red[:, 6].all() and red.sum() == 15, 'shoreline must sit on the cell edge'

if __name__ == '__main__':
    check()
    sheets = {'finished': finished, 'rock': rock, 'shore': shore, 'lake': lake}
    for name in sys.argv[1:] or sheets: sheets[name]()
