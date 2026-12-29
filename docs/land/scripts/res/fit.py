import math,re,random,statistics as st
# (name, area, N, log10 median t)
D=[('placerAu',2760,.0054,None),('placerAu',3260,.0061,None),
('cyprusMS',2440,.0082,6.105),('kuroko',268,.03,6.175),('kuroko',900,.0088,6.175),('kuroko',1500,.0033,6.175),('kurokoS',480,.0083,6.175),('kurokoS',1370,.0059,6.175),
('porphNV',32800,.00015,8.159),('porphAZ',34000,.00071,8.159),('climaxCO',12000,.00033,8.305),('climaxNM',3200,.00031,8.305),
('chromite',6980,.115,2.112),('MnFran',23700,.019,4.674),('MnJp',3890,.03,4.674),('MnCuba',1200,.1,4.674),('MnFiji',2720,.0066,4.674),('MnCyp',1960,.046,4.674),('Wvein',140,.04,5.748)]
import sys
D=[(n,a,d,(6.04 if t is None else t)) for n,a,d,t in D]  # placer median 1.1 Mt (fig)
def ols(X,y):
  k=len(X[0]);A=[[sum(r[i]*r[j] for r in X) for j in range(k)]+[sum(r[i]*v for r,v in zip(X,y))] for i in range(k)]
  for i in range(k):
    p=max(range(i,k),key=lambda r:abs(A[r][i]));A[i],A[p]=A[p],A[i]
    for r in range(k):
      if r!=i:
        f=A[r][i]/A[i][i];A[r]=[x-f*z for x,z in zip(A[r],A[i])]
  return [A[i][k]/A[i][i] for i in range(k)]
X=[[1,math.log10(a),t-6] for n,a,d,t in D];y=[math.log10(a*d) for n,a,d,t in D]
b=ols(X,y);p=[sum(u*v for u,v in zip(b,r)) for r in X];m=st.mean(y)
sse=sum((u-v)**2 for u,v in zip(y,p));print('fit logN=%.3f+%.3f logA %+.3f log(T Mt)'%tuple(b),'R2',1-sse/sum((u-m)**2 for u in y),'s',math.sqrt(sse/(len(y)-3)),'n',len(y))
yd=[math.log10(d) for n,a,d,t in D];md=st.mean(yd);print('R2 density',1-sse/sum((u-md)**2 for u in yd))
for (n,a,d,t),q in zip(D,p): print(n,a,round(a*d,1),round(10**q,1))
# leave one type out
