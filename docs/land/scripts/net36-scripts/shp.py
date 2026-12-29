import struct,sys,json
b='../atack/RR1826-1911Modified103123'
print(open(b+'.prj').read())
d=open(b+'.dbf','rb').read()
n,h,r=struct.unpack('<IHH',d[4:12]);f=[];p=32
while d[p]!=13:
    f.append((d[p:p+11].split(b'\0')[0].decode(),chr(d[p+11]),d[p+16]));p+=32
print(n,f)
for i in (0,5000,20000,40000):
    o=h+i*r+1;row={}
    for nm,t,l in f: row[nm]=d[o:o+l].decode('latin1').strip();o+=l
    print(row)
