# Thirty-six relief maps and three weather years on seed 83001, saved as years/sheet.png.
# python years/plate.py      example.csv is checked against the raw maps before anything is saved
import csv
import sys
import numpy as np
from pathlib import Path
from PIL import Image, ImageColor, ImageDraw
from scipy.ndimage import maximum_filter

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE.parent.parent/'16-lakes/study'))
import plates as P                   # the same light, type and margins as the earlier sheets
NX, NY, M, G, INK, SOFT = P.NX, P.NY, P.MARGIN, P.GUTTER, P.INK, P.SOFT

COLS, K, GAP = 6, 2, 100             # relief maps across, pixels per cell in the year maps, space between years
INNER = COLS*NX+(COLS-1)*G           # three year maps and two gaps come to the same width
HEAD, TILE, STRIP = 250, 590, 1190
SEEDS = [s+n for s in (83000, 84000, 85000) for n in range(1, 13)]
OCEAN = '#b4bbc1'
YEARS = [('normal', 'Normal', 53, ''), ('drought', 'Drought', 37, 'first of five dry years in a row'), ('wet', 'Wet', 67, '')]
CHANNELS = ['precipitation_mm', 'temperature_C', 'rain_mm', 'peak_pack_mm', 'max_mean_flow_m3s', 'growing_months']
STATS = [('temperature_C', '.1f', '°C', 'mean temperature'), ('rain_mm', ',.0f', ' mm', 'liquid rain'), ('peak_pack_mm', '.1f', ' mm', 'peak snow water')]
# column in example.csv, name, what is drawn, number style, unit, what is printed, scale values, scale labels, colours
FIELDS = [('precipitation_mm', 'Total precipitation', 'mm a year, uneven steps', ',.0f', ' mm', 'land mean',
           [0, 100, 250, 500, 1000, 2000], ['0', '100', '250', '500', '1,000', '≥ 2,000'], ['#f6f2e4', '#9fd0c9', '#3b93a8', '#0b4a6b']),
          ('growing_months', 'Months suitable for growth', 'number in the year', '.1f', ' months', 'land mean',
           [0, 3, 6, 9, 12], ['0', '3', '6', '9', '12'], ['#f6efda', '#b9d38a', '#5a9e4b', '#155228']),
          ('max_mean_flow_m3s', 'River flow', 'annual mean in m³/s, log scale', '.3g', ' m³/s', 'largest on the map',
           [.01, .1, 1, 10, 100], ['≤ 0.01', '0.1', '1', '10', '≥ 100'], ['#f3f0e8', '#a9c6e6', '#3673b8', '#0a2350'])]
NOTES = [['North is up. Every map covers 483 × 302 km in 604 m cells.', *P.LIGHT,
          'Rugged is the share of land blocks with at least 600 m of relief in 9 km.'],
         ['Year maps use 2 × 2 pixels per cell. Colours past a scale end are clipped.',
          'River lines are widened to 1.2 km so that they show.',
          'Climate data from CRU TS 4.09, Climatic Research Unit, University of East Anglia, and Met Office.',
          'Climate data also from NASA POWER.']]

def table(name):
    with open(HERE/name, encoding='utf-8', newline='') as f: return list(csv.DictReader(f))

def paint(v, stops, colours, river=False):
    sea, a = P.big(np.isnan(v), K), P.big(np.nan_to_num(v), K)
    if river:  # one more pixel on every side, the larger flow wins
        a = np.log10(np.maximum(maximum_filter(a, 3), 1e-9)); stops = np.log10(stops)
    a = P.tint(np.interp(a, stops, np.linspace(0, 1, len(stops))), colours)
    a[sea] = ImageColor.getrgb(OCEAN)
    return a

def load():  # relief by seed, then table row and maps by year
    rows = sorted((r for r in table('terrain.csv') if r['sample'] == 'new'), key=lambda r: int(r['seed']))
    assert [int(r['seed']) for r in rows] == SEEDS, 'terrain.csv must hold the 36 new seeds once each'
    lands, gaps = [], []
    for r in rows:
        h = P.valid(np.fromfile(HERE/f'raw/all-{r["seed"]}.h', '<f4').reshape(NY, NX), r['seed'])
        z = h[:498, :798].reshape(166, 3, 266, 3).mean((1, 3))
        gaps.append((abs(z[z > 0].mean()-float(r['mean'])), r['seed'])); lands.append((r, h))
    print('largest gap in mean land height, table against map, %.2f m on seed %s' % max(gaps))  # a big gap means a swapped map
    assert rows[0]['key'] == 'cl', 'seed 83001 must have the Central Chile climate'

    example, years = {r['case']: r for r in table('example.csv')}, []
    for case, _, year, _ in YEARS:
        r, a = example[case], np.fromfile(HERE/f'raw/{case}.maps', '<f4').reshape(NY, NX, 6).astype(float)
        assert int(r['year']) == year, f'example.csv has year {r["year"]} for {case}, need {year}'
        for i, c in enumerate(CHANNELS):
            v, want = (np.nanmax if i == 4 else np.nanmean)(a[..., i]), float(r[c])
            print(f'{case:8}{c:19}{want:9.2f} table{v:9.2f} map  largest {np.nanmax(a[..., i]):.2f}')
            # the peak of the mean pack is not the mean of each cell's peak, so snow is only printed
            assert i == 3 or abs(v-want) < .02, f'example.csv {c} for {case} does not match the map'
        years.append((r, a))
    sea = np.isnan(years[0][1][..., 0])
    assert all((np.isnan(a) == sea[..., None]).all() for _, a in years), 'the three years must share one coast'
    return lands, years

def draw():
    lands, years = load()
    top = HEAD+110; y2 = top+6*TILE+30; y3 = y2+190; y4 = y3+210; end = y4+len(FIELDS)*STRIP+10
    im = Image.new('RGB', (INNER+2*M, end+290), 'white'); d = ImageDraw.Draw(im)
    def text(x, y, s, size, width, *a, **k):
        assert not set(s) & set(':;'), f'no colons or semicolons in visible prose, found in {s}'
        P.write(d, x, y, s, size, width, *a, **k)
    def pair(x, y, a, b, size, small, width):  # bold words, then a softer remark on the same line
        text(x, y, a, size, width, bold=True)
        w = d.textlength(a, P.font(size, True))+24
        text(x+w, y, b, small, width-w, SOFT)
    def rule(y): d.line((M, y, M+INNER-1, y), INK, 3)

    text(M, 130, 'Thirty-six lands and three years', 100, INNER, bold=True)
    text(M, 202, 'Invented coasts under one light, then a normal, a dry and a wet year on one of them', 48, INNER, SOFT)
    rule(HEAD)
    text(M, HEAD+80, 'Unpainted relief, all 36 seeds', 64, INNER, bold=True)
    for i, (r, h) in enumerate(lands):
        x, y = M+i%COLS*(NX+G), top+i//COLS*TILE+64
        text(x, y-18, f'Seed {r["seed"]}', 48, 270, bold=True)
        text(x+284, y-18, r['margin'], 34, 310, SOFT)
        text(x+NX, y-18, P.num(float(r['rugged']), '.0f')+'% rugged', 34, 200, SOFT, anchor='rs')
        P.put(im, P.shade(h), x, y)

    rule(y2)
    text(M, y2+84, 'Three years on seed 83001, Central Chile climate', 72, INNER, bold=True)
    text(M, y2+144, 'The same land in every year, with no erosion feedback. Each variable keeps one colour scale across the three years.', 42, INNER-400, SOFT)
    d.rectangle((M+INNER-210, y2+110, M+INNER-150, y2+146), OCEAN)
    text(M+INNER, y2+144, 'Ocean', 40, 140, SOFT, anchor='rs')
    wide = K*NX; left = [M+i*(wide+GAP) for i in range(3)]
    for x, (_, name, year, remark), (r, _) in zip(left, YEARS, years):
        pair(x, y3+52, f'{name}, year {year}', remark, 64, 42, wide-420)
        text(x+wide, y3+52, f'Source year {r["source"]}', 38, 400, SOFT, anchor='rs')
        d.line((x, y3+74, x+wide-1, y3+74), SOFT, 2)
        for n, (c, style, unit, label) in enumerate(STATS):
            pair(x+n*wide//3, y3+134, P.num(float(r[c]), style)+unit, label, 46, 36, wide//3-20)

    for i, (c, name, drawn, style, unit, printed, stops, ticks, colours) in enumerate(FIELDS):
        y = y4+i*STRIP
        pair(M, y+62, name, drawn, 58, 42, 2*wide)
        P.put(im, np.tile(P.tint(np.linspace(0, 1, wide), colours), (32, 1, 1)), left[2], y+4)
        d.rectangle((left[2], y+4, left[2]+wide-1, y+35), outline=SOFT)
        for n, s in enumerate(ticks):
            x = left[2]+round(n*(wide-1)/(len(ticks)-1))
            d.line((x, y+36, x, y+44), SOFT, 2)
            text(x, y+78, s, 38, 300, anchor='ls' if n == 0 else 'rs' if n == len(ticks)-1 else 'ms')
        for x, (r, a) in zip(left, years):
            P.put(im, paint(a[..., CHANNELS.index(c)], stops, colours, c == 'max_mean_flow_m3s'), x, y+96)
            pair(x, y+96+K*NY+54, P.num(float(r[c]), style)+unit, printed, 50, 40, wide)

    rule(end)
    for n, (k, s) in enumerate(((1, 'relief maps'), (K, 'year maps'))):
        d.rectangle((M, end+56+n*100, M+round(1e5/P.D*k)-1, end+66+n*100), INK)
        text(M, end+104+n*100, f'100 km, {s}', 38, 500)
    for c, notes in enumerate(NOTES):
        for n, s in enumerate(notes): text(M+620+c*2200, end+72+n*52, s, 40, 2100, SOFT)
    im.save(HERE/'sheet.png', dpi=(300, 300)); print(HERE/'sheet.png', im.size)

if __name__ == '__main__':
    P.check()
    assert 3*K*NX+2*GAP == INNER, 'year maps must line up with the relief maps'
    v = np.full((5, 5), 1e-4); v[2, 2] = 100; v[0, 0] = np.nan
    t = paint(v, [.01, 1, 100], ['#ffffff', '#000000'], True)
    assert (t == 0).all(-1).sum() == 16 and (t[0, 0] == ImageColor.getrgb(OCEAN)).all(), 'a river cell must be 4 pixels wide and missing cells grey'
    draw()
