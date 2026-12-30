# Unpainted relief sheet of six seeds under four settings, above four real regions, to trial/lands.png.
# python trial/plate.py    a missing map stops the sheet
import sys
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True       # leave the other worktree untouched
sys.path.insert(0, str(HERE.parent.parent/'16-lakes/study'))
import plates as P                   # the same light, type and margins as the earlier sheets
NX, NY, D, MARGIN, GUTTER, INK, SOFT, write = P.NX, P.NY, P.D, P.MARGIN, P.GUTTER, P.INK, P.SOFT, P.write

RUNS = [('base', 'Original settings'), ('width', 'Wider collision range alone'),
        ('river', 'Time-varying river supply alone'), ('both', 'Both changes')]
# event counts and ages from history.mjs
PLACES = [('Mexican analogue', (11, 12), '15 events from 93 Ma to today'), ('Pamir analogue', (13, 14), '8 events from 50 Ma to today'),
          ('Honshu analogue', (15, 16), '11 events from 44 Ma to today')]
# centres from study/tiles.py
REAL = [('mexico', 'Central Mexico', '19.4°N, 98.0°W'), ('afghanistan', 'Central Afghanistan', '34.5°N, 67.0°E'),
        ('japan', 'Central Japan', '36.1°N, 138.0°E'), ('poland', 'Polish lowlands', '52.0°N, 19.0°E')]
ROWS = [(f'Seed {s}, {name}', f'{about}. The same full history in all four panels.',
         [(HERE/f'raw/{s}-{k}.h', label, '') for k, label in RUNS]) for name, seeds, about in PLACES for s in seeds]
ROWS += [('Real terrain', 'Visual references, not targets. These columns do not correspond to the settings above.',
          [(HERE.parent/f'travel/raw/{k}.h', label, where) for k, label, where in REAL])]
NOTES = ['North is up. Every panel is 483 × 302 km, one pixel per 604 m cell.', *P.LIGHT,
         'Collision belts: widths are drawn from 65 to 200 km originally, and from 65 to 350 km in the wider range.',
         'River supply: rivers entering the map are matched to the analogue region, and their water and sediment vary through time.',
         'Rows 1 to 6 are generated lands named for the history they follow, not maps of those places.',
         'River history: Salles et al., HydroShare. '+P.CREDIT]

def height(path):
    a = np.fromfile(path, '<f4')
    assert a.size == NX*NY, f'{path} has {a.size} values, need {NX*NY}'
    return P.valid(a.reshape(NY, NX), path)

def lands():
    head, top, tall = 430, 120, 760   # page heading, row heading, whole row
    inner = 4*NX+3*GUTTER; w = inner+2*MARGIN; right = MARGIN+NX+GUTTER
    end = head+tall*len(ROWS)
    im = Image.new('RGB', (w, end+110+72*len(NOTES)), 'white'); d = ImageDraw.Draw(im)
    write(d, MARGIN, 200, 'Wider collisions and changing rivers', 116, inner, bold=True)
    write(d, MARGIN, 300, 'Six seeds, each grown through its full history under four settings, above four real regions', 60, inner, SOFT)
    for r, (name, about, panels) in enumerate(ROWS):
        y = head+r*tall
        d.line((MARGIN, y, w-MARGIN-1, y), '#d0d0d0', 3)
        write(d, MARGIN, y+82, name, 60, NX, bold=True)
        write(d, right, y+82, about, 48, w-MARGIN-right, SOFT)
        for i, (path, label, where) in enumerate(panels):
            x = MARGIN+i*(NX+GUTTER)
            P.put(im, P.shade(height(path)), x, y+top)
            write(d, x, y+top+NY+62, label, 46, 480 if where else NX, bold=True)
            write(d, x+NX, y+top+NY+62, where, 42, 310, SOFT, anchor='rs')
    d.line((MARGIN, end, w-MARGIN-1, end), INK, 5)
    d.rectangle((MARGIN, end+70, MARGIN+round(1e5/D)-1, end+84), INK)
    write(d, MARGIN, end+146, '100 km', 46, NX)
    for i, s in enumerate(NOTES): write(d, right, end+92+i*72, s, 46, w-MARGIN-right, SOFT)
    im.save(HERE/'lands.png', dpi=(300, 300)); print(HERE/'lands.png', im.size)

if __name__ == '__main__':
    P.check()
    lands()
