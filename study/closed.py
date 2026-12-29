from contrast import raw,table
import numpy as np
from scipy import ndimage
from pathlib import Path
rows=[]
for seed in (548,311):
 old='../five-evidence/review/raw/'+str(seed)
 x,y=[np.fromfile(old+'.'+k).reshape(305,426)/604 for k in 'xy']
 cx,cy=(525,450) if seed==548 else (180,410)
 for mode in ('accepted','trial'):
    fn=old+'-after.h' if mode=='accepted' else str(raw/f'lake-{seed}-sections.final')
    if not Path(fn).exists():continue
    z=np.fromfile(fn,'f4').reshape(1500,2400)
    a=z.reshape(500,3,800,3).mean((1,3))
    # Least spill elevation along any D8 path to a frame edge.
    # Starting at +infinity and relaxing to a fixed point.
    fill=a.copy();fill[1:-1,1:-1]=np.inf
    while True:
        v=np.maximum(a,ndimage.minimum_filter(fill,size=3))
        if np.array_equal(v,fill):break
        fill=v
    assert np.isfinite(fill).all()
    h=ndimage.map_coordinates(z,[y*3-.5,x*3-.5],order=1,mode='nearest')
    def pits(h):
        n=np.stack([np.roll(h,(j,i),(0,1))for j in [-1,0,1]for i in [-1,0,1]if i or j])
        return (n.min(0)>h)&(h>0)&(np.ptp(n,0)<100)&(n.mean(0)-h>30)
    m=ndimage.minimum_filter(((x>=1/6)&(x<=800-1/6)&(y>=1/6)&(y<=500-1/6)).astype(int),3)>0
    xx,yy=np.meshgrid(np.arange(800)+.5,np.arange(500)+.5)
    for tag,rm,rf in [('frame',m,np.ones_like(a,bool)),('crop',m&(abs(x-cx)<40)&(abs(y-cy)<40),(abs(xx-cx)<40)&(abs(yy-cy)<40))]:
        low=pits(h)&rm
        direct=pits(a)&rf
        direct[[0,-1],:]=False;direct[:,[0,-1]]=False
        depth=fill-a
        ds=depth[y[low].astype(int),x[low].astype(int)]
        def largest(t):
            m=rf&(a>0)&((ndimage.maximum_filter(a,3)-ndimage.minimum_filter(a,3))<=t)
            return max(np.bincount(ndimage.label(m,np.ones((3,3)))[0].ravel())[1:],default=0)
        rows.append(dict(seed=seed,flat_mm=largest(.001),flat_m=largest(1),mode=mode,region=tag,coarse_screen=low.sum(),open_at604=(ds==0).sum(),closed_over30_at604=(ds>30).sum(),deepest=ds.max(initial=0),direct604=direct.sum(),direct604_closed_over30=(direct&(depth>30)).sum()))
table('closed.csv',rows)
