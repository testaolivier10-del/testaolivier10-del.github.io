/* ---- kitchen ---- */
function duskSky(t){c.fillStyle=vg(300,1560,'#141E52','#3A3A86','#8A5A9C','#E8886E','#FFC585');c.fillRect(-900,-900,2900,3600);for(let i=0;i<60;i++){c.globalAlpha=.3+.6*Math.abs(Math.sin(t*1.1+i*2));fill(el(rn(i)*1300-200,320+rn(i*3.7)*460,1.5+2*rn(i*5)),'#FFF6E0')}c.globalAlpha=1;soft(170,1380,760,'#FFB070',.55);fill(el(120,650,52),'#FFF3D6');soft(120,650,190,'#FFE9BE',.45);
 // far hills, town lights, palms moving in the breeze
 fill(cr([[-400,1400],[-60,1340],[220,1372],[480,1320],[800,1366],[1300,1330],[1300,1900],[-400,1900]]),'#5E4478');fill(cr([[-400,1470],[60,1420],[420,1452],[760,1410],[1300,1450],[1300,1900],[-400,1900]]),'#3E3062');for(let i=0;i<34;i++){c.globalAlpha=.55+.4*Math.sin(t*1.6+i*3);fill(el(rn(i)*1400-300,1440+rn(i*5)*70,4+3*rn(i)),i%3?'#FFC870':'#FF9E5E')}c.globalAlpha=1;
 for(const[x,h,s]of[[70,560,1],[470,430,.8]]){const b=14*Math.sin(t*.9+x),tx=x+40*s+b,ty=1560-h;const q=cr([[x-20,1640],[x+4,1560-h*.5],[tx,ty]],false);path(q,false);c.lineWidth=22*s;c.strokeStyle='#241C48';c.lineCap='round';c.stroke();for(let k=0;k<9;k++){const a=-PI*1.08+k*PI*1.16/8,L1=(150+30*rn(k))*s,dr=70*s,ex=tx+Math.cos(a)*L1+b*.6,ey=ty+Math.sin(a)*L1*.62+dr,mx=tx+Math.cos(a)*L1*.6,my=ty+Math.sin(a)*L1*.8;fill(cr([[tx,ty],[mx,my-13*s],[ex,ey],[mx,my+17*s]]),'#241C48')}}}
function glassFx(t){c.globalAlpha=.10;fill([[-500,900],[150,200],[360,200],[-500,1250]],'#FFFFFF');fill([[-500,1420],[600,300],[640,300],[-500,1500]],'#FFFFFF');c.globalAlpha=1;for(let i=0;i<26;i++){const x=rn(i*3)*900-240,y=470+rn(i*7)*1050,r=3+6*rn(i*5);fill(el(x,y,r,r*1.15),'rgba(210,225,255,.30)');fill(el(x-r*.3,y-r*.4,r*.35),'rgba(255,255,255,.75)')}}
function tiles(x0){c.save();c.beginPath();c.rect(x0,-900,1700,3300);c.clip();c.fillStyle=c.createLinearGradient(1080,500,x0,1300);const g=c.createLinearGradient(1080,420,x0-40,1500);g.addColorStop(0,'#3E8C86');g.addColorStop(.45,'#2A6A70');g.addColorStop(1,'#1B3F58');c.fillStyle=g;c.fillRect(x0,-900,1500,3200);for(let r=0;r<24;r++)for(let k=0;k<10;k++){const x=x0+k*108-(r%2)*54,y=100+r*70;c.globalAlpha=.10+.12*rn(r*13+k);rb(x+4,y+4,100,62,7,rn(r*7+k*3)>.5?'#7FD3C4':'#0E2A44')}c.globalAlpha=1;c.strokeStyle='rgba(10,30,50,.34)';c.lineWidth=5;c.beginPath();for(let r=0;r<26;r++){c.moveTo(x0,100+r*70);c.lineTo(x0+1500,100+r*70);for(let k=0;k<11;k++){const x=x0+k*108-(r%2)*54;c.moveTo(x,100+r*70);c.lineTo(x,170+r*70)}}c.stroke();c.restore()}
function herb(x,y,z,t,sd){xf(x,y,z,0,()=>{for(let i=0;i<9;i++){const a=-PI/2+(i-4)*.24+.03*Math.sin(t*1.2+i+sd),L1=150+70*rn(i+sd),ex=Math.cos(a)*L1,ey=-70+Math.sin(a)*L1;limb([[0,-60],[ex*.5,(ey-70)*.5],[ex,ey]],7,'#3F7E48',2);for(let k=1;k<5;k++)for(const s of[-1,1]){const u=k/4.2,px=ex*u,py=L(-65,ey,u);xf(px,py,1-.35*u,a+s*.95,()=>sh(cr([[0,0],[18,-15],[48,-12],[62,0],[48,12],[18,15]]),k%2?'#5FAE57':'#4C9850',2.6))}}sh(cr([[-74,-74],[74,-74],[60,70],[-60,70]],true,8),'#D9704A',4,()=>fill([[16,-90],[90,-90],[90,90],[0,90]],'#A84A34'));sh(rr(-84,-96,168,40,12),'#E88A5E',3)})}
function counterT(y,t){c.fillStyle=vg(y,y+420,'#C98A54','#8C5434','#4E2C2C');c.fillRect(-900,y,2900,1200);box(-900,y,2900,9,'#FFD9A0');for(let i=0;i<9;i++){c.globalAlpha=.28;ln(cr([[rn(i)*1200-200,y+34+i*22],[rn(i)*1200+60,y+40+i*22],[rn(i)*1200+330,y+30+i*22]],false),6,false,'#6E3E2A')}c.globalAlpha=1}
const FX=668; // window frame, right edge
function kitchen(t,o={}){duskSky(t);glassFx(t);tiles(FX+44);
 // frame and sill
 const fr=(x,y,w,h)=>{box(x,y,w,h,'#EFE0C6');box(x,y,7,h,'#B79C84');box(x+w-9,y,9,h,'#FFF6E2')};fr(FX-6,-900,58,2500);c.fillStyle='rgba(20,14,50,.35)';c.fillRect(FX+52,-900,26,2500);box(-900,470,FX+900,44,'#E2D0B8');box(-900,510,FX+900,8,'#A88C7C');c.fillStyle='rgba(16,12,60,.55)';c.fillRect(-900,-900,FX+894,1370);
 // rail and hooks
 box(FX+70,560,900,15,'#B98A4C');box(FX+70,560,900,5,'#FFE0A0');for(const x of[(o.px||862),1046]){path(cr([[x,572],[x+2,600],[x+18,612],[x+20,590]],false),false);c.lineWidth=9;c.strokeStyle='#D9A860';c.stroke()}
 {const k=.04*Math.sin(t*.8);xf(1046,606,1,k,()=>{box(-7,0,14,230,'#C8CDD6');box(-7,0,5,230,'#F4F7FA');sh(cr([[-46,230],[46,230],[40,290],[0,310],[-40,290]]),'#AEB6C4',3)})}}
function lampWarm(){add(()=>{soft(1130,470,980,'#FFB45E',.42);soft(1130,470,420,'#FFE0A6',.34)})}
const LG={a:-PI/4,kc:'#FFD9A0',ks:.85,sh:'rgba(24,14,66,.56)',far:.12};
/* ---- 1: the run ---- */
const PX=862,PY=932,PR=150;
const P1=D=>{const x0=235,y0=1440,u=D/900;const f=q=>[x0+190*q+60*Math.sin(q*3.2),y0-900*q],a=f(u-.01),b=f(u+.01),p=f(u);return{x:p[0],y:p[1],a:Math.atan2(b[1]-a[1],b[0]-a[0])}};
const D1=t=>KF(t,[[0,110,x=>x],[1.0,350,out],[1.45,350],[2.3,480,sm],[2.9,480],[3.5,510,sm],[9,510]]);
function mothP(t){const h=[L(300,560,S(t,1.6,2.9))+L(80,34,S(t,1.6,2.9))*Math.sin(t*2.1)+24*Math.sin(t*5.3),L(740,610,S(t,1.2,2.6))+24*Math.sin(t*3.1+1)];const u=S(t,4.35,5.95),e=[PX+6,PY-6],arc=[L(h[0],e[0],u)+30*Math.sin(t*6)*(1-u),L(h[1],e[1],u)-150*Math.sin(u*PI)+18*Math.sin(t*9)*(1-u)];return{x:arc[0],y:arc[1],r:L(.35*Math.sin(t*2.6),.35,u),fl:t<6.0,z:L(.42,.46,u)}}
function g1(t){const z=1.0+.055*sm(t/8)+.04*S(t,4.4,7.6);c.save();c.translate(560,1050);c.scale(z,z);c.translate(-560-40*S(t,4.4,7),-1050);kitchen(t);
 // redraw glass sky softly is done in kitchen; gecko on the glass
 lampWarm();const d=D1(t),p=P1(d),gz=.68,sp=(D1(t+.04)-D1(t-.04))/.08,run=cl(Math.abs(sp)/260),tn=S(t,4.75,5.5),s=spine(p.x,p.y,p.a,gz,{amp:34+95*run,ph:d/150*TA/2,tail:.18*Math.sin(t*1.6)+.22*Math.sin(t*5)*S(t,5.6,6.4),turn:.95*tn}),G=()=>gek({S:s,z:gz,t,f:gait(P1,d,gz),look:[.2,.55*tn-.1],wide:.35*S(t,5.6,6.1),breath:Math.sin(t*9)});
 shade(G,14,20,.34,9);lit(G,{...LG,rw:9,cx:p.x,cy:p.y,r:300,w:4});
 const sw=.012*Math.sin(t*1.3)+(t>5.95?.03*Math.exp(-(t-5.95)*3)*Math.sin((t-5.95)*15):0);
 const PN=()=>{c.save();c.translate(PX,600);c.rotate(sw);c.translate(-PX,-600);pan(PX,PY,PR,{t});c.restore()};shade(PN,-26,30,.42,16);lit(PN,{...LG,rw:8,cx:PX,cy:PY,r:260,w:4});
 const m=mothP(t);if(!m.fl||t>5.6)fill(el(m.x-8,m.y+16,40,30),'rgba(8,8,26,.34)');lit(()=>moth(m.x,m.y,m.z,m.r,t,m.fl),{...LG,rw:5,cx:m.x,cy:m.y,r:90,w:3});
 counterT(1590,t);lit(()=>herb(330,1640,.72,t,3),{...LG,rw:8,cx:330,cy:1560,r:200,w:3.5});dof(()=>{herb(40,1800,1.35,t,8);rb(930,1560,200,330,30,'#D9B27A');rb(950,1520,160,60,18,'#8A5A3C')},12);
 for(let i=0;i<16;i++){const x=(rn(i)*1200+t*14*(rn(i*3)+.4))%1200-60,y=500+rn(i*7)*1100+20*Math.sin(t+i);c.globalAlpha=.35*Math.abs(Math.sin(t*.8+i));fill(el(x,y,3),'#FFE6B0')}c.globalAlpha=1;c.restore();
 film(t,{bl:.36,vi:.62,vc:'12,8,40'})}
/* ---- 2: one toe ---- */
function g2(t,s){ // s from 8.0
 const z0=1.0+.07*sm(s/5.4);c.save();c.translate(540,900);c.scale(z0,z0);c.translate(-540,-900);dof(()=>{c.save();c.translate(60,-330);c.scale(1.5,1.5);duskSky(t);c.restore()},9);c.save();c.scale(1.4,1.4);c.translate(40,-280);glassFx(t);c.restore();add(()=>soft(1130,300,1100,'#FFB45E',.34));
 const gz=.96,A=[735,650]; // the toe that stays
 const sl=[1.55,.62,1.15,.95],dr=KF(s,[[1.55,0],[1.80,1,x=>x*x]]),q=Math.max(0,s-1.80),sw=dr*(.17*Math.exp(-q*.42)*Math.sin(q*3.3+.35)+.03*Math.sin(t*1.1));
 // body: before, spread on the glass. after, hanging from one front toe with its weight under that toe
 const b0={x:545,y:900,a:-PI/2+.04},ba=L(b0.a,-PI/2-.44+sw,dr),AL=[284*gz,146*gz],wy=A[1]+52+6*Math.exp(-q*5)*Math.sin(q*20),b1x=A[0]-(Math.cos(ba)*AL[0]-Math.sin(ba)*AL[1]),b1y=wy-(Math.sin(ba)*AL[0]+Math.cos(ba)*AL[1]);const bx=L(b0.x,b1x,dr),by=L(b0.y,b1y,dr);
 const lag=dr*.17*Math.exp(-q*.42)*Math.sin(q*3.3-.5);const S0=spine(bx,by,ba,gz,{amp:16,ph:t*2,tail:.10*Math.sin(t*1.5)+lag*2.2-.34*dr,turn:-.34*dr+.22*S(s,2.6,3.2)*Math.sin((s-2.6)*1.3)});
 const loc=(h,k)=>[bx+Math.cos(ba)*h*gz-Math.sin(ba)*k*gz,by+Math.sin(ba)*h*gz+Math.cos(ba)*k*gz],RF=(()=>{const h=[160,150];return[b0.x+Math.cos(b0.a)*h[0]*gz-Math.sin(b0.a)*h[1]*gz,b0.y+Math.sin(b0.a)*h[0]*gz+Math.cos(b0.a)*h[1]*gz]})();
 const HM=[[160,-155],[0,0],[-118,-160],[-122,158]],HG=[[-20,-178],[0,0],[-235,-108],[-232,112]];const f=[0,1,2,3].map(i=>{if(i==1){const u=S(s,1.12,1.5);return{x:L(RF[0],A[0],u),y:L(RF[1],A[1]+52,u),a:-PI/2+.10*u+.35*(1-u),sp:1,curl:0,only:2,fold:S(s,1.75,2.1)}}const T0=[.45,0,.72,1.02][i],pe=S(s,T0,T0+.26),wig=.12*Math.sin(t*(3.1+i*.7)+i*2)*pe,h=HM[i],g=HG[i],w0=[b0.x+Math.cos(b0.a)*h[0]*gz-Math.sin(b0.a)*h[1]*gz,b0.y+Math.sin(b0.a)*h[0]*gz+Math.cos(b0.a)*h[1]*gz],w1=loc(L(h[0]*.86,g[0],dr)+14*wig*4,L(h[1]*.92,g[1],dr)+16*wig*5);return{x:L(w0[0],w1[0],pe),y:L(w0[1],w1[1],pe),a:L(-PI/2+(h[1]>0?1:-1)*(i?1.0:.35),(i?PI/2:-PI/2)+(h[1]>0?-1:1)*(i?.55:-1.1)+wig,pe*L(.25,1,dr)),sp:1-.30*pe,curl:.75*pe}});
 const G=()=>gek({S:S0,z:gz,t,f,look:[.1+.2*Math.sin(t*.9),-.25+.5*S(s,2.9,3.3)],wide:.5*dr,breath:Math.sin(t*8)});
 shade(G,26,34,.36,14);lit(G,{...LG,rw:15,cx:540,cy:960,r:640,w:5.5});
 // the grip point
 if(dr>0){const k=S(s,2.05,2.5);add(()=>{soft(A[0],A[1]-14,150,'#FFD27A',.45*k);const r=48+7*Math.sin(t*4);path(el(A[0],A[1]-14,r));c.lineWidth=6;c.strokeStyle=`rgba(255,226,150,${.8*k})`;c.stroke()})}
 c.restore();film(t,{bl:.36,vi:.62,vc:'12,8,40'})}
