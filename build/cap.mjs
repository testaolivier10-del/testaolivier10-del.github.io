import { createRequire } from 'module'; const R='/home/claude/testaolivier10-del.github.io'; const r=createRequire(R+'/');
import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = r('playwright');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'};
const s=http.createServer((q,a)=>{let p=path.join(R,decodeURIComponent(q.url.split('?')[0])); if(p.endsWith('/'))p+='index.html'; fs.readFile(p,(e,d)=>{ if(e){a.writeHead(404);a.end();return;} a.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream'}); a.end(d);});}).listen(8932);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:1200,height:1400},deviceScaleFactor:2.4,serviceWorkers:'block'}); const g=await c.newPage();
await g.route(u=>!u.href.startsWith('http://localhost:8932'),z=>z.abort());
const out=[];
for(const line of fs.readFileSync('picks.txt','utf8').trim().split('\n')){const [d,...sl]=line.split('|');
 for(const t of sl){ const f=`${R}/${d}/notes/${t}.html`; if(!fs.existsSync(f)){console.log('missing',d,t);continue;}
  await g.goto(`http://localhost:8932/${d}/notes/${t}.html`,{waitUntil:'load'}); await g.evaluate(()=>document.fonts.ready);
  await g.addStyleTag({content:'header,.site-header,nav,[class*=ask],[class*=tutor],[class*=float],figcaption,.mobile-tabs{visibility:hidden!important}'});
  const n=await g.evaluate(()=>{const fs=[...document.querySelectorAll('main figure')].filter(f=>!f.closest('.tool-root'));let k=0;window._p=[];for(const f of fs){const i=f.querySelector('svg,img');if(!i)continue;i.loading='eager';const q=i.getBoundingClientRect();if(q.width<250||q.height<150)continue;i.setAttribute('data-pin',k++);window._p.push([Math.round(q.width),Math.round(q.height),i.getAttribute('aria-label')||i.alt||i.querySelector('title')?.textContent||''])}return window._p});
  const h1=await g.evaluate(()=>document.querySelector('h1')?.innerText||''); const desc=await g.evaluate(()=>document.querySelector('meta[name=description]')?.content||'');
  for(let k=0;k<Math.min(n.length,3);k++){const id=`${d}__${t}__${k}`; try{const l=g.locator(`[data-pin="${k}"]`); await l.scrollIntoViewIfNeeded(); await g.waitForTimeout(120); await l.screenshot({path:`fig/${id}.png`}); out.push({id,d,t,k,w:n[k][0],h:n[k][1],alt:n[k][2],h1,desc});}catch(e){console.log('ERR',id,e.message.slice(0,80))}}
 }}
fs.writeFileSync('figs.json',JSON.stringify(out,null,1)); console.log(out.length); await b.close(); s.close();
