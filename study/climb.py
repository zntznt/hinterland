import access as s
import numpy as np,csv,subprocess
rows=[]
for r in csv.DictReader(open('study/access.csv')):
 name=r['map']
 subprocess.run(['node','study/resources.mjs',name,r['climate']],check=True)
 def read(k,t='f'):return np.fromfile('study/raw/'+name+'.'+k,t).astype(float if t=='f' else t)
 h=read('h');fill=read('filled','d')
 dry,p,hubs,w,a=s.fields(h,fill,read('wheat'))
 assert abs(w.sum()-float(r['tonnes']))<.01
 land,_,_,_,_=s.network(h*0,dry,read('wet','?'),read('flow'),fill,read('down','i'),6*.3048)
 c=s.solve(land,s.N,hubs[0])
 flat=100*p[c<=40.6].sum()/w.sum()
 actual=float(r['land_reach'])
 assert flat>=actual-1e-5
 rows.append(dict(map=name,no_ascent=flat,land=actual,climb_loss=flat-actual,river_gain=float(r['river_reach'])-actual,sea_gain=float(r['sea_reach'])-actual,both_gain=float(r['both_reach'])-actual))
s.table('climb',rows)
