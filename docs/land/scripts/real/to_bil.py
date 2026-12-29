# frames.npz -> one .bil per frame, set out side by side on one flat plane in metres, plus name points
import sys, json, numpy as np
Z, O, Q = np.load(sys.argv[1]), sys.argv[2], sys.argv[3]; D = 483e3/800; pts = []
for i, k in enumerate(Z.files):
    x0, y1 = (i % 4)*503e3, -(i//4)*322e3; Z[k].astype('<f4').tofile(f'{O}/{k}.bil')
    open(f'{O}/{k}.hdr', 'w').write(f'BYTEORDER I\nLAYOUT BIL\nNROWS 500\nNCOLS 800\nNBANDS 1\nNBITS 32\nPIXELTYPE FLOAT\nULXMAP {x0+D/2}\nULYMAP {y1-D/2}\nXDIM {D}\nYDIM {D}\n')
    pts.append({'type': 'Feature', 'properties': {'name': k.replace('_', ' ').replace('MINE past-', 'MINE ')}, 'geometry': {'type': 'Point', 'coordinates': [x0+6e3, y1-22e3]}})
json.dump({'type': 'FeatureCollection', 'features': pts}, open(f'{Q}/names.geojson', 'w'))
