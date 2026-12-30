# Unpainted relief sheets, from study/relief.csv and the .h maps to study/*.png.
# python study/plates.py [relief] [changes] [rock]    no names = all three, missing data stops the sheet
import csv
import sys
import importlib.util
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ATLAS = HERE.parent.parent
# loaded by path because that file is also called plates.py
spec = importlib.util.spec_from_file_location('lakes_plates', ATLAS/'16-lakes/study/plates.py')
P = importlib.util.module_from_spec(spec); spec.loader.exec_module(P)
NX, NY, D, MARGIN, GUTTER, INK, SOFT = P.NX, P.NY, P.D, P.MARGIN, P.GUTTER, P.INK, P.SOFT
write = P.write

STAGES = {'old': 'Archived', 'clock': 'Single clock', 'surface': 'New start',
          'renewal': 'New uplift history', 'history': 'Range support', 'regime': 'Coast setting',
          'stiffness': 'Flexural rigidity', 'mechanics': 'Other engine changes', 'fixed': 'Five fixes'}
PLACES = {'oregon': ('Oregon', '44.4°N, 121.8°W'), 'south-island': ('South Island', '44.0°S, 170.4°E'),
          'caucasus-georgia': ('Caucasus', '42.2°N, 43.6°E')}
SEEDS = {11: 'oregon', 12: 'south-island', 13: 'caucasus-georgia', 14: 'south-island', 15: 'oregon'}
REAL = 10.81, 54.99                  # lowest and highest share across the real samples, a range and not a target
DOWN, UP, BAND, RULE = '#338ced', '#ec4647', '#e4e4e4', '#d0d0d0'
CREDIT = 'Real terrain data from Mapzen / AWS Terrain Tiles.'
STEPS = 'Each step keeps the changes before it. Range support slows uplift as broad elevation rises.'

def height(path):
    a = np.fromfile(path, '<f4')
    assert a.size == NX*NY, f'{path} has {a.size} values, need {NX*NY}'
    return P.valid(a.reshape(NY, NX), path)

def stage(key, seed):
    return height({'old': ATLAS/f'five-evidence/review/raw/{seed}.h', 'fixed': ATLAS/f'16-lakes/study/raw/{seed}.h'}
                  .get(key, HERE/f'raw/{key}-{seed}.h'))

def shares():  # {(seed, key): percent}, rounded as printed so the changes add up
    keys = {name: key for key, name in STAGES.items()}
    with open(HERE/'relief.csv', newline='') as f:
        rows = [(int(r['seed']), keys.get(r['stage'], r['stage']), round(float(r['share']), 2)) for r in csv.DictReader(f)]
    out = {(s, k): v for s, k, v in rows}
    need = {(s, k) for s in SEEDS for k in STAGES}
    assert len(rows) == len(out) and set(out) == need, f'relief.csv has repeated rows or differs at {sorted(set(out) ^ need)}'
    assert all(0 <= v <= 100 for v in out.values()), 'relief.csv shares must be percent'
    return out

def change(a, b):
    v = round(b-a, 2)
    return v, P.num(v, '+.2f') if v else '0.00'

def page(w, h, title, sub, z):
    im = Image.new('RGB', (w, h), 'white'); d = ImageDraw.Draw(im)
    write(d, MARGIN, 118*z, title, 64*z, w-2*MARGIN, bold=True)
    write(d, MARGIN, 172*z, sub, 34*z, w-2*MARGIN, SOFT)
    return im, d

def save(im, name): im.save(HERE/name, dpi=(300, 300)); print(HERE/name, im.size)

def relief():
    share = shares()
    z, apart, tall = 2, 80, 900      # apart = extra space before the real column
    n = len(STAGES); w = 2*MARGIN+(n+1)*NX+n*GUTTER+apart
    im, d = page(w, P.HEAD*z+tall*len(SEEDS)+480, 'Relief at each step, five seeds',
                 'The large number is the share of qualifying 4.832 km blocks with at least 600 m of relief', z)
    for r, (seed, key) in enumerate(SEEDS.items()):
        y = P.HEAD*z+r*tall; name, where = PLACES[key]
        d.line((MARGIN, y, w-MARGIN-1, y), RULE, 3)
        write(d, MARGIN, y+92, f'Seed {seed}', 76, NX, bold=True)
        panels = [(stage(k, seed), f'{share[seed, k]:.2f}%', label) for k, label in STAGES.items()]
        panels.append((P.real(key), f'Real {name}', where))
        for i, (h, top, below) in enumerate(panels):
            x = MARGIN+i*(NX+GUTTER)+(apart if i == n else 0)
            P.put(im, P.shade(h), x, y+130)
            write(d, x, y+130+NY+94, top, 88, NX, bold=True)
            write(d, x, y+130+NY+166, below, 58, NX, SOFT)
    y = P.HEAD*z+tall*len(SEEDS)
    d.line((MARGIN, y, w-MARGIN-1, y), INK, 6)
    d.rectangle((MARGIN, y+70, MARGIN+round(1e5/D)-1, y+85), INK)
    write(d, MARGIN, y+150, '100 km', 54, 300)
    for i, s in enumerate([STEPS+' North is up. Every panel is 483 × 302 km, one pixel per 604 m cell.',
                           ' '.join(P.LIGHT),
                           'Real places are visual references, not targets. Seeds 11 and 15 share one, as do 12 and 14. '+CREDIT]):
        write(d, MARGIN+500, y+100+i*84, s, 54, w-2*MARGIN-500, SOFT)
    save(im, 'relief.png')

def changes():
    share = shares()
    left, cell, plot, tall, top0 = 600, 660, 300, 100, 400
    top = max(60, 20*int(np.ceil(max(share.values())/20)))  # one axis for every seed
    end = top0+tall*len(STAGES); w = 2*MARGIN+left+cell*len(SEEDS)
    im, d = page(w, end+510, 'How each step moved the share of high relief',
                 'Percent of qualifying 4.832 km blocks with at least 600 m of relief', 1)
    mid = lambda i: top0+tall*i+tall//2
    for s in range(len(SEEDS)):      # real range behind everything
        x = MARGIN+left+s*cell
        d.rectangle((x+REAL[0]/top*plot, top0, x+REAL[1]/top*plot, end), BAND)
    for i, label in enumerate(STAGES.values()):
        d.line((MARGIN, top0+tall*i, w-MARGIN-1, top0+tall*i), RULE, 2)
        write(d, MARGIN, mid(i), label, 44, left-40, anchor='lm')
    d.line((MARGIN, end, w-MARGIN-1, end), INK, 3)
    write(d, MARGIN, end+120, 'Archived to Five fixes', 44, left-40, bold=True, anchor='lm')
    for s, seed in enumerate(SEEDS):
        x = MARGIN+left+s*cell; v = [share[seed, k] for k in STAGES]
        write(d, x, top0-88, f'Seed {seed}', 48, plot, bold=True)
        write(d, x+450, top0-24, 'Share %', 32, 140, SOFT, anchor='rs')
        write(d, x+610, top0-24, 'Change', 32, 140, SOFT, anchor='rs')
        at = [(x+a/top*plot, mid(i)) for i, a in enumerate(v)]
        for i in range(1, len(v)):
            c = change(v[i-1], v[i])
            d.line((*at[i-1], *at[i]), UP if c[0] > 0 else DOWN if c[0] < 0 else SOFT, 7)
            write(d, x+610, mid(i), c[1], 44, 150, anchor='rm')
        for i, (px, py) in enumerate(at):
            d.ellipse((px-12, py-12, px+12, py+12), INK, 'white', 3)
            write(d, x+450, mid(i), f'{v[i]:.2f}', 44, 130, bold=True, anchor='rm')
        for t in range(0, top+1, 20):
            p = x+t/top*plot
            d.line((p, end, p, end+12), SOFT, 3)
            write(d, p, end+46, str(t), 30, 90, SOFT, anchor='ms')
        write(d, x+610, end+120, change(v[0], v[-1])[1], 44, 150, bold=True, anchor='rm')
    y = end+240
    d.rectangle((MARGIN, y-30, MARGIN+60, y+4), BAND)
    write(d, MARGIN+84, y, f'Range across real samples, {REAL[0]:.2f} to {REAL[1]:.2f}%. It is not a target.', 40, w-2*MARGIN-84)
    for i, (c, s) in enumerate(((UP, 'More high relief than the step above'), (DOWN, 'Less high relief than the step above'))):
        d.line((MARGIN+i*1000, y+62, MARGIN+i*1000+60, y+62), c, 7)
        write(d, MARGIN+i*1000+84, y+76, s, 40, 900)
    write(d, MARGIN, y+152, 'Change is in percentage points from the step above. '+STEPS, 40, w-2*MARGIN, SOFT)
    save(im, 'changes.png')

def rock():
    a, b = stage('fixed', 11), height(HERE/'raw/11-equal.h')
    g = b-a; size = np.abs(g)
    lim = P.nice(np.percentile(size, 99) or size.max())
    im, d, y = P.sheet('What varied rock does to seed 11', 'The same land grown twice, with its own rocks and with one resistance for all bedrock', [[
        (P.shade(a), 'Varied rock', 'Seed 11, finished height'),
        (P.shade(b), 'Equal rock', 'Seed 11, finished height. Loose sediment keeps its own resistance.'),
        (P.tint((g/lim+1)/2, P.CHANGE), 'Difference in height, equal minus varied',
         f'From {P.num(g.min(), "+,.0f")} to {P.num(g.max(), "+,.0f")} m. {100*(size > lim).mean():.1f}% of cells exceed the colour scale.')]], [
        'North is up. Every panel is 483 × 302 km, one pixel per 604 m cell.', *P.LIGHT,
        'Equal rock uses the mean erodibility of bedrock in the varied run, weighted by land area and time.'], room=2*NX+GUTTER)
    x = MARGIN+2*(NX+GUTTER)
    write(d, x, y+58, 'Difference in height (m)', 27, NX, bold=True)
    P.put(im, np.tile(P.tint(np.linspace(0, 1, NX), P.CHANGE), (28, 1, 1)), x, y+78)
    d.rectangle((x, y+78, x+NX-1, y+105), outline=SOFT)
    labels = ['≤ '+P.num(-lim, ',.6g'), P.num(-lim/2, ',.6g'), '0', P.num(lim/2, '+,.6g'), '≥ '+P.num(lim, '+,.6g')]
    for i, s in enumerate(labels):
        p = x+round(i*(NX-1)/4)
        d.line((p, y+106, p, y+114), SOFT, 2)
        write(d, p, y+142, s, 27, 300, anchor='ls' if i == 0 else 'rs' if i == 4 else 'ms')
    write(d, x, y+184, 'Blue is lower with equal rock, red is higher', 27, NX, SOFT)
    save(im, 'rock.png')

def check():
    P.check()
    assert change(20.1, 18.05) == (-2.05, '−2.05') and change(1, 2.5) == (1.5, '+1.50')
    assert change(3.3, 3.3)[1] == '0.00', 'no change must carry no sign'

if __name__ == '__main__':
    check()
    sheets = {'relief': relief, 'changes': changes, 'rock': rock}
    for name in sys.argv[1:] or sheets: sheets[name]()
