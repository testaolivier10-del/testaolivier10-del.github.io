import json,os,shutil,urllib.parse
R=os.environ.get('PREVIEW_DIR','/tmp/genetics-preview')+'/'; P='/tmp/pack/site/'
shutil.rmtree(P,ignore_errors=True)
for f in json.load(open('/tmp/look/need.json')):
    if f in('index.html',): continue
    os.makedirs(os.path.dirname(P+f) or P,exist_ok=True); shutil.copy(R+f,P+f)
open(P+'index.html','w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Genetics preview: full course</title><meta name="claude:search" content="Private preview of the LevlPrep college genetics course: 12 chapters of notes, lessons, practice, tests and eight interactive tools."><meta name="viewport" content="width=device-width"><script>location.replace('genetics/index.html')</script></head><body><p><a href="genetics/index.html">Open the Genetics preview</a></p></body></html>''')
print(sum(len(x[2]) for x in os.walk(P)))
import re
SH='''<script>(function(){var R=new URL("%s",location.href).pathname;window.__R=R;
function f(u){return typeof u==="string"&&u[0]==="/"&&u[1]!=="/"&&u.indexOf(R)!==0?R+u.slice(1):u}
window.__F=f;
[[HTMLScriptElement,"src"],[HTMLLinkElement,"href"],[HTMLImageElement,"src"],[HTMLAnchorElement,"href"]].forEach(function(x){var d=Object.getOwnPropertyDescriptor(x[0].prototype,x[1]);Object.defineProperty(x[0].prototype,x[1],{configurable:true,enumerable:true,get:d.get,set:function(v){d.set.call(this,f(v))}})});
var sa=Element.prototype.setAttribute;Element.prototype.setAttribute=function(n,v){return sa.call(this,n,n==="src"||n==="href"?f(v):v)};
var of=window.fetch;window.fetch=function(u,o){return of.call(this,f(u),o)};
function fix(n){if(n.nodeType!==1)return;[n].concat([].slice.call(n.querySelectorAll("[src^='/'],[href^='/']"))).forEach(function(e){["src","href"].forEach(function(a){var v=e.getAttribute&&e.getAttribute(a);if(v&&f(v)!==v)sa.call(e,a,f(v))})})}
new MutationObserver(function(m){m.forEach(function(r){[].forEach.call(r.addedNodes,fix)})}).observe(document,{childList:true,subtree:true});
try{Object.defineProperty(navigator,"serviceWorker",{value:{register:function(){return new Promise(function(){})},getRegistration:function(){return Promise.resolve()},ready:new Promise(function(){}),addEventListener:function(){},controller:null}})}catch(e){}
})();</script>'''
for d,_,fs in os.walk(P):
    for x in fs:
        q=os.path.join(d,x); rel='../'*(os.path.relpath(q,P).count('/')) or './'
        if x.endswith('.html') and q!=P+'index.html':
            s=open(q).read()
            # figures go inside their page: fewer files to publish
            s=re.sub(r'src="(?:\.\./|/genetics/)?figures/([a-z0-9-]+\.svg)"',lambda m:'src="data:image/svg+xml,'+urllib.parse.quote(open(R+'genetics/figures/'+m[1]).read(),safe="/:=;,()' ")+'"',s)
            s=re.sub(r'((?:src|href)=")/(?!/)',lambda m:m[1]+rel,s)
            s=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>','',s)
            s=re.sub(r'(<head[^>]*>)',lambda m:m[1]+SH%rel,s,count=1); open(q,'w').write(s)
        elif x.endswith('.css'):
            s=open(q).read(); s=re.sub(r'url\((["\']?)/(?!/)',lambda m:'url('+m[1]+rel,s); open(q,'w').write(s)

for d,_,fs in os.walk(P):
    for x in fs:
        if x.endswith('.js'):
            q=os.path.join(d,x); s=open(q).read()
            t=re.sub(r'location\.(assign|replace)\(((?:[^()]|\([^()]*\))+)\)',r'location.\1(window.__F(\2))',s)
            t=re.sub(r'location\.href = ([^;=}][^;}]*?)(?=[;}])',r'location.href = window.__F(\1)',t)
            if t!=s: open(q,'w').write(t); print(x, len(re.findall('__F',t)))

# the old path page sends people to the course home by absolute address
q=P+'genetics/path.html'
if os.path.exists(q):
    s=open(q).read().replace('"/genetics/" + location','"index.html" + location').replace('url=/genetics/"','url=index.html"'); open(q,'w').write(s)
