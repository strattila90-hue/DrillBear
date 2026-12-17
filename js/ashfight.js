/* DrillUp Core Quest – a Hamuúr próbatétele (v5.72).
   Ha a gép a felszínen a Tűzhegy előtti gerinc (Hamuúr, x=872 m) közelébe ér:
    1. a Hamuúr kirántja a hátáról lángerezetű kardját, 2. nagy ívben a gép elé ugrik, 3. lesújt – a csapás HATÁSTALAN:
       a gép kék védőpajzsa felvillan, szikrák, rázkódás, de a gépnek nem esik baja (S.hp nem változik),
    4. a visszacsapódó erő megsebzi: vörös sérülés-villanások, megtántorodik, 5. féltérdre rogy, kardját a földbe szúrja,
    6. elmondja a mondatát (minden alkalommal más, hillgfx.js HG.ASH), 7. hamuvá porlad. Ha a gép elmegy (170 m-nél messzebb), visszatér a sziklájára.
   Első alkalommal ajándékot ad: a Tűzhegy lángjában kovácsolt lánctalpat (TRK.gift()).
   A gép közben szabadon mozoghat (a jelenet nem állítja meg). Rajz: world.front (a gép fölött, hogy a kard a gépre sújtson), felirat/szalag: hud. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('ashfight');
const LX=872,cl=(v,a,b)=>v<a?a:v>b?b:v,ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,lerp=(a,b,u)=>a+(b-a)*u;
const tr=s=>{try{return W.I18N&&I18N.tr?I18N.tr(s):s}catch(e){return s}};
const E=x=>{try{return HILL.E(x)-(HILL.e0||0)}catch(e){return 0}};
// a jelenet időpontjai (s)
const T={leap:1.3,land:1.65,draw:2.65,wind:3.15,hit:3.4,rec:3.65,hurt:5.2,kneel:6.0};
const AF={SC:1.3,st:null,gone:0,fa:1,sh:0,P:[],ban:null,
 blocked(){return(W.INTRO&&INTRO.on)||(W.CUT&&CUT.on)||(typeof document!=='undefined'&&document.getElementById&&document.getElementById('mm'))},
 away(){return!!AF.st||AF.gone>0},
 fade(){return AF.fa},
 face(){let f=1;try{f=Math.cos(typeof yaw!=='undefined'?yaw:0)>=0?1:-1}catch(e){}return f},
 // a gép két vége (m): a fúrófej csúcsa S.x, a test a menetiránnyal ellentétesen nyúlik
 ends(){const f=AF.face();return f>0?[S.x-13.6,S.x+.4]:[S.x-.4,S.x+13.6]},
 target(){const[a,b]=AF.ends(),fromR=LX>=(a+b)/2;return fromR?{lx:b+4.4,ix:b-1.1,dir:-1}:{lx:a-4.4,ix:a+1.1,dir:1}},
 start(){const g=AF.target();AF.st={t:0,lx:g.lx,ix:g.ix,dir:g.dir,said:0,gift:0,hit:0,txt:null,life:8};
try{if(typeof toast==='function')toast(tr('{i:swords} A Hamuúr útját állja a gépnek!'))}catch(e){}},
 tick(dt){if(typeof S==='undefined'||!W.HILL)return;dt=Math.min(.05,dt||.016);AF.sh=Math.max(0,AF.sh-dt*2.2);
  AF.P=AF.P.filter(p=>(p.l-=dt)>0);for(const p of AF.P){p.x+=p.vx*dt;p.e+=p.ve*dt;p.ve-=(p.g||0)*dt;p.vx*=1-.6*dt}
  if(AF.txt){AF.txt.a+=dt;if(AF.txt.a>2.2)AF.txt=null}
  if(AF.ban){AF.ban.a+=dt;if(AF.ban.a>AF.ban.life)AF.ban=null}
  if(AF.blocked())return;const on=S.depth<2,d=Math.abs(S.x-LX),s=AF.st;
  if(!s){if(AF.gone>0){if(!on||d>170){AF.gone=0;AF.fa=0}}else{AF.fa=Math.min(1,AF.fa+dt/1.5);if(on&&d<60&&AF.fa>=1&&!(W.CIN&&CIN.on))AF.start()}return}
  s.t+=dt;const t=s.t;
  // a gép elmozdult a jelenet elején: a leszállás helye követi
  // a gép közben haladhat: a Hamuúr a csapásig követi (ugrás közben egyből, földön lépésben)
  if(t<T.hit){const g=AF.target();if(t<T.leap){s.lx=g.lx}else s.lx+=(g.lx-s.lx)*Math.min(1,dt*5);s.ix=g.ix;s.dir=g.dir}
  // a jelenet alatt a gép áll
  if(!on||Math.abs(S.x-s.lx)>80){AF.end();return}
  if(t>=T.leap&&!s.landed){s.landed=1;AF.sh=Math.max(AF.sh,.5);AF.dust(s.lx,0,26);try{if(W.clank)clank(.6)}catch(e){}}
  if(t>=T.hit&&!s.hit){s.hit=1;AF.sh=1;const ie=E(s.ix)+4.1;s.ie=ie;for(let i=0;i<46;i++){const a=Math.random()*Math.PI*2,v=4+Math.random()*14;AF.P.push({k:'sp',x:s.ix,e:ie,vx:Math.cos(a)*v,ve:Math.sin(a)*v+3,g:18,l:.4+Math.random()*.6})}
   for(let i=0;i<14;i++)AF.P.push({k:'bl',x:s.ix,e:ie,vx:(Math.random()-.5)*3,ve:Math.random()*2.5,l:1+Math.random()*.6});AF.txt={a:0,x:s.ix,e:ie};
   try{if(W.clank)clank(1);if(W.hiss)hiss(.4)}catch(e){}try{if(navigator.vibrate&&S.set&&S.set.hap!==0)navigator.vibrate([60,40,90])}catch(e){}}
  if(t>T.rec&&t<T.hurt&&Math.random()<dt*14){const hx=s.lx+(Math.random()-.5)*1.4,he=E(s.lx)+3+Math.random()*2.4;AF.P.push({k:'rd',x:hx,e:he,vx:(Math.random()-.5)*3,ve:1+Math.random()*3,g:4,l:.5+Math.random()*.4})}
  if(t>=T.kneel&&!s.said){s.said=1;AF.dust(s.lx+s.dir*1.6,0,10);const txt=W.HGFX?HGFX.next():'…';s.txt=txt;s.life=Math.max(7,3+txt.length*.075);
   if(W.HGFX){HGFX.say={t:txt,a:0,life:s.life};HGFX.sx=s.lx;HGFX.sh=6.3*AF.SC}try{if(typeof msg==='function')msg('{i:speech} '+tr('Hamuúr')+': „'+tr(txt)+'”')}catch(e){}}
  if(s.said&&!s.gift&&t>=T.kneel+1.6){s.gift=1;if(W.TRK&&TRK.gift()){AF.ban={a:0,life:6};try{if(W.clank)clank(.4)}catch(e){}}}
  const tEnd=T.kneel+s.life;if(t>tEnd&&Math.random()<dt*40){AF.P.push({k:'em',x:s.lx+(Math.random()-.5)*2.4,e:E(s.lx)+Math.random()*5,vx:(Math.random()-.5)*.8,ve:1+Math.random()*2.2,l:1.2+Math.random()})}
  if(t>tEnd+2.6)AF.end(1)},
 end(died){AF.st=null;AF.gone=1;AF.fa=0;if(W.HGFX){HGFX.sx=null;HGFX.sh=null}if(!died&&W.HGFX)HGFX.say=null},
 dust(x0,_,n){const e=E(x0);for(let i=0;i<n;i++)AF.P.push({k:'du',x:x0+(Math.random()-.5)*2,e:e+.2,vx:(Math.random()-.5)*9,ve:Math.random()*2.5,l:.8+Math.random()*.8,r:.4+Math.random()*.6})},
 // ---- póz az idő függvényében ----
 pose(s){const t=s.t,P={x:LX,e:E(LX)+3.85,dir:s.dir,a:.3,sw:0,k:0,lean:0,red:0,al:1,arm2:.25};
  if(t<T.leap){const u=t/T.leap,q=ease(u);P.x=lerp(LX,s.lx,q);const e0=E(LX)+3.85,e1=E(s.lx);P.e=lerp(e0,e1,u)+Math.sin(Math.PI*u)*7;P.a=1.5+.4*Math.sin(u*Math.PI);P.k=.25*Math.sin(u*Math.PI);P.arm2=1.7}
  else{P.x=s.lx;P.e=E(s.lx);
   if(t<T.land){const u=(t-T.leap)/(T.land-T.leap);P.k=.55*Math.sin(u*Math.PI);P.a=.9;P.arm2=.9}
   else if(t<T.draw){const u=(t-T.land)/(T.draw-T.land);P.a=u<.55?lerp(.5,3.6,ease(u/.55)):lerp(3.6,3.0,ease((u-.55)/.45));P.sw=u>.55?1:0}
   else if(t<T.wind){const u=(t-T.draw)/(T.wind-T.draw);P.sw=1;P.a=lerp(3.0,3.75,ease(u));P.lean=-.12*ease(u)}
   else if(t<T.hit){P.sw=1;const u=(t-T.wind)/(T.hit-T.wind);P.a=lerp(3.75,1.15,u*u);P.lean=lerp(-.12,.22,u)}
   else if(t<T.rec){P.sw=1;const u=(t-T.hit)/(T.rec-T.hit);P.a=lerp(1.15,2.3,Math.sin(u*Math.PI/2));P.lean=lerp(.22,-.18,u)}
   else if(t<T.hurt){P.sw=1;const u=(t-T.rec)/(T.hurt-T.rec);P.a=lerp(2.3,.7,ease(u));P.lean=-.18+.1*Math.sin(t*9);P.red=Math.max(0,Math.sin(u*Math.PI*10))*(1-u*.3);P.x+=s.dir*-.5*Math.sin(u*Math.PI)}
   else{P.sw=1;const u=cl((t-T.hurt)/(T.kneel-T.hurt),0,1);P.k=ease(u);P.a=lerp(.7,.62,u);P.lean=lerp(-.08,.16,u);P.red=t<T.kneel?.25*Math.max(0,Math.sin(t*14)):0;P.arm2=lerp(.25,-.9,u);
    const tEnd=T.kneel+s.life;if(t>tEnd)P.al=cl(1-(t-tEnd)/2.4,0,1)}}
  return P},
 // ---- rajz ----
 draw(V){const s=AF.st;if(!s&&!AF.P.length&&!AF.txt)return;const x=V.x,K=V.K,ts=V.ts||0;
  if(s){const P=AF.pose(s);const px=V.SX(P.x),py=V.Ys-P.e*K;x.save();x.translate(px,py);x.scale(K*P.dir*AF.SC,K*AF.SC);x.globalAlpha=P.al;AF.fig(x,P,ts/1000,V.day==null?1:V.day,s);x.restore();
   // a pajzs a gép körül (a csapás pillanatában)
   if(s.hit&&s.t<T.hit+1.2){const u=(s.t-T.hit)/1.2,[a,b]=AF.ends(),mx=(a+b)/2,me=E(mx)+2.2,cx=V.SX(mx),cy=V.Ys-me*K;x.save();x.globalCompositeOperation='lighter';
    for(let r=0;r<3;r++){const uu=cl(u*1.4-r*.15,0,1);if(uu<=0)continue;x.strokeStyle=`rgba(120,200,255,${((1-uu)*.7).toFixed(3)})`;x.lineWidth=(3-r)*1.2;x.beginPath();x.ellipse(cx,cy,(8.2+uu*1.5)*K,(3.6+uu*.8)*K,0,Math.PI,0);x.stroke()}
    const g=x.createRadialGradient(V.SX(s.ix),V.Ys-s.ie*K,0,V.SX(s.ix),V.Ys-s.ie*K,4*K);g.addColorStop(0,`rgba(200,235,255,${(.85*(1-u)).toFixed(3)})`);g.addColorStop(1,'rgba(120,200,255,0)');x.fillStyle=g;x.fillRect(V.SX(s.ix)-4*K,V.Ys-s.ie*K-4*K,8*K,8*K);
    // hatszög-háló a pajzson
    x.strokeStyle=`rgba(150,215,255,${((1-u)*.35).toFixed(3)})`;x.lineWidth=1;for(let i=-5;i<=5;i++){const ax=cx+i*1.5*K;x.beginPath();x.moveTo(ax,cy);x.lineTo(ax+.75*K,cy-3.4*K*Math.sqrt(Math.max(0,1-(i/6)*(i/6))));x.stroke()}x.restore()}}
  // részecskék
  x.save();for(const p of AF.P){const sx=V.SX(p.x),sy=V.Ys-p.e*K;
   if(p.k==='sp'){x.globalCompositeOperation='lighter';x.strokeStyle=`rgba(255,${200+Math.random()*55|0},140,${Math.min(1,p.l*2.5).toFixed(3)})`;x.lineWidth=1.6;x.beginPath();x.moveTo(sx,sy);x.lineTo(sx-p.vx*K*.03,sy+p.ve*K*.03);x.stroke()}
   else if(p.k==='bl'){x.globalCompositeOperation='lighter';x.fillStyle=`rgba(140,210,255,${(p.l*.5).toFixed(3)})`;x.beginPath();x.arc(sx,sy,K*.25*(1.6-p.l),0,7);x.fill()}
   else if(p.k==='rd'){x.globalCompositeOperation='lighter';x.fillStyle=`rgba(255,40,20,${Math.min(1,p.l*2).toFixed(3)})`;x.fillRect(sx-1.5,sy-1.5,3,3)}
   else if(p.k==='em'){x.globalCompositeOperation='lighter';x.fillStyle=`rgba(255,${120+p.l*60|0},40,${Math.min(.9,p.l*.6).toFixed(3)})`;x.fillRect(sx-1.2,sy-1.2,2.4,2.4)}
   else{x.globalCompositeOperation='source-over';x.fillStyle=`rgba(70,60,58,${(p.l*.35).toFixed(3)})`;x.beginPath();x.arc(sx,sy,K*p.r*(2-p.l),0,7);x.fill()}}
  x.restore();
  // „HATÁSTALAN!” felirat a becsapódás fölött
  const tx=AF.txt;if(tx){{const sx=V.SX(tx.x),sy=V.Ys-(tx.e+1.5+tx.a*1.2)*K,al=cl(Math.min(tx.a*5,(2.2-tx.a)*2),0,1);x.save();x.globalAlpha=al;x.textAlign='center';x.font='900 22px "Zilla Slab",Georgia,serif';x.lineWidth=5;x.strokeStyle='rgba(5,10,20,.85)';x.strokeText(tr('HATÁSTALAN!'),sx,sy);x.fillStyle='#bfe6ff';x.fillText(tr('HATÁSTALAN!'),sx,sy);x.font='bold 12px "Zilla Slab",Georgia,serif';x.strokeText(tr('a pajzs elnyelte a csapást'),sx,sy+17);x.fillStyle='#e8f6ff';x.fillText(tr('a pajzs elnyelte a csapást'),sx,sy+17);x.restore()}}},
 // a Hamuúr parametrikus alakja (a talpa a (0,0) pontban, előre = +x)
 fig(x,P,t,day,s){const night=1-day,pulse=.6+.4*Math.sin(t*2.1),red=P.red||0,R='#ff2a10';
  const C=c=>{if(!red)return c;try{const a=parseInt(c.slice(1),16),b=parseInt(R.slice(1),16),m=(sh)=>Math.round(((a>>sh)&255)*(1-red)+((b>>sh)&255)*red);return`rgb(${m(16)},${m(8)},${m(0)})`}catch(e){return c}};
  const steel='#1b181b',dark='#0e0c0e',mid='#29252a',edge=`rgba(200,190,185,${.3+.12*day})`;
  const kn=P.k||0,hipY=-2.9+1.15*kn,sy=hipY-2.4;
  const poly=(pts,col)=>{x.fillStyle=C(col||steel);x.beginPath();x.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)x.lineTo(pts[i][0],pts[i][1]);x.closePath();x.fill()};
  const limb=(a,b,c,w,col)=>{x.lineCap='round';x.lineJoin='round';x.strokeStyle=C(col||steel);x.lineWidth=w;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.lineTo(c[0],c[1]);x.stroke();x.strokeStyle=C('#4a424a');x.lineWidth=w*.22;x.stroke()};
  // vörös izzás a háta mögött
  x.save();x.globalCompositeOperation='lighter';{const g=x.createRadialGradient(0,sy+.8,0,0,sy+.8,6.5);g.addColorStop(0,`rgba(255,80,25,${.38+.1*night+red*.5})`);g.addColorStop(.5,`rgba(255,60,15,${.16+red*.3})`);g.addColorStop(1,'rgba(255,40,0,0)');x.fillStyle=g;x.fillRect(-7,sy-7,14,14)}x.restore();
  // köpeny
  const wv=Math.sin(t*1.3),flow=(s&&s.t>T.draw&&s.t<T.leap)?1.6:0;x.fillStyle=C('#0b090b');x.beginPath();x.moveTo(-.75,sy-.2);x.bezierCurveTo(-1.9-flow,sy+1,-2.6+wv*.3-flow,hipY+.6,-3.1+wv*.5-flow*1.4,Math.min(-.1,hipY+2.7));
  for(let i=0;i<6;i++){const u=i/5;x.lineTo(-3.1+wv*.5-flow*1.4+u*3.2+(i%2?.25:-.1),Math.min(0,hipY+2.7)+(i%2?-.5:0)+Math.sin(t*3+i)*.12)}x.lineTo(.2,Math.min(-.1,hipY+2.7));x.lineTo(.6,sy);x.closePath();x.fill();
  // lábak: állva -> féltérd (hátsó térd a földön, első láb előre, talp a földön)
  const L=(a,b)=>[lerp(a[0],b[0],kn),lerp(a[1],b[1],kn)];
  const bk=L([-.5,-1.45],[.05,-.28]),bf=L([-.5,0],[-1.45,-.12]),fk=L([.5,-1.45],[1.75,hipY+.02]),ff=L([.48,0],[1.85,0]);
  limb([-.45,hipY],bk,bf,.5,mid);limb([.45,hipY],fk,ff,.55);
  for(const q of[bk,fk]){x.fillStyle=C('#2c2629');x.beginPath();x.arc(q[0],q[1],.3,0,7);x.fill()}
  x.fillStyle=C(dark);x.beginPath();x.ellipse(ff[0]+.2,ff[1]-.12,.42,.16,0,0,7);x.fill();x.beginPath();x.ellipse(bf[0]-.1,bf[1]-.1,.4,.15,0,0,7);x.fill();
  // felsőtest (dőlés a csípő körül)
  x.save();x.translate(0,hipY);x.rotate(P.lean||0);x.translate(0,-hipY);
  // hátsó kar (bal)
  const shB=[-.95,sy+.3],a2=P.arm2||.25;limb(shB,[shB[0]-.35+Math.sin(a2)*.5,shB[1]+1.1],[shB[0]-.2+Math.sin(a2)*1.6,shB[1]+2.0-(1-Math.cos(a2))*.6],.42,mid);
  // a kard a hátán (még nincs kirántva)
  if(!P.sw){x.save();x.translate(-.2,sy+1.2);x.rotate(-2.45);AF.sword(x,pulse,C,.9);x.restore()}
  // törzs
  poly([[-.95,hipY+.1],[.95,hipY+.1],[1.1,hipY-1.5],[.85,sy],[-.85,sy],[-1.1,hipY-1.5]]);poly([[-1,hipY+.15],[1,hipY+.15],[.95,hipY-.15],[-.95,hipY-.15]],'#2c2629');
  x.strokeStyle=edge;x.lineWidth=.05;x.beginPath();x.moveTo(0,sy+.1);x.lineTo(0,hipY-.2);x.moveTo(-.8,sy+.7);x.quadraticCurveTo(0,sy+1.2,.8,sy+.7);x.moveTo(-.7,sy+1.4);x.quadraticCurveTo(0,sy+1.8,.7,sy+1.4);x.stroke();
  // sérülésnél izzó repedések a vérten
  if(red>.05){x.save();x.globalCompositeOperation='lighter';x.strokeStyle=`rgba(255,90,40,${red})`;x.lineWidth=.08;x.beginPath();x.moveTo(-.4,sy+.5);x.lineTo(-.1,sy+1.1);x.lineTo(-.35,sy+1.6);x.moveTo(.3,sy+.9);x.lineTo(.55,sy+1.5);x.stroke();x.restore()}
  // vállvértek tüskékkel
  for(const sx of[-1,1]){poly([[sx*.7,sy-.2],[sx*1.55,sy+.05],[sx*1.65,sy+.7],[sx*.95,sy+.55]],'#211d21');x.fillStyle=C(dark);for(let i=0;i<3;i++){const bx=sx*(.95+i*.25),by=sy-.1+i*.08;x.beginPath();x.moveTo(bx-.08,by);x.lineTo(bx+sx*.08,by-.55+i*.08);x.lineTo(bx+.1,by+.02);x.closePath();x.fill()}}
  // sisak tüskés koronával, izzó szemrés
  poly([[-.42,sy],[.42,sy],[.5,sy-.65],[.36,sy-1.15],[-.36,sy-1.15],[-.5,sy-.65]],'#141114');
  x.fillStyle=C(dark);for(let i=0;i<7;i++){const bx=-.42+i*.14,hh=.45+(i===3?.55:i%2?.15:.3);x.beginPath();x.moveTo(bx-.06,sy-1.1);x.lineTo(bx,sy-1.1-hh);x.lineTo(bx+.06,sy-1.1);x.closePath();x.fill()}
  x.save();x.globalCompositeOperation='lighter';x.fillStyle=`rgba(255,${110+60*pulse|0},30,${.6+.35*night})`;x.fillRect(-.05,sy-.72,.3,.07);x.fillRect(.3,sy-.72,.14,.07);x.restore();
  // első kar a karddal: váll -> könyök -> kéz a szög (a) irányában; a=0 lefelé, π/2 előre, π felfelé
  const a=P.a,d=[Math.sin(a),Math.cos(a)],sh=[.95,sy+.3],el=[sh[0]+d[0]*1.05+.12,sh[1]+d[1]*1.05+.1],hd=[sh[0]+d[0]*2.05,sh[1]+d[1]*2.05];
  limb(sh,el,hd,.46);x.fillStyle=C('#1d191d');x.beginPath();x.arc(hd[0],hd[1],.27,0,7);x.fill();
  if(P.sw){x.save();x.translate(hd[0],hd[1]);x.rotate(Math.atan2(d[1],d[0])-Math.PI/2);AF.sword(x,pulse,C,1);x.restore()}
  x.restore()},
 // kard: markolat a (0,0)-ban, a penge +y irányba (4,3 m), lángerezet
 sword(x,pulse,C,al){x.save();x.globalAlpha*=al;x.fillStyle=C('#2a1a14');x.fillRect(-.09,-.55,.18,.62);x.fillStyle=C('#3a2a20');x.beginPath();x.arc(0,-.62,.14,0,7);x.fill();
  x.fillStyle=C('#1a1416');x.beginPath();x.moveTo(-.62,.08);x.lineTo(.62,.08);x.lineTo(.5,.26);x.lineTo(-.5,.26);x.closePath();x.fill();
  const g=x.createLinearGradient(-.2,0,.2,0);g.addColorStop(0,C('#2b282c'));g.addColorStop(.5,C('#6a6670'));g.addColorStop(1,C('#1c1a1e'));x.fillStyle=g;x.beginPath();x.moveTo(-.19,.26);x.lineTo(.19,.26);x.lineTo(.16,3.9);x.lineTo(0,4.55);x.lineTo(-.16,3.9);x.closePath();x.fill();
  x.globalCompositeOperation='lighter';x.strokeStyle=`rgba(255,${100+70*pulse|0},30,${.55+.35*pulse})`;x.lineWidth=.05;x.beginPath();x.moveTo(0,.35);for(let i=1;i<=8;i++)x.lineTo((i%2?.06:-.06),.35+i*.5);x.stroke();
  const gg=x.createLinearGradient(0,.3,0,4.5);gg.addColorStop(0,'rgba(255,120,30,.25)');gg.addColorStop(1,'rgba(255,80,20,0)');x.fillStyle=gg;x.fillRect(-.45,.3,.9,4.3);x.restore()},
 // ajándék-szalag (hud)
 banner(V){const b=AF.ban;if(!b)return;const x=V.x,w=V.w,f=cl(Math.min(b.a/.5,(b.life-b.a)/.7),0,1);if(f<=0)return;const bw=Math.min(w*.9,460),bh=92,bx=(w-bw)/2,by=Math.max(70,(V.hv||V.h)*.6)-(1-f)*14;
  x.save();x.globalAlpha=f;const g=x.createLinearGradient(0,by,0,by+bh);g.addColorStop(0,'rgba(60,18,6,.95)');g.addColorStop(1,'rgba(20,6,4,.96)');x.fillStyle=g;x.strokeStyle='#ff8a30';x.lineWidth=2;x.shadowColor='rgba(255,100,20,.8)';x.shadowBlur=24;
  x.beginPath();x.roundRect?x.roundRect(bx,by,bw,bh,14):x.rect(bx,by,bw,bh);x.fill();x.shadowBlur=0;x.stroke();
  const sw=(b.a*.6)%1.4;const sg=x.createLinearGradient(bx+bw*(sw-.3),0,bx+bw*sw,0);sg.addColorStop(0,'rgba(255,200,120,0)');sg.addColorStop(.5,'rgba(255,200,120,.18)');sg.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=sg;x.fillRect(bx,by,bw,bh);
  x.textAlign='center';x.fillStyle='#ffb050';x.font='bold 12px "Zilla Slab",Georgia,serif';x.fillText(tr('{i:gift} A HAMUÚR AJÁNDÉKA'),w/2,by+22);x.fillStyle='#fff0d8';x.font='bold 19px "Zilla Slab",Georgia,serif';x.fillText(tr('Tűzhegy lángjában kovácsolt lánctalp'),w/2,by+48);
  x.fillStyle='#e8c89a';x.font='12px "Zilla Slab",Georgia,serif';x.fillText(tr('Felszerelve · a Műhely {i:arr} Lánctalp fülön tovább kovácsolható'),w/2,by+72);x.restore()}};
W.AF=AF;
if(W.on){on('frame',dt=>{try{AF.tick(+dt||.016)}catch(e){if(W.DBG)DBG.err='hamuúr-harc: '+(e.message||e)}});
 // a világ-transzformációt a world.front rétegben jegyezzük fel, a rajz a hud rétegben készül (az éjszakai sötétítés és a vászon-kijelzők fölött)
 on('world.front',V=>{try{if(V.SX&&(AF.st||AF.P.length||AF.txt)){AF.M=V.x.getTransform();AF.V0={SX:V.SX,Ys:V.Ys,K:V.K,ts:V.ts,day:V.day}}else AF.M=null}catch(e){AF.M=null}});
 on('hud',V=>{try{if(AF.M&&AF.V0){const x=V.x;x.save();x.setTransform(AF.M);AF.draw(Object.assign({x},AF.V0));x.restore()}}catch(e){if(W.DBG)DBG.err='hamuúr-harc2: '+(e.message||e)}
  try{if(typeof document!=='undefined'&&document.body)document.body.classList.toggle('afon',!!AF.st)}catch(e){}
  try{if(!(W.CIN&&CIN.on))AF.banner(V)}catch(e){}})}
})(typeof window!=='undefined'?window:globalThis);
