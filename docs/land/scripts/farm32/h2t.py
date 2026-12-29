import sys,re,html
s=open(sys.argv[1],encoding='utf8',errors='ignore').read()
s=re.sub(r'(?is)<(script|style).*?</\1>','',s); s=re.sub(r'(?i)</t[dh]>',' | ',s); s=re.sub(r'(?i)<(br|/p|/tr|/li|/h\d)[^>]*>','\n',s)
s=html.unescape(re.sub(r'<[^>]+>','',s)); s=re.sub(r'[ \t\xa0]+',' ',s); s=re.sub(r'\n\s*\n+','\n',s)
open(sys.argv[2],'w').write(s)
