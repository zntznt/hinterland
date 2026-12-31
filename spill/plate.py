# Unpainted relief of four lands with neither change, inland spill, dated rates, and both.
# python spill/plate.py             both pictures
# python spill/plate.py NAME ...    sheet or 2113, saved as spill/NAME.png
# every row and map is checked before anything is drawn, a blank number prints as a dash and is named in the log
import csv
import sys
import numpy as np
from functools import cache
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE.parent.parent/'16-lakes/study'))
import plates as P                   # the same light, type and margins as the earlier sheets
NX, NY, D, MARGIN, GUTTER, INK, SOFT, write = P.NX, P.NY, P.D, P.MARGIN, P.GUTTER, P.INK, P.SOFT, P.write

TABLE = HERE/'results.csv'
SEEDS = (2113, 2118, 2107, 2110)
KINDS = {'old': 'Preserved 28', 'spill': 'Inland spill only', 'rate': 'Dated rates only', 'both': 'Both'}
DATED = 2113                         # the only seed with dated rates
SAME = {'rate': 'old', 'both': 'spill'}  # what each column repeats on the other three
HEAD, NAME, FOOT = 240, 72, 215      # page heading, room above each map for its name, room below for its numbers

def pct(v): return P.num(v, '.0f' if v >= 99.95 else '.1f')+'%'
def ratio(v): return P.num(v, '.3f')+'×'
STATS = [[('land', 'land', pct), ('mean', 'mean height', lambda v: P.num(v)+' m'), ('rugged', 'rugged', pct), ('flat', 'flat', pct),
          ('ksn', 'ksn', lambda v: P.num(v, ',.1f'))],
         [('plains', 'plains', P.num), ('biggest', 'largest plain', pct), ('people', 'people travel', ratio), ('messages', 'message travel', ratio)]]

REPEAT = ['Seeds 2118, 2107 and 2110 have no dated rates, so the same map is repeated deliberately.',
          'On those three, Dated rates only repeats Preserved 28, and Both repeats Inland spill only.']
NOTES = [*P.LIGHT,
         'Land is the share of the frame above 0 m. Mean height averages dry ground only.',
         'Rugged and flat are shares of 8 × 8 cell blocks, each 4.8 km across. Only blocks more than 60% dry are counted.',
         'A rugged block holds at least 600 m of dry relief.',
         'A flat block has under 20 m of relief and a mean height above 200 m, so low ground is left out.',
         'ksn is river steepness adjusted for drainage area. A higher number means steeper rivers for their size.',
         'A plain is mostly gentle ground, under 8% grade, with no more than 91 m of height range nearby.',
         'Nearby means a window 9.7 km across. Plains smaller than 93 km² are not counted.',
         'Largest plain is its share of all land.',
         'Travel is the time of a round trip divided by its time with land slopes removed.',
         'It is averaged over productive land that can be reached. 1.000× means equal times as shown.',
         'A dash marks a missing result.']
SIZE = 'North is up. Every map is 483 × 302 km in 604 m cells, '

def row(seed):
    return (f'Seed {seed}', 'The only one of the four with dated rates' if seed == DATED else 'No dated rates here, so two maps are repeated deliberately',
            [(kind, seed) for kind in KINDS])

PICTURES = {  # title, line under it, pixels per cell, rows of (heading, remark, cells), notes
    'sheet': ('Four lands, two changes, apart and together',
              'Each land with neither change, each change alone, and both. Unpainted relief under one light at one scale.',
              1, [row(s) for s in SEEDS], [SIZE+'one pixel per cell.', *REPEAT, *NOTES]),
    '2113': ('Seed 2113, four versions to choose from',
             'Neither change, each change alone, and both. Unpainted relief under one light, twice the size of the sheet.',
             2, [('', '', [('old', DATED), ('spill', DATED)]), ('', '', [('rate', DATED), ('both', DATED)])],
             [SIZE+'each drawn as 2 × 2 pixels without smoothing.', *NOTES])}

def source(kind, seed): return f'{kind if seed == DATED else SAME.get(kind, kind)}-{seed}'

def raw(name): return HERE/f'raw/{name}.h'

def read(name): return P.valid(np.fromfile(raw(name), '<f4').reshape(NY, NX), name)

@cache
def table():
    if not TABLE.exists(): return {}
    with open(TABLE, encoding='utf-8', newline='') as f: rows = list(csv.DictReader(f))
    named = {r['name'].strip(): r for r in rows}
    assert len(named) == len(rows), f'{TABLE} repeats a name'
    return named

def stat(s, show):
    s = (s or '').strip()
    return show(float(s)) if s and np.isfinite(float(s)) else '–'

def problems(kind, seed):  # everything that stops this cell being drawn
    name = source(kind, seed); r, path, own, bad = table().get(name), raw(name), raw(f'{kind}-{seed}'), []
    if r is None: bad.append(f'{TABLE} has no row {name}')
    else:
        for c, _, show in sum(STATS, []):
            if c not in r: bad.append(f'{TABLE} has no column {c}')
            elif stat(r[c], show) == '–': print(f'blank {c} for {name}')
    if not path.exists(): bad.append(f'{path} is missing')
    elif path.stat().st_size != NX*NY*4: bad.append(f'{path} is {path.stat().st_size} bytes, need {NX*NY*4}')
    elif own != path and own.exists() and own.read_bytes() != path.read_bytes():
        bad.append(f'{own} differs from {path}, so the sheet cannot call it a repeat')
    if bad: return bad
    h = read(name); dry = h[h > 0]
    for c, v, slack in (('land', 100*dry.size/h.size, .05), ('mean', dry.mean(), .5)):  # the numbers must belong to this map
        if stat(r[c], str) != '–' and abs(float(r[c])-v) > slack: bad.append(f'{name} has {c} {r[c]} in the table but {v:.3f} on the map')
    return bad

def draw(name):
    title, about, k, rows, notes = PICTURES[name]
    W, H, cols = NX*k, NY*k, len(rows[0][2])
    band = 92 if rows[0][0] else 0   # room for the seed heading
    tall, inner = band+NAME+H+FOOT, cols*W+(cols-1)*GUTTER
    end = HEAD+tall*len(rows)
    im = Image.new('RGB', (inner+2*MARGIN, end+110+46*len(notes)), 'white'); d = ImageDraw.Draw(im)
    write(d, MARGIN, 124, title, 84, inner, bold=True)
    write(d, MARGIN, 190, about, 42, inner, SOFT)
    for y in range(HEAD, end+1, tall): d.line((MARGIN, y, MARGIN+inner-1, y), INK, 3)
    for j, (head, remark, cells) in enumerate(rows):
        y = HEAD+j*tall
        if head:
            write(d, MARGIN, y+72, head, 60, W, bold=True)
            write(d, MARGIN+W+GUTTER, y+72, remark, 42, inner-W-GUTTER, SOFT)
        for i, (kind, seed) in enumerate(cells):
            key, x, top = source(kind, seed), MARGIN+i*(W+GUTTER), y+band+NAME
            write(d, x, top-20, KINDS[kind], 44, W, bold=True)
            if key != f'{kind}-{seed}':
                write(d, x+W, top-20, f'Same map as {KINDS[SAME[kind]]}', 32, W-d.textlength(KINDS[kind], P.font(44, True))-30, SOFT, anchor='rs')
            P.put(im, P.big(P.shade(read(key)), k), x, top)
            for n, line in enumerate(STATS):
                slot, base = W/len(line), top+H+54+n*92
                for m, (c, label, show) in enumerate(line):
                    write(d, x+m*slot, base, stat(table()[key][c], show), 42, slot-14, bold=True)
                    write(d, x+m*slot, base+34, label, 29, slot-14, SOFT)
    d.rectangle((MARGIN, end+50, MARGIN+round(1e5/D*k)-1, end+60), INK)
    write(d, MARGIN, end+104, '100 km', 36, 300)
    for i, s in enumerate(notes): write(d, MARGIN+420, end+66+i*46, s, 36, inner-420, SOFT)
    im.save(HERE/f'{name}.png', dpi=(300, 300)); print(HERE/f'{name}.png', im.size)

if __name__ == '__main__':
    P.check()
    assert [stat(s, pct) for s in ('', None, 'nan', '0', '99.97')] == ['–', '–', '–', '0.0%', '100%']
    assert [source(k, 2113) for k in KINDS] == ['old-2113', 'spill-2113', 'rate-2113', 'both-2113']
    assert [source(k, 2107) for k in KINDS] == ['old-2107', 'spill-2107', 'old-2107', 'spill-2107']
    words = [*KINDS.values(), *(s[1] for s in sum(STATS, []))]
    for title, about, _, rows, notes in PICTURES.values(): words += [title, about, *notes, *(s for r in rows for s in r[:2])]
    assert not any(c in s for s in words for c in ':;'), 'no colons or semicolons in visible prose'
    names = sys.argv[1:] or list(PICTURES)
    if odd := set(names)-set(PICTURES): sys.exit(f'no picture called {", ".join(sorted(odd))}, choose from {" ".join(PICTURES)}')
    cells = dict.fromkeys(c for n in names for r in PICTURES[n][3] for c in r[2])
    if bad := list(dict.fromkeys(b for c in cells for b in problems(*c))): sys.exit('nothing drawn\n'+'\n'.join(bad))
    for name in names: draw(name)
