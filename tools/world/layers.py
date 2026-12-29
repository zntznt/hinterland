# The grown lands as QGIS layers, set out side by side on one flat plane in metres. Run with QGIS's own python.
# usage: layers.py <folder of lands> <preview.png>
import sys, os, glob, json, re, subprocess, numpy as np
from osgeo import gdal, osr
from qgis.core import *
from qgis.PyQt.QtGui import QColor, QPainter, QFont
from qgis.PyQt.QtCore import QSize
gdal.UseExceptions()
O, PIC = sys.argv[1:3]; Q = O + '/qgis'; H, W = 1500, 2400; C = 483e3 / W; WKT = 'LOCAL_CS["Side by side, metres",UNIT["metre",1]]'
lands = sorted(d for d in glob.glob(O + '/past-*') if os.path.isdir(d)); read = lambda d, n: np.fromfile(f'{d}/{n}.f32', '<f4').reshape(H, W)
at = lambda i: (i % 3 * 503e3, -(i // 3) * 322e3)
def tif(name, i, bands, kind, none=None):
    f = f'{Q}/{name}-{i}.tif'; b = bands if bands.ndim == 3 else bands[None]; d = gdal.GetDriverByName('GTiff').Create(f, b.shape[2], b.shape[1], len(b), kind, ['COMPRESS=DEFLATE', 'TILED=YES'])
    x, y = at(i); c = 483e3 / b.shape[2]; d.SetGeoTransform((x, c, 0, y, 0, -c)); d.SetProjection(WKT)
    for k, v in enumerate(b, 1): d.GetRasterBand(k).WriteArray(v); none is None or d.GetRasterBand(k).SetNoDataValue(none)
    d.FlushCache(); return f
NUMS = [('Height (m)', 'h'), ('Rain (mm a year)', 'rain'), ('Warm season (C)', 'warm'), ('Soil depth (m)', 'deep'), ('Water washed through soil (mm a year)', 'leach'), ('Tree cover (share)', 'tree'), ('Plant growth (t a hectare a year)', 'grow'), ('Wheat ceiling (t a hectare)', 'wheat'), ('Maize ceiling (t a hectare)', 'maize'), ('Depth to water under the ground (m)', 'table'), ('Aquifer strength (m2 a day)', 'strong'), ('Rain that soaks in (m a year)', 'soak'), ('River flow in the lowest weeks (m3 a second)', 'low'), ('Slope (degrees)', 'steep'), ('Coal (million t a km2)', 'coal'), ('Timber (m3 a hectare a year)', 'wood')]
vrt = {}
def join(name, files): vrt[name] = f'{Q}/{name}.vrt'; v = gdal.BuildVRT(vrt[name], files); v.FlushCache()
for _, n in NUMS:
    out = []
    for i, d in enumerate(lands):
        a = read(d, n).copy(); dry = (read(d, 'sea') < .5) & (read(d, 'lake') <= 0)
        if n != 'h': a[~dry] = -9999
        out.append(tif(n, i, np.nan_to_num(a, nan=-9999), gdal.GDT_Float32, -9999))
    join(n, out)
join('reach', [tif('reach', i, np.where((read(d, 'sea') < .5) & (read(d, 'lake') <= 0), read(d, 'reach'), 0).astype('u1'), gdal.GDT_Byte, 0) for i, d in enumerate(lands)])
sharp = lambda n: [tif(n, i, np.nan_to_num(read(d, n)).astype('u1'), gdal.GDT_Byte, 0) for i, d in enumerate(lands)]
join('coalRank', sharp('coalRank')); join('dig', sharp('dig'))
join('kind', [tif('kind', i, np.fromfile(d + '/kind.u8', 'u1').reshape(H, W), gdal.GDT_Byte, 0) for i, d in enumerate(lands)])
join('painted', [tif('painted', i, gdal.Open(d + '-painted.png').ReadAsArray()[:3], gdal.GDT_Byte) for i, d in enumerate(lands)])
for name, pick in (('finds', lambda x: x['type'] not in ('oil', 'gas')), ('oil', lambda x: x['type'] in ('oil', 'gas'))):
    json.dump({'type': 'FeatureCollection', 'features': [{'type': 'Feature', 'properties': {**{k: v for k, v in x.items() if k not in 'xy'}, 'land': d.split('-')[-1]}, 'geometry': {'type': 'Point', 'coordinates': [at(i)[0] + x['x'], at(i)[1] - x['y']]}} for i, d in enumerate(lands) for x in json.load(open(d + '/finds.json')) if pick(x)]}, open(f'{Q}/{name}.geojson', 'w'))
json.dump({'type': 'FeatureCollection', 'features': [{'type': 'Feature', 'properties': {'name': 'Land ' + d.split('-')[-1]}, 'geometry': {'type': 'Point', 'coordinates': [at(i)[0] + 6e3, at(i)[1] - 22e3]}} for i, d in enumerate(lands)]}, open(Q + '/names.geojson', 'w'))

app = QgsApplication([], False); app.initQgis(); P = QgsProject.instance(); crs = QgsCoordinateReferenceSystem.fromWkt(WKT); P.setCrs(crs); tree = P.layerTreeRoot()
def add(l, show): assert l.isValid(), l.name(); l.setCrs(crs); P.addMapLayer(l, False); tree.addLayer(l).setItemVisibilityChecked(show); return l
t = QgsTextFormat(); t.setSize(11); t.setFont(QFont('Helvetica')); b = QgsTextBufferSettings(); b.setEnabled(True); b.setSize(1); t.setBuffer(b)
n = QgsVectorLayer(Q + '/names.geojson', 'Names'); l = QgsPalLayerSettings(); l.fieldName = 'name'; l.placement = Qgis.LabelPlacement.OverPoint; s2 = l.pointSettings(); s2.setQuadrant(Qgis.LabelQuadrantPosition.BelowRight); l.setPointSettings(s2); l.setFormat(t); n.setLabeling(QgsVectorLayerSimpleLabeling(l)); n.setLabelsEnabled(True); n.renderer().symbol().setOpacity(0); add(n, True)
MET = {'iron': (150, 60, 40), 'copper': (200, 110, 40), 'lead and zinc': (90, 100, 130), 'silver': (150, 160, 175), 'gold': (222, 178, 30), 'tin': (60, 130, 130), 'tungsten': (50, 70, 60), 'manganese': (120, 60, 100), 'nickel': (80, 140, 70), 'chrome': (40, 110, 90), 'aluminium ore': (210, 120, 110), 'mercury': (200, 40, 60), 'antimony': (100, 80, 160), 'asbestos': (120, 140, 160), 'diamonds': (70, 170, 210), 'aetherstone': (130, 60, 190), 'oil': (20, 20, 20), 'gas': (200, 60, 60)}
for file, title in (('finds', 'Ores and gems'), ('oil', 'Oil and gas fields')):
    v = QgsVectorLayer(f'{Q}/{file}.geojson', title); cats = []
    for m in [str(x) for x in v.uniqueValues(v.fields().indexOf('metal'))]: sy = QgsMarkerSymbol.createSimple({'name': 'circle', 'color': ','.join(map(str, MET[m])), 'outline_color': 'white', 'size': '2.4'}); cats.append(QgsRendererCategory(m, sy, m[0].upper() + m[1:]))
    v.setRenderer(QgsCategorizedSymbolRenderer('metal', cats)); add(v, False)
hs = QgsRasterLayer(vrt['h'], 'Hill shading'); r = QgsHillshadeRenderer(hs.dataProvider(), 1, 315, 45); r.setZFactor(2); r.setMultiDirectional(True); hs.setRenderer(r); hs.setBlendMode(QPainter.CompositionMode_Multiply); hs.setOpacity(.6); add(hs, False)
add(QgsRasterLayer(vrt['painted'], 'Painted map'), True)
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cover.py')).read(); K = [(m[0], tuple(map(int, m[1].split(',')))) for m in re.findall(r"\('([^']+)',\((\d+,\d+,\d+)\),", src.split('K=[')[1].split(']\n')[0])]; assert len(K) == 12, len(K)
k = QgsRasterLayer(vrt['kind'], 'What would grow, before people'); k.setRenderer(QgsPalettedRasterRenderer(k.dataProvider(), 1, [QgsPalettedRasterRenderer.Class(i, QColor(*c), m) for i, (m, c) in enumerate(K, 1)])); add(k, False)
w = QgsRasterLayer(vrt['reach'], 'Drinking water all year'); w.setRenderer(QgsPalettedRasterRenderer(w.dataProvider(), 1, [QgsPalettedRasterRenderer.Class(i, QColor(*c), m) for i, (m, c) in enumerate([('River, lake or spring within 1 km', (104, 168, 186)), ('Hand pump well, under 10 m', (150, 196, 130)), ('Deep dug well, 10 to 100 m', (236, 208, 130)), ('Drilled well with an engine', (206, 132, 84)), ('Salt', (238, 226, 232))], 1)])); add(w, False)
DIG = {1: 'Salt pans, soda', 2: 'Sulphur', 3: 'Rock salt', 4: 'Gypsum', 5: 'Phosphate', 6: 'Ironstone', 7: 'Chalk', 8: 'China clay', 9: 'Limestone', 10: 'Slate', 11: 'Granite and hard stone', 12: 'Quartz for glass', 13: 'Building sandstone', 14: 'Brick clay', 15: 'Peat', 16: 'Gravel and sand', 17: 'Lava stone'}
mat = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'materials.py')).read(); DC = {int(a): tuple(map(int, c.split(','))) for a, c in re.findall(r"\((\d+),\((\d+,\d+,\d+)\),'", mat.split('G=[')[1].split(']\n')[0])}; assert set(DC) == set(DIG)
for file, title, names, cols in (('dig', 'Stone, clay and salts', DIG, DC), ('coalRank', 'Coal by kind', {1: 'Brown coal', 2: 'Sub-bituminous', 3: 'Bituminous', 4: 'Anthracite'}, {1: (176, 140, 104), 2: (140, 112, 96), 3: (92, 84, 88), 4: (48, 50, 66)})): z = QgsRasterLayer(vrt[file], title); z.setRenderer(QgsPalettedRasterRenderer(z.dataProvider(), 1, [QgsPalettedRasterRenderer.Class(q, QColor(*cols[q]), names[q]) for q in sorted(names)])); add(z, False)
RAMP = {'h': [(-4000, (70, 110, 150)), (-200, (130, 180, 205)), (-1, (185, 215, 225)), (0, (120, 160, 110)), (400, (215, 215, 160)), (900, (215, 190, 135)), (1700, (185, 150, 115)), (3800, (245, 245, 248)), (9000, (255, 255, 255))]}
LAST = {'coal': 10, 'wood': 5, 'table': 300, 'strong': 300, 'soak': 1, 'low': 20, 'steep': 32, 'rain': 4000, 'warm': 30, 'deep': 1.5, 'leach': 3000, 'tree': 1, 'grow': 25, 'wheat': 6, 'maize': 6}; ENDS = {'coal': ((236, 230, 220), (40, 38, 46)), 'wood': ((240, 234, 204), (24, 92, 52)), 'table': ((60, 130, 180), (240, 214, 170)), 'strong': ((236, 232, 224), (30, 84, 144)), 'soak': ((240, 236, 214), (24, 84, 130)), 'low': ((240, 238, 230), (24, 60, 130)), 'steep': ((244, 242, 236), (110, 50, 40)), 'rain': ((240, 236, 214), (24, 84, 130)), 'warm': ((236, 238, 240), (176, 64, 40)), 'deep': ((236, 226, 210), (92, 58, 34)), 'leach': ((240, 238, 230), (60, 72, 130)), 'tree': ((240, 234, 204), (24, 92, 52)), 'grow': ((240, 234, 204), (24, 92, 52)), 'wheat': ((250, 240, 206), (128, 76, 30)), 'maize': ((250, 240, 206), (128, 76, 30))}
for title, m in NUMS:
    a = QgsRasterLayer(vrt[m], title); st = RAMP.get(m) or [(LAST[m] * q / 4, tuple(round(u + (v - u) * q / 4) for u, v in zip(*ENDS[m]))) for q in range(5)]
    f = QgsColorRampShader(st[0][0], st[-1][0]); f.setColorRampType(QgsColorRampShader.Interpolated); f.setColorRampItemList([QgsColorRampShader.ColorRampItem(v, QColor(*c), f'{v:g}') for v, c in st]); s = QgsRasterShader(); s.setRasterShaderFunction(f); a.setRenderer(QgsSingleBandPseudoColorRenderer(a.dataProvider(), 1, s)); add(a, False)
P.viewSettings().setDefaultViewExtent(QgsReferencedRectangle(k.extent(), crs)); assert P.write(Q + '/grown-lands.qgz')
m = QgsMapSettings(); m.setLayers([n, P.mapLayersByName('Ores and gems')[0], P.mapLayersByName('Oil and gas fields')[0], hs, P.mapLayersByName('Coal by kind')[0], P.mapLayersByName('Stone, clay and salts')[0]]); m.setDestinationCrs(crs); m.setExtent(k.extent()); m.setOutputSize(QSize(1800, 750)); j = QgsMapRendererSequentialJob(m); j.start(); j.waitForFinished(); j.renderedImage().save(PIC); print('saved', len(P.mapLayers()), 'layers'); os._exit(0)
