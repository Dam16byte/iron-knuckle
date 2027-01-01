"""Turns the game's own files into the app's site. Usage: python3 tools/build.py <game folder> [site folder]"""
import sys,re,shutil,os
G=sys.argv[1];S=sys.argv[2] if len(sys.argv)>2 else os.path.join(os.path.dirname(__file__),'..','site')
for f in os.listdir(G):
    # a model that has a packed twin (.glz) ships only as the twin
    if f.endswith('.glb') and os.path.exists(os.path.join(G,f[:-1]+'z')):
        if os.path.exists(os.path.join(S,f)):os.remove(os.path.join(S,f))
        continue
    if f!='index.html':shutil.copy(os.path.join(G,f),S)
h=open(os.path.join(G,'index.html'),encoding='utf8').read()
def once(a,b,n=1):
    global h
    h,k=re.subn(a,lambda m:b,h,flags=re.S);assert k==n,(a,k)
font=lambda n,w:f"@font-face{{font-family:'{n}';font-weight:{w};font-display:swap;src:url(fonts/{n.replace(' ','')}-{w}.woff2) format('woff2')}}"
D='Game lawan 3D: Shwe Tha, Mahakan, Belang, Apolaki dan Yeak. Main terus atau pasang sebagai app.'
once(r'<meta name="claude:search"[^>]*>\n?',f'''<meta name="description" content="{D}">
<meta property="og:title" content="Iron Knuckle"><meta property="og:description" content="{D}"><meta property="og:type" content="website"><meta property="og:url" content="__BASE__"><meta property="og:image" content="__BASE__share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png?i=3"><link rel="apple-touch-icon" href="apple-touch-icon.png?i=3"><meta name="theme-color" content="#07090d"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Iron Knuckle">
''')
once(r'<link rel="stylesheet" href="https://fonts[^>]*>','<style>'+font('Saira Condensed',600)+font('Saira Condensed',800)+font('Anton',400)+'</style>')
once(r'<script type="importmap">.*?</script>','<script type="importmap">{"imports":{"three":"./lib/three.module.min.js","three/addons/":"./lib/"}}</script>')
once(r'<button class="sec" id="bG">','<button class="sec" id="bI" hidden><span>Pasang app</span></button><button class="sec" id="bG">')
once(r'<div id="ps" class="v pn" hidden>','''<button id="upd" class="sec" hidden>Versi baru sedia. Kemas kini</button><span id="ver"></span>
<style>#upd{position:absolute;left:50%;bottom:max(6px,calc(var(--B) - 8px));transform:translateX(-50%);z-index:7;background:#fff;color:#0a0d13;border-color:#fff;padding:0 18px}#ver{position:absolute;right:var(--R);bottom:6px;font-size:13px;color:#8b94a0;pointer-events:none}#w[hidden]~#ver{display:none}#ins ol{margin:0;padding-left:1.4em;display:grid;gap:10px;font-size:19px}#ins ol li{display:list-item;border:0;padding:0}#ins b{color:var(--g)}#insA{display:grid;place-content:center;color:inherit;text-decoration:none}#insA[hidden]{display:none}</style>
<div id="ins" class="v pn" hidden><div><h2 class="a">Pasang app</h2><ol id="insL"></ol><button class="go a" id="insN" hidden><span>Pasang sekarang</span></button><a class="sec" id="insA" href="iron-knuckle.apk" download hidden><span>Muat turun APK Android</span></a><button class="sec" id="insX"><span>Tutup</span></button></div></div>
<div id="ps" class="v pn" hidden>''')
once(r'<script type="module" src="game.js"></script>','<script type="module" src="game.js"></script>\n<script type="module" src="app.js"></script>')
assert not re.search(r'(src|href)="https?:',h);open(os.path.join(S,'index.html'),'w',encoding='utf8').write(h)
