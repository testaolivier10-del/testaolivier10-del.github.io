// GECKO SHORT cast: gecko (seen from the back), moth, pan. Needs the look kit.
const SKG='#E8AC66',SKB='#A9632F',SKL='#FBE0A8',SKS='#8A4A2E';
let SHC;function shade(fn,dx,dy,a,b,col='#140A2A'){SHC=SHC||mkc();const m=c.getTransform(),k=c;SHC.setTransform(1,0,0,1,0,0);SHC.globalCompositeOperation='source-over';SHC.clearRect(0,0,W,H);SHC.setTransform(m);c=SHC;c.save();fn();c.restore();c=k;SHC.setTransform(1,0,0,1,0,0);SHC.globalCompositeOperation='source-in';SHC.fillStyle=col;SHC.fillRect(0,0,W,H);c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=a;c.filter=`blur(${b}px)`;c.drawImage(SHC.canvas,dx,dy);c.restore()}
// two bone reach: returns the joint. s picks which way it bends. Never past straight.
function ik(a,b,l1,l2,s){let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;const m=(l1+l2)*.985;if(d>m){b=[a[0]+dx/d*m,a[1]+dy/d*m];d=m;dx=b[0]-a[0];dy=b[1]-a[1]}d=Math.max(d,Math.abs(l1-l2)*1.35+8);const q=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-q*q));return{j:[a[0]+dx/d*q-dy/d*h*s,a[1]+dy/d*q+dx/d*h*s],e:b,d}}
const GL=940; // units, snout to tail tip
const GW=[[0,4],[.006,20],[.016,34],[.03,47],[.055,64],[.10,84],[.145,82],[.19,60],[.225,55],[.29,74],[.38,88],[.47,82],[.54,60],[.585,44],[.64,43],[.72,38],[.82,27],[.92,14],[1,3]];
const gw=u=>KF(u,GW.map(q=>[q[0],q[1],x=>x]));
// foot: five splayed toes with broad pads. a = direction the middle toe points
function gfoot(x,y,a,z,o={}){const{sp=1,curl=0,only=-1}=o;xf(x,y,z,a,()=>{for(let i=0;i<5;i++){const oc=only>=0&&i!=only?o.fold||0:0,an=(i-2)*.62*sp*(1+.25*oc),L0=[54,66,70,66,54][i]*(1-curl*.32-oc*.42),X=Math.cos(an)*L0,Y=Math.sin(an)*L0,kx=Math.cos(an+curl*.5*(i-2||.5))*L0*.55,ky=Math.sin(an+curl*.5*(i-2||.5))*L0*.55;limb([[0,0],[kx,ky],[X,Y]],17,SKG,3);xf(X,Y,1,an,()=>{ln([[14,0],[31,0]],4.5,false,SKS);sh(cr([[-20,-11],[-2,-20],[16,-17],[23,0],[16,17],[-2,20],[-20,11]]),SKL,3.5,()=>{for(let k=0;k<4;k++)ln(cr([[-12+k*8,-18],[-9+k*8,0],[-12+k*8,18]],false),2.6,false,'#D79A5C')})})}sh(el(-2,0,26,24),SKG,3)})}
// o.S(u) -> [x,y] spine in world space, o.f = [{x,y,a,..} FL,FR,HL,HR], z = scale
function gek(o){const{S:SP,f,z=1,look=[0,0],t=0,wide=0,breath=0}=o;
 const fr=u=>{const a=SP(Math.max(0,u-.006)),b=SP(Math.min(1,u+.006)),x=a[0]-b[0],y=a[1]-b[1],m=Math.hypot(x,y)||1;return[x/m,y/m]}; // toward the head
 const at=(u,v)=>{const p=SP(u),d=fr(u);return[p[0]-d[1]*v*z,p[1]+d[0]*v*z]}; // v>0 = its right side
 const B=u=>gw(u)*(1+breath*.05*Math.exp(-(((u-.38)/.1)**2)));
 const roots=[at(.262,-46),at(.262,46),at(.535,-34),at(.535,34)],l1=[92,92,100,100],l2=[98,98,108,108],bend=[1,-1,-1,1];
 f.forEach((q,i)=>{if(!q)return;const r=ik(roots[i],[q.x,q.y],l1[i]*z,l2[i]*z,bend[i]);o.dbg&&o.dbg.push([i,r.d/z]);
  const a=roots[i],j=r.j,e=r.e;limb([a,[L(a[0],j[0],.55),L(a[1],j[1],.55)],j,[L(j[0],e[0],.5),L(j[1],e[1],.5)],e],37*z,SKG,4);
  limb([[L(j[0],e[0],.12),L(j[1],e[1],.12)],e],27*z,SKG,2);
  for(const[k,w]of[[.30,30],[.68,26]]){const m=[L(a[0],j[0],k),L(a[1],j[1],k)],dx=j[0]-a[0],dy=j[1]-a[1],n=Math.hypot(dx,dy)||1;ln(cr([[m[0]-dy/n*w*.5*z,m[1]+dx/n*w*.5*z],[m[0]+dx/n*5*z,m[1]+dy/n*5*z],[m[0]+dy/n*w*.5*z,m[1]-dx/n*w*.5*z]],false),9*z,false,SKB)}
  gfoot(e[0],e[1],q.a,z,q)});
 const l=[],r=[];for(let i=0;i<=70;i++){const u=i/70;l.push(at(u,-B(u)));r.push(at(u,B(u)))}const bd=l.concat(r.reverse());
 sh(bd,SKG,5,()=>{ // pale flank line, bands, spots
  {const a=[],b=[];for(let i=0;i<=60;i++){const u=.16+.84*i/60;a.push(at(u,B(u)*.42));b.push(at(u,B(u)*1.3))}c.globalAlpha=.30;fill(a.concat(b.reverse()),SKS);c.globalAlpha=1}
  for(const[u,w]of[[.205,.017],[.275,.020],[.345,.021],[.415,.021],[.485,.020],[.55,.016],[.61,.018],[.67,.018],[.73,.018],[.79,.017],[.85,.016],[.905,.015],[.955,.013]]){const p=[];for(const v of[-1.2,-.6,0,.6,1.2])p.push(at(u-w*(v==0?.1:.9)+.004,v*B(u)));for(const v of[1.2,.6,0,-.6,-1.2])p.push(at(u+w*(v==0?1.6:.7),v*B(u)));fill(cr(p,true,6),SKB)}
  for(let i=0;i<64;i++){const u=.17+.42*rn(i*3+1),v=(rn(i*7)-.5)*1.7*B(u),q=at(u,v);fill(el(q[0],q[1],(4+3.4*rn(i))*z),i%3?SKL:'#C98544')}
  // head markings
  for(const s of[-1,1]){const a=at(.03,s*20),b=at(.10,s*34),d=at(.17,s*30),e=at(.215,s*46);ln(cr([a,b,d,e],false),11*z,false,SKB)}
  {const a=at(.06,0),b=at(.12,0),d=at(.17,0);ln(cr([a,b,d],false),8*z,false,'#C98544')}
  {const a=[];for(let i=0;i<=20;i++){const u=.012+.10*i/20;a.push(at(u,-B(u)*.86))}ln(a,5*z,false,SKL)}});
 for(const s of[-1,1]){const n=at(.018,s*13);fill(el(n[0],n[1],4.6*z,3.6*z),SKS)}
 // eyes: no eyelids, so a gecko never blinks. Upright slit pupil, opened wide in dim light
 const d=fr(.10),an=Math.atan2(d[1],d[0]);for(const s of[-1,1]){const e=at(.098,s*70);xf(e[0],e[1],z,an,()=>{sh(el(0,0,43,40),SKL,4);const b=el(1,s*3,36,34);fill(b,'#F2C23E');clip(b,()=>{fill(el(-6,s*20,40,24),'#D98A2A');for(let i=0;i<10;i++){const q=i/10*TA;ln([[Math.cos(q)*15,Math.sin(q)*15],[Math.cos(q)*33,Math.sin(q)*32]],2.6,false,'#B96F1E')}const X=1+look[0]*9,Y=s*3+look[1]*9;fill(el(X,Y,L(23,26,wide),L(13,19,wide)),'#150D18')});ln(b,4,true,'#7A3F22')});
  const g=at(.098,s*70);fill(el(g[0]-10*z,g[1]-12*z,8.5*z),'#FFFFFF');fill(el(g[0]+10*z,g[1]+12*z,4*z),'#FFE9BE')}}
// spine from a base point and heading with a travelling side to side wave
const spine=(x,y,a,z,o={})=>{const{amp=0,ph=0,tail=0,turn=0}=o;return u=>{const s=(.40-u)*GL*z,hd=Math.max(0,(.24-u)/.24),tl=Math.max(0,(u-.56)/.44);const v=(amp*(u-.40)*Math.sin(ph-u*5.2)*1.1+turn*hd*hd*150+tail*tl*tl*230+amp*tl*Math.sin(ph-u*7)*.9)*z,bs=s-Math.abs(turn)*hd*hd*24*z;return[x+Math.cos(a)*bs-Math.sin(a)*v,y+Math.sin(a)*bs+Math.cos(a)*v]}};
// feet planted by distance travelled: a foot only moves while it swings
const HOME=[[165,-150],[165,150],[-120,-150],[-120,150]];
function gait(P,d,z,LS=250){const ph=[0,.5,.5,0];return HOME.map((h,i)=>{const L1=LS*z,k=d/L1+ph[i],n=Math.floor(k),u=k-n,pt=m=>{const D=(m-ph[i]+.31)*L1,p=P(D);return[p.x+Math.cos(p.a)*h[0]*z-Math.sin(p.a)*h[1]*z,p.y+Math.sin(p.a)*h[0]*z+Math.cos(p.a)*h[1]*z,p.a]};const A=pt(n),B=pt(n+1),q=u<.62?0:sm((u-.62)/.38),lf=Math.sin(q*PI);return{x:L(A[0],B[0],q),y:L(A[1],B[1],q),a:L(A[2],B[2],q)+(h[1]>0?1:-1)*(h[0]>0?.35:1.0),sp:1-.35*lf,curl:.7*lf}})}
function moth(x,y,z,r,t,fl=1){const k=fl?Math.abs(Math.cos(t*31)):.96;xf(x,y,z,r,()=>{for(const s of[-1,1]){c.save();c.scale(s*(.30+.70*k),1);sh(cr([[8,6],[60,20],[104,66],[92,104],[48,108],[10,60]]),'#D9C3A0',4,()=>{ln(cr([[20,96],[60,86],[104,72]],false),8,false,'#A98660')});sh(cr([[6,-34],[70,-64],[142,-52],[150,-22],[118,28],[60,44],[8,26]]),'#F3E6CB',4,()=>{ln(cr([[96,-70],[104,-20],[84,50]],false),11,false,'#C09A6C');ln(cr([[128,-70],[134,-20],[104,50]],false),7,false,'#C09A6C');fill(el(70,-14,14,12),'#A9764A');fill(el(70,-14,6,5),'#3B2420')});c.restore()}
 for(const s of[-1,1]){const p=cr([[s*7,-52],[s*22,-84],[s*48,-104]],false,10);ln(p,5,false,'#8A6440');for(let i=2;i<p.length-1;i+=2)for(const k2 of[-1,1])ln([p[i],[p[i][0]+k2*9,p[i][1]-9]],3,false,'#8A6440')}
 sh(fur(0,-18,22,36,22,.14,3,t),'#EAD3A8',3);sh(cr([[-15,8],[15,8],[12,60],[0,88],[-12,60]]),'#C9A77A',3,()=>{for(let i=0;i<4;i++)ln([[-18,20+i*16],[18,20+i*16]],5,false,'#9A7448')});fill(el(-9,-46,7),'#20141C');fill(el(9,-46,7),'#20141C');fill(el(-11,-49,2.4),'#FFF');fill(el(7,-49,2.4),'#FFF')})}
// nonstick pan hanging on a hook, inside facing us. R = inside radius
function pan(x,y,R,o={}){const{t=0}=o;const k=R/200;xf(x,y,k,0,()=>{
 sh(cr([[-24,-196],[-19,-300],[-26,-410],[-20,-452],[0,-466],[20,-452],[26,-410],[19,-300],[24,-196]]),'#2B2F3F',4,()=>{fill([[5,-480],[40,-480],[40,-190],[5,-190]],'#1C2030')});
 fill(el(0,-432,11,15),'#0E1120');sh(cr([[-46,-206],[-30,-252],[30,-252],[46,-206]]),'#8E97A8',3);
 sh(el(0,0,236,236),'#C9503E',5);sh(el(0,0,228,228),'#D5DBE2',3);const w=el(0,0,220,220);path(w);const g=c.createLinearGradient(-160,-170,160,180);g.addColorStop(0,'#59607A');g.addColorStop(.5,'#343A50');g.addColorStop(1,'#22263A');c.fillStyle=g;c.fill();
 const f=el(0,0,184,184);path(f);const h=c.createLinearGradient(-130,-150,130,150);h.addColorStop(0,'#444A62');h.addColorStop(.55,'#2C3146');h.addColorStop(1,'#1F2336');c.fillStyle=h;c.fill();
 clip(f,()=>{for(let i=1;i<9;i++){path(el(0,0,i*21));c.lineWidth=1.6;c.strokeStyle='rgba(190,205,235,.09)';c.stroke()}for(let i=0;i<60;i++)fill(el((rn(i)-.5)*360,(rn(i*3)-.5)*360,1.4),'rgba(210,220,240,.22)');c.globalAlpha=.20;fill([[-200,-40],[-60,-200],[10,-200],[-200,50]],'#CFE0FF');fill([[-200,86],[46,-200],[70,-200],[-200,116]],'#CFE0FF');c.globalAlpha=1});
 for(const s of[-1,1]){sh(el(s*16,-196,8),'#E8EDF3',2)}})}
