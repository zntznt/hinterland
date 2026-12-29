import sys,re
t=re.sub(r'\s+',' ',open(sys.argv[1],errors='ignore').read()); w=int(sys.argv[3]); last=-9999;n=0
for m in re.finditer(sys.argv[2],t,re.I):
    if m.start()<last+w: continue
    last=m.start(); print('*',t[max(0,m.start()-w):m.end()+w]); n+=1
    if n>=int(sys.argv[4]): break
