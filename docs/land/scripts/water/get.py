import subprocess,urllib.request,json,os,sys,time,concurrent.futures as cf
S="""09430500 09448500 09498500 09508500 09315000 09180500 09379500 09328500 09382000 09402000 08383500 06326500 06329500 06214500 06192500 06337000 06452000 06441500 06438000 07144300 06800500 06805500 06892350 05465500 05418500 03335500 03377500 03234500 01638500 01570500 01531500 01463500 02131000 02226000 02489500 01184000 01014000 03465500 12149000 12200500 12134500 12040500 12041200 14321000 11530500 14191000 14301000 11477000 08313000 06279500 13317000 12358500""".split()
def g(u,f):
    p='data/'+f
    if os.path.exists(p) and os.path.getsize(p)>300: return 'have'
    for k in range(3):
        try:
            r=subprocess.run(['curl','-sSLf','-m','90','-o',p,u],capture_output=True,text=True); err=r.stderr.strip()[-60:]
            if r.returncode==0: return os.path.getsize(p)
            time.sleep(2)
        except Exception as e: err=str(e); time.sleep(3)
    return f+' '+err
u='https://waterservices.usgs.gov/nwis/'
print(g(u+'site/?format=rdb&siteOutput=expanded&sites='+','.join(S),'sites.rdb'))
def one(s):
    a=g(u+f'stat/?format=rdb&sites={s}&statReportType=annual&statTypeCd=mean&parameterCd=00060',s+'.ann')
    b=g(f'https://api.waterdata.usgs.gov/ogcapi/v0/collections/channel-measurements/items?f=json&monitoring_location_id=USGS-{s}&limit=10000&skipGeometry=true',s+'.ch')
    c=g(f'https://api.waterdata.usgs.gov/ogcapi/v0/collections/peaks/items?f=json&monitoring_location_id=USGS-{s}&limit=2000&skipGeometry=true',s+'.pk')
    d=g(u+f'stat/?format=rdb&sites={s}&statReportType=daily&statTypeCd=p05,p10,p50&parameterCd=00060',s+'.day')
    return s,a,b,c,d
with cf.ThreadPoolExecutor(3) as ex:
    for r in ex.map(one,S): print(*r)
