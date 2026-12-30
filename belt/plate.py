# Unpainted relief of seeds 13, 14 and 16 under each river and shortening rule, with enlarged details, to belt/lands.png.
# python belt/plate.py    a missing map stops the sheet; the floor test column appears once 16-fixed.h and 13-fixed.h both exist
import sys
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True       # leave the other worktree untouched
sys.path.insert(0, str(HERE.parent.parent/'16-lakes/study'))
import plates as P                   # the same light, type and margins as the earlier sheets
NX, NY, D, MARGIN, GUTTER, INK, SOFT, write = P.NX, P.NY, P.D, P.MARGIN, P.GUTTER, P.INK, P.SOFT, P.write

RAW, OLD = HERE/'raw', HERE.parent.parent/'19-time/trial/raw'
K = 5                                # pixels per cell in every detail
CAP = {13: 13, 14: 13, 16: 5}        # mm a year, from trial/history.mjs
COLS = [(OLD, 'both', 'Previous reference', 'Matched rivers × worldwide multiplier, no ceiling'),
        (RAW, 'open', 'Multiplier removed', 'Matched rivers alone, no ceiling'),
        (RAW, 'capped', 'Shortening ceiling added', 'No multiplier, shared ceiling of {} mm a year')]
FLOOR = (RAW, 'fixed', 'Floor test', '')
# event counts and ages from trial/history.mjs
MAPS = [(13, 'Pamir analogue', '8 events from 50 Ma to today'), (14, 'Pamir analogue', '8 events from 50 Ma to today'),
        (16, 'Honshu analogue', '11 events from 44 Ma to today')]
# seed, name, first and end column, first and end row, extra
DETAILS = [(16, 'plain', 630, 790, 100, 270, ''), (13, 'south', 400, 500, 400, 500, ''),
           # columns 500 to 799 are wider than a panel at 5x, so they are shown as two overlapping halves
           (13, 'north-east A', 500, 660, 0, 100, ' A and B share columns 640 to 659.'),
           (13, 'north-east B', 640, 800, 0, 100, ' A and B share columns 640 to 659.')]
NOTES = ['North is up. Whole maps are 483 × 302 km, one pixel per 604 m cell.',
         f'Details are cut from the same shaded maps, {K} × {K} pixels per cell, no smoothing.', *P.LIGHT,
         'Columns and rows count from 0 at the north-west corner of the map.',
         'Matched rivers: rivers entering the map are matched to the analogue region.',
         'Worldwide multiplier: scales their water and sediment through time. Salles et al., HydroShare.',
         'Shortening ceiling: one limit shared by all thrusts active at the same time.',
         'These are generated lands named for the history they follow, not maps of those places.']

def height(path):
    a = np.fromfile(path, '<f4')
    assert a.size == NX*NY, f'{path} has {a.size} values, need {NX*NY}'
    return P.valid(a.reshape(NY, NX), path)

def lands():
    floor = all((RAW/f'{s}-fixed.h').exists() for s in (16, 13))
    cols = COLS+[FLOOR]*floor
    shaded = {(s, key): P.shade(height(folder/f'{s}-{key}.h')) for s, *_ in MAPS for folder, key, *_ in cols
              if key != 'fixed' or (folder/f'{s}-{key}.h').exists()}
    whole = np.s_[:, :]
    rows = [(s, f'Seed {s}, {name}', f'{about}. The same full history in every panel.', whole, 1) for s, name, about in MAPS]
    rows += [(s, f'Seed {s}, {name}', f'Columns {a} to {b-1}, rows {c} to {e-1}. {(b-a)*D/1e3:.0f} × {(e-c)*D/1e3:.0f} km, enlarged {K}×.{extra}',
              np.s_[c:e, a:b], K) for s, name, a, b, c, e, extra in DETAILS]
    tall = [120+(NY if k == 1 else (cut[0].stop-cut[0].start)*k)+160 for *_, cut, k in rows]  # heading, picture, labels
    head = 430; end = head+sum(tall)
    inner = len(cols)*NX+(len(cols)-1)*GUTTER; w = inner+2*MARGIN; right = MARGIN+NX+GUTTER
    im = Image.new('RGB', (w, end+110+72*len(NOTES)), 'white'); d = ImageDraw.Draw(im)
    write(d, MARGIN, 200, 'River multiplier and shortening ceiling', 116, inner, bold=True)
    write(d, MARGIN, 300, 'Three seeds, each grown through its full history under each rule, then enlarged details', 60, inner, SOFT)
    y = head
    for r, ((s, name, about, cut, k), t) in enumerate(zip(rows, tall)):
        first = r == len(MAPS)       # a heavier rule where the details begin
        d.line((MARGIN, y, w-MARGIN-1, y), INK if first else '#d0d0d0', 5 if first else 3)
        write(d, MARGIN, y+82, name, 60, NX, bold=True)
        write(d, right, y+82, about, 48, w-MARGIN-right, SOFT)
        top, foot = y+120, y+t-160
        for i, (_, key, label, effect) in enumerate(cols):
            x = MARGIN+i*(NX+GUTTER)
            if (s, key) in shaded: P.put(im, P.big(shaded[s, key][cut], k), x, top)
            else:
                d.rectangle((x, top, x+NX-1, foot-1), outline='#d0d0d0', width=3)
                write(d, x+NX//2, (top+foot)//2, 'Not tested', 60, NX, SOFT, anchor='mm')
                effect = f'Not tested on seed {s}'
            write(d, x, foot+58, label, 46, NX, bold=True)
            write(d, x, foot+108, effect.format(CAP[s]), 36, NX, SOFT)
        y += t
    d.line((MARGIN, end, w-MARGIN-1, end), INK, 5)
    d.rectangle((MARGIN, end+70, MARGIN+round(1e5/D)-1, end+84), INK)
    write(d, MARGIN, end+146, '100 km in whole maps', 46, NX)
    write(d, MARGIN, end+206, f'{100//K} km in details', 46, NX)  # the same bar, since details are K times larger
    for i, s in enumerate(NOTES): write(d, right, end+92+i*72, s, 46, w-MARGIN-right, SOFT)
    im.save(HERE/'lands.png', dpi=(300, 300)); print(HERE/'lands.png', im.size, f'{len(cols)} columns')

if __name__ == '__main__':
    P.check()
    assert all(0 <= a < b <= NX and 0 <= c < e <= NY and (b-a)*K <= NX for _, _, a, b, c, e, _ in DETAILS), 'details must fit the map and the column'
    lands()
