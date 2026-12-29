"""Fingerprints a finished site so that every copy of the game knows what changed. Usage: python3 stamp.py <site folder> <public address> <version name> <build number>"""
import sys,os,json,hashlib
S,BASE,NAME,N=sys.argv[1:5];BASE=BASE.rstrip('/')+'/'
p=os.path.join(S,'index.html');h=open(p,encoding='utf8').read().replace('__BASE__',BASE);open(p,'w',encoding='utf8').write(h)
F={}
for d,_,fs in os.walk(S):
    for f in fs:
        r=os.path.relpath(os.path.join(d,f),S).replace(os.sep,'/')
        if r in('sw.js','version.json','.nojekyll','share.jpg') or r.endswith('.apk'):continue
        F[r]=hashlib.sha256(open(os.path.join(d,f),'rb').read()).hexdigest()
F=dict(sorted(F.items()));b=hashlib.sha256(json.dumps(F).encode()).hexdigest()[:12]
p=os.path.join(S,'sw.js');s=open(p).read();assert'__BUILD__'in s;open(p,'w').write(s.replace('__BUILD__',b))
json.dump({'n':int(N),'name':NAME,'build':b,'files':F},open(os.path.join(S,'version.json'),'w'));open(os.path.join(S,'.nojekyll'),'w').close();print(NAME,b,len(F),'files')
