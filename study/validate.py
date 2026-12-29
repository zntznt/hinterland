from contrast import raw,table
import numpy as np
from scipy import ndimage
rows=[];residual=[]
for seed in [548,311]:
    old='../five-evidence/review/raw/'+str(seed)
    x,y=[np.fromfile(old+'.'+k).reshape(305,426)/604 for k in 'xy']
    cx,cy=(525,450) if seed==548 else (180,410)
    p=raw/f'lake-{seed}-sections'
    cap=np.fromfile(str(p)+'.kind').reshape(x.shape)
    for mode in ('original','sections','old-finish','new-finish'):
        if 'finish' in mode:
            fn=old+'-after.h' if mode=='old-finish' else str(p)+'.final'
            if not __import__('os').path.exists(fn):continue
            z=np.fromfile(fn,'f4').reshape(1500,2400)
            h=ndimage.map_coordinates(z,[y*3-.5,x*3-.5],order=1,mode='nearest')
        else:h=np.fromfile(old+'.h' if mode=='original' else str(p)+'.parent').reshape(x.shape)
        n=np.stack([np.roll(h,(j,i),(0,1))for j in [-1,0,1]for i in [-1,0,1]if i or j])
        # Require all eight neighbours to have valid samples inside the fine frame.
        mask=ndimage.minimum_filter(((x>=1/6)&(x<=800-1/6)&(y>=1/6)&(y<=500-1/6)).astype(int),3)>0
        delta=n.mean(0)-h
        low=(n.min(0)>h)&(h>0)&(np.ptp(n,0)<100)&(delta>30)&mask
        flat=(np.maximum(h,n.max(0))-np.minimum(h,n.min(0))<=.001)&mask&(h>0)
        crop=(abs(x-cx)<40)&(abs(y-cy)<40)
        if mode=='original':orig=low
        # Largest number of lows in any axis-aligned 80-cell by 80-cell
        # window. Equivalent to anchoring on a low in each dimension.
        xx,yy=x[low],y[low]
        peak=max((np.count_nonzero((xx>=i)&(xx<i+80)&(yy>=j)&(yy<j+80))for i in xx for j in yy),default=0)
        rows.append(dict(seed=seed,mode=mode,lows=low.sum(),cropLows=(low&crop).sum(),repeated=(low&orig).sum(),oldCropDepth=delta[orig&crop].mean(),mostIn48km=peak,flat=flat.sum()))
        if mode=='sections':
            for xx,yy,offset,lake in zip(x[low],y[low],delta[low],cap[low]):
                residual.append(dict(seed=seed,x=xx,y=yy,depth=offset,lake=lake))
table('validation.csv',rows);table('residual.csv',residual)
