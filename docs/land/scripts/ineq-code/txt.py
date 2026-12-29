import sys,re,html
t=open(sys.argv[1],errors='ignore').read()
t=re.sub(r'<script.*?</script>|<style.*?</style>',' ',t,flags=re.S)
t=html.unescape(re.sub(r'<[^>]+>',' ',t));t=re.sub(r'\s+',' ',t)
if sys.argv[2]=='abs':
  i=t.find('Abstract');print(t[i:i+1700])
else:
  for k in sys.argv[2:]:
    for m in list(re.finditer(k,t,re.I))[:3]: print('  *',k,':',t[max(0,m.start()-250):m.end()+300])
