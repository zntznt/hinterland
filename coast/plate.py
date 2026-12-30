# One sheet of the locked coastal test, coast/test.csv, coast/lines.csv and coast/raw/*.h to coast/sheet.png.
# python -I coast/plate.py
import csv, math
from pathlib import Path
from statistics import median
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
W, H, L, R = 2600, 3370, 110, 2490   # page, then left and right text edges
INK, SOFT, HAIR = '#181818', '#5c5c5c', '#e2e2e2'
BAND, REAL, EACH = '#dccfb9', '#6b4a2f', '#cdbfa8'   # browns are always measured ground
GOOD, BAD = '#0e3d7e', '#c8281a'
PLACES = {'Makran': 'Pakistan', 'Crete': 'Greece', 'Java': 'Indonesia'}
METRICS = {'relief_m': ('Relief above local base', 'm', ',.0f', 1), 'width_km': ('Width at half relief', 'km', ',.1f', .1),
           'offset_km': ('Crest distance from shore', 'km', ',.1f', .1)}   # title, unit, format, rounding slack
ROWS, COLS, C = 300, 83, .604        # frame cells and cell size in km
K, Z = 9.4, 3                        # page pixels per km, then supersampling
LO, HI, REACH = -20, 110, 100        # map window and inland search limit in km
MW, SW, T = round((HI-LO)*K), round(REACH*K), round(COLS*C*K)   # map width, section width, shared height
SX = R-SW
SEA = (205, 221, 230)
STOPS = (0, 300, 1000, 2000, 3000)   # one height ramp in m for all three coasts
RAMP = ((222, 229, 208), (238, 228, 200), (216, 187, 145), (164, 124, 92), (244, 240, 236))

im = Image.new('RGB', (W, H), 'white')
d = ImageDraw.Draw(im)

def font(size, bold=False):  # as in height/plate.py
    try: return ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', size, index=int(bold))
    except OSError: return ImageFont.load_default(size)

def write(x, y, s, size=26, fill=INK, bold=False, anchor='ls', width=R-L, halo=0):
    assert not set(s) & set(':;'), s
    while d.textlength(s, font(size, bold)) > width: size -= 1
    if size < 18: print('small text', size, s)
    d.text((x, y), s, fill, font(size, bold), anchor=anchor, stroke_width=halo, stroke_fill='white')  # y is the baseline
    return x+d.textlength(s, font(size, bold))

def num(v, f=',.0f'):
    if not math.isfinite(v): return '–'
    return format(round(v) or 0 if f.endswith('.0f') else v, f).replace('-', '−')

def clean(s): return ' '.join(s.replace(':', ',').replace(';', ',').split())

def load(name, words):
    with open(HERE/name, newline='', encoding='utf-8') as f:
        return [{k: clean(v) if k in words else float(v or 'nan') for k, v in r.items()} for r in csv.DictReader(f)]

def ticks(lo, hi):  # round steps covering lo to hi
    raw = (hi-lo)/7; p = 10.**math.floor(math.log10(raw))
    step = next(m*p for m in (1, 2, 5, 10) if m*p >= raw*(1-1e-9))
    return [i*step for i in range(math.floor(lo/step), math.ceil(hi/step)+1)]

def dot(x, c, ok, r=13):  # filled for pass, ring for fail, smooth edges
    for rad, fill in ((r+3, 'white'), (r, GOOD if ok else BAD)) + (() if ok else ((r-6, 'white'),)):
        m = Image.new('L', (rad*16, rad*16)); ImageDraw.Draw(m).ellipse((0, 0, rad*16-1, rad*16-1), 255)
        im.paste(fill, (round(x)-rad, c-rad), m.resize((rad*2, rad*2), Image.LANCZOS))

def legend(x, y, items):  # each item is a sample drawer, its width and its words
    for draw, w, s in items:
        draw(x, y-9); x = write(x+w+14, y, s, 26, SOFT)+50

def crests(draw, pts, s=1):  # white dots with one dark outline, joined where they touch
    for r, fill in ((5.5*s, INK), (3.4*s, 'white')):
        for x, y in pts: draw.ellipse((x-r, y-r, x+r, y+r), fill)

def results(rows):
    good = sum(r['passed'] == 1 for r in rows)
    write(L, 130, f'{good} of 9 coastal checks pass', 66, bold=True)
    write(L, 186, 'One prediction of coastal relief, fixed before the terrain was fetched, checked against three real coasts. '
          f'The gate needs all 9, so it {"passes" if good == 9 else "fails"}.', 34, SOFT)
    legend(L, 262, [(lambda x, c: d.rectangle((x, c-14, x+48, c+14), BAND), 48, 'Real, 16th to 84th percentile of lines'),
                    (lambda x, c: d.rectangle((x+8, c-20, x+13, c+20), REAL), 20, 'Real median'),
                    (lambda x, c: d.rectangle((x+9, c-20, x+11, c+20), INK), 20, 'Predicted value'),
                    (lambda x, c: dot(x+13, c, True), 26, 'Pass'), (lambda x, c: dot(x+13, c, False), 26, 'Fail')])
    top, step, wide = 415, 130, 640
    end = top+3*step
    for i, name in enumerate(PLACES):
        y = top+i*step
        d.line((L, y, R, y), HAIR, 2)
        write(L, y+52, name, 30, bold=True)
        write(L, y+102, f'{sum(r["passed"] == 1 for r in rows if r["range"] == name)} of 3 pass', 24, SOFT)
    d.line((L, end, R, end), HAIR, 2)
    for i, (key, (title, unit, f, _)) in enumerate(METRICS.items()):
        x0 = R-wide-(2-i)*(wide+70)
        part = {r['range']: r for r in rows if r['metric'] == key}
        p = part['Makran']['predicted']
        write(x0, 350, f'{title}, {unit}', 30, bold=True, width=wide)
        write(x0, 390, f'Predicted {num(p, ",.4g")} {unit} for every coast', 26, SOFT)
        t = ticks(0, max(v for r in part.values() for v in (r['predicted'], r['p84'], r['median']) if math.isfinite(v)))
        X = lambda v: round(x0+v/t[-1]*wide)
        for v in t:
            d.line((X(v), top, X(v), end), HAIR if v else SOFT, 2)
            write(X(v), end+34, num(v, ',.6g'), 24, SOFT, anchor='ms')
        for j, name in enumerate(PLACES):
            r, c = part[name], top+j*step+42
            if math.isfinite(r['p16']+r['p84']+r['median']):
                d.rectangle((X(r['p16']), c-14, X(r['p84']), c+14), BAND)
                d.rectangle((X(r['median'])-2, c-20, X(r['median'])+3, c+20), REAL)
        d.line((X(p), top, X(p), end), INK, 3)
        for j, name in enumerate(PLACES):
            r, y, ok = part[name], top+j*step, part[name]['passed'] == 1
            dot(X(p), y+42, ok)
            write(x0+10, y+102, f'Median {num(r["median"], f)}, range {num(r["p16"], f)} to {num(r["p84"], f)}', 24, width=wide-110, halo=5)
            write(x0+wide-6, y+102, 'Pass' if ok else 'Fail', 26, GOOD if ok else BAD, True, 'rs', halo=5)

def paint(h):  # shaded land with light from the upper left, flat water
    z = np.maximum(h, 0.)
    gy, gx = np.gradient(z*5/(C*1000))   # slopes steepened five times for shading only
    light = (gx+gy+1.4)/np.sqrt((gx**2+gy**2+1)*2)/1.4*2**.5   # flat ground is 1
    rgb = np.stack([np.interp(z, STOPS, c) for c in zip(*RAMP)], -1)*np.clip(light, .55, 1.2)[..., None]
    rgb[h <= 0] = SEA
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))

def profile(h, r):  # heights northward from the shore cell to the first wet cell or the search limit
    col = h[:int(r['shore_row'])+1, int(r['line'])][::-1][:int(REACH/C)+1]
    wet = np.flatnonzero(col <= 0)
    return col[:wet[0]] if wet.size else col

def ramp(x, c):
    for i in range(240): d.line((x+i, c-14, x+i, c+14), tuple(round(float(np.interp(i*3000/239, STOPS, v))) for v in zip(*RAMP)))

def landscape(rows, lines, frames):
    shores = [r for r in lines if math.isfinite(r['shore_row'])]
    cuts = {n: [(r, profile(frames[n], r)) for r in shores if r['range'] == n] for n in PLACES}
    high = ticks(0, max(float(p.max()) for v in cuts.values() for _, p in v))
    ahead = next(r['predicted'] for r in rows if r['metric'] == 'offset_km')   # predicted crest distance in km
    d.line((L, 900, R, 900), INK, 3)
    write(L, 968, 'The three real coasts', 42, bold=True)
    write(L, 1014, 'Same distance and height scales throughout. Each map shows 50 km of coast with the sea at left and north at right. '
          f'Sections stand {T/high[-1]*1000/K:.0f} times taller than true.', 28, SOFT)
    legend(L, 1072, [(lambda x, c: d.rectangle((x, c-14, x+48, c+14), SEA), 48, 'At or below sea level'),
                     (ramp, 240, 'Land height, 0 to 3,000 m or more')])
    legend(SX, 1072, [(lambda x, c: d.line((x, c, x+48, c), EACH, 3), 48, 'One line'),
                      (lambda x, c: d.line((x, c, x+48, c), REAL, 6), 48, 'Median where most lines are on land')])
    legend(L, 1116, [(lambda x, c: crests(d, [(x+6+i*9, c) for i in range(5)]), 48, 'Measured crest on each line'),
                     (lambda x, c: d.rectangle((x+9, c-16, x+11, c+16), INK), 20, f'Predicted crest, {num(ahead, ",.4g")} km from shore')])
    for i, (name, place) in enumerate(PLACES.items()):
        y, h = 1150+i*640, frames[name]
        mine = [r for r in rows if r['range'] == name]
        x = write(L, y+36, name, 34, bold=True)
        write(x+18, y+36, f'{place}, {num(min(r["n"] for r in mine))} of {COLS} lines measured, '
              f'{sum(r["passed"] == 1 for r in mine)} of 3 checks pass', 26, SOFT, width=MW-(x+18-L))
        write(SX, y+36, 'Height above sea level, m', 24, SOFT)
        y += 56
        # Map, a clockwise turn of the north-up frame, zero at the median shoreline
        zero = median(r['shore_row'] for r, _ in cuts[name])
        px = lambda row: ((zero-row)*C-LO)*K*Z
        tile = Image.new('RGB', (MW*Z, T*Z), 'white'); t = ImageDraw.Draw(tile)
        tile.paste(paint(np.rot90(h, -1)).resize((round(ROWS*C*K*Z), T*Z), Image.BICUBIC), (round(px(ROWS-.5)), 0))
        cell = T*Z/COLS; pts = []
        for r, _ in cuts[name]:
            a, b, s = r['line']*cell, (r['line']+1)*cell, r['shore_row']
            t.rectangle((px(s+.5)-2, a, px(s+.5)+2, b), SOFT)
            q = px(s-ahead/C)
            t.rectangle((q-9, a, q+9, b), 'white'); t.rectangle((q-4, a, q+4, b), INK)
            if math.isfinite(r['crest_row']): pts.append((px(r['crest_row']), (a+b)/2))
        crests(t, pts, Z)
        im.paste(tile.resize((MW, T), Image.LANCZOS), (L, y))
        n = L+MW-24   # north arrow
        d.rounded_rectangle((n-176, y+16, n+8, y+60), 8, 'white')
        write(n-162, y+47, 'North', 24)
        d.line((n-88, y+38, n-14, y+38), INK, 3); d.polygon((n-16, y+29, n-16, y+47, n, y+38), INK)
        # Section, every line from its own shoreline
        tile = Image.new('RGB', (SW*Z, T*Z), 'white'); t = ImageDraw.Draw(tile)
        P = lambda k, v: (k*C*K*Z, (1-float(v)/high[-1])*(T*Z-1))
        for v in high: t.line((0, P(0, v)[1], SW*Z, P(0, v)[1]), HAIR, 2*Z)
        grid = np.full((len(cuts[name]), int(REACH/C)+1), np.nan)
        for j, (r, p) in enumerate(cuts[name]):
            grid[j, :len(p)] = p
            t.line([P(0, 0)]+[P(k, v) for k, v in enumerate(p)], EACH, Z)
        t.line((ahead*K*Z, 0, ahead*K*Z, T*Z), INK, 3*Z)
        most = np.isfinite(grid).sum(0) > COLS/2
        if most.sum() > 1: t.line([P(k, v) for k, v in enumerate(np.nanmedian(grid[:, most], 0))], REAL, 5*Z, 'curve')
        crests(t, [P(r['shore_row']-r['crest_row'], h[int(r['crest_row']), int(r['line'])])
                   for r, _ in cuts[name] if math.isfinite(r['crest_row'])], Z)
        im.paste(tile.resize((SW, T), Image.LANCZOS), (SX, y))
        for v in high: write(SX-14, round(y+(1-v/high[-1])*T)+8, num(v), 24, SOFT, anchor='rs')
        for x0, a, b in ((L, LO, HI), (SX, 0, REACH)):
            d.line((x0, y+T, x0+(b-a)*K, y+T), SOFT, 2)
            for v in range(a, b+1, 20):
                d.line((x0+(v-a)*K, y+T, x0+(v-a)*K, y+T+8), SOFT, 2)
                write(x0+(v-a)*K, y+T+34, num(v), 24, SOFT, anchor='ms')
        write(L, y+T+66, 'Distance north of the median shoreline, km', 22, SOFT)
        write(SX, y+T+66, 'Distance inland from the shoreline of each line, km', 22, SOFT)

def notes():
    d.line((L, 3086, R, 3086), INK, 3)
    for i, s in enumerate((
        'The predicted relief is added height above a local base, not height above sea level, so the sections mark only the predicted crest distance.',
        'Real relief is how far the most prominent peak on a line rises above its local base. Width is measured halfway up that rise.',
        'The 16th to 84th percentile range is spread between neighboring lines, not uncertainty. Neighboring lines are not independent samples.',
        'The prediction combines uplift measured on another coast with the shape of a numerical model. No number in it comes from these three coasts.',
        'Real terrain data from Mapzen / AWS Terrain Tiles in 604 m cells. Colors and shading are added for reading, heights are unchanged.')):
        write(L, 3136+40*i, s, 26, SOFT)

def check(rows, lines, frames):
    assert {(r['range'], r['metric']) for r in rows} == {(n, m) for n in PLACES for m in METRICS} and len(rows) == 9, 'need nine checks'
    assert len({(r['range'], r['line']) for r in lines}) == len(lines), 'repeated line'
    for m in METRICS: assert len({r['predicted'] for r in rows if r['metric'] == m}) == 1, f'{m} prediction must not vary by coast'
    for r in rows:
        who, slack = f'{r["range"]} {r["metric"]}', METRICS[r['metric']][3]
        assert r['passed'] in (0, 1), who
        lo, p, hi = r['p16'], r['predicted'], r['p84']
        if r['passed']: assert lo-slack <= p <= hi+slack and r['n'] > COLS/2, f'{who} marked pass against the rule'
        elif r['n'] > COLS/2: assert not lo+slack < p < hi-slack, f'{who} marked fail against the rule'
        real = [q[r['metric']] for q in lines if q['range'] == r['range'] and math.isfinite(q[r['metric']])]
        assert len(real) == r['n'], f'{who} has {len(real)} measured lines, test.csv says {r["n"]}'
        if real: assert abs(median(real)-r['median']) <= slack, f'{who} median differs between files'
    for n in PLACES:
        assert np.isfinite(frames[n]).all(), f'{n} frame has gaps'
        assert any(r['range'] == n and math.isfinite(r['shore_row']) for r in lines), f'{n} has no shoreline'
    for r in lines:
        who = f'{r["range"]} line {r["line"]}'
        assert r['range'] in PLACES and 0 <= r['line'] < COLS, who
        if math.isfinite(r['shore_row']):  # catches a flipped or shifted frame
            assert frames[r['range']][int(r['shore_row']), int(r['line'])] > 0, f'{who} shore cell is wet'
        if math.isfinite(r['crest_row']):
            assert abs((r['shore_row']-r['crest_row'])*C-r['offset_km']) <= 2*C, f'{who} rows disagree with offset'

if __name__ == '__main__':
    rows, lines = load('test.csv', ('range', 'metric')), load('lines.csv', ('range',))
    frames = {n: np.fromfile(HERE/'raw'/f'{n}.h', '<f4').reshape(ROWS, COLS).astype(float) for n in PLACES}
    check(rows, lines, frames)
    results(rows); landscape(rows, lines, frames); notes()
    im.save(HERE/'sheet.png', dpi=(300, 300)); print(HERE/'sheet.png', im.size)
