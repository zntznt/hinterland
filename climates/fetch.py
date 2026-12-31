import csv,subprocess,json,time
from pathlib import Path
for r in csv.DictReader(open('climates/coasts.csv')):
 for y in range(2011,2021):
  p=Path(f"climates/raw/{r['key']}{y}.json")
  if p.exists():continue
  url=f"https://power.larc.nasa.gov/api/temporal/hourly/point?parameters=T2M,PRECTOTCORR,U50M,V50M,TQV&community=RE&longitude={r['offshore']}&latitude={r['lat']}&start={y}0101&end={y}1231&format=JSON&time-standard=UTC"
  data=subprocess.check_output(['curl','--retry','3','-fsSL','--max-time','100',url])
  j=json.loads(data)
  assert len(j['properties']['parameter']['TQV']) in (8760,8784)
  p.write_bytes(data)
  print(p,len(data),flush=True)
  time.sleep(1)
