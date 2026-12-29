import gzip,numpy as np,pickle
inv={}
for l in open('d/v2.inv',errors='replace'):
    try: inv[l[:11]]=(l[12:32].strip(),float(l[43:50]),float(l[50:58]),float(l[58:]))
    except: pass
D={}
for l in gzip.open('d/v2.prcp.gz','rt'):
    v=[int(l[16+5*i:21+5*i]) for i in range(12)]
    if -9999 in v: continue
    D.setdefault(l[:11],{}).setdefault(int(l[12:16]),[0 if x==-8888 else x/10 for x in v])
pickle.dump((inv,D),open('v2.pkl','wb')); print(len(inv),len(D))
