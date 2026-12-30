# Unpainted relief sheet of six generated pairs and four real regions, from study/raw/*.h to study/lands.png.
# python study/plate.py    a missing map stops the sheet
import sys
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True       # leave the other worktree untouched
sys.path.insert(0, str(HERE.parent.parent/'16-lakes/study'))
import plates as P                   # the same light, type and margins as the earlier sheets
NX, NY, D, MARGIN, GUTTER, INK, SOFT, write = P.NX, P.NY, P.D, P.MARGIN, P.GUTTER, P.INK, P.SOFT, P.write

# ages from episodes.mjs
PAIRS = [('Mexican arcs', (11, 12), 'Single: volcanic arc, 20 Ma to today. Sequence: adds an earlier arc, 24 to 20 Ma.'),
         ('Pamir', (13, 14), 'Single: collision, 25 Ma to today. Sequence: adds rifting, 7 Ma to today.'),
         ('Fossa Magna', (15, 16), 'Single: collision, 15 Ma to today. Sequence: adds earlier rifting, 18 to 14 Ma.')]
# centres from tiles.py
REAL = [('mexico', 'Central Mexico', '19.4°N, 98.0°W'), ('afghanistan', 'Central Afghanistan', '34.5°N, 67.0°E'),
        ('japan', 'Central Japan', '36.1°N, 138.0°E'), ('poland', 'Polish lowlands', '52.0°N, 19.0°E')]
ROWS = [(name, about, [(f'{s}-{k}', f'Seed {s}, {word}', '') for s in seeds for k, word in (('one', 'single'), ('seq', 'sequence'))])
        for name, seeds, about in PAIRS] + [('Real terrain', 'Visual references, not targets.', REAL)]
NOTES = ['North is up. Every panel is 483 × 302 km, one pixel per 604 m cell.', *P.LIGHT,
         'Rows 1 to 3 are generated lands named for the history they follow, not maps of those places.', P.CREDIT]

def height(key):
    a = np.fromfile(HERE/f'raw/{key}.h', '<f4')
    assert a.size == NX*NY, f'{key} has {a.size} values, need {NX*NY}'
    return P.valid(a.reshape(NY, NX), key)

def lands():
    head, top, tall = 430, 120, 760   # page heading, row heading, whole row
    inner = 4*NX+3*GUTTER; w = inner+2*MARGIN; right = MARGIN+NX+GUTTER
    end = head+tall*len(ROWS)
    im = Image.new('RGB', (w, end+470), 'white'); d = ImageDraw.Draw(im)
    write(d, MARGIN, 200, 'Generated lands and real regions', 116, inner, bold=True)
    write(d, MARGIN, 300, 'Three histories, each grown from two seeds as a single event and as a sequence, above four real regions', 60, inner, SOFT)
    for r, (name, about, panels) in enumerate(ROWS):
        y = head+r*tall
        d.line((MARGIN, y, w-MARGIN-1, y), '#d0d0d0', 3)
        write(d, MARGIN, y+82, name, 60, NX, bold=True)
        write(d, right, y+82, about, 48, w-MARGIN-right, SOFT)
        for i, (key, label, where) in enumerate(panels):
            x = MARGIN+i*(NX+GUTTER)
            P.put(im, P.shade(height(key)), x, y+top)
            write(d, x, y+top+NY+62, label, 46, 480, bold=True)
            write(d, x+NX, y+top+NY+62, where, 42, 310, SOFT, anchor='rs')
    d.line((MARGIN, end, w-MARGIN-1, end), INK, 5)
    d.rectangle((MARGIN, end+70, MARGIN+round(1e5/D)-1, end+84), INK)
    write(d, MARGIN, end+146, '100 km', 46, NX)
    for i, s in enumerate(NOTES): write(d, right, end+92+i*72, s, 46, w-MARGIN-right, SOFT)
    im.save(HERE/'lands.png', dpi=(300, 300)); print(HERE/'lands.png', im.size)

if __name__ == '__main__':
    P.check()
    lands()
