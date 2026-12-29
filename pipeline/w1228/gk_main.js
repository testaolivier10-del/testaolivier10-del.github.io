function sha2(k,col='10,12,48',h=560){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,`rgba(${col},${k})`);g.addColorStop(.6,`rgba(${col},${k*.55})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(0,0,W,h)}
function capShade(k=.42,col='8,10,36'){const g=c.createLinearGradient(0,1280,0,1920);g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(.35,`rgba(${col},${k})`);g.addColorStop(1,`rgba(${col},${k*1.2})`);c.fillStyle=g;c.fillRect(0,1280,W,640)}
function gecko(t){GR=0;c.lineCap='round';c.globalAlpha=1;
 if(t<8.05){g1(t);sha2(.80,'10,12,48',640);big(['Can a gecko','*stick to Teflon?'],250,116,1,1-S(t,4.0,4.25))}
 else if(t<13.4){const s=t-8.05;g2(t,s);sha2(.5);big(['It can hang','*by one toe.'],250,122,seg(s,1.9,2.5),1-S(s,5.0,5.25))}
 else if(t<16.35)  {const s=t-13.4;m1(t,s);sha2(.55,'16,20,50');big(['Its toe pads are','*covered in hairs.'],250,104,seg(s,.9,1.5),1-S(s,2.6,2.85))}
 else if(t<20.95){const s=t-16.35;m2(t,s);sha2(.62,'40,14,40');big(['Each hair splits into','*hundreds of tips.'],250,94,seg(s,.35,.95),1-S(s,2.6,2.9))}
 else if(t<30.1){const s=t-20.95;m3(t,s);sha2(.5,'14,10,50');if(s<3.6)big(['Molecules pull','*on each other.'],250,116,seg(s,.6,1.2),1-S(s,3.25,3.5));else big(['A van der Waals','*force.'],250,116,seg(s,4.1,4.7),1-S(s,8.7,9.0))}
 else if(t<31.25){m4a(t,t-30.1);sha2(.5)}
 else if(t<37.75){const s=t-31.25;m4b(t,s);sha2(.5,'6,16,40');if(s<2.1)big(['Teflon is covered','*in fluorine.'],250,110,seg(s,.2,.8),1-S(s,1.75,2.0));else big(['Fluorine holds','*electrons tightly.'],250,110,seg(s,2.2,2.8),1-S(s,6.1,6.35))}
 else {const s=t-37.75;g6(t,s);sha2(.78,'8,16,44',600);big(['Down','*it slides.'],250,122,seg(s,4.2,4.7),1)}
 // short dips where the place changes
 for(const[q,w,k]of[[8.05,.07,'10,8,30'],[13.4,.09,'10,8,30'],[16.35,.08,'60,30,40'],[20.95,.09,'255,236,190'],[30.1,.09,'12,10,40'],[31.25,.08,'20,24,40'],[37.75,.08,'10,16,34']]){const d=1-cl(Math.abs(t-q)/w);if(d>0){c.fillStyle=`rgba(${k},${sm(d)*.9})`;c.fillRect(0,0,W,H)}}
 capShade();if(t<43.3)caps(t);mark();badge('ORGO','#B9AEF2',t<43.3)}
