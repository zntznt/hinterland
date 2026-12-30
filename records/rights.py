from pathlib import Path
import json,subprocess,concurrent.futures as cf
def get(d):
 f=Path('records/raw/'+d.split('/')[-1]+'.json')
 if not f.exists():subprocess.run(['curl','-fsSL','--max-time','15','--retry','1','https://api.crossref.org/works/'+d,'-o',str(f)])
 if f.exists():
  r=json.load(f.open())['message']
  print(d,r['title'][0][:26],{v['URL'] for v in r.get('license',[]) if v['content-version'] not in ('tdm','stm-asf')},flush=True)
with cf.ThreadPoolExecutor(2) as pool:list(pool.map(get,'''10.5194/egusphere-egu21-7172 10.1029/2006TC002046 10.1002/2013TC003436 10.1029/2003JF000046 10.1029/2002JB002207 10.1029/2009JB006603 10.1002/2013GC005008 10.1029/2025TC009008 10.1038/s43247-022-00429-2 10.1016/S0743-9547(96)00081-5 10.1144/jm.28.1.37 10.14379/iodp.proc.371.101.2019 10.1130/G20422.1 10.1130/B26175.1 10.1130/G22440.1 10.1002/2015TC003884 10.1029/2011JB008355 10.1038/ncomms13185 10.1016/j.crte.2005.11.005 10.1002/2016TC004122 10.1155/2013/784361 10.1186/s40645-016-0085-6 10.1130/G47008.1 10.1029/2003GC000681 10.2973/odp.proc.ir.135.111.1992 10.3389/feart.2023.1107833'''.split()))
