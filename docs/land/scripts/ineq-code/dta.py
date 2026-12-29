import struct,math
b=open('jst/f','rb').read()
def seg(t):
  i=b.find(b'<'+t+b'>')+len(t)+2; return b[i:b.find(b'</'+t+b'>',i)]
K=struct.unpack('<H',seg(b'K'))[0];N=struct.unpack('<Q',seg(b'N'))[0]
ty=struct.unpack('<%dH'%K,seg(b'variable_types'))
v=seg(b'varnames');nm=[v[i*129:(i+1)*129].split(b'\0')[0].decode() for i in range(K)]
i=b.find(b'<data>')+6;rows=[]
W={65526:('d',8),65527:('f',4),65528:('i',4),65529:('h',2),65530:('b',1)}
for r in range(N):
  o={}
  for n,t in zip(nm,ty):
    if t in W:
      f,w=W[t];x=struct.unpack('<'+f,b[i:i+w])[0];i+=w
      lim={'d':8.9e307,'f':1.7e38,'i':2147483620,'h':32740,'b':100}[f]
      o[n]=None if x>lim else x
    else:
      o[n]=b[i:i+t].split(b'\0')[0].decode('latin1');i+=t
  rows.append(o)
m=lambda a:sum(a)/len(a) if a else float('nan')
def sd(a):
  q=m(a);return math.sqrt(m([(x-q)**2 for x in a]))
for c in sorted({r['iso'] for r in rows}):
  R=sorted([r for r in rows if r['iso']==c and 1870<=r['year']<=1913],key=lambda r:r['year'])
  infl=[];rr={k:[] for k in('capital_tr','eq_tr','housing_tr','bond_tr')}
  for p,q in zip(R,R[1:]):
    if p['cpi'] and q['cpi']:
      pi=q['cpi']/p['cpi']-1
      for k in rr:
        if q[k] is not None: rr[k].append((1+q[k])/(1+pi)-1)
  try:g=math.log(R[-1]['rgdpmad']*R[-1]['pop']/R[0]['rgdpmad']/R[0]['pop'])/(R[-1]['year']-R[0]['year'])
  except Exception:g=float('nan')
  print(c,'g %.2f'%(g*100),{k:(len(a),round(100*m(a),2),round(100*sd(a),1)) for k,a in rr.items() if a})
