# Unpainted relief of eighteen lands and four real places, six lands beside report 26, and two controls.
# python shores/plate.py            all three pictures
# python shores/plate.py sheet      shores/sheet.png, from results.csv and raw/{name}.h
# python shores/plate.py pairs      shores/pairs.png, from raw/{seed}.h and the report 26 maps
# python shores/plate.py control    shores/control.png, from raw/{seed}{case}.h
# a missing map or row stops the picture, a blank number prints as a dash
import csv
import sys
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ATLAS = HERE.parent.parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(ATLAS/'16-lakes/study'))
import plates as P                   # the same light, type and margins as the earlier sheets
NX, NY, D, MARGIN, GUTTER, INK, SOFT, write = P.NX, P.NY, P.D, P.MARGIN, P.GUTTER, P.INK, P.SOFT, P.write

SEEDS = [str(s) for s in range(2101, 2119)]
REAL = {'mexico': 'Mexico', 'japan': 'Central Japan', 'afghanistan': 'Afghanistan', 'poland': 'Poland'}
OLD = ATLAS/'26-records/records/raw'
CASES = [('base', 'Base'), ('shore', 'Shelf position reflected'), ('swell', 'Broad swell reversed')]
TOP = 80                             # room above each map for its name

def pct(v): return P.num(v, '.0f' if v >= 99.95 else '.1f')+'%'
def ratio(v): return P.num(v, '.2f')+'×'
STATS = [('land', 'land', '', 0, pct), ('mean', 'mean dry', 'height', 118, lambda v: P.num(v)+' m'), ('rugged', 'rugged', '', 266, pct),
         ('plains', 'plains', '', 378, P.num), ('biggest', 'largest', 'plain', 464, pct),
         ('people', 'people', 'travel', 578, ratio), ('messages', 'messages', 'travel', 682, ratio)]  # column, label, offset, format

def stat(s, show):
    s = (s or '').strip()
    return show(float(s)) if s and np.isfinite(float(s)) else '–'

def read(path): return P.valid(np.fromfile(path, '<f4').reshape(NY, NX), path)

def page(inner, height, title, about):
    im = Image.new('RGB', (inner+2*MARGIN, height), 'white'); d = ImageDraw.Draw(im)
    write(d, MARGIN, 124, title, 76, inner, bold=True)
    write(d, MARGIN, 182, about, 34, inner, SOFT)
    return im, d

def rule(d, y, inner): d.line((MARGIN, y, MARGIN+inner-1, y), INK, 3)

def panel(im, d, a, x, y, name, tag):  # y is the rule above the panel
    w, room = a.shape[1], d.textlength(name, P.font(36, True))+30
    write(d, x, y+55, name, 36, w, bold=True)
    write(d, x+w, y+55, tag, 28, w-room, SOFT, anchor='rs')
    P.put(im, a, x, y+TOP)

def foot(d, x, y, notes, room, km):  # km is the length of 100 km in pixels
    d.rectangle((x, y+44, x+km-1, y+53), INK)
    write(d, x, y+92, '100 km', 28, 300)
    for i, s in enumerate(notes): write(d, x+300, y+58+i*42, s, 28, room-300, SOFT)

def save(im, name): im.save(HERE/name, dpi=(300, 300)); print(HERE/name, im.size)

def sheet():
    with open(HERE/'results.csv', encoding='utf-8', newline='') as f: rows = {r['name'].strip(): r for r in csv.DictReader(f)}
    inner, head, tall, band = 3*NX+2*GUTTER, 230, TOP+NY+150, 90
    im, d = page(inner, head+8*tall+band+30, 'Eighteen new lands and four real places',
                 'Unpainted relief under one light at one scale. Every seed from 2101 to 2118 is shown.')
    for i, name in enumerate([*SEEDS, *REAL]):
        real = name in REAL; r = rows[name]
        x, y = MARGIN+i%3*(NX+GUTTER), head+i//3*tall+band*real
        if i%3 == 0: rule(d, y, inner)
        if i == len(SEEDS): write(d, MARGIN, y-26, 'Real places', 48, inner, bold=True)
        record = (r['record'] or '').strip()
        panel(im, d, P.shade(read(HERE/f'raw/{name}.h')), x, y, REAL.get(name, f'Seed {name}'), 'Real terrain' if real else record[:1].upper()+record[1:])
        for key, label, more, dx, show in STATS:
            write(d, x+dx, y+TOP+NY+46, stat(r[key], show), 34, 140, bold=True)
            write(d, x+dx, y+TOP+NY+77, label, 25, 140, SOFT)
            write(d, x+dx, y+TOP+NY+104, more, 25, 140, SOFT)
    foot(d, MARGIN+NX+GUTTER, head+7*tall+band, [  # the two free places beside the last map
        'North is up. Every map is 483 × 302 km, one pixel per 604 m cell.', *P.LIGHT,
        'Mean dry height averages dry ground only.',
        'Rugged is the share of 8 × 8 cell blocks holding at least 600 m of dry relief.',
        'Only blocks more than 60% dry are counted.',
        'A plain is mostly gentle ground, under 8% grade, with no more than 91 m of height range nearby.',
        'Nearby means a window 9.7 km across. Plains smaller than 93 km² are not counted.',
        'Largest plain is its share of all land. This measures topography.',
        'Travel is the time of a round trip divided by its time with land slopes removed.',
        'It is averaged over productive land that can be reached. 1.00× means equal average times to displayed precision.',
        'People and messages move at different speeds, each by its fastest mix of land, river and sea.',
        'A dash marks a missing result.',
        'Real terrain from Mapzen via AWS Terrain Tiles.'], 2*NX+GUTTER, round(1e5/D))
    save(im, 'sheet.png')

def pairs():
    notes = ['North is up. Every map is 483 × 302 km, one pixel per 604 m cell.', *P.LIGHT, 'The same seed runs across each row.']
    inner, head, tall = 2*NX+GUTTER, 230, TOP+NY+40; end = head+6*tall
    im, d = page(inner, end+80+42*len(notes), 'Six lands, old 26 beside new 27', 'Unpainted relief under one light at one scale, old on the left and new on the right')
    for i, seed in enumerate(SEEDS[:6]):
        rule(d, head+i*tall, inner)
        for j, (tag, raw) in enumerate((('Old 26', OLD), ('New 27', HERE/'raw'))):
            panel(im, d, P.shade(read(raw/f'{seed}.h')), MARGIN+j*(NX+GUTTER), head+i*tall, f'Seed {seed}', tag)
    rule(d, end, inner); foot(d, MARGIN, end, notes, inner, round(1e5/D))
    save(im, 'pairs.png')

def control():
    K, ny, nx, cell = 4, 100, 160, 3020
    notes = ['North is up. Every map is 483 × 302 km, a 4 × 4 pixel square per 3,020 m cell, no smoothing.', *P.LIGHT,
             'Slopes are measured across 3,020 m cells, so ground looks gentler than on the 604 m sheets.',
             'These are separate version 26 runs. Each changed case alters one choice from the base.']
    inner, head, tall = 3*nx*K+2*GUTTER, 230, TOP+ny*K+40; end = head+2*tall
    im, d = page(inner, end+80+42*len(notes), 'Two lands with the shelf or swell changed', 'Coarse control runs of seeds 2103 and 2105 under the same light')
    P.D = cell                       # shade reads its cell size from the module
    try:
        for i, seed in enumerate((2103, 2105)):
            rule(d, head+i*tall, inner)
            for j, (case, tag) in enumerate(CASES):
                path = HERE/f'raw/{seed}{case}.h'
                h = np.fromfile(path, '<f4').reshape(ny, nx).astype(float)
                assert np.isfinite(h).all(), f'{path} has missing heights'
                panel(im, d, P.big(P.shade(h), K), MARGIN+j*(nx*K+GUTTER), head+i*tall, f'Seed {seed}', tag)
    finally: P.D = D
    rule(d, end, inner); foot(d, MARGIN, end, notes, inner, round(1e5/cell*K))
    save(im, 'control.png')

if __name__ == '__main__':
    P.check()
    assert [stat(s, pct) for s in ('', None, 'nan', '0', '99.97')] == ['–', '–', '–', '0.0%', '100%']
    for name in sys.argv[1:] or ('sheet', 'pairs', 'control'): {'sheet': sheet, 'pairs': pairs, 'control': control}[name]()
