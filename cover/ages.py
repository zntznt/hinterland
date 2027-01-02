import csv,numpy as np
from scipy.stats import spearmanr
rows=list(csv.DictReader(open('cover/terrain.csv')))
peaks=list(csv.DictReader(open('cover/points.csv')))
for k in ['rain','arcMyr','mean','rugged']:
 print(k,'vs isolated peak density rho',round(spearmanr([float(r[k]) for r in rows],[float(r['land'])/(100-float(r['sea'])) for r in rows]).statistic,3))
for k in ['land','sub']:
 a=[float(r['age']) for r in peaks if r['side']==k and float(r['lava'])>0]
 print(k,np.round(np.percentile(a,[0,25,50,75,100]),2),sum(t>10 for t in a))
for g in range(3):
 sample=np.array_split(sorted(rows,key=lambda r:float(r['rain'])),3)[g]
 print('rain third',g+1,'land peaks, old, median old/land area per full frame',sum(int(r['land']) for r in sample),sum(int(r['land_old']) for r in sample),round(np.median([int(r['land_old'])/(1-float(r['sea'])/100) for r in sample]),1))
