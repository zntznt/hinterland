# Unpainted relief of twelve random coastal lands beside four real places, and one land under four climates.
# python climates/plate.py [sheet] [control]    no names = both, saved as climates/NAME.png
# every row and map is checked before anything is drawn, a blank number prints as a dash and is named in the log
import sys
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE.parent/'spill'))
import plate as S                    # spill/plate.py, the same checks, number formats, notes and layout
P = S.P
NX, NY, D, MARGIN, GUTTER, INK, SOFT, MARK, write = P.NX, P.NY, P.D, P.MARGIN, P.GUTTER, P.INK, P.SOFT, P.MARK, P.write
HEAD, NAME, FOOT, STRIP = S.HEAD, S.NAME, S.FOOT, 520

SEEDS = [str(83001+i) for i in range(12)]
REAL = ['mexico', 'japan', 'afghanistan', 'poland']
CONTROL = ['in', 'na', 'cl', 'no']
SIDES = {'W': 'west', 'E': 'east'}

old = {s[0]: s for s in sum(S.STATS, [])}
FIRST = [('zones', 'climate zones', P.num), ('annual', 'yearly rain', lambda v: P.num(v)+' mm'), old['land'], old['mean']]
SECOND = [old['rugged'], ('flat', 'high flat', S.pct), old['plains'], old['biggest']]
MORE = [old['ksn'], old['people'], old['messages']]

# point the spill checks and readers at this folder, where a map's name is simply its id
S.HERE, S.TABLE, S.STATS, S.source = HERE, HERE/'results.csv', [FIRST, SECOND, MORE], lambda _, name: name

NOTES = ['Climate zones counts the full Köppen subtypes found on land. Yearly rain is the average over land.',
         *(s.replace('Rugged and flat', 'Rugged and high flat').replace('A flat block', 'A high flat block') for s in S.NOTES)]
CLIMATE = '2011 to 2020. Generated climates use NASA POWER and CRU TS. Real climate counts use CRU TS.'
PICTURES = {  # title, line under it, pixels per cell, maps across, names, lines of numbers, notes
    'sheet': ('Twelve random coasts and four real places',
              'The random lands are in seed order, with none ranked or left out. Unpainted relief under one light at one scale.',
              1, 4, SEEDS+REAL, [FIRST, SECOND],
              [S.SIZE+'one pixel per cell.', 'The real places are there for comparison. They are not targets.',
               *(s for s in NOTES if not s.startswith(('ksn', 'Travel', 'It is averaged'))),
               CLIMATE, P.CREDIT.replace(':', ' from')]),
    'control': ('One land under four climates',
                'All four grow from seed 83000. Unpainted relief under one light, twice the size of the sheet.',
                2, 2, CONTROL, [FIRST+[old['ksn']], SECOND+MORE[1:]],
                [S.SIZE+'each drawn as 2 × 2 pixels without smoothing.',
                 'The starting geography and incoming rivers are the same in all four. Only the climate differs.', *NOTES, CLIMATE])}

def cell(r, k): return (r.get(k) or '').strip()

def caption(r):  # bold name, then the quieter remark beside it
    name, climate = cell(r, 'name'), cell(r, 'climate')
    if name in REAL:
        plain = climate.lower().startswith('real') or climate.lower() in ('', name)
        return name.title(), 'Real terrain' if plain else f'{climate}, real terrain'
    sea = f'sea to the {SIDES[cell(r, "sea")]}'
    return (climate, f'Seed 83000, {sea}') if name in CONTROL else (f'Seed {name}', f'{climate} climate, {sea}')

def problems(name):
    bad, r = S.problems('', name), S.table().get(name)
    if r is None: return bad
    if name not in REAL:
        if cell(r, 'sea') not in SIDES: bad.append(f'{name} needs sea W or E, not {cell(r, "sea")!r}')
        if not cell(r, 'climate'): bad.append(f'{name} has no climate')
    if set(':;') & set(cell(r, 'climate')): bad.append(f'{name} has a colon or semicolon in its climate')
    return bad

def spread(d, y, W, inner):  # every value on the sheet, one line per number
    write(d, MARGIN, y+72, 'How the numbers spread', 60, W, bold=True)
    write(d, MARGIN+W+GUTTER, y+72, 'Black ticks above each line are the twelve random lands, red ticks below are the four real places. '
          'Each line runs from the lowest value to the highest.', 36, inner-W-GUTTER, SOFT)
    for n, (c, label, show) in enumerate(FIRST+SECOND):
        x, t = MARGIN+n%4*(W+GUTTER), y+140+n//4*190
        vals = {k: float(S.table()[k][c]) for k in SEEDS+REAL if S.stat(S.table()[k][c], str) != '–'}
        write(d, x, t, label.capitalize(), 34, W, bold=True)
        if not vals: write(d, x, t+62, '–', 34, W); continue
        lo, hi = min(vals.values()), max(vals.values())
        d.line((x, t+54, x+W-1, t+54), SOFT, 2)
        for k, v in vals.items():
            a = x+2+round((v-lo)/((hi-lo) or 1)*(W-5))
            d.line((a, t+18, a, t+50) if k in SEEDS else (a, t+58, a, t+90), INK if k in SEEDS else MARK, 4)
        write(d, x, t+124, show(lo), 29, W//2, SOFT)
        write(d, x+W, t+124, show(hi), 29, W//2, SOFT, anchor='rs')

def draw(picture):
    title, about, k, cols, names, lines, notes = PICTURES[picture]
    W, H, tall = NX*k, NY*k, NAME+NY*k+FOOT
    inner, foot = cols*W+(cols-1)*GUTTER, HEAD+tall*(len(names)//cols)
    end = foot+(STRIP if picture == 'sheet' else 0)
    im = Image.new('RGB', (inner+2*MARGIN, end+110+46*len(notes)), 'white'); d = ImageDraw.Draw(im)
    write(d, MARGIN, 124, title, 84, inner, bold=True)
    write(d, MARGIN, 190, about, 42, inner, SOFT)
    for y in sorted({*range(HEAD, foot+1, tall), end}): d.line((MARGIN, y, MARGIN+inner-1, y), INK, 3)
    for i, name in enumerate(names):
        r, x, top = S.table()[name], MARGIN+i%cols*(W+GUTTER), HEAD+i//cols*tall+NAME
        who, remark = caption(r)
        write(d, x, top-20, who, 44, W, bold=True)
        left = d.textlength(who, P.font(44, True))+24
        write(d, x+left, top-20, remark, 34, W-left, SOFT)
        P.put(im, P.big(P.shade(S.read(name)), k), x, top)
        for n, line in enumerate(lines):
            slot, base = W/len(line), top+H+54+n*92
            for m, (c, label, show) in enumerate(line):
                write(d, x+m*slot, base, S.stat(r[c], show), 42, slot-14, bold=True)
                write(d, x+m*slot, base+34, label, 29, slot-14, SOFT)
    if picture == 'sheet': spread(d, foot, W, inner)
    d.rectangle((MARGIN, end+50, MARGIN+round(1e5/D*k)-1, end+60), INK)
    write(d, MARGIN, end+104, '100 km', 36, 300)
    for i, s in enumerate(notes): write(d, MARGIN+420, end+66+i*46, s, 36, inner-420, SOFT)
    im.save(HERE/f'{picture}.png', dpi=(300, 300)); print(HERE/f'{picture}.png', im.size)

if __name__ == '__main__':
    P.check()
    assert caption(dict(name='83001', climate='Konkan', sea='W')) == ('Seed 83001', 'Konkan climate, sea to the west')
    assert caption(dict(name='in', climate='Konkan', sea='W')) == ('Konkan', 'Seed 83000, sea to the west')
    assert caption(dict(name='japan', climate='Japan', sea='')) == ('Japan', 'Real terrain')
    words = [s[1] for s in FIRST+SECOND+MORE]
    for title, about, *_, notes in PICTURES.values(): words += [title, about, *notes]
    assert not any(c in s for s in words for c in ':;'), 'no colons or semicolons in visible prose'
    chosen = sys.argv[1:] or list(PICTURES)
    if odd := set(chosen)-set(PICTURES): sys.exit(f'no picture called {", ".join(sorted(odd))}, choose from {" ".join(PICTURES)}')
    if bad := [b for p in chosen for name in PICTURES[p][4] for b in problems(name)]: sys.exit('nothing drawn\n'+'\n'.join(bad))
    for p in chosen: draw(p)
