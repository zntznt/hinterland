import re,html,sys
t=open(sys.argv[1],encoding='utf8',errors='ignore').read();t=re.sub(r'(?s)<(script|style).*?</\1>','',t);t=re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',t)))
n=int(sys.argv[3]);k=int(sys.argv[4]) if len(sys.argv)>4 else 1
ms=[m.start() for m in re.finditer(sys.argv[2],t)][:k]
print('##',sys.argv[1],len(t));[print(' >',t[max(0,i-200):i+n]) for i in ms]
