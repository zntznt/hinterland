import csv,math,statistics as st
def load(f,o=False):
    d={}
    for r in list(csv.reader(open('dl/'+f)))[1:]:
        try:
            k,y,v=(r[1],int(r[2]),float(r[3])) if o else (r[0].upper(),int(r[1]),float(r[2]))
            if k and not k.startswith('OWID'): d.setdefault(k,{})[y]=v
        except: pass
    return d
gdp,le,tfr,urb=[load(f+'.csv',True) for f in('gdp','le','tfr','urb')]; cbr,cdr=load('cbr.csv'),load('cdr.csv')
def avg(d,k,a,b,m=3):
    v=[d[k][y] for y in range(a,b+1) if y in d.get(k,{})]
    return st.mean(v) if len(v)>=m else None
def ols(X,y):
    n=len(y);X=[[1]+list(x) for x in X];p=len(X[0])
    A=[[sum(r[i]*r[j] for r in X) for j in range(p)] for i in range(p)]
    B=[sum(r[i]*v for r,v in zip(X,y)) for i in range(p)]
    M=[A[i]+[float(i==j) for j in range(p)]+[B[i]] for i in range(p)]
    for i in range(p):
        q=max(range(i,p),key=lambda r:abs(M[r][i]));M[i],M[q]=M[q],M[i];d=M[i][i];M[i]=[v/d for v in M[i]]
        for r in range(p):
            if r!=i: f=M[r][i];M[r]=[a-f*b for a,b in zip(M[r],M[i])]
    b=[M[i][-1] for i in range(p)];e=[v-sum(x*c for x,c in zip(r,b)) for r,v in zip(X,y)];m=st.mean(y)
    s2=sum(x*x for x in e)/(n-p);se=[math.sqrt(s2*M[i][p+i]) for i in range(p)]
    return [round(v,3) for v in b],[round(v,3) for v in se],'R2 %.2f n %d resid %.2f'%(1-sum(x*x for x in e)/sum((v-m)**2 for v in y),n,math.sqrt(s2))
if __name__=='__main__':
  real=[k for k in le if sum(1 for y in le[k] if 1895<=y<=1913)>=10]
  print(len(real),real)
  for a,b in((1870,1880),(1900,1913)):
    R=[]
    for k in real:
        g=avg(gdp,k,a,b);u=urb.get(k,{}).get(1910 if a==1900 else 1870)
        R.append((k,g,avg(le,k,a,b),avg(cbr,k,a,b),avg(tfr,k,a,b),u))
    for nm,i in(('e0',2),('CBR',3),('TFR',4)):
        r=[x for x in R if x[1] and x[i]]
        if len(r)>5: print(a,nm,'on ln y',ols([[math.log(x[1])] for x in r],[x[i] for x in r]))
        r=[x for x in r if x[5] is not None]
        if len(r)>6: print(a,nm,'on ln y, urban%',ols([[math.log(x[1]),x[5]] for x in r],[x[i] for x in r]))
    r=[x for x in R if x[1] and x[2] and x[4]]
    if len(r)>6: print(a,'TFR on e0',ols([[x[2]] for x in r],[x[4] for x in r]), 'TFR on e0, lny',ols([[x[2],math.log(x[1])] for x in r],[x[4] for x in r]))
  for x in R: print([v if isinstance(v,str) or v is None else round(v,1) for v in x])
