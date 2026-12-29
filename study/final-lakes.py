# Finished lands, accepted corrections beside the cross-section lake trial, to study/final-lakes.png.
# python study/final-lakes.py
import numpy as np
from PIL import Image
from plates import HERE, RAW, NX, NY, LIGHT, CREDIT, shade, big, valid, real, sheet, save, check

ACCEPTED = HERE.parent.parent/'five-evidence/review/raw'
K = 8  # pixels per cell in the crops, so each crop is as wide as a map

def coarse(a, name):  # 1500 x 2400 heights to the 604 m grid, by the mean of each 3 x 3 block
    assert a.size == 9*NX*NY, f'{name}: {a.size} values, need {9*NX*NY}'
    return valid(a.reshape(NY, 3, NX, 3).mean((1, 3), dtype=float), name)

check()
cells = np.arange(NX*NY).reshape(NY, NX)
assert (coarse(big(cells, 3), 'block check') == cells).all(), 'blocks must keep their place'

south = shade(real('south-island'))
maps, crops = [], []
for seed, x, y in ((311, 180, 410), (548, 525, 450)):
    row, close = [], []
    for path, name, detail in ((ACCEPTED/f'{seed}-after.h', 'Accepted', 'five accepted corrections'),
                               (RAW/f'lake-{seed}-sections.final', 'Trial', 'cross-section lake floors')):
        a = shade(coarse(np.fromfile(path, '<f4'), path))  # shaded whole, then cut, so crops match the maps
        row.append((a, f'{name}, seed {seed}', f'Finished land, {detail}'))
        close.append((big(a[y-50:y+50, x-50:x+50], K), f'{name}, seed {seed}', f'Column {x}, row {y}, {detail}'))
    maps.append(row+[(south, 'South Island', 'Real terrain, 44.0°S, 170.4°E')])
    crops.append(close)

top, *_ = sheet('Finished lands with and without the lake trial',
                'Accepted on the left, trial in the middle, real ground on the right, same light and same scale', maps, [
    'North is up. Every panel is 483 × 302 km, one pixel per 604 m cell.',
    'Our heights are averaged from 3 × 3 blocks of finer cells before shading.', *LIGHT,
    'The real place is a visual reference, not a target, and is the same in both rows. '+CREDIT])
low, *_ = sheet('The same lake ground up close', 'Cut from the finished maps above, accepted on the left, trial on the right', crops, [
    'North is up. Every panel is 60 × 60 km around the named cell, an 8 × 8 pixel square per 604 m cell, no smoothing.',
    'The bottom of the seed 548 panels is the edge of the map.', 'The light and tone scale are the same as above.'], K, 20)
im = Image.new('RGB', (max(top.width, low.width), top.height+low.height), 'white')
im.paste(top, (0, 0)); im.paste(low, (0, top.height))
save(im, 'final-lakes.png')
