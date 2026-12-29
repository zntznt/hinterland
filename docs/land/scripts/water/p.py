import re
s=open('get.py').read()
s=s.replace("b=urllib.request.urlopen(u,timeout=90).read(); open(p,'wb').write(b); return len(b)","r=subprocess.run(['curl','-sSLf','-m','90','-o',p,u],capture_output=True,text=True); err=r.stderr.strip()[-60:]\n            if r.returncode==0: return os.path.getsize(p)\n            time.sleep(2)")
s=s.replace("import urllib.request","import subprocess,urllib.request")
open('get.py','w').write(s)
