import sys, warnings,json
import numpy as np
from contrast import table, raw, tiles
from scipy import ndimage
sys.path.insert(0,'../research/scripts/real')
from measure import one
warnings.filterwarnings('ignore',category=RuntimeWarning)
real=np.load('../wheel-1206e17/output/frames.npz')
def read(n,k='h',folder=raw):
    return np.fromfile(folder/f'{n}.{k}','f4').reshape(500,800).astype(float)
def metrics():
    maps={k:real[k] for k in real if not k.startswith('MINE')}
    for n in range(11,16):
        maps['old'+str(n)]=read(n,folder=raw.parents[1]/'../five-evidence/review/raw')
        maps[str(n)]=read(n)
    maps['13-equal']=read('13-equal')
    cols='land top lt30 to100 to300 to600 to1000 gt1000 kinds local switch floor oneway'.split()
    table('frames.csv',[dict(name=n,**dict(zip(cols,one(h))))for n,h in maps.items()])
    table('ages.csv',[json.load(open(raw/f'{n}.summary'))for n in [11,12,13,14,15,'13-equal']])
def rock():
    a,b=13,'13-equal'
    assert np.array_equal(read(a,'start'),read(b,'start'))
    x,y=read(a),read(b)
    m=(x>0)&(y>0)
    rows=[]
    for k in ['parent','h','gone','loose','lift','net','weakTime']:
        u,v=read(a,k)[m],read(b,k)[m]
        d=np.abs(u-v)
        rows.append(dict(field=k,meanAbs=d.mean(),median=np.median(d),p95=np.percentile(d,95),maxAbs=d.max(),rho=np.corrcoef(u,v)[0,1]))
    table('rock.csv',rows)
    print('land flips',np.mean((x>0)!=(y>0)), 'max',x.max(),y.max(),'strength',np.percentile(read(a,'weak0')[m],[0,10,50,90,100]))
    for h in (x,y):print(np.round(one(h),3))
    def relief(h):
        z=np.where(tiles(m),tiles(h),np.nan)
        return np.nanmax(z,-1)-np.nanmin(z,-1)
    keep=tiles(m).mean(-1)>.6
    r,s=[relief(h)[keep] for h in (x,y)]
    kind=lambda a:np.digitize(a,[30,100,300,600,1000])
    print('relief',len(r),np.median(r),np.median(s),np.mean(abs(r-s)),np.mean(kind(r)!=kind(s)),np.corrcoef(r,s)[0,1])
    print(rows[1])
def coast():
    rows=[]
    for mode in ['before','rim','forward','limit','sills','wet-only','wet','river-sea','after','south-island']:
        realcoast=mode=='south-island'
        h=real[mode] if realcoast else read('shore-'+mode)
        def line(h,start,end):
            a=h[start:end]
            label,_=ndimage.label(h>0,np.ones((3,3)))
            main=label==np.argmax(np.bincount(label.ravel())[1:])+1
            x=799-main[start:end,::-1].argmax(1)
            assert np.all(x<799) and np.all(x>0)
            i=np.arange(end-start)
            x=x+a[i,x]/(a[i,x]-a[i,x+1])
            p=np.c_[x,i]*.604
            _,_,v=np.linalg.svd(p-p.mean(0),full_matrices=False)
            return x,np.linalg.norm(p[-1]-p[0]),np.std(p@v[1]),np.mean(np.abs(np.diff(p@v[1],n=2)))
        x,length,scatter,bend=line(h,235,300) if realcoast else line(h,180,281)
        row=dict(mode=mode,length=length,rms_km=scatter,second_diff_m=bend*1000)
        if not realcoast:
            a=read('shore-after');b=read('shore-before')
            def wedge(z):return z[180:400,670:]>0
            gain=wedge(a)&~wedge(b);new=wedge(h)&~wedge(b)
            row.update(gain_km2=new.sum()*.604**2,iou=(new&gain).sum()/(new|gain).sum(),abs_after_km=np.mean(abs(x-line(a,180,281)[0]))*.604,**{'z'+str(i):h[235,i]for i in range(710,761,10)})
        rows.append(row)
    table('shore.csv',rows)
def lakes():
    rows=[]
    for seed in [548,311]:
        def load(k):return np.fromfile('../five-evidence/review/raw/'+str(seed)+'.'+k).reshape(305,426)
        x,y=load('x')/604,load('y')/604
        sheet=(x>=0)&(x<800)&(y>=0)&(y<500)
        cx,cy=(525,450) if seed==548 else (180,410)
        crop=sheet&(abs(x-cx)<40)&(abs(y-cy)<40)
        for mode in ['path','level','mixed','shared','storage','sections']:
            h=np.fromfile(raw/f'lake-{seed}-{mode}.parent').reshape(x.shape)
            n=np.stack([np.roll(h,(j,i),(0,1))for j in [-1,0,1]for i in [-1,0,1]if i or j])
            low=(n.min(0)>h)&(h>0)&(np.ptp(n,0)<100)&(n.mean(0)-h>30)
            if mode=='path':
                assert np.array_equal(h,load('h'))
                orig=low
                if seed==548:assert (crop&low).sum()==16
            cap=np.fromfile(raw/f'lake-{seed}-{mode}.kind').reshape(h.shape)==1 if mode in ('shared','storage','sections') else load('kind')==1 if mode=='path' else None
            for region,mask in [('sheet',sheet),('crop',crop)]:
                flat=(np.maximum(h,n.max(0))-np.minimum(h,n.min(0))<=.001)&(h>0)&mask
                def largest(f):return max(np.bincount(ndimage.label(f,np.ones((3,3)))[0].ravel())[1:],default=0)
                rows.append(dict(seed=seed,mode=mode,region=region,lake_cap_lows=(cap&mask&low).sum() if cap is not None else '',lows=(mask&low).sum(),same=(mask&low&orig).sum(),oldMeanDepth=(n.mean(0)-h)[mask&orig].mean(),flat=flat.sum(),largestFlat=largest(flat),flat1m=largest((np.maximum(h,n.max(0))-np.minimum(h,n.min(0))<=1)&(h>0)&mask)))
    table('lakes.csv',rows)
for action in sys.argv[1:]:globals()[action]()
