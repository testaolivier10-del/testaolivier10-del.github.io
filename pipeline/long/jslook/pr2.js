const {chromium}=require('playwright-core');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--allow-file-access-from-files']});const p=await b.newPage();p.on('pageerror',e=>console.log(e.message));await p.goto('file://'+process.cwd()+'/look_n03.html?w=1920&h=1080');await p.evaluate(()=>prep(TLJ));
const run=(l)=>p.evaluate(async l=>{c=k.getContext('2d');const o=[];for(const key of['g4','s2','g1']){const B0=TLJ.beats[key],t=B0.t0+(B0.t1-B0.t0)*.35;let s=0;for(let i=0;i<6;i++){c.setTransform(1,0,0,1,0,0);const a=performance.now();frame(t+i/30);k.toDataURL('image/jpeg',.9);if(i)s+=performance.now()-a}o.push(key+' '+(s/5).toFixed(0))}return l+': '+o.join('  ')},l);
console.log(await run('all'));
console.log(await p.evaluate(()=>{window._LT=LT;LT=(fn)=>fn();return 1}),await run('no LT'));
await p.evaluate(()=>{window._film=film;film=()=>{}});console.log(await run('no LT no film'));
await p.evaluate(()=>{window._dof=dof;dof=()=>{}});console.log(await run('+no dof'));
await p.evaluate(()=>{grain=()=>{}});console.log(await run('+no grain'));
await p.evaluate(()=>{person=()=>{}});console.log(await run('+no person'));await b.close()})()
