# Unpainted relief of eighteen lands, old 27 beside new 28, four real places, and three lands taken in stages.
# python ranges/plate.py            every picture
# python ranges/plate.py NAME ...   any of sheet part1 part2 part3 real stages, saved as ranges/NAME.png
# every row and map is checked before anything is drawn, a blank number prints as a dash and is named in the log
import csv
import hashlib
import sys
import numpy as np
from functools import cache
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ATLAS = HERE.parent.parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(ATLAS/'16-lakes/study'))
import plates as P                   # the same light, type and margins as the earlier sheets
NX, NY, D, MARGIN, GUTTER, INK, SOFT, write = P.NX, P.NY, P.D, P.MARGIN, P.GUTTER, P.INK, P.SOFT, P.write

TABLES = {'27': ATLAS/'27-shores/shores/results.csv', '28': HERE/'results.csv', 'stages': HERE/'stages.csv'}  # maps sit in raw beside each
SEEDS = range(2101, 2119)
REAL = {'mexico': 'Mexico', 'japan': 'Central Japan', 'afghanistan': 'Afghanistan', 'poland': 'Poland'}
HEAD, TOP = 230, 80                  # page heading, room above each map for its name
TALL = TOP+NY+150

def pct(v): return P.num(v, '.0f' if v >= 99.95 else '.1f')+'%'
def ratio(v): return P.num(v, '.3f')+'×'
STATS = [('land', 'land', '', 0, pct), ('mean', 'mean dry', 'height', 112, lambda v: P.num(v)+' m'), ('rugged', 'rugged', '', 248, pct),
         ('plains', 'plains', '', 360, P.num), ('biggest', 'largest', 'plain', 446, pct),
         ('people', 'people', 'travel', 560, ratio), ('messages', 'messages', 'travel', 684, ratio)]  # column, label, offset, format

NOTES = ['North is up. Every map is 483 × 302 km, one pixel per 604 m cell.', *P.LIGHT,
         'Land is the share of the frame above 0 m. Mean dry height averages dry ground only.',
         'Rugged is the share of 8 × 8 cell blocks holding at least 600 m of dry relief.',
         'Only blocks more than 60% dry are counted.',
         'A plain is mostly gentle ground, under 8% grade, with no more than 91 m of height range nearby.',
         'Nearby means a window 9.7 km across. Plains smaller than 93 km² are not counted.',
         'Largest plain is its share of all land. This measures topography.',
         'Travel is the time of a round trip divided by its time with land slopes removed.',
         'It is averaged over productive land that can be reached. 1.000× means equal times as shown.',
         'People and messages move at different speeds, each by its fastest mix of land, river and sea.',
         'A dash marks a missing result.']
RECORD = 'The place name beside each version is the real coast whose dated record that land carries.'

# a cell is (table, row name, heading, tag), and {} in a tag becomes the coastal record
def pairs(seeds): return [(v, str(s), f'Seed {s}', tag) for s in seeds for v, tag in (('27', 'Old 27, {}'), ('28', 'New 28, {}'))]

def stages(seed):
    return [('27', str(seed), f'Seed {seed}', 'Old 27'), ('stages', f'base-{seed}', f'Seed {seed}', 'Shore and cone changes alone'),
            ('stages', f'paired-{seed}', f'Seed {seed}', 'Control, compression unchanged' if seed == 2118 else 'Shortening added')]

ABOUT = 'Unpainted relief under one light at one scale, old on the left and new on the right.'
PICTURES = {  # title, line under it, columns, cells, notes
    'sheet': ('Eighteen lands, old 27 beside new 28', ABOUT+' Every seed from 2101 to 2118.', 2, pairs(SEEDS), [*NOTES, RECORD]),
    **{f'part{i+1}': (f'Old 27 beside new 28, part {i+1} of 3', f'{ABOUT} Seeds {part[0]} to {part[-1]}.', 2, pairs(part), [*NOTES, RECORD])
       for i, part in enumerate(SEEDS[k:k+6] for k in (0, 6, 12))},
    'real': ('Four real places', 'Unpainted relief under the same light and at the same scale as the eighteen lands', 2,
             [('28', key, name, 'Real terrain') for key, name in REAL.items()], [*NOTES, 'Real terrain from Mapzen via AWS Terrain Tiles.']),
    'stages': ('Three lands, one change at a time', 'Old 27, then the shore and cone changes alone, then shortening added to those', 3,
               [c for s in (2113, 2118, 2104) for c in stages(s)], [*NOTES, 'Seed 2118 is the control. Its compression is unchanged.'])}

@cache
def table(key):
    if not TABLES[key].exists(): return {}
    with open(TABLES[key], encoding='utf-8', newline='') as f: rows = list(csv.DictReader(f))
    named = {r['name'].strip(): r for r in rows}
    assert len(named) == len(rows), f'{TABLES[key]} repeats a name'
    return named

def raw(key, name): return TABLES[key].parent/f'raw/{name}.h'

def read(path): return P.valid(np.fromfile(path, '<f4').reshape(NY, NX), path)

def stat(s, show):
    s = (s or '').strip()
    return show(float(s)) if s and np.isfinite(float(s)) else '–'

def missing(key, name):  # everything that stops this cell being drawn
    r, path, bad = table(key).get(name), raw(key, name), []
    if r is None: bad.append(f'{TABLES[key]} has no row {name}')
    else:
        bad += [f'{TABLES[key]} has no column {c}' for c, *_ in STATS if c not in r]
        for c, *_, show in STATS:
            if c in r and stat(r[c], show) == '–': print(f'blank {c} for {name} in {TABLES[key]}')
    if not path.exists(): bad.append(f'{path} is missing')
    elif path.stat().st_size != NX*NY*4: bad.append(f'{path} is {path.stat().st_size} bytes, need {NX*NY*4}')
    elif r and r.get('sha256') and hashlib.sha256(path.read_bytes()).hexdigest() != r['sha256']: bad.append(f'{path} is not the map its row measured')
    return bad

def draw(name):
    title, about, cols, cells, notes = PICTURES[name]
    inner, end = cols*NX+(cols-1)*GUTTER, HEAD+TALL*-(-len(cells)//cols)
    im = Image.new('RGB', (inner+2*MARGIN, end+80+42*len(notes)), 'white'); d = ImageDraw.Draw(im)
    write(d, MARGIN, 124, title, 76, inner, bold=True)
    write(d, MARGIN, 182, about, 34, inner, SOFT)
    for y in (*range(HEAD, end, TALL), end): d.line((MARGIN, y, MARGIN+inner-1, y), INK, 3)
    for i, (key, row, head, tag) in enumerate(cells):
        r, x, y = table(key)[row], MARGIN+i%cols*(NX+GUTTER), HEAD+i//cols*TALL
        record = (r.get('record') or '').strip() or 'no record'
        write(d, x, y+55, head, 36, NX, bold=True)
        write(d, x+NX, y+55, tag.format(record[:1].upper()+record[1:]), 28, NX-d.textlength(head, P.font(36, True))-30, SOFT, anchor='rs')
        P.put(im, P.shade(read(raw(key, row))), x, y+TOP)
        foot = y+TOP+NY
        for (c, label, more, dx, show), (*_, after, _) in zip(STATS, [*STATS[1:], (NX+10, None)]):
            wide = after-dx-10       # keeps each number clear of the next
            write(d, x+dx, foot+46, stat(r[c], show), 34, wide, bold=True)
            write(d, x+dx, foot+77, label, 25, wide, SOFT)
            write(d, x+dx, foot+104, more, 25, wide, SOFT)
    d.rectangle((MARGIN, end+44, MARGIN+round(1e5/D)-1, end+53), INK)
    write(d, MARGIN, end+92, '100 km', 28, 280)
    for i, s in enumerate(notes): write(d, MARGIN+300, end+58+i*42, s, 28, inner-300, SOFT)
    im.save(HERE/f'{name}.png', dpi=(300, 300)); print(HERE/f'{name}.png', im.size)

if __name__ == '__main__':
    P.check()
    assert [stat(s, pct) for s in ('', None, 'nan', '0', '99.97')] == ['–', '–', '–', '0.0%', '100%']
    assert ratio(1.0139) == '1.014×' and [c[1] for c in PICTURES['sheet'][3][::2]] == [str(s) for s in SEEDS]
    assert sum((PICTURES[f'part{i}'][3] for i in (1, 2, 3)), []) == PICTURES['sheet'][3], 'the parts must split the sheet'
    names = sys.argv[1:] or list(PICTURES)
    if odd := set(names)-set(PICTURES): sys.exit(f'no picture called {", ".join(sorted(odd))}, choose from {" ".join(PICTURES)}')
    cells = dict.fromkeys(c[:2] for n in names for c in PICTURES[n][3])
    if bad := list(dict.fromkeys(b for c in cells for b in missing(*c))): sys.exit('nothing drawn\n'+'\n'.join(bad))
    if 'stages' in names:
        gap = np.abs(read(raw('stages', 'paired-2118'))-read(raw('stages', 'base-2118'))).max()
        print(f'control 2118, largest height change between the last two columns {gap:.3f} m')
    for name in names: draw(name)
