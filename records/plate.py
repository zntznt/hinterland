# Unpainted relief of six lands, original 22 beside new 26, and the spread of coastal relief in every frame.
# python records/plate.py            both pictures
# python records/plate.py sheet      records/sheet.png, from pairs.csv and the .h maps
# python records/plate.py spreads    records/spreads.png, from relief.csv
# a missing map or row stops the picture
import csv
import math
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

SEEDS = range(2101, 2107)
SIDES = [('22', 'Original 22', ATLAS/'22-angles/angle/raw'), ('26', 'New 26', HERE/'raw')]
INNER = 2*NX+GUTTER; W = INNER+2*MARGIN
HEAD, TOP, UNDER = 230, 80, 124      # page heading, room above and below each map
STATS = [('land', 0, 140), ('mean dry height', 160, 220), ('rugged', 400, 140), ('largest shortening', 560, 240)]  # x and width
GROUPS = [('22', 'Original 22', '#858585', 6), ('26', 'New 26', '#1f5fbf', 6), ('real', 'Real coasts', INK, 18)]

def table(name):
    with open(HERE/name, encoding='utf-8', newline='') as f: return list(csv.DictReader(f))

def read(path): return P.valid(np.fromfile(path, '<f4').reshape(NY, NX), path)

def cap(s): return s[:1].upper()+s[1:]

def clock(s): return s.replace('-', '–').removesuffix('Ma').strip()+' Ma'  # digits stay as recorded

def page(height, title, about):
    im = Image.new('RGB', (W, height), 'white'); d = ImageDraw.Draw(im)
    write(d, MARGIN, 124, title, 76, INNER, bold=True)
    write(d, MARGIN, 182, about, 34, INNER, SOFT)
    return im, d

def sheet():
    rows = {(int(r['seed']), r['version']): r for r in table('pairs.csv')}
    notes = ['North is up. Every map is 483 × 302 km, one pixel per 604 m cell. All six seeds are shown.', *P.LIGHT,
             'Mean dry height averages dry ground only.',
             'Rugged is the share of 8 × 8 cell blocks holding at least 600 m of dry relief.',
             'Only blocks more than 60% dry are counted.',
             'Largest shortening is the peak section total after the rate cap, added across active history.',
             'It is horizontal motion, not height.',
             'Each new land carries one coastal record. Its signed metres are the recorded change in level,',
             'up positive, over the interval given in millions of years ago (Ma).']
    tall = TOP+NY+UNDER; end = HEAD+tall*len(SEEDS)
    im, d = page(end+80+42*len(notes), 'Six lands, original 22 beside new 26', 'Unpainted relief under one light at one scale, original on the left and new on the right')
    for i, seed in enumerate(SEEDS):
        y = HEAD+i*tall; top = y+TOP; foot = top+NY
        d.line((MARGIN, y, W-MARGIN-1, y), INK, 3)
        for j, (version, tag, raw) in enumerate(SIDES):
            r, x = rows[seed, version], MARGIN+j*(NX+GUTTER)
            head = f'Seed {seed}'
            if version == '26': head = f'{cap(r["record"])} {P.num(float(r["delta_m"]), "+,.6g")} m, {clock(r["years_Ma"])}'
            write(d, x, y+54, head, 34, NX-160, bold=True)
            write(d, x+NX, y+54, tag, 28, 150, SOFT, anchor='rs')
            P.put(im, P.shade(read(raw/f'{seed}.h')), x, top)
            values = (P.num(float(r['land_pct']), '.1f')+'%', P.num(float(r['mean_m']))+' m',
                      P.num(float(r['rugged_pct']), '.1f')+'%', P.num(float(r['shortening_km']), ',.1f')+' km')
            for (label, dx, wide), value in zip(STATS, values):
                write(d, x+dx, foot+48, value, 36, wide, bold=True)
                write(d, x+dx, foot+82, label, 25, wide, SOFT)
    d.line((MARGIN, end, W-MARGIN-1, end), INK, 3)
    d.rectangle((MARGIN, end+44, MARGIN+round(1e5/D)-1, end+53), INK)
    write(d, MARGIN, end+92, '100 km', 28, 360)
    for i, s in enumerate(notes): write(d, MARGIN+340, end+58+i*42, s, 28, INNER-340, SOFT)
    im.save(HERE/'sheet.png', dpi=(300, 300)); print(HERE/'sheet.png', im.size)

def spreads():
    rows = table('relief.csv')
    groups = [(title, colour, [r for r in rows if r['group'] == key], n) for key, title, colour, n in GROUPS]
    for title, _, part, n in groups: assert len(part) == n, f'{title} has {len(part)} frames, need {n}'
    high = max((float(r['p84']) for r in rows if int(r['n'])), default=1)
    step = next(s for s in (50, 100, 200, 250, 500, 1000, 2000) if high/s <= 7)
    ticks = range(0, math.ceil(high/step)*step+1, step)
    notes = ['The dot is the median line. The bar runs from the 16th to the 84th percentile, the middle 68% of lines.',
             'Each line runs up to 100 km inland from the first mainland shore it meets.',
             'Its value is the prominence of the strongest ridge along it.',
             'Frames with no lines stay in the list without a value. The count gives measured profiles.',
             'This is a description of the frames, with no target and no pass mark.','Real terrain from Mapzen via AWS Terrain Tiles.']
    row, gap, x0, x1 = 46, 74, MARGIN+500, W-MARGIN-170
    y0 = HEAD+90; end = y0+gap*len(groups)+row*len(rows)+24
    at = lambda v: x0+round((x1-x0)*v/ticks[-1])
    im, d = page(end+150+42*len(notes), 'Coastal relief in every frame', 'Strongest ridge within 100 km of the shore, six original lands, six new lands and eighteen real frames')
    d.line((MARGIN, HEAD, W-MARGIN-1, HEAD), INK, 3)
    write(d, x0, HEAD+40, 'Ridge prominence in metres', 26, x1-x0, SOFT)
    write(d, x0-50, HEAD+76, 'Lines', 26, 120, SOFT, anchor='rs')
    write(d, W-MARGIN, HEAD+76, 'Median', 26, 130, SOFT, anchor='rs')
    for v in ticks:
        d.line((at(v), y0, at(v), end), SOFT if v == 0 else '#dedede', 2)
        for y in (HEAD+76, end+36): write(d, at(v), y, f'{v:,}', 26, 120, SOFT, anchor='ms')
    y = y0
    for title, colour, part, _ in groups:
        write(d, MARGIN, y+52, title, 34, 380, colour if colour != '#858585' else SOFT, bold=True)
        y += gap
        for r in part:
            mid, base = y+row//2, y+row//2+10
            write(d, MARGIN+20, base, cap(r['name']) if r['group'] == 'real' else f'Seed {r["name"]}', 29, 340)
            write(d, x0-50, base, f'{int(r["n"]):,}', 27, 100, SOFT, anchor='rs')
            if int(r['n']):
                low, median, top = (at(float(r[k])) for k in ('p16', 'median', 'p84'))
                d.rectangle((low, mid-4, top, mid+3), colour)
                d.ellipse((median-14, mid-14, median+13, mid+13), 'white')
                d.ellipse((median-10, mid-10, median+9, mid+9), colour)
                write(d, W-MARGIN, base, f'{P.num(float(r["median"]))} m', 29, 140, anchor='rs')
            else:
                s = 'No coastal lines in this frame'
                d.rectangle((x0+14, mid-16, x0+34+d.textlength(s, P.font(26)), mid+16), 'white')  # clear the grid behind the words
                write(d, x0+24, base, s, 26, x1-x0, SOFT)
            y += row
    d.line((MARGIN, end+64, W-MARGIN-1, end+64), INK, 3)
    for i, s in enumerate(notes): write(d, MARGIN, end+118+i*42, s, 28, INNER, SOFT)
    im.save(HERE/'spreads.png', dpi=(300, 300)); print(HERE/'spreads.png', im.size)

if __name__ == '__main__':
    P.check()
    assert clock('5.33-0 Ma') == clock('5.33–0') == '5.33–0 Ma'
    for name in sys.argv[1:] or ('sheet', 'spreads'): {'sheet': sheet, 'spreads': spreads}[name]()
