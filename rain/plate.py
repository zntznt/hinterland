# Unpainted relief of 16 lands as they were in round 30, with each change alone, and with both.
# python rain/plate.py [control] [first] [second] [third] [overview]    no names = all five, saved as rain/NAME.png
# every row and map is checked before anything is drawn, a blank number prints as a dash and is named in the log
import sys
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE.parent/'spill'))
import plate as S                    # spill/plate.py, the same checks, number formats and layout
P = S.P
NX, NY, D, MARGIN, GUTTER, INK, SOFT, write = P.NX, P.NY, P.D, P.MARGIN, P.GUTTER, P.INK, P.SOFT, P.write
HEAD, NAME, BAND, GAP = S.HEAD, S.NAME, 92, 100   # BAND = room for the land's heading, GAP = space between the overview's halves

SEEDS = [str(83001+i) for i in range(12)]
CONTROL = ['in', 'na', 'cl', 'no']
KINDS = {'old': 'Round 30 original', 'rain': 'Rain supply alone', 'storm': 'Storm erosion alone', 'both': 'Both changes'}
SIDES = {'W': 'west', 'E': 'east'}

MAIN = [('annual', 'yearly rain', lambda v: P.num(v)+' mm'), ('mean', 'mean height', lambda v: P.num(v)+' m'),
        ('rugged', 'ruggedness', S.pct), ('ksn', 'river steepness', lambda v: P.num(v, ',.1f'))]
MORE = [('land', 'land', S.pct), ('flat', 'high flat', S.pct), ('zones', 'climate zones', P.num)]

# point the spill checks and readers at this folder, where every map has a file of its own
S.HERE, S.TABLE, S.STATS, S.source = HERE, HERE/'results.csv', [MAIN, MORE], lambda kind, land: f'{kind}-{land}'

SIZE = S.SIZE+'one pixel per cell.'
NOTES = ['Rain supply uses NASA POWER daily data for 1991–2020. Original weather uses 2011–2020.',
         'Yearly rain is the average over land. Mean height averages dry ground only.',
         'Ruggedness is the share of 8 × 8 cell blocks, each 4.8 km across, that hold at least 600 m of dry relief.',
         'Only blocks more than 60% dry are counted.',
         'River steepness is ksn, which allows for drainage area. A higher number means steeper rivers for their size.']
EXTRA = ['Land is the share of the frame above 0 m.',
         'High flat is the share of the same blocks with under 20 m of relief and a mean height above 200 m.',
         'Climate zones counts the full Köppen subtypes found on land.']
DASH = 'A dash marks a missing result.'
ORDER = 'The random lands are in seed order, with none ranked or left out.'

def four(title, about, lands, *more):
    return title, about, lands, list(KINDS), 1, [MAIN, MORE], [SIZE, *more, *P.LIGHT, *NOTES, *EXTRA, DASH]

ABOUT = 'The original, each change alone, and both. Unpainted relief under one light at one scale.'
PICTURES = {  # title, line under it, lands, versions of each, lands side by side, lines of numbers, notes
    'control': four('One seed under four climates, two changes', ABOUT, CONTROL, 'All four lands grow from seed 83000.'),
    'first': four('Random lands 83001 to 83004, two changes', ABOUT, SEEDS[:4], ORDER),
    'second': four('Random lands 83005 to 83008, two changes', ABOUT, SEEDS[4:8], ORDER),
    'third': four('Random lands 83009 to 83012, two changes', ABOUT, SEEDS[8:], ORDER),
    'overview': ('Twelve random lands before and after both changes',
                 'Read down the left half, then the right. Unpainted relief under one light at one scale.',
                 SEEDS, ['old', 'both'], 2, [MAIN], [SIZE, ORDER, *P.LIGHT, *NOTES, DASH])}

def cell(r, k): return (r.get(k) or '').strip()

def caption(land, r):  # bold name, then the quieter remark beside it
    sea, building = f'sea to the {SIDES[cell(r, "sea")]}', f'Recent mountain building, {cell(r, "building")}'
    if land in CONTROL: return cell(r, 'climate'), f'Seed 83000, {sea}. {building}'
    return f'Seed {land}', f'{cell(r, "climate")} climate, {sea}. {building}'

def problems(kind, land):
    name, bad = S.source(kind, land), S.problems(kind, land)
    r, old = S.table().get(name), S.table().get(S.source('old', land))
    if r is None: return bad
    if cell(r, 'sea') not in SIDES: bad.append(f'{name} needs sea W or E, not {cell(r, "sea")!r}')
    for c in ('climate', 'building'):
        if not cell(r, c): bad.append(f'{name} has no {c}')
        if set(':;') & set(cell(r, c)): bad.append(f'{name} has a colon or semicolon in its {c}')
    for c in ('climate', 'sea', 'building'):  # one heading speaks for every map in the row
        if old and cell(r, c) != cell(old, c): bad.append(f'{name} has {c} {cell(r, c)!r} but the original has {cell(old, c)!r}')
    return bad

def draw(picture):
    title, about, lands, kinds, across, lines, notes = PICTURES[picture]
    block, down = len(kinds)*NX+(len(kinds)-1)*GUTTER, len(lands)//across
    inner, tall = across*block+(across-1)*GAP, BAND+NAME+NY+31+92*len(lines)
    end = HEAD+tall*down
    im = Image.new('RGB', (inner+2*MARGIN, end+110+46*len(notes)), 'white'); d = ImageDraw.Draw(im)
    write(d, MARGIN, 124, title, 84, inner, bold=True)
    write(d, MARGIN, 190, about, 42, inner, SOFT)
    for i, land in enumerate(lands):
        left, y = MARGIN+i//down*(block+GAP), HEAD+i%down*tall
        d.line((left, y, left+block-1, y), INK, 3)
        who, remark = caption(land, S.table()[S.source('old', land)])
        write(d, left, y+72, who, 60, block, bold=True)
        skip = d.textlength(who, P.font(60, True))+40
        write(d, left+skip, y+72, remark, 42, block-skip, SOFT)
        for j, kind in enumerate(kinds):
            name, x, top = S.source(kind, land), left+j*(NX+GUTTER), y+BAND+NAME
            write(d, x, top-20, KINDS[kind], 44, NX, bold=True)
            P.put(im, P.shade(S.read(name)), x, top)
            for n, line in enumerate(lines):
                slot, base = NX/4, top+NY+54+n*92
                for m, (c, label, show) in enumerate(line):
                    write(d, x+m*slot, base, S.stat(S.table()[name][c], show), 42, slot-14, bold=True)
                    write(d, x+m*slot, base+34, label, 29, slot-14, SOFT)
    d.line((MARGIN, end, MARGIN+inner-1, end), INK, 3)
    d.rectangle((MARGIN, end+50, MARGIN+round(1e5/D)-1, end+60), INK)
    write(d, MARGIN, end+104, '100 km', 36, 300)
    for i, s in enumerate(notes): write(d, MARGIN+420, end+66+i*46, s, 36, inner-420, SOFT)
    im.save(HERE/f'{picture}.png', dpi=(300, 300)); print(HERE/f'{picture}.png', im.size)

if __name__ == '__main__':
    P.check()
    r = dict(climate='Konkan', sea='W', building='Honshu')
    assert caption('83004', r) == ('Seed 83004', 'Konkan climate, sea to the west. Recent mountain building, Honshu')
    assert caption('in', r) == ('Konkan', 'Seed 83000, sea to the west. Recent mountain building, Honshu')
    assert sum((PICTURES[p][2] for p in ('first', 'second', 'third')), []) == SEEDS == PICTURES['overview'][2]
    words = [*KINDS.values(), *(s[1] for s in MAIN+MORE)]
    for title, about, *_, notes in PICTURES.values(): words += [title, about, *notes]
    assert not any(c in s for s in words for c in ':;'), 'no colons or semicolons in visible prose'
    chosen = sys.argv[1:] or list(PICTURES)
    if odd := set(chosen)-set(PICTURES): sys.exit(f'no picture called {", ".join(sorted(odd))}, choose from {" ".join(PICTURES)}')
    cells = dict.fromkeys((kind, land) for p in chosen for land in PICTURES[p][2] for kind in PICTURES[p][3])
    if bad := [b for c in cells for b in problems(*c)]: sys.exit('nothing drawn\n'+'\n'.join(bad))
    for p in chosen: draw(p)
