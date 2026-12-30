# Unpainted relief of six grown lands, four real regions and enlarged lake floors, to margin/lands.png.
# python margin/plate.py    a missing map stops the sheet
import json
import sys
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True       # leave the other worktree untouched
sys.path.insert(0, str(HERE.parent.parent/'16-lakes/study'))
import plates as P                   # the same light, type and margins as the earlier sheets
NX, NY, D, MARGIN, GUTTER, INK, SOFT, write = P.NX, P.NY, P.D, P.MARGIN, P.GUTTER, P.INK, P.SOFT, P.write

RAW, REAL, BELT = HERE/'raw', HERE.parent.parent/'19-time/travel/raw', HERE.parent.parent/'20-belt/belt/raw'
SEEDS = range(2101, 2107)
# centres from 19-time/travel/regions.py; Poland is a byte-identical local copy
PLACES = [(REAL/'mexico.h', 'Central Mexico', '19.4°N, 98.0°W'), (REAL/'japan.h', 'Central Japan', '36.1°N, 138.0°E'),
          (REAL/'afghanistan.h', 'Central Afghanistan', '34.5°N, 67.0°E'), (RAW/'poland.h', 'Polish lowlands', '52.0°N, 19.0°E')]
K = 4                                # pixels per cell in every detail
CUT = np.s_[100:271, 630:791]        # rows 100 to 270 and columns 630 to 790, both ends included
CH, CW = 171, 161                    # the same size as the real crops from margin/beds.py
LAKES = [(BELT/'16-fixed.h', 'Seed 16 before', 'Earlier sediment rule'), (RAW/'16-capped.h', 'Seed 16 after', 'Revised sediment rule')]
FLATS = [(RAW/'bonneville.h', 'Bonneville, Utah', '40.8°N, 113.8°W'), (RAW/'uyuni.h', 'Uyuni, Bolivia', '20.2°S, 67.6°W')]
HEAD, TITLE, HISTORY = 250, 100, 26  # page heading, section heading, size of the history text
NOTES = ['North is up. Whole maps are 483 × 302 km, one pixel per 604 m cell.',
         f'Details are {CW*D/1e3:.0f} × {CH*D/1e3:.0f} km, {K} × {K} pixels per cell, no smoothing.', *P.LIGHT,
         'Event ages are in millions of years (Ma), and 0 is today.',
         'Fold is inland squeezing. Arc is volcanism along the coast.',
         'Rift is stretching behind the coast. Invert is later squeezing of that same zone.',
         'Shortening is the limit shared by all thrusts active at the same time.',
         'Seeds are generated lands. Real places are visual references, not targets.',
         'Real terrain data from Mapzen and AWS Terrain Tiles.']

def read(path, ny=NY, nx=NX):
    a = np.fromfile(path, '<f4')
    assert a.size == ny*nx, f'{path} has {a.size} values, need {ny*nx}'
    assert np.isfinite(a).all(), f'{path} has missing heights'
    return a.reshape(ny, nx).astype(float)

def grown(seed):
    j = json.loads((RAW/f'{seed}.json').read_text(encoding='utf-8'))
    assert j['plan']['seed'] == seed, f'{seed}.json describes seed {j["plan"]["seed"]}'
    line = j['line']
    return P.shade(read(RAW/f'{seed}.h')), f'Seed {seed}', f'Shortening up to {j["plan"]["shortening"]*1000:.3g} mm/yr', line[0].upper()+line[1:]

def wrap(d, s, width):               # break only between events
    rows = ['']
    for e in s.split(', '):
        t = f'{rows[-1]}, {e}' if rows[-1] else e
        if d.textlength(t+',', P.font(HISTORY)) <= width: rows[-1] = t
        else: rows[-1] += ','; rows.append(e)
    return rows

def lands():
    details = [(P.big(P.shade(read(path)[CUT]), K), name, side, '') for path, name, side in LAKES]
    details += [(P.big(P.shade(read(path, CH, CW)), K), name, side, '') for path, name, side in FLATS]
    sections = [('Generated lands', 'Each with inland folding and an active coast', [grown(s) for s in SEEDS], 160),
                ('Real terrain', 'Same size, light and scale as the lands above', [(P.shade(read(p)), n, w, '') for p, n, w in PLACES], 100),
                (f'Lake floors, enlarged {K}×', 'One lake before and after, above two real salt flats', details, 100)]
    pages = [(TITLE, a[0][0].shape[0]+under, len(a)//2) for *_, a, under in sections]
    end = HEAD+sum(t+tall*n for t, tall, n in pages)
    inner = 2*NX+GUTTER; w = inner+2*MARGIN; right = MARGIN+NX+GUTTER
    im = Image.new('RGB', (w, end+90+42*len(NOTES)), 'white'); d = ImageDraw.Draw(im)
    write(d, MARGIN, 130, 'Six grown lands beside real ground', 84, inner, bold=True)
    write(d, MARGIN, 192, 'Unpainted relief at one scale, with each land grown through its own full history', 36, inner, SOFT)
    y = HEAD
    for (title, about, panels, _), (_, tall, n) in zip(sections, pages):
        d.line((MARGIN, y, w-MARGIN-1, y), INK, 3)
        write(d, MARGIN, y+66, title, 46, NX, bold=True)
        write(d, right, y+66, about, 32, NX, SOFT)
        y += TITLE
        for i, (a, name, side, history) in enumerate(panels):
            x, top = MARGIN+i%2*(NX+GUTTER), y+i//2*tall
            high, wide = a.shape; foot = top+high
            P.put(im, a, x, top)
            write(d, x, foot+44, name, 34, wide, bold=True)
            write(d, x+wide, foot+44, side, 28, wide-d.textlength(name, P.font(34, True))-24, SOFT, anchor='rs')
            rows = wrap(d, history, wide)
            assert len(rows) <= 2, f'{name} has a history too long for its caption'
            for r, s in enumerate(rows): write(d, x, foot+82+r*34, s, HISTORY, wide)
        y += tall*n
    d.line((MARGIN, end, w-MARGIN-1, end), INK, 3)
    d.rectangle((MARGIN, end+44, MARGIN+round(1e5/D)-1, end+53), INK)
    write(d, MARGIN, end+92, '100 km in whole maps', 28, 360)
    write(d, MARGIN, end+130, f'{100//K} km in details', 28, 360)  # the same bar, since details are K times larger
    for i, s in enumerate(NOTES): write(d, MARGIN+400, end+58+i*42, s, 28, inner-400, SOFT)
    im.save(HERE/'lands.png', dpi=(300, 300)); print(HERE/'lands.png', im.size)

if __name__ == '__main__':
    P.check()
    assert np.empty((NY, NX))[CUT].shape == (CH, CW), 'the seed 16 crop must match the real crops'
    lands()
