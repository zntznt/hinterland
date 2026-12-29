import sys,re,html
n=sys.argv[1]; t=open(n+'.html',errors='ignore').read()
t=re.sub(r'(?s)<(script|style).*?</\1>','',t); t=re.sub(r'</(p|tr|li|h\d|div)>','\n',t); t=re.sub(r'</t[dh]>',' | ',t)
t=html.unescape(re.sub(r'<[^>]+>','',t)); t=re.sub(r'[ \t]+',' ',t); t=re.sub(r'\n\s*\n+','\n',t); open(n+'.txt','w').write(t); print(n,len(t))
