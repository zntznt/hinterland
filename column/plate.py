# Unpainted relief of four lands with and without borrowed arcs, then one split phase, to column/lands.png.
# python column/plate.py    a missing map stops the sheet
import sys
import numpy as np
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True       # leave the other worktree untouched
sys.path.insert(0, str(HERE.parent.parent/'16-lakes/study'))
import plates as P                   # the same light, type and margins as the earlier sheets

OLD, NEW = HERE.parent.parent/'22-angles/angle/raw', HERE/'raw'
NOTES = ['North is up. Every map is 483 × 302 km, one pixel per 604 m cell.', *P.LIGHT,
         'Every numbered seed is a synthetic land. Dry land is the share of cells above 0 m.',
         'Borrowed arcs fill times when the named coast has no dated record.',
         'In the first four rows both sides follow the same clock. The right side omits the borrowed arcs.',
         'The last row splits one borrowed arc phase of seed 2103, 90–52 Ma, in two at 71 Ma.',
         'On its left the whole second phase is drawn again. On its right only the rate is drawn again.',
         'Compare both with the original seed 2103 at the top left, where that phase is not split.',
         'Ma means millions of years ago.']

def panel(path, name):
    h = P.valid(np.fromfile(path, '<f4').reshape(P.NY, P.NX), path)
    return P.shade(h), name, f'Dry land {100*(h > 0).mean():.1f}%'

def lands():
    rows = [[panel(OLD/f'{s}.h', f'Seed {s}, borrowed arcs kept'),
             panel(NEW/f'{s}-remove.h', f'Seed {s}, borrowed arcs omitted')] for s in range(2103, 2107)]
    rows.append([panel(NEW/'2103-divide.h', 'Seed 2103 split at 71 Ma, whole second phase redrawn'),
                 panel(NEW/'2103-rate.h', 'Seed 2103 split at 71 Ma, rate alone redrawn')])
    im, d, y = P.sheet('Four lands with and without borrowed arcs',
                       'Unpainted relief at one scale, with one split phase in the last row', rows, NOTES)
    rule = y-(P.NY+130)-22           # in the gap above the last row
    d.line((P.MARGIN, rule, im.width-P.MARGIN-1, rule), P.INK, 3)
    im.save(HERE/'lands.png', dpi=(300, 300)); print(HERE/'lands.png', im.size)

if __name__ == '__main__':
    P.check()
    lands()
