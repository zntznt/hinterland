import re,html,sys
for f in sys.argv[1:]:
    t=re.sub(r'<(script|style).*?</\1>','',open(f,errors='ignore').read(),flags=re.S)
    t=re.sub(r'</(td|th)>',' | ',t); t=re.sub(r'</tr>','\n',t)
    t=html.unescape(re.sub(r'<[^>]+>','',t)); t=re.sub(r'[ \t]+',' ',t); t=re.sub(r'\n\s*\n+','\n',t)
    open(f+'.txt','w').write(t)
