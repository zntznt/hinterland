# Unpainted relief, six lands before and after, four real regions and one enlarged lake floor.
# python angle/plate.py          everything, to angle/lands.png
# python angle/plate.py lakes    the lake floor pair alone, to angle/lakes.png
# a missing map stops the sheet
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE.parent/'margin'))  # ahead of this folder, so plate below is margin/plate.py
import plate as M
P, NX, D, K, MARGIN, GUTTER, INK, SOFT, write = M.P, M.NX, M.D, M.K, M.MARGIN, M.GUTTER, M.INK, M.SOFT, M.write

ATLAS = HERE.parent.parent
OLD, NEW, REAL = ATLAS/'21-margin/margin/raw', HERE/'raw', ATLAS/'19-time/travel/raw'
PLACES = [('mexico', 'Central Mexico', '19.4°N, 98.0°W'), ('japan', 'Central Japan', '36.1°N, 138.0°E'),
          ('afghanistan', 'Central Afghanistan', '34.5°N, 67.0°E'), ('poland', 'Polish lowlands', '52.0°N, 19.0°E')]
LAKES = [(OLD/'16-capped.h', 'Seed 16 before', 'Distance sections'), (NEW/'pool.h', 'Seed 16 trial', 'Shared pool capacity')]
CROP = f'Details are {M.CW*D/1e3:.0f} × {M.CH*D/1e3:.0f} km, {K} × {K} pixels per cell, no smoothing.'
CREDIT = 'Real terrain data from Mapzen and AWS Terrain Tiles.'

def angles(events):  # one or two strikes are named, more become a range
    s = sorted({v if v*2 == round(v*2) else round(v) for v in (e['strike'] for e in events)})  # exact halves stay
    s = [f'{v:g}°'.replace('-', '−') for v in s]
    return ' and '.join(s) if len(s) < 3 else f'{s[0]} to {s[-1]}'

def when(events, gaps=()):  # oldest start to youngest end on each trace, pauses included
    parts = []              # borrowed events are left out, and coastal ages split where the record does
    for trace, name in (('interior', 'inland'), ('coast', 'coast'), ('backarc', 'backarc')):
        cuts = [] if trace == 'interior' else [start for start, _ in gaps]
        for older in range(len(cuts), -1, -1):
            e = [v for v in events if v['trace'] == trace and not v.get('unknown') and sum(v['end'] >= c for c in cuts) == older]
            if e: parts.append(f'{name} {max(v["start"] for v in e):g}–{min(v["end"] for v in e):g} Ma at {angles(e)}')
    s = ', '.join(parts)
    return s[0].upper()+s[1:]

def unrecorded(gaps):  # empty for older plans, which draw no line
    s = ' and '.join(f'{round(a, 1):g}–{round(b, 1):g}' for a, b in gaps)
    return s and f'Coast unrecorded {s} Ma, borrowed arc activity'

def grown(raw, seed, label):
    p = json.loads((raw/f'{seed}.json').read_text(encoding='utf-8'))['plan']
    assert p['seed'] == seed, f'{raw/str(seed)}.json describes seed {p["seed"]}'
    gaps = p.get('unknown', [])
    return (P.shade(M.read(raw/f'{seed}.h')), f'Seed {seed} {label}', f'Shortening up to {p["shortening"]*1000:.3g} mm/yr',
            f'Inland {p["older"]}, coast {p["younger"]}', when(p['events'], gaps), unrecorded(gaps))

def floors():
    return (f'Lake floor, enlarged {K}×', 'The same place under two sediment rules',
            [(P.big(P.shade(M.read(path)[M.CUT]), K), name, side) for path, name, side in LAKES], 100)

def sheet(name, title, about, sections, notes, bars):
    # sections of (title, about, panels, room for captions), each panel (picture, name, side[, analogues, ages, gap])
    end = M.HEAD+sum(M.TITLE+(a[0][0].shape[0]+under)*(len(a)//2) for *_, a, under in sections)
    inner = 2*NX+GUTTER; w = inner+2*MARGIN; right = MARGIN+NX+GUTTER
    im = Image.new('RGB', (w, end+90+42*len(notes)), 'white'); d = ImageDraw.Draw(im)
    write(d, MARGIN, 130, title, 84, inner, bold=True)
    write(d, MARGIN, 192, about, 36, inner, SOFT)
    y = M.HEAD
    for head, sub, panels, under in sections:
        d.line((MARGIN, y, w-MARGIN-1, y), INK, 3)
        write(d, MARGIN, y+66, head, 46, NX, bold=True)
        write(d, right, y+66, sub, 32, NX, SOFT)
        y += M.TITLE
        for i, (a, label, side, *more) in enumerate(panels):
            high, wide = a.shape
            x, top = MARGIN+i%2*(NX+GUTTER), y+i//2*(high+under)
            foot = top+high
            P.put(im, a, x, top)
            write(d, x, foot+44, label, 34, wide, bold=True)
            write(d, x+wide, foot+44, side, 28, wide-d.textlength(label, P.font(34, True))-24, SOFT, anchor='rs')
            if more:
                write(d, x, foot+86, more[0], 30, wide)
                rows = M.wrap(d, more[1], wide)
                assert len(rows) <= 2, f'{label} has ages too long for its caption'
                for r, s in enumerate(rows): write(d, x, foot+122+r*34, s, M.HISTORY, wide, SOFT)
                if more[2]: write(d, x, foot+122+len(rows)*34, more[2], M.HISTORY, wide)
        y += (high+under)*(len(panels)//2)
    d.line((MARGIN, end, w-MARGIN-1, end), INK, 3)
    d.rectangle((MARGIN, end+44, MARGIN+round(1e5/D)-1, end+53), INK)  # one bar, since details are K times larger
    for i, s in enumerate(bars): write(d, MARGIN, end+92+i*38, s, 28, 360)
    for i, s in enumerate(notes): write(d, MARGIN+400, end+58+i*42, s, 28, inner-400, SOFT)
    im.save(HERE/name, dpi=(300, 300)); print(HERE/name, im.size)

def lakes():
    sheet('lakes.png', 'Rings on the floor of one lake', 'Unpainted relief of seed 16, the same crop on both sides', [floors()],
          ['North is up. Seed 16 is a generated land.', CROP, *P.LIGHT], [f'{100//K} km'])

def lands():
    pairs = [grown(raw, seed, label) for seed in M.SEEDS for raw, label in ((OLD, 'before'), (NEW, 'after'))]
    real = [(P.shade(M.read(REAL/f'{key}.h')), name, where) for key, name, where in PLACES]
    sheet('lands.png', 'Six lands before and after', 'Unpainted relief at one scale, above four real regions and one lake floor', [
        ('Generated lands', 'Before on the left, after on the right', pairs, 224),
        ('Real terrain', 'Same size, light and scale as the lands above', real, 100), floors()], [
        'North is up. Whole maps are 483 × 302 km, one pixel per 604 m cell.', CROP, *P.LIGHT,
        'Every numbered seed is a synthetic land. Each pair shares one random seed.',
        'Several inputs changed together, so no difference has a single known cause.',
        'Belt names are real places whose event dates were borrowed, not places shown.',
        'Ages are in millions of years (Ma), oldest start to youngest end with pauses included.',
        'Unrecorded means the named coast has no dated record for that interval.',
        'The model fills it with arcs active elsewhere then, left out of the coast ages.',
        'Angles are strike relative to the margin, and 0° runs parallel to it.',
        'Shortening is the limit shared by all thrusts active at the same time.',
        'Real places are visual references, not targets.', CREDIT],
        ['100 km in whole maps', f'{100//K} km in details'])

def check():
    P.check()
    e = [dict(trace='interior', start=93, end=80, strike=-20), dict(trace='interior', start=55, end=43, strike=15.4),
         dict(trace='coast', start=2, end=.34, strike=0), dict(trace='coast', start=.34, end=0, strike=-.2)]
    assert when(e) == 'Inland 93–43 Ma at −20° and 15°, coast 2–0 Ma at 0°', when(e)
    assert angles([dict(strike=v) for v in (30, -5, 10)]) == '−5° to 30°'
    assert angles([dict(strike=v) for v in (67.5, 22.5)]) == '22.5° and 67.5°'
    e = [dict(trace='coast', start=90, end=40, strike=45), dict(trace='coast', start=40, end=32, strike=15, unknown=True),
         dict(trace='coast', start=32, end=0, strike=0)]
    assert when(e, [[40, 32]]) == 'Coast 90–40 Ma at 45°, coast 32–0 Ma at 0°', when(e, [[40, 32]])
    assert unrecorded([[93.46, 90]]) == 'Coast unrecorded 93.5–90 Ma, borrowed arc activity' and not unrecorded([])

if __name__ == '__main__':
    check()
    {'lands': lands, 'lakes': lakes}[sys.argv[1] if len(sys.argv) > 1 else 'lands']()
