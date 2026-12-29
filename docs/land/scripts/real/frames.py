# Real regions framed at the size of our sheet, 483 x 302 km. Lists the files needed; --sizes asks the servers how big they are and saves nothing.
import math, sys, subprocess, concurrent.futures as cf
R = {'north-italy':(44.6,10.0),'pyrenees-ebro':(42.0,0.6),'provence-alps':(44.2,5.8),'aegean-turkey':(37.6,28.6),'central-greece':(38.6,22.6),'taurus-anatolia':(37.4,33.6),
     'high-atlas':(31.6,-7.2),'western-cape':(-33.4,19.8),'oregon':(44.4,-121.8),'south-island':(-44.0,170.4),'central-mexico':(19.4,-98.0),'caucasus-georgia':(42.2,43.6)}
W, H, Z = 483e3, 302e3, 8
def box(la, lo): a = H/2/111320; b = W/2/111320/math.cos(math.radians(la)); return la-a, lo-b, la+a, lo+b
def tiles(b):
    f = lambda la, lo: ((lo+180)/360*2**Z, (1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*2**Z)
    x0, y1 = f(b[0], b[1]); x1, y0 = f(b[2], b[3]); return [(x, y) for x in range(int(x0), int(x1)+1) for y in range(int(y0), int(y1)+1)]
rock = lambda x, y: f'https://tiles.macrostrat.org/carto/{Z}/{x}/{y}.mvt' # Macrostrat, CC BY 4.0
height = lambda x, y: f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png'
if __name__ == '__main__' and '--sizes' in sys.argv:
    def size(u):
        h = subprocess.run(['curl', '-sI', '--max-time', '30', u], capture_output=True, text=True).stdout.lower()
        return int(h.split('content-length:')[1].split()[0]) if ' 200' in h and 'content-length:' in h else 'no answer'
    tot = n = 0
    for k, c in R.items():
        t = tiles(box(*c))
        with cf.ThreadPoolExecutor(4) as p: s = list(p.map(size, [height(*q) for q in t]))
        ok = [v for v in s if isinstance(v, int)]; tot += sum(ok); n += len(t); print(f'{k:18}{len(t):4} tiles {sum(ok)/1e6:6.1f} MB', [v for v in s if isinstance(v, str)][:1])
    print('all', n, 'tiles', round(tot/1e6, 1), 'MB')
if __name__ == '__main__' and '--fetch' in sys.argv:
    import os
    out = sys.argv[sys.argv.index('--fetch')+1]; os.makedirs(out, exist_ok=True)
    def get(q):
        f = f'{out}/{Z}-{q[0]}-{q[1]}.' + ('mvt' if '--rock' in sys.argv else 'png')
        if not os.path.exists(f): subprocess.run(['curl', '-sf', '--max-time', '60', '--retry', '2', '-o', f, (rock if '--rock' in sys.argv else height)(*q)])
        return os.path.exists(f)
    t = sorted({q for c in R.values() for q in tiles(box(*c))})
    with cf.ThreadPoolExecutor(4) as p: ok = list(p.map(get, t))
    print(sum(ok), 'of', len(t), 'tiles')
