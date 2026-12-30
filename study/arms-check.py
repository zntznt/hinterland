"""Use identical measurements and Claude's existing layout for the headland check."""
from pathlib import Path
for name in ['metrics','validate','closed','final-lakes']:
 p=Path('study')/(name+'.py')
 s=p.read_text().replace('-sections.final','-arms.final').replace("+'-sections'","+'-arms'").replace("-sections'","-arms'").replace("'shared','storage','sections'","'shared','storage','arms'")
 for target in ['validation.csv','residual.csv','closed.csv','lakes.csv','final-lakes.png']:
  s=s.replace(target,'arms-'+target)
 if name=='metrics':s=s.split('for action in sys.argv')[0]+'\nlakes()\n'
 exec(compile(s,str(p),'exec'),{'__name__':'__main__','__file__':str(p)})
