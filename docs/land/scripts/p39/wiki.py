import sys,json,re,time,subprocess,urllib.parse
O='SCRATCH/p39/web/'
for t in sys.stdin.read().split('\n'):
    if not t.strip(): continue
    u="https://en.wikipedia.org/w/api.php?"+urllib.parse.urlencode(dict(action='query',prop='extracts',explaintext=1,redirects=1,format='json',formatversion=2,titles=t))
    try:
        d=json.loads(subprocess.run(['curl','-sS','-m','30','-A','reading-script/1.0',u],capture_output=True,text=True).stdout)
        p=d['query']['pages'][0];x=p.get('extract','');open(O+re.sub(r'\W+','_',t)+'.txt','w').write(x);print(t,len(x),end='; ')
    except Exception as e: print(t,'ERR',str(e)[:60])
    time.sleep(0.7)
