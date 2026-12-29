"""Measure the texture of neighbouring blocks at the parent handoff and at the end.
The same final mask is used for each historical record, as in contrast.py.
"""
from contrast import raw,tiles,transitions,table,corr
import numpy as np
import warnings
rows=[];summary=[]
def record(name,final,fields):
    land=tiles(final)>0;ok=land.mean(-1)>.6
    idx=np.where(ok.sum((2,3))>60)
    inputs=dict(fields,final=final)
    for stage,h in inputs.items():
        a=np.where(land,tiles(h),np.nan)
        relief=np.nanmax(a,-1)-np.nanmin(a,-1)
        if stage=='preLift':pre=relief
        if stage=='handoff':parent=relief
        local=[]
        for y,x in zip(*idx):
            m=ok[y,x];v=relief[y,x]
            change,edge,norm=transitions(v,m)
            row=dict(name=name,row=y,col=x,stage=stage,relief=np.median(v[m]),change=change,edge=edge,normalized=norm)
            if fields and stage=='handoff':row['rho_to_preLift']=corr(pre[y,x][m],v[m])
            else:row['rho_to_preLift']=np.nan
            rows.append(row);local.append(row)
        summary.append(dict(name=name,stage=stage,windows=len(local),**{k:np.nanmedian([r[k] for r in local]) for k in ['relief','change','edge','normalized','rho_to_preLift']}))
with warnings.catch_warnings():
    warnings.simplefilter('ignore',RuntimeWarning)
    for seed in range(11,16):
        load=lambda k:np.fromfile(raw/f'{seed}.{k}','f4').reshape(500,800).astype(float)
        record(str(seed),load('h'),dict(preLift=load('lift')-load('late'),handoff=load('parent')))
    with np.load('../wheel-1206e17/output/frames.npz') as z:
        for name in z.files:
            if not name.startswith('MINE'):record(name,z[name].astype(float),{})
table('scales.csv',summary)
table('scale-windows.csv',rows)
for k in ['normalized','edge','change']:
    print(k)
    for i in range(3):print(np.round([r[k] for r in summary[i:15:3]],3))
    print('real',np.percentile([r[k] for r in summary[15:]],[0,50,100]))
    for i,j in [(0,1),(1,2)]:
        a,b=[[r[k] for r in rows if r['name'].isdigit() and r['stage']==['preLift','handoff','final'][t]] for t in [i,j]]
        print(i,j,'decrease',sum(x>y for x,y in zip(a,b)),len(a))
