# Eight relief maps, the seabed comb repair, the root trial and a year on seed 86011, saved as year/sheet.png.
# python year/plate.py      tables are checked against the raw maps before anything is saved
import csv
import sys
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE.parent.parent/'16-lakes/study'))
import plates as P                   # the same light, type and margins as the earlier sheets
NX, NY, M, G, INK, SOFT = P.NX, P.NY, P.MARGIN, P.GUTTER, P.INK, P.SOFT

MX, MY, GAP = 400, 250, 16           # monthly maps, one pixel per cell
INNER = 12*MX+11*GAP
HEAD, BAND, NAME, FOOT = 250, 110, 64, 86
K = 10                               # pixels per cell in the seabed crops
SIDE = M+INNER-2*71*K-G              # left edge of the right-hand column
OCEAN = '#b4bbc1'
MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()
RELIEF = [[('before-86011', 'Seed 86011'), ('before-86037', 'Seed 86037'), ('before-86040', 'Seed 86040'), ('real-85', 'Real ground, 21.84°S')],
          [('before-86009', 'Seed 86009'), ('before-86010', 'Seed 86010'), ('before-86019', 'Seed 86019'), ('real-10', 'Real ground, 20.51°N')]]
# column in monthly.csv, name, what is drawn, what is printed, number style, unit, colours
FIELDS = [('temperature', 'Temperature', '°C', 'land mean', '.1f', '°C', P.CHANGE),
          ('rain', 'Liquid rain', 'mm a month', 'land mean', ',.0f', ' mm', ['#f6f2e4', '#9fd0c9', '#3b93a8', '#0b4a6b']),
          ('snow', 'Snow on the ground', 'mm of water', 'land mean', ',.0f', ' mm', ['#f5f2f7', '#b9a6d3', '#7a57a8', '#3a1a66']),
          ('max_flow', 'Monthly river flow', 'm³/s, log scale', 'largest on the map', ',.0f', ' m³/s', ['#f3f0e8', '#a9c6e6', '#3673b8', '#0a2350']),
          ('growing_pct', 'Growing fraction', '% of land suitable for growth', 'land mean', '.0f', '%', ['#f6efda', '#b9d38a', '#5a9e4b', '#155228'])]
NOTES = [['North is up. Relief maps are 483 × 302 km in 604 m cells, one pixel per cell.', *P.LIGHT,
          'The six seeds are shown before the root trial and before the seabed fix.'],
         ['The seabed crops use the full light below 0 m, without the softening.',
          'Monthly maps cover the same 483 × 302 km in 1.2 km cells. Colours past a scale end are clipped.',
          'The root trial left all three western Mexico seeds unchanged.',
          'Credit NOAA ETOPO 2022, NASA POWER.']]

def table(name):
    with open(HERE/name, encoding='utf-8', newline='') as f: return list(csv.DictReader(f))

def read(name): return P.valid(np.fromfile(HERE/f'raw/{name}.h', '<f4').reshape(NY, NX), name)

def mean(h):  # mean land height on 1.8 km blocks, as in compare.py
    z = h[:498, :798].reshape(166, 3, 266, 3).mean((1, 3))
    return z[z > 0].mean()

def scales(year):  # (position of each value from 0 to 1, ticks) per field, one scale for all twelve months
    def linear(a, lo, hi, both):
        t = np.linspace(lo, hi, 5); s = [P.num(v, ',.6g') for v in t]
        if both: s[0] = '≤ '+s[0]
        return (a-lo)/(hi-lo), [*s[:-1], '≥ '+s[-1]]
    top = lambda a: P.nice(np.nanpercentile(a, 98))
    t, p, s, q, g = year.transpose(1, 0, 2, 3)
    lim = top(np.abs(t))
    return [linear(t, -lim, lim, True), linear(p, 0, top(p), False), linear(s, 0, top(s), False),
            (np.log10(np.maximum(q, 1))/3, ['≤ 1', '10', '100', '≥ 1,000']), (g, ['0', '25', '50', '75', '100'])]

def paint(t, colours):
    a = P.tint(np.clip(np.nan_to_num(t), 0, 1), colours)
    a[np.isnan(t)] = [int(OCEAN[i:i+2], 16) for i in (1, 3, 5)]
    return a

def draw():
    growth = {r['seed']: r for r in table('growth.csv')}
    monthly = table('monthly.csv')
    year = np.fromfile(HERE/'raw/comb-86011.year', '<f4').reshape(12, 5, MY, MX).astype(float)
    assert [int(r['month']) for r in monthly] == list(range(1, 13)), 'monthly.csv must run from January to December'
    for m, r in enumerate(monthly):
        for i, f in enumerate(FIELDS):
            v = (np.nanmax if i == 3 else np.nanmean)(year[m, i])*(100 if i == 4 else 1)
            assert abs(v-float(r[f[0]])) < .05, f'monthly.csv {f[0]} in month {m+1} is {r[f[0]]}, map gives {v:.2f}'

    top, block, title, strip = HEAD+BAND, 2*(NAME+NY+FOOT)+50, 170, 436
    y2 = top+block; y3 = y2+title; end = y3+5*strip
    im = Image.new('RGB', (INNER+2*M, end+300), 'white'); d = ImageDraw.Draw(im)
    def text(x, y, s, *a, **k):
        assert not set(s) & set(':;'), f'no colons or semicolons in visible prose, found in {s}'
        P.write(d, x, y, s, *a, **k)
    def rule(y, x=M): d.line((x, y, M+INNER-1, y), INK, 3)

    text(M, 130, 'Margins and seasons', 100, INNER, bold=True)
    text(M, 202, 'Invented coasts beside real ground, a seabed repair, and twelve months on one land', 48, INNER, SOFT)

    d.line((M, HEAD, M+4*NX+3*G-1, HEAD), INK, 3); rule(HEAD, SIDE)
    text(M, HEAD+80, 'Central Andes and western Mexico, unpainted relief', 64, 4*NX, bold=True)
    for j, (row, margin) in enumerate(zip(RELIEF, ('Central Andes', 'Western Mexico'))):
        for i, (key, name) in enumerate(row):
            x, y, h = M+i*(NX+G), top+j*(NAME+NY+FOOT)+NAME, read(key)
            v = mean(h)
            if key.startswith('before'):
                r = growth[key[7:]]
                assert r['margin'] == margin and abs(v-float(r['before'])) < .05, f'{key}.h does not match growth.csv, mean {v:.2f}'
            text(x, y-18, name, 46, 500, bold=True)
            text(x+NX, y-18, margin, 38, 290, SOFT, anchor='rs')
            P.put(im, P.shade(h), x, y)
            text(x, y+NY+50, f'{P.num(v)} m mean land height', 40, NX, SOFT)

    wide = M+INNER-SIDE
    text(SIDE, HEAD+80, 'Seabed comb repair, seed 84004', 64, wide, bold=True)
    for i, (key, name) in enumerate((('before-84004', 'Before'), ('comb-84004', 'After the fix'))):
        x, h = SIDE+i*(71*K+G), read(key)
        text(x, top+NAME-18, name, 46, 71*K, bold=True)
        # lifting the whole map above 0 m leaves slopes alone and turns off the softening
        P.put(im, P.big(P.shade(h-h.min()+1)[30:111, 270:341], K), x, top+NAME)
    y = top+NAME+81*K
    d.rectangle((SIDE, y+30, SIDE+round(1e4/P.D*K)-1, y+40), INK)
    text(SIDE+round(1e4/P.D*K)+24, y+50, '10 km. The same 43 × 49 km of seabed in both', 40, wide-200, SOFT)

    y += 126
    text(SIDE, y, 'Central Andes root trial, rejected', 52, wide, bold=True)
    cols = [0, 330, 730, 1110]
    for c, s in zip(cols, ('Seed', 'Mean before', 'Mean with root', 'Sea with root')): text(SIDE+c, y+54, s, 36, 340, SOFT)
    for n, seed in enumerate(('86011', '86037', '86040')):
        r = growth[seed]; lost = r['trial'] == 'no ocean'
        assert lost == (seed == '86040') == (r['passed'] == 'False'), f'growth.csv verdict changed for {seed}'
        cells = seed, P.num(float(r['before']))+' m', '–' if lost else P.num(float(r['trial']))+' m', 'Ocean lost' if lost else P.num(float(r['sea_pct']), '.1f')+'%'
        for c, s in zip(cols, cells): text(SIDE+c, y+106+n*50, s, 42, 340, bold=lost)
    text(SIDE, y+262, 'One seed lost its ocean, so the root was not adopted.', 40, wide, SOFT)

    rule(y2)
    text(M, y2+84, 'A year on seed 86011, Western Norway climate, after the seabed fix', 72, INNER, bold=True)
    text(M, y2+142, 'Each row keeps one colour scale from January to December', 42, INNER-400, SOFT)
    d.rectangle((M+INNER-210, y2+108, M+INNER-150, y2+144), OCEAN)
    text(M+INNER, y2+142, 'Ocean', 40, 140, SOFT, anchor='rs')
    for i, ((col, name, unit, below, style, mark, colours), (t, ticks)) in enumerate(zip(FIELDS, scales(year))):
        y = y3+i*strip
        text(M, y+62, name, 54, 800, bold=True)
        text(M+2*(MX+GAP), y+62, f'{unit}. Under each map, {below}', 40, 1500, SOFT)
        long = 4*MX+3*GAP; x0 = M+INNER-long
        P.put(im, np.tile(P.tint(np.linspace(0, 1, long), colours), (30, 1, 1)), x0, y+8)
        d.rectangle((x0, y+8, x0+long-1, y+37), outline=SOFT)
        for n, s in enumerate(ticks):
            x = x0+round(n*(long-1)/(len(ticks)-1))
            d.line((x, y+38, x, y+46), SOFT, 2)
            text(x, y+78, s, 36, 300, anchor='ls' if n == 0 else 'rs' if n == len(ticks)-1 else 'ms')
        for m, r in enumerate(monthly):
            x = M+m*(MX+GAP)
            P.put(im, paint(t[m], colours), x, y+96)
            text(x, y+96+MY+44, MONTHS[m], 40, 100, SOFT)
            text(x+MX, y+96+MY+44, P.num(float(r[col]), style)+mark, 42, 290, bold=True, anchor='rs')

    rule(end)
    for n, (size, s) in enumerate(((P.D, 'relief maps'), (P.D*NX/MX, 'monthly maps'))):
        d.rectangle((M, end+56+n*100, M+round(1e5/size)-1, end+66+n*100), INK)
        text(M, end+104+n*100, f'100 km, {s}', 38, 500)
    for c, notes in enumerate(NOTES):
        for n, s in enumerate(notes): text(M+620+c*2200, end+72+n*52, s, 40, 2100, SOFT)
    im.save(HERE/'sheet.png', dpi=(300, 300)); print(HERE/'sheet.png', im.size)

if __name__ == '__main__':
    P.check()
    assert tuple(paint(np.array([[np.nan, .5]]), P.CHANGE)[0, 0]) == (180, 187, 193), 'missing cells must be ocean grey'
    draw()
