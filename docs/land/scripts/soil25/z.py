from m import *
import y as Y
for k in ('topeka','goodland','roth'):
  for awc in (50,150,300):
    r=run(k,awc);M,_=Y.season(k,'wheat');et=sum(r['AA'][m] for m in M);e0=sum(r['ET'][m] for m in M)/sum(D[m] for m in M)
    print(k,awc,round(et),round(max(0,et-110)*10/(507*e0/Y.akm)*.37/.85/1,2))
