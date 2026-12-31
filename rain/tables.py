from pathlib import Path
import csv,math
def read(path):
 return list(csv.DictReader(open(path+'.csv')))
def table(head,rows):
 return '\n'.join('| '+' | '.join(row)+' |' for row in [head,['---']*len(head),*rows])
coasts=read('rain/coasts')
labels={r['key']:r['name'] for r in read('climates/coasts')}
def triple(r):
 return ' / '.join(str(round(float(r[k]))) for k in ('obs','original','supply')) if r['obs'] else '—'
data=[[labels[k]]+[triple(r) for r in coasts if r['key']==k] for k in labels]
out=['# Rain on the same real terrain','Cells show **CRU / old model / new supply** in mm per year. Distances in km from connected sea. A dash means no ground in the band. The old weather covers 2011–20. The new weather and CRU cover 1991–2020.',table(['Box','All','0–50','50–125','125–250','250+'],data)]
for band in dict.fromkeys(r['km'] for r in coasts):
 rows=[r for r in coasts if r['km']==band and r['obs']]
 def err(r,key):return abs(math.log(float(r[key])/float(r['obs'])))
 print(band,len(rows),[r['key'] for r in rows if err(r,'supply')>err(r,'original')])
res={r['name']:r for r in read('rain/results')}
if len(res)==64:
 out+=['# Finished worlds','Each entry gives **rain in mm / rugged ground in %**. The last two columns give the compression phase in Ma and the signed movement at the coastal record centre over the last five million years in metres (original → both). This is a local forcing, not the mean across the frame. Every history has arc activity.']
 for names in [['in','na','cl','no'],list(map(str,range(83001,83013)))]:
  data=[]
  for k in names:
   rows=[res[arm+'-'+k] for arm in ('old','rain','storm','both')]
   a,b=rows[0],rows[-1]
   data.append([('83000' if len(k)==2 else k)+' '+a['climate']]+[f"{float(r['annual']):.0f} / {float(r['rugged']):.2f}" for r in rows]+[a['compression'],f"{float(a['recent_coastal_centre_m']):+.0f} → {float(b['recent_coastal_centre_m']):+.0f}"])
  out.append(table(['Land','Original','Supply','Storm','Both','Compression','Coastal m'],data))
Path('rain/ALL.md').write_text('\n\n'.join(out)+'\n')
