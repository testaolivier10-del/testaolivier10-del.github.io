import { createRequire } from 'module'; const R='/home/claude/testaolivier10-del.github.io'; const r=createRequire(R+'/');
import http from 'http'; import fs from 'fs'; import path from 'path'; const { chromium } = r('playwright');
const T={'.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'};
const s=http.createServer((q,a)=>{const u=decodeURIComponent(q.url.split('?')[0]); const p=u.startsWith('/__pins/')?'/home/claude/pins/'+u.slice(8):path.join(R,u); fs.readFile(p,(e,d)=>{ if(e){a.writeHead(404);a.end();return;} a.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream'}); a.end(d);});}).listen(8933);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}); const g=await b.newPage({viewport:{width:1000,height:1500}});
await g.goto('http://localhost:8933/__pins/pins.html',{waitUntil:'networkidle'}); await g.evaluate(()=>document.fonts.ready);
fs.rmSync('out',{recursive:true,force:true});fs.mkdirSync('out',{recursive:true});
const bad=await g.evaluate(()=>[...document.querySelectorAll('section')].filter(s=>{const c=s.querySelector('.card'),u=s.querySelector('ul');return s.scrollHeight>1501||(u&&(u.scrollHeight>c.clientHeight-50||[...u.children].reduce((a,l)=>a+l.offsetHeight,0)>u.clientHeight-10))||s.offsetHeight>1500||c.scrollHeight>c.clientHeight+1||[...s.querySelectorAll('img')].some(i=>!i.naturalWidth)}).map(s=>s.id));
console.log('bad',bad, await g.evaluate(()=>[...document.fonts].filter(f=>f.status=='loaded').map(f=>f.family+f.weight).join()));
for(const e of await g.$$('section')){const id=await e.getAttribute('id'); await e.screenshot({path:`out/${id}.png`});}
await b.close(); s.close();
