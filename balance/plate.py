# Unpainted relief of the adverse coasts under each distance fix, saved as balance/sheet.png.
# python balance/plate.py      every pick and map hash is checked before anything is drawn
import csv
import hashlib
import sys
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE.parent/'check'))
import plate as C                    # check/plate.py, for the round 32 light, scale, type and spacing
P, NX, NY, MARGIN, GUTTER, INK, SOFT = C.P, C.NX, C.NY, C.MARGIN, C.GUTTER, C.INK, C.SOFT
HEAD, BAND, NAME, FOOT = C.HEAD, C.BAND, C.NAME, C.FOOT

K, CROP = 8, np.s_[180:206, 220:311]  # rows 180 to 205, columns 220 to 310, both ends included
ARMS = [('default', 'Default', 'round 32 as it was'), ('band', 'Band', 'coastal uplift/subsidence width'),
        ('all', 'All', 'remaining distances fixed too')]
PAIRED = [(83010, 'Seed 83010, with its narrow coast enlarged below'),
          (83012, 'Seed 83012, the largest thin strip among the 24 defaults'),
          (84004, 'Seed 84004, the smoothest of the 24 defaults')]
NEW = [(85001, 'largest thin strip of the 12'), (85002, 'least sea of the 12'), (85004, 'smoothest of the 12')]
STATS = [('rugged', 'rugged share', '.1f', '%'), ('mean', 'mean height', ',.0f', ' m'),
         ('sea', 'sea share', '.1f', '%'), ('largest3', 'largest strip', ',.0f', ' cells')]
NOTES = ['North is up. Every full map is 483 × 302 km in 604 m cells, one pixel per cell.',
         'The enlarged strips are 55 × 16 km, 8 × 8 pixels per cell, with no smoothing. Ticks beside the full maps show where they sit.',
         *P.LIGHT,
         'Rugged share is the part of land blocks with at least 600 m of relief in 9 km. Height is averaged over land.',
         'Largest strip is the biggest connected patch of land cells with ground below 0 m three cells away on both sides,',
         'along a row or a column. Cells touching at a corner count as connected.',
         'These are picked as the worst cases, not as typical lands. The crust is unchanged throughout.']

def pick(rows):  # the captions claim extremes, so hold them to the table
    def most(arm, lo, hi, col, f): return f((r for (s, a), r in rows.items() if a == arm and lo <= s < hi), key=lambda r: float(r[col]))['seed']
    got = [most('default', 83000, 85000, 'largest3', max), most('default', 83000, 85000, 'rugged', min),
           most('all', 85000, 86000, 'largest3', max), most('all', 85000, 86000, 'sea', min), most('all', 85000, 86000, 'rugged', min)]
    assert got == ['83012', '84004', '85001', '85002', '85004'], f'worlds.csv now picks {got}'

def read(rows, arm, seed):
    folder = HERE.parent.parent/'32-margins/check/raw' if arm == 'default' else HERE/'raw'
    data = (folder/f'{arm}-{seed}.h').read_bytes(); r = rows[seed, arm]
    assert hashlib.sha256(data).hexdigest() == r['sha256'], f'{arm}-{seed}.h is not the map in worlds.csv'
    return r, P.valid(np.frombuffer(data, '<f4').reshape(NY, NX), f'{arm}-{seed}')

def draw():
    with open(HERE/'worlds.csv', encoding='utf-8', newline='') as f: rows = {(int(r['seed']), r['arm']): r for r in csv.DictReader(f)}
    pick(rows)
    groups = [(head, [(name, remark, *read(rows, arm, seed)) for arm, name, remark in ARMS]) for seed, head in PAIRED]
    groups.append(('New lands with all distances fixed', [(f'Seed {seed}', remark, *read(rows, 'all', seed)) for seed, remark in NEW]))
    strip = NAME+K*26+70
    inner, end = 3*NX+2*GUTTER, HEAD+len(groups)*(BAND+NAME+NY+FOOT)+strip
    im = Image.new('RGB', (inner+2*MARGIN, end+110+46*len(NOTES)), 'white'); d = ImageDraw.Draw(im)
    def text(x, y, s, *a, **k):
        assert not set(s) & set(':;'), f'no colons or semicolons in visible prose, found in {s}'
        P.write(d, x, y, s, *a, **k)
    def rule(y): d.line((MARGIN, y, MARGIN+inner-1, y), INK, 3)
    text(MARGIN, 124, 'Adverse coasts before and after the distance fixes', 84, inner, bold=True)
    text(MARGIN, 190, 'Worst cases only, unpainted relief, one light, one scale', 42, inner, SOFT)
    y = HEAD
    for g, (head, cells) in enumerate(groups):
        rule(y); text(MARGIN, y+72, head, 60, inner, bold=True); y += BAND
        for i, (name, remark, r, h) in enumerate(cells):
            x, top = MARGIN+i*(NX+GUTTER), y+NAME
            text(x, top-18, name, 44, 250, bold=True)
            text(x+NX, top-18, remark, 32, NX-270, SOFT, anchor='rs')
            a = P.shade(h); P.put(im, a, x, top)
            for m, (c, label, form, unit) in enumerate(STATS):
                text(x+m*NX//4, top+NY+54, P.num(float(r[c]), form)+unit, 44, NX//4-14, bold=True)
                text(x+m*NX//4, top+NY+90, label, 30, NX//4-14, SOFT)
            if g == 0:
                d.line((x+220, top-6, x+310, top-6), INK, 5); d.line((x-8, top+180, x-8, top+205), INK, 5)
                z = top+NY+FOOT+NAME
                text(x, z-18, f'{name}, x 220 to 310, y 180 to 205, enlarged {K} times', 32, NX, bold=True)
                P.put(im, P.big(a[CROP], K), x, z)
        y += NAME+NY+FOOT+(strip if g == 0 else 0)
    assert y == end
    rule(end)
    d.rectangle((MARGIN, end+50, MARGIN+round(1e5/P.D)-1, end+60), INK)
    text(MARGIN, end+104, '100 km', 36, 300)
    text(MARGIN, end+144, 'full maps only', 30, 300, SOFT)
    for i, s in enumerate(NOTES): text(MARGIN+420, end+66+i*46, s, 36, inner-420, SOFT)
    im.save(HERE/'sheet.png', dpi=(300, 300)); print(HERE/'sheet.png', im.size)

if __name__ == '__main__':
    P.check()
    draw()
