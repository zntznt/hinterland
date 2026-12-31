from real import *
rows=list(csv.DictReader(open('check/real.csv')))
means=np.array([float(r['mean']) for r in rows])
im=Image.open(A/'30-climates/climates/raw/etopo.tif')
with open('check/examples.csv','w') as f:
 w=csv.DictWriter(f,'id lat lon rain land mean rugged'.split(),extrasaction='ignore',lineterminator='\n');w.writeheader()
 for tag,q in zip(['low','middle','upper','highest'],[0,.5,.75,1]):
  r=rows[np.argmin(abs(means-np.quantile(means,q)))]
  y,x=float(r['lat']),float(r['lon'])
  la=y-(np.arange(500)-249.5)*.604/111.32;lo=x+(np.arange(800)-399.5)*.604/(111.32*np.cos(np.radians(y)))
  Y,X=np.meshgrid(la,lo,indexing='ij')
  i,j=(90-Y)*60-.5,(X+180)*60-.5
  left,top=int(j.min())-1,int(i.min())-1
  assert left>=0 and j.max()+2<im.width
  a=np.asarray(im.crop((left,top,int(j.max())+3,int(i.max())+3)))
  z=map_coordinates(a.astype('f'),[i-top,j-left],order=1)
  z.astype('<f4').tofile('check/raw/'+tag+'.h')
  w.writerow(dict(r,id=tag))
