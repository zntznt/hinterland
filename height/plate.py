# One sheet of height test results, height/test.csv and height/shortening.csv to height/sheet.png.
# python -I height/plate.py
import csv, math
from pathlib import Path
from statistics import median
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
W, H, L, R = 2600, 2420, 110, 2490   # page, then left and right text edges
A, B = 800, 1780                     # chart edges, shared by both panels
INK, SOFT, HAIR, BAND = '#181818', '#5c5c5c', '#e2e2e2', '#c3cdd6'
GOOD, BAD = '#0e3d7e', '#c8281a'
GROUPS = {'margin': 'Continental margins', 'interior': 'Continental interiors', 'plateau': 'Plateaus'}

im = Image.new('RGB', (W, H), 'white')
d = ImageDraw.Draw(im)

def font(size, bold=False):  # as in 16-lakes/study/plates.py
    try: return ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', size, index=int(bold))
    except OSError: return ImageFont.load_default(size)

def write(x, y, s, size=26, fill=INK, bold=False, anchor='ls', width=R-L):
    assert not set(s) & set(':;'), s
    while d.textlength(s, font(size, bold)) > width: size -= 1
    if size < 18: print('small text', size, s)
    d.text((x, y), s, fill, font(size, bold), anchor=anchor)  # y is the baseline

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

def axis(t, top, bottom):  # grid and labels, returns value to pixel
    X = lambda v: A+(v-t[0])/(t[-1]-t[0])*(B-A)
    for v in t:
        x = round(X(v)); zero = abs(v) < 1e-9
        d.line((x, top, x, bottom), SOFT if zero else HAIR, 3 if zero else 2)
        write(x, bottom+34, num(v, ',.6g'), 24, INK if zero else SOFT, zero, 'ms')
    return X

def band(x0, x1, c): d.rectangle((round(x0), c-14, round(x1), c+14), BAND)
def tick(x, c, h=20, fill=INK, w=5): d.rectangle((round(x)-w//2, c-h, round(x)+w//2, c+h), fill)

def dot(x, c, ok, r=13):  # filled for pass, ring for fail, smooth edges
    for rad, fill in ((r+3, 'white'), (r, GOOD if ok else BAD)) + (() if ok else ((r-6, 'white'),)):
        m = Image.new('L', (rad*16, rad*16)); ImageDraw.Draw(m).ellipse((0, 0, rad*16-1, rad*16-1), 255)
        im.paste(fill, (round(x)-rad, c-rad), m.resize((rad*2, rad*2), Image.LANCZOS))

def legend(y, items):
    x = L
    for draw, s in items:
        draw(x, y-9); write(x+62, y, s, 26, SOFT); x += 62+d.textlength(s, font(26))+56

def heads(y, items):
    for x, s, anchor in items: write(x, y, s, 22, SOFT, anchor=anchor)

def heights(rows):
    good = sum(r['pass'] == 1 for r in rows)
    write(L, 130, f'{good} of 12 regions pass the height test', 66, bold=True)
    write(L, 186, 'One fixed rule turns crust thickness into land height, checked against real ground. '
          f'The gate needs all 12, so it {"passes" if good == 12 else "fails"}.', 34, SOFT)
    legend(262, [(lambda x, c: band(x, x+48, c), 'Actual, 16th to 84th percentile'),
                 (lambda x, c: tick(x+24, c), 'Actual median'),
                 (lambda x, c: dot(x+24, c, True), 'Predicted, pass'),
                 (lambda x, c: dot(x+24, c, False), 'Predicted, fail')])
    heads(332, [(L, 'Region', 'ls'), (430, 'Thermal', 'ls'), (640, 'Crust, km', 'rs'), (755, 'Columns', 'rs'),
                (A, 'Height above sea level, m', 'ls'), (1925, 'Predicted', 'rs'), (2130, 'Actual 16–84', 'rs'),
                (2285, 'Actual median', 'rs'), (2385, 'Error', 'rs'), (R, 'Result', 'rs')])
    y, end = 350, 350+3*72+12*64
    seen = [v for r in rows for v in (r['predicted'], r['p16'], r['median'], r['p84']) if math.isfinite(v)]
    X = axis(ticks(min(seen+[0]), max(seen+[1])), y, end)
    for g, title in GROUPS.items():
        part = [r for r in rows if r['group'] == g]
        miss = [abs(r['error']) for r in part if math.isfinite(r['error'])]
        d.line((L, y, R, y), SOFT, 2)
        write(L, y+48, title, 30, bold=True)
        write(R, y+48, f'{sum(r["pass"] == 1 for r in part)} of 4 pass'
              + (f', median miss {num(median(miss))} m' if miss else ''), 26, SOFT, anchor='rs')
        y += 72
        for r in part:
            c, ok = y+32, r['pass'] == 1
            d.line((L, y, R, y), HAIR, 2)
            write(L, c+9, r['name'], 28, width=300)
            write(430, c+9, 'Hot' if r['hot'] else 'Cold', fill=SOFT)
            write(640, c+9, num(r['T'], '.1f'), fill=SOFT, anchor='rs')
            write(755, c+9, num(r['n']), fill=SOFT, anchor='rs')
            p, a, m, b = (r[k] for k in ('predicted', 'p16', 'median', 'p84'))
            if all(map(math.isfinite, (p, a, m, b))):
                band(X(a), X(b), c)
                d.line((round(X(m)), c, round(X(p)), c), GOOD if ok else BAD, 3)  # the error
                tick(X(m), c); dot(X(p), c, ok)
            else: write((A+B)//2, c+9, 'No complete result', fill=BAD, anchor='ms')
            write(1925, c+9, num(p), bold=True, anchor='rs')
            write(2130, c+9, f'{num(a)} to {num(b)}', anchor='rs', width=190)
            write(2285, c+9, num(m), anchor='rs')
            write(2385, c+9, num(r['error'], '+,.0f'), anchor='rs')
            write(R, c+9, 'Pass' if ok else 'Fail', fill=GOOD if ok else BAD, bold=True, anchor='rs')
            y += 64

def shortening(rows):
    under = sum(r['maximum'] <= r['ceiling'] for r in rows)
    d.line((L, 1440, R, 1440), INK, 3)
    write(L, 1510, f'Largest modeled shortening stays within the cap in {under} of 6 seeds', 42, bold=True)
    def bar(x, c): d.rectangle((x, c-12, x+48, c+12), GOOD)
    legend(1566, [(bar, 'Largest cumulative shortening, section-equivalent'),
                  (lambda x, c: (bar(x, c), tick(x+24, c, 12, 'white')), 'Median'),
                  (lambda x, c: tick(x+24, c, 22), 'Cap')])
    heads(1632, [(L, 'Seed and source', 'ls'), (620, 'Rate, mm/yr', 'rs'), (765, 'Active, Myr', 'rs'),
                 (A, 'Shortening, km', 'ls'), (1925, 'Largest', 'rs'), (2045, 'Median', 'rs'), (2165, 'Cap', 'rs'),
                 (2300, 'Demand', 'rs'), (R, 'Result', 'rs')])
    y = 1650
    X = axis(ticks(0, max([v for r in rows for v in (r['maximum'], r['ceiling'])]+[1])), y, y+6*74)
    for r in rows:
        c, ok = y+37, r['maximum'] <= r['ceiling']
        d.line((L, y, R, y), HAIR, 2)
        write(L, c-4, f'Seed {r["seed"]}', 28, bold=True)
        write(L, c+25, r['source'], 22, SOFT, width=390)
        write(620, c+9, num(r['rate'], ',.4g'), fill=SOFT, anchor='rs')
        write(765, c+9, num(r['active'], ',.4g'), fill=SOFT, anchor='rs')
        d.rectangle((X(0), c-12, round(X(r['maximum'])), c+12), GOOD if ok else BAD)
        tick(X(r['median']), c, 12, 'white'); tick(X(r['ceiling']), c, 24)
        for x, k in ((1925, 'maximum'), (2045, 'median'), (2165, 'ceiling'), (2300, 'demand')):
            write(x, c+9, num(r[k], ',.1f'), bold=k == 'maximum', anchor='rs')
        write(R, c+9, 'Within cap' if ok else 'Over cap', fill=GOOD if ok else BAD, bold=True, anchor='rs')
        y += 74

def notes():
    d.line((L, 2168, R, 2168), INK, 3)
    for i, s in enumerate((
        'Predicted is the median of heights computed from CRUST1.0 solid thickness in each one-degree column. Below zero it is a dry support deficit, with no water load.',
        'Actual is Mapzen mean land height in the same columns. The 16th to 84th percentile band is spread across a region, not uncertainty.',
        'Error is predicted minus actual median. Median miss ignores the sign. Hot or cold was assigned from published work before testing.',
        'Section totals are in km. Demand is the maximum before the shared rate cap. Each section includes the full belt width.',
        'Real terrain data from Mapzen / AWS Terrain Tiles.')):
        write(L, 2216+38*i, s, 26, SOFT)

def check(rows, seeds):
    assert ticks(-377, 5200) == [v*1000 for v in range(-1, 7)], 'scale must keep negative heights'
    assert len({r['name'] for r in rows}) == len(rows) == 12, 'need 12 regions'
    assert all(sum(r['group'] == g for r in rows) == 4 for g in GROUPS), 'need four regions per group'
    assert len({r['seed'] for r in seeds}) == len(seeds) == 6, 'need six seeds'
    for r in rows:  # 1 m allows for rounding in the file
        assert r['pass'] in (0, 1), r
        if r['pass']: assert r['p16']-1 <= r['predicted'] <= r['p84']+1, f'{r["name"]} marked pass outside the range'
        if math.isfinite(r['error']): assert abs(r['error']-r['predicted']+r['median']) <= 1, f'{r["name"]} error sign or size'
    for r in seeds:
        assert all(math.isfinite(v) for k, v in r.items() if k not in ('seed', 'source')), f'seed {r["seed"]} incomplete'

if __name__ == '__main__':
    rows, seeds = load('test.csv', ('group', 'name')), load('shortening.csv', ('seed', 'source'))
    check(rows, seeds)
    heights(rows); shortening(seeds); notes()
    im.save(HERE/'sheet.png', dpi=(300, 300)); print(HERE/'sheet.png', im.size)
