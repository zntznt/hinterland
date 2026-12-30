# Same donor builder and original dimensions, only change the sampling locations.
from pathlib import Path
src=Path('../research/scripts/rivers-in.py').read_text()
centres={'11':('Mexican fold belt and arc, central',19.4,-98),'12':('Mexican arc, western',20.7,-103.35),
 '13':('Pamir, western',38,71.5),'14':('Pamir, eastern',38,74.5),
 '15':('Honshu, Fossa Magna',36.1,138),'16':('Honshu, northern Fossa Magna',37,138.4)}
src=src[:src.index('while len(out)')]+'''for key,(region,q,lo) in centres.items():
'''+src[src.index('    ny=round'):src.index('tosea=np.array')]
src=src.replace('if not .4<f<=1: continue','assert 0<f<=1')
exec(src)
assert len(out)==len(centres)
doc={k:dict(region=centres[k],record=v) for k,v in zip(centres,out)}
Path('trial/donors.json').write_text(json.dumps(doc,indent=1)+'\n')
for k,d in doc.items():print(k,len(d['record'][3]),d['record'][3][:1])
