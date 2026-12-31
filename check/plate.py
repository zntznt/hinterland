# Unpainted relief of 24 default coastal lands and four real Slab2 coasts, saved as check/sheet.png.
# python check/plate.py      every row and map is checked before anything is drawn
import csv
import hashlib
import sys
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE.parent.parent/'16-lakes/study'))
import plates as P                   # the same light, type and margins as the earlier sheets
NX, NY, MARGIN, GUTTER, INK, SOFT = P.NX, P.NY, P.MARGIN, P.GUTTER, P.INK, P.SOFT

COLS = 4
HEAD, BAND, NAME, FOOT = 240, 100, 64, 150  # page heading, group heading, room above each map, room below
SEEDS = [*range(83001, 83013), *range(84001, 84013)]
RANKS = ['Nearest minimum', 'Nearest median', 'Nearest upper quartile', 'Nearest maximum']
STATS = [('rain', 'rain a year', lambda v: P.num(v)+' mm'), ('mean', 'mean land height', lambda v: P.num(v)+' m'),
         ('rugged', 'rugged share', lambda v: P.num(v, '.1f')+'%')]
NOTES = ['North is up. Every map is 483 × 302 km in 604 m cells, one pixel per cell.', *P.LIGHT,
         'Rugged share is the part of land blocks with at least 600 m of relief in 9 km, at 1.812 km sampling.',
         'Only blocks more than 60% land are counted. Rain and height are averaged over land.',
         'The four real coasts are picked by mean land height. A dash marks missing rain data.',
         'Credit NOAA ETOPO 2022, CRU TS 4.09, NASA POWER 1991–2020.']

def table(name):
    with open(HERE/name, encoding='utf-8', newline='') as f: return list(csv.DictReader(f))

def read(name): return P.valid(np.fromfile(HERE/f'raw/{name}.h', '<f4').reshape(NY, NX), name)

def place(lat, lon): return f'{abs(lat):.1f}°{"S" if lat < 0 else "N"}, {abs(lon):.1f}°{"W" if lon < 0 else "E"}'

def stat(s, show): return show(float(s)) if s.strip() and np.isfinite(float(s)) else '–'

def lands():  # (name, remark, row, heights) for each generated land, in seed order
    rows = sorted(table('worlds.csv'), key=lambda r: int(r['seed']))
    assert [int(r['seed']) for r in rows] == SEEDS, 'worlds.csv must hold 83001 to 83012 and 84001 to 84012 once each'
    for r in rows:
        name = f'default-{r["seed"]}'
        assert hashlib.sha256((HERE/f'raw/{name}.h').read_bytes()).hexdigest() == r['sha256'], f'{name}.h is not the map in worlds.csv'
        yield f'Seed {r["seed"]}', '', r, read(name)

def coasts():  # the same for the real examples, lowest mean height first
    rows = sorted(table('examples.csv'), key=lambda r: float(r['mean']))
    assert len(rows) == len(RANKS), f'examples.csv has {len(rows)} rows, need {len(RANKS)}'
    for r, rank in zip(rows, RANKS):
        h = read(r['id']); z = h[:498, :798].reshape(166, 3, 266, 3).mean((1, 3))
        # no hash for these, so print both sets of numbers to expose a swapped map
        print(f'{r["id"]}  land {float(r["land"]):.1f}% table, {100*(z > 0).mean():.1f}% map'
              f'  mean {float(r["mean"]):.0f} m table, {z[z > 0].mean():.0f} m map')
        yield place(float(r['lat']), float(r['lon'])), rank, r, h

def draw():
    ours, real = list(lands()), list(coasts())
    groups = [('Default replay, seeds 83001 to 83012', ours[:12]), ('New lands, seeds 84001 to 84012', ours[12:]),
              ('Real coasts beside Slab2 trenches', real)]
    tall, inner = NAME+NY+FOOT, COLS*NX+(COLS-1)*GUTTER
    end = HEAD+BAND*len(groups)+tall*sum(len(cells)//COLS for _, cells in groups)
    im = Image.new('RGB', (inner+2*MARGIN, end+110+46*len(NOTES)), 'white'); d = ImageDraw.Draw(im)
    def text(x, y, s, *a, **k):
        assert not set(s) & set(':;'), f'no colons or semicolons in visible prose, found in {s}'
        P.write(d, x, y, s, *a, **k)
    def rule(y): d.line((MARGIN, y, MARGIN+inner-1, y), INK, 3)
    text(MARGIN, 124, 'Default coasts beside real coasts', 84, inner, bold=True)
    text(MARGIN, 190, 'Unpainted relief, one light, one scale', 42, inner, SOFT)
    y = HEAD
    for head, cells in groups:
        rule(y); text(MARGIN, y+72, head, 60, inner, bold=True); y += BAND
        for i, (name, remark, r, h) in enumerate(cells):
            x, top = MARGIN+i%COLS*(NX+GUTTER), y+i//COLS*tall+NAME
            text(x, top-18, name, 44, NX, bold=True)
            text(x+NX, top-18, remark, 32, NX/2, SOFT, anchor='rs')
            P.put(im, P.shade(h), x, top)
            for m, (c, label, show) in enumerate(STATS):
                slot = NX/len(STATS)
                text(x+m*slot, top+NY+54, stat(r[c], show), 44, slot-14, bold=True)
                text(x+m*slot, top+NY+90, label, 30, slot-14, SOFT)
        y += len(cells)//COLS*tall
    assert y == end
    rule(end)
    d.rectangle((MARGIN, end+50, MARGIN+round(1e5/P.D)-1, end+60), INK)
    text(MARGIN, end+104, '100 km', 36, 300)
    for i, s in enumerate(NOTES): text(MARGIN+420, end+66+i*46, s, 36, inner-420, SOFT)
    im.save(HERE/'sheet.png', dpi=(300, 300)); print(HERE/'sheet.png', im.size)

if __name__ == '__main__':
    P.check()
    assert place(-9.44, -78.2) == '9.4°S, 78.2°W' and stat('nan', str) == stat('', str) == '–'
    draw()
