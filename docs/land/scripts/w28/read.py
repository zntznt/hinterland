import re,html,sys,zipfile,json
z=zipfile.ZipFile(sys.argv[1])
ss=[html.unescape(''.join(re.findall(r'<t[^>]*>([^<]*)</t>',s))) for s in re.findall(r'<si>(.*?)</si>',z.read('xl/sharedStrings.xml').decode(),re.S)]
def col(r):
    n=0
    for c in re.match('[A-Z]+',r)[0]: n=n*26+ord(c)-64
    return n-1
for n in sorted(z.namelist()):
    if not n.startswith('xl/worksheets/sheet'): continue
    out=[]
    for r in re.findall(r'<row[^>]*>(.*?)</row>',z.read(n).decode(),re.S):
        d={}
        for a,b in re.findall(r'<c ([^>]*?)(?:/>|>(.*?)</c>)',r,re.S):
            v=re.search(r'<v>(.*?)</v>',b or '')
            if v:
                v=v.group(1); v=ss[int(v)] if 't="s"' in a else v
                d[col(re.search(r'r="([A-Z]+)',a)[1])]=v
        out.append(d)
    json.dump(out,open(n.split('/')[-1]+'.json','w')); print(n,len(out),list(out[0].values())[:70])
