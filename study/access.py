"""Static grain carriage experiment. All distances in km, elevation m and cost $ per tonne."""
from pathlib import Path
import numpy as np, csv, subprocess, sys
from scipy.ndimage import label
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from climate import W
N=400000
grid=np.arange(N,dtype=np.int32).reshape(500,800)
km=.604
names=[f'{s}-{k}' for s in range(11,17) for k in ['one','seq']]+list(W)
def table(name,rows):
 with open('study/'+name+'.csv','w') as f:
  w=csv.DictWriter(f,list(dict.fromkeys(k for row in rows for k in row)),lineterminator='\n');w.writeheader()
  for row in rows:w.writerow({k:round(v,5) if isinstance(v,float) else v for k,v in row.items()})
def fields(h,filled,wheat):
 dry=(h>0)&(filled-h<=1e-3)
 good=dry&(wheat>=1.03)
 a,n=label(good.reshape(grid.shape))
 a=a.ravel()
 prod=np.where(good,wheat,0.)*km**2*100
 weights=np.bincount(a,weights=prod)[1:]
 # Choose a real farm in each patch, even in a crescent or a ring.
 i=np.nonzero(good)[0];y,x=np.divmod(i,800);j=a[i]-1
 def sq(v):
  return (v-(np.bincount(j,weights=v*prod[i])/weights)[j])**2
 dist=sq(y)+sq(x)
 order=np.lexsort((i,dist,j))
 hubs=i[order[np.r_[True,np.diff(j[order])!=0]]] if n else i
 rank=np.argsort(-weights,kind='stable')
 assert np.all(a[hubs]==np.arange(1,n+1))
 return dry,prod,hubs[rank],weights[rank],a
def network(h,dry,sea,flow,filled,down,depth):
 land=[];boat=[];stream=[]
 def edge(dst,i,j,c):
  dst.append((i,j,np.broadcast_to(c,i.shape)))
 for dy,dx in [(1,0),(0,1),(1,1),(1,-1)]:
  y=slice(0,500-dy);x=slice(max(0,-dx),min(800,800-dx))
  a=grid[y,x].ravel();b=a+dy*800+dx
  length=km*np.hypot(dx,dy)
  for mask,dst in [(dry,land),(sea,boat)]:
   m=mask[a]&mask[b]
   if dy and dx:m &= mask[a+800]|mask[a+dx]
   i,j=a[m],b[m]
   for p,q in [(i,j),(j,i)]:
    if dst is land:edge(dst,p,q,.31*(length+.008*np.maximum(h[q]-h[p],0)))
    else:edge(dst,p,q,.00030*length)
  if not dy*dx:
   for p,q in [(a,b),(b,a)]:
    m=dry[p]&sea[q];i,j=p[m],q[m]
    # Half a cell to the water and half on it. Split fixed voyage charge.
    cost=.5+(.31+.0003)*km/2
    edge(boat,i,j,cost);edge(boat,j,i,cost+.31*.008*h[i])
 # Channel nodes are separate, to prevent free transfers at every confluence.
 # Through a depression only follow the routed trunk, no open lake shortcuts.
 i=np.flatnonzero((.211*flow**.394>=depth)&(down!=np.arange(N))&~sea).astype('i')
 j=down[i]
 length=km*np.where(np.isin(abs(j-i),[1,800]),1,np.sqrt(2))
 keep=(filled[i]-np.maximum(0,filled[j])<=4*length)&~sea[j]
 i,j,length=i[keep],j[keep],length[keep]
 ids=np.unique(np.r_[i,j]);p=N+np.searchsorted(ids,i);q=N+np.searchsorted(ids,j)
 edge(stream,p,q,.0006*length);edge(stream,q,p,.0018*length)
 shore=ids[dry[ids]];dock=N+np.searchsorted(ids,shore)
 edge(stream,shore,dock,.11);edge(stream,dock,shore,.11)
 return land,boat,stream,N+len(ids),length.sum()
def solve(edges,n,start):
 i,j,c=[np.concatenate(v) for v in zip(*edges)]
 g=csr_matrix((c,(i,j)),shape=(n,n))
 assert g.nnz==len(c) and (c>=0).all()
 return dijkstra(g,indices=int(start),directed=True)[:N]
def assess(name,clim,deep=False):
 base='study/raw/'+name
 if not deep:subprocess.run(['node','study/resources.mjs',name,clim],check=True)
 def get(v,t='f'):return np.fromfile(base+'.'+v,t).astype(float if t in ('f','d') else t)
 h,filled,wheat=get('h'),get('filled','d'),get('wheat')
 sea=get('wet','?')
 assert all(np.isfinite(u).all() for u in (h,filled,wheat))
 dry,prod,hubs,w,a=fields(h,filled,wheat)
 land,boat,river,n,length=network(h,dry,sea,get('flow'),filled,get('down','i'),(.3048*(9 if deep else 6)))
 m=(h>0).reshape(500,800)[:496].reshape(62,8,100,8)
 z=h[:496*800].reshape(m.shape);axes=(1,3)
 rugged=100*np.mean(((z.max(axes)-np.where(m,z,np.inf).min(axes))[m.mean(axes)>.6])>=600)
 total=w.sum()
 result=dict(map=name,climate=clim,rugged=rugged,land_km2=(h>0).sum()*km**2,dry_km2=dry.sum()*km**2,sea_km2=sea.sum()*km**2,channel_km=length,
  good_km2=(prod>0).sum()*km**2,tonnes=total,areas=len(w),effective=total**2/(w@w) if total else 0,best_pct=100*w[0]/total if total else None)
 if not len(w):return result,[]
 routes={}
 for mode,extra in [('land',[]),('river',river),('sea',boat),('both',boat+river)]:
  if mode=='river' and not length:cost=routes['land']
  elif mode=='sea' and not sea.any():cost=routes['land']
  elif mode=='both' and (not length or not sea.any()):cost=routes['sea' if not length else 'river']
  else:cost=solve(land+extra,n,hubs[0])
  routes[mode]=cost
  c=cost[hubs];other=np.isfinite(c)&(hubs!=hubs[0])
  for key,val in dict(near=100*prod[cost<=.31*28].sum()/total,reach=100*prod[cost<=40.6].sum()/total,
   unreachable=100*prod[~np.isfinite(cost)].sum()/total,
   next=c[1] if len(w)>1 else None,
   mean=np.average(c[other],weights=w[other]) if other.any() else None,
   hub_missing=100*w[~np.isfinite(c)].sum()/w[1:].sum() if len(w)>1 else None).items():
   result[mode+'_'+key]=val
 for mode in ('sea','river'):
  assert (routes['both']<=routes[mode]+1e-8).all() and (routes[mode]<=routes['land']+1e-8).all()
 areas=np.bincount(a)*km**2
 rows=[dict(map=name,rank=k+1,x=i%800,y=i//800,km2=areas[a[i]],tonnes=w[k],**{mode:cost[i] for mode,cost in routes.items()}) for k,i in enumerate(hubs)]
 return result,rows
if __name__=='__main__':
 regional=[];common=[];large=[];detail=[]
 for j,name in enumerate(names):
  clim=list(W)[j//4] if j<12 else name
  print(name,clim,flush=True)
  r,rows=assess(name,clim);regional.append(r);detail+=rows
  large.append(assess(name,clim,True)[0] if r['channel_km'] else r)
  common.append(assess(name,'poland')[0] if clim!='poland' else r)
 for key,rows in [('access',regional),('common',common),('nine-foot',large),('centres',detail)]:table(key,rows)
