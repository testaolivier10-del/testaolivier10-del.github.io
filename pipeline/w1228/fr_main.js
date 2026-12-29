const HB=[8.75,9.5,10.45,11.75],HB2=[27.0,27.8,28.6,29.4,30.2,31.0,31.8],HB3=[43.42,44.30,45.0,45.6];
const pulse=(t,l)=>{let b=0;for(const q of l){const d=t-q;if(d>=0&&d<1)b=Math.max(b,d<.08?sm(d/.08):Math.exp(-(d-.08)*6))}return b};
const HX=92,HY=-74,LX=22,LY=-60;
function sha2(k,col='8,14,48',h=560){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,`rgba(${col},${k})`);g.addColorStop(.6,`rgba(${col},${k*.55})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(0,0,W,h)}
function capShade(k=.40,col='8,10,40'){const g=c.createLinearGradient(0,1280,0,1920);g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(.35,`rgba(${col},${k})`);g.addColorStop(1,`rgba(${col},${k*1.2})`);c.fillStyle=g;c.fillRect(0,1280,W,640)}
const lp=(a,b,k)=>a.map((v,i)=>L(v,b[i],k));
// the leap, some time after the thaw. Hind feet stay planted through the push, trail in the air, and he lands
function hopS(t,s){const X0=300,X1=720,Y0=FROGY,Z=1.12,pu=S(s,.20,.36),fl=cl((s-.36)/.56),ld=s-.92,cr1=S(s,0,.20)*(1-S(s,.20,.32))+(ld>0?S(ld,0,.07)*(1-S(ld,.10,.40)):0);
 const LX0=X0+104,LY0=Y0-92;let bx=L(X0,LX0,pu),by=L(Y0,LY0,pu),rot=-.52*pu;if(fl>0){bx=L(LX0,X1,fl);by=L(LY0,Y0,fl)-205*4*fl*(1-fl);rot=KF(fl,[[0,-.52],[.5,-.08],[.88,.20],[1,.05]])}if(ld>0){bx=X1;by=Y0;rot=.05*(1-S(ld,0,.15))}
 const inv=(wx,wy)=>{const dx=(wx-bx)/Z,dy=(wy-by)/Z;return[dx*Math.cos(rot)+dy*Math.sin(rot),-dx*Math.sin(rot)+dy*Math.cos(rot)]};
 const H0=[-128,-92],R0={k:[8,-118],a:[-132,-26],f:[-20,-8]},leg=o=>{let f=R0.f,ex=0;const g=inv(X0+Z*(R0.f[0]+o),Y0-8*Z);if(s<.36){f=g;ex=S(s,.20,.35)}else if(fl<1){const T1=[-392+o,34],u=S(fl,.0,.22),v=S(fl,.42,.92);f=lp(lp(g,T1,u),[R0.f[0]+o,R0.f[1]],v);ex=1-v}else f=[R0.f[0]+o,R0.f[1]];
  const dx=f[0]-H0[0],dy=f[1]-H0[1],m=Math.hypot(dx,dy)||1,n=[dy/m,-dx/m],q=1-.5*ex,E=(u,b)=>[H0[0]+dx*u+n[0]*b,H0[1]+dy*u+n[1]*b];return{knee:lp([R0.k[0]+o*.4,R0.k[1]],E(.36,30),ex),ank:lp([R0.a[0]+o*.6,R0.a[1]],E(.72,-14),ex),ft:f}};
 const A=leg(0),B=leg(26),P={hip:H0,knee:A.knee,ank:A.ank,ft:A.ft,knee2:B.knee,ank2:B.ank,ft2:B.ft};const re=S(fl,.35,.80);P.elb=lp([46,-40],lp([40,-52],[104,-44],re),Math.max(pu*(fl<1?1:0),0));P.han=lp([112,-8],lp([22,-26],[150,-10],re),pu*(1-S(fl,.93,1)));P.han2=lp([150,-12],lp([58,-24],[176,-20],re),pu*(1-S(fl,.93,1)));P.elb=lp(P.elb,[46,-40],S(fl,.93,1));
 glade(t,{sp:1,ground:0,snow:0,shoot:1,z:1.0+.02*s,cx:540,cy:1060,noFrog:1,fl:0,grade:0});c.save();c.translate(540,960);c.scale(1+.02*s,1+.02*s);c.translate(-540,-1060);
 const hh=cl((Y0-by)/280);fill(el(bx-8,Y0+5,250*(1-.42*hh),27*(1-.42*hh)),`rgba(20,8,24,${.44*(1-.55*hh)})`);
 lit(()=>xf(bx,by,Z,rot,()=>frogP({t,pose:P,crouch:cr1*.95,look:[.6,-.2],lid:ld>.42&&ld<.52?1:0,pump:ld>.2?Math.max(0,Math.sin(t*9))*.6:0})),{...SL,cx:bx,cy:by-120,r:400});
 for(let i=0;i<8;i++){const w=s-.24-rn(i)*.06;if(w<0||w>1.0)continue;const a=-PI/2-.6+(rn(i*3)-.5)*1.3,v=200+220*rn(i*5);leaf(X0-70+Math.cos(a)*v*w,Y0+20+Math.sin(a)*v*w+620*w*w,.32+.14*rn(i),i+w*6*(i%2?1:-1),i,1,0)}
 c.restore();film(t,{bl:.36,vi:.44,vc:'30,30,40'})}
function frog(t){GR=0;c.lineCap='round';c.globalAlpha=1;
 const breath=Math.max(0,Math.sin(t*(t<6?8.5:6)))*(1-S(t,8.6,10.3));
 if(t<13.55){const ice=KF(t,[[0,.26,x=>x],[8.5,.74,x=>x],[13.5,1.05]]),k=S(t,7.4,9.3),b=pulse(t,HB),al=1-S(t,11.9,12.7);
  glade(t,{ice,ground:.35+.05*t,snow:.34+.012*t,blur:5+3*k,z:L(1.0+.035*sm(t/7),1.62,k),cx:L(540,560,k),cy:L(1090,1185,k),fr:{pump:breath,crouch:S(t,.8,8)*.9,white:S(t,9.4,13),lid:(t>1.7&&t<1.86)?1:.10+.32*S(t,3,9),xr:k*.92,look:[.1,.1]},org:k>0?()=>{c.globalAlpha=k;fheart(HX,HY,.70,b,al*.92+.08);c.globalAlpha=1}:null});
  sha2(.55);if(t<4.5)big(['This frog is','*freezing solid.'],250,122,1,1-S(t,4.25,4.5));else if(t<8)big(['Is it going','*to die?'],250,130,seg(t,4.7,5.3),1-S(t,7.3,7.6));else big(['Its heart','*stops.'],250,130,seg(t,12.0,12.6),1)}
 else if(t<26.65){const s=t-13.55;cells(t,{ice:S(t,16.7,20.2)*.80+.20*S(t,20,23),salt:S(t,18.6,21),out:S(t,21.6,22.6),shr:S(t,22.2,26.2),z:L(1.0,1.42,S(t,19.0,22.6))+.05*sm(s/13),cx:L(558,560,1),cy:815});sha2(.88,'8,20,60',640);
  if(t<16.4)big(['Ice can dry','*cells out.'],250,126,seg(s,.4,1.0),1-S(t,16.1,16.35));else if(t<21.4)big(['The liquid left','*gets saltier.'],250,118,seg(t,18.9,19.5),1-S(t,21.1,21.35));else big(['Osmosis pulls','*water out.'],250,122,seg(t,22.2,22.8),1-S(t,26.3,26.55))}
 else if(t<31.85){const s=t-26.65,b=pulse(t,HB2),g=S(t,29.2,29.9),fl=cl((t-29.7)/1.75);
  glade(t,{ice:.14+.03*s,ground:.45,snow:.34,blur:8,z:1.52+.05*sm(s/5.2)-.10*S(t,30,31.6),cx:L(520,512,S(t,29,31)),cy:1185,fr:{pump:.6*Math.max(0,Math.sin(t*5)),crouch:.4,xr:.95*S(s,.0,.5),lid:.2,look:[.1,.1]},org:()=>{const a=S(s,.1,.6);vessels(a,fl,t*.62);liver(LX,LY,g,a);c.globalAlpha=a;fheart(HX,HY,.68,b,1);c.globalAlpha=1}});
  sha2(.55);if(t<29.35)big(['Back when the','*freezing began'],250,116,seg(s,.1,.6),1-S(t,29.0,29.25));else big(['Its liver floods','*its blood with sugar.'],250,94,seg(t,29.4,30.0),1-S(t,31.6,31.82))}
 else if(t<36.85){const s=t-31.85;cells(t,{ice:.80+.2*S(s,0,4),salt:1,out:0,shr:.24*S(t,34.6,36.5),sugar:S(t,31.9,34.3),z:1.32+.08*sm(s/5),cy:815});sha2(.88,'8,20,60',640);big(['Sugar holds','*the water in.'],250,122,seg(t,33.9,34.5),1-S(t,36.5,36.8))}
 else if(t<45.55){const s=t-36.85,sp=S(t,39.6,42.0),sn=KF(t,[[36.85,.50],[39.3,1,x=>x],[41.0,.5],[42.6,0]]),b=pulse(t,HB3),x3=S(t,42.5,43.2)*(1-S(t,45.15,45.5)),z=L(1.0+.03*s,1.40,S(t,42.2,43.6));
  glade(t,{sp,ice:1-S(t,40.9,42.7),ground:1-sp,snow:sn,shoot:S(t,40.6,42.4),z,cx:L(540,556,S(t,42.2,43.6)),cy:L(1080,1180,S(t,42.2,43.6)),blur:5,fl:t<41?90:0,fr:{crouch:.9*(1-S(t,44.4,45.6)),white:1-S(t,42.0,43.0),lid:L(.42,.05,S(t,43.9,44.5)),xr:.80*x3,pump:S(t,44.5,45)*Math.max(0,Math.sin(t*8)),look:[.1,.1]},org:x3>0?()=>{c.globalAlpha=x3;fheart(HX,HY,.72,b,L(.08,1,S(t,43.4,43.6)));c.globalAlpha=1}:null});
  if(t<39.5){const day=(t-36.85)*2.1;const g=.5+.5*Math.sin(day*TA/1.4),q9=1-S(t,38.9,39.45);c.fillStyle=`rgba(255,206,140,${.13*g*q9})`;c.fillRect(0,0,W,H);c.fillStyle=`rgba(6,12,60,${.26*(1-g)*q9})`;c.fillRect(0,0,W,H)}
  sha2(L(.55,.62,sp),'10,40,80');if(t<39.5)big(['Frozen','*for weeks.'],250,130,seg(t,37.4,38.0),1-S(t,39.2,39.45));else big(['Its heart','*starts again.'],250,122,seg(t,43.4,44.0),1-S(t,45.3,45.5))}
 else{hopS(t,t-45.55);sha2(.45,'10,40,80')}
 capShade();caps(t);mark();badge('AP BIO','#A5DC86');
 for(const[q,w,k]of[[13.55,.10,'200,232,255'],[26.65,.09,'20,24,70'],[31.85,.09,'255,214,120'],[36.85,.09,'190,220,250'],[45.55,.10,'255,246,214']]){const d=1-cl(Math.abs(t-q)/w);if(d>0){c.fillStyle=`rgba(${k},${sm(d)*.85})`;c.fillRect(0,0,W,H)}}}
