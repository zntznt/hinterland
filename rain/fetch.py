from pathlib import Path
import math,json,csv,subprocess,time
root=Path('rain/raw')
records=[]
for r in csv.DictReader(open('climates/coasts.csv')):
 for name,k in [('sea',None),('shore',10),('near',125),('far',250),('inland',362.4)]:
  lat=float(r['lat'])
  lon=float(r['offshore']) if k is None else round(float(r['lon'])+(1 if r['sea']=='W' else -1)*k/(111.32*math.cos(math.radians(lat))),5)
  p=root/(r['key']+'-'+name+'.json')
  if not p.exists():
   url=f'https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,PRECTOTCORR,U50M,V50M,TQV&community=RE&longitude={lon}&latitude={lat}&start=19910101&end=20201231&format=JSON&time-standard=UTC'
   data=subprocess.check_output(['curl','-fsSL','--max-time','135','--retry','4',url])
   j=json.loads(data)
   assert len(j['properties']['parameter']['TQV'])==10958
   p.write_bytes(data);time.sleep(1)
  j=json.loads(p.read_text())
  a=j['properties']['parameter']
  assert all(len(q)==10958 and min(q.values())>-100 for q in a.values()),p
  row=[r['key'],name,lat,lon,j['geometry']['coordinates'][2],round(sum(a['PRECTOTCORR'].values())/30,2)]
  records.append(row);print(*row,flush=True)
with open('rain/transects.csv','w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['key','source','lat','lon','elevation','rain']);w.writerows(records)
