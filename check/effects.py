from real import *
records={r['name']:float(r['annual']) for r in csv.DictReader(open('rain/results.csv'))}
with open('check/effects.csv','w') as f:
 w=csv.writer(f,lineterminator='\n')
 w.writerow(['arm','seed','rain','land','mean','rugged','hilly','flat'])
 for arm in ['old','rain','storm','both']:
  rows=[]
  for seed in range(83001,83013):
   name=arm+'-'+str(seed)
   z=np.fromfile(raw/(name+'.h'),'<f4').reshape(500,800)[:498,:798].reshape(166,3,266,3).mean((1,3))
   rows.append([seed,0,records[name],*score(z)])
   w.writerow([arm,seed,*rows[-1][2:]])
  summary(arm,rows)
