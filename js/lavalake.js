/* DrillUp Core Quest – fúrás a lávatóban (a vulkánok kürtő-tava, a magmavezeték és a Pokol bejáratának lávatava).
   Olvadt kőzetben nincs mit „vágni”: a gép gyorsabban halad, a fúrófej nem kopik, szilárd rakomány nem gyűlik –
   cserébe a láva ritka, valódi vulkáni képződményeket sodor a fúrófej elé (Pele könnye, Pele haja, olivin, obszidián, kimberlit-csepp…),
   ezeket a gép kiemeli (pénzjutalom + napló). Látvány: a gép „elmerül” (narancs áttetsző lávaréteg a felszínvonallal), bugyborékok,
   fröccsenő cseppek, hőremegés; kijelző-sáv: „LÁVÁBAN · 1150 °C”. Hang: mély bugyogás. Gyengébb páncélt (1200 °C alatt) a hő rongálja.
   A gyorsítást / kopásmentességet / rakomány-kihagyást az index.html step() függvénye kérdezi le: LAVA.in(). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('lavalake');
const cl=(v,a,b)=>v<a?a:v>b?b:v,R=Math.random,COND=6,LAKE=7.5;
const FINDS=[
 ['Pele könnye','apró, csepp alakú vulkáni üveg – a levegőben megdermedt lávacsepp',1],
 ['Pele haja','hajszálvékony, aranybarna vulkáni üvegszálak – a szél húzza ki őket a lávából',1.2],
 ['Olivin-kristály (peridot)','zöld, üvegfényű kristály – a földköpenyből hozta fel a bazaltláva',1.6],
 ['Obszidián-gömb','fekete, kagylós törésű vulkáni üveg – egykor kés és nyílhegy készült belőle',1.3],
 ['Lávabomba','orsó alakúra pörgött lávadarab – repülés közben dermedt meg',1.1],
 ['Gázbuborékos habkő','annyi gázbuborék van benne, hogy úszik a vízen',.9],
 ['Kéntűk','sárga kénkristályok a gázkürtő pereméről',1.4],
 ['Kimberlit-csepp','a mélyből feltört magma ritka darabja – gyémántot is rejthet',3.2]];
const LV={COND,LAKE,on:false,kind:'',sx:0,lim:0,acc:0,next:10,banT:0,pts:[],bub:[],snd:0,lastX:0,lastD:0,hw:0,
 SPD:2.2,
 // hol van láva? kürtő-tó (tölcsér), magmavezeték (a kürtő alatt), a Pokol bejáratának lávatava
 where(x,d){try{
  if(W.VOL&&VOL.SITES)for(const s of VOL.SITES){const dx=Math.abs(x-s.x),P=VOL.PIT||14;
   if(d>=0&&d<LAKE&&dx<P-(P-COND)*(d/LAKE))return{k:'vent',s,top:0};
   if(d>=LAKE&&d<8200&&dx<COND)return{k:'pipe',s,top:0}}
  if(W.CAV&&d>6000){const H=CAV.hell(),a=(x-H.x)/H.rx,b=(d-H.d)/H.ry;if(a*a+b*b<1&&d>H.d+H.ry*.45)return{k:'hell',c:H,top:H.d+H.ry*.45}}}catch(e){}return null},
 in(){return typeof S!=='undefined'&&!!LV.where(S.x,S.depth)},
 // ---- játékmenet (képkockánként) ----
 frame(dt){if(typeof S==='undefined')return;const w=LV.where(S.x,S.depth),was=LV.on;LV.on=!!w;LV.kind=w?w.k:'';LV.w=w;
  if(LV.on&&!was){LV.banT=0;try{if(typeof msg==='function')msg('{i:volcano} Lávába merültél: '+(w.k==='hell'?'a Pokol bejáratának lávatava':w.k==='pipe'?'a vulkán magmavezetéke':'a kürtő lávatava')+'. Olvadt kőzet – gyors haladás, nincs kopás, ritka vulkáni leletek.')}catch(e){}}
  if(!LV.on){LV.lastX=S.x;LV.lastD=S.depth;return}
  LV.banT+=dt;const mv=Math.hypot(S.x-LV.lastX,S.depth-LV.lastD);LV.lastX=S.x;LV.lastD=S.depth;
  // lelet: haladás közben átlagosan fél percenként (idő-, nem távolság-alapú, így a gyorsabb gép sem „pénzgyár”)
  if(mv>0&&mv<20&&S.st!=='idle'){LV.acc+=dt;if(LV.acc>=LV.next){LV.acc=0;LV.next=18+R()*22;LV.find()}}
  // hő: 1200 °C alatti páncélt rongál (a Pokolban a caves.js külön is)
  try{const hl=Math.max(H[S.u.h][1],W.TRK?TRK.heat():0);if(hl<1200&&S.sbx!==1){const k=cl((1200-hl)/800,.15,1);S.hp=Math.max(1,S.hp-dt*1.6*k);LV.hw-=dt;if(LV.hw<=0){LV.hw=10;if(typeof toast==='function'){const tr=(W.I18N&&I18N.tr)||(q=>q);toast(tr('{i:flame} A láva olvasztja a páncélt!')+' ('+Math.round(S.hp)+'%) – '+tr('1200 °C-os páncél kell.'))}}}}catch(e){}
  if(S.st!=='idle')LV.sound(dt)},
 find(){const pool=LV.kind==='pipe'&&S.depth>3000?FINDS:FINDS.slice(0,7),f=pool[Math.floor(R()*pool.length)],rw=Math.round(15000*f[2]*(1+S.depth/1500)/1000)*1000;
  const tr=(W.I18N&&I18N.tr)||(q=>q);try{S.cash+=rw;if(typeof ding==='function')ding();if(typeof msg==='function')msg('{i:volcano} '+tr('Lávalelet')+': '+tr(f[0])+' – '+tr(f[1])+'. +'+ft(rw),1);if(typeof toast==='function')toast('{i:volcano} '+tr(f[0])+'! +'+ft(rw))}catch(e){}
  if(W.DSC)DSC.lava(f[0]);LV.pop={n:tr(f[0]),t:0}},
 // mély bugyogás: rövid, lefelé csúszó szinusz-„pukkanások”
 sound(dt){LV.snd-=dt;if(LV.snd>0)return;LV.snd=.18+R()*.5;try{if(typeof AC==='undefined'||!AC||AC.state!=='running')return;const o=AC.createOscillator(),g=AC.createGain(),v=(S.set&&S.set.vol!=null?S.set.vol:60)/100*.06,f=70+R()*90;o.type='sine';o.frequency.setValueAtTime(f*1.8,AC.currentTime);o.frequency.exponentialRampToValueAtTime(f,AC.currentTime+.12);g.gain.setValueAtTime(0,AC.currentTime);g.gain.linearRampToValueAtTime(v,AC.currentTime+.01);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+.22);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+.25)}catch(e){}},
 // ---- látvány: a gép a láva „alatt” ----
 world(V){if(!LV.on||!V.SX||!V.SY)return;const w=LV.w,x=V.x,K=V.K||10,t=(V.ts||0)/1000,dt=V.dt||.016,q=W.Gov?Gov.q:2;
  let x0,x1,top=V.SY(w.top||0);if(w.k==='hell'){x0=V.SX(w.c.x-w.c.rx);x1=V.SX(w.c.x+w.c.rx)}else{const P=w.k==='pipe'?COND:(VOL.PIT||14);x0=V.SX(w.s.x-P);x1=V.SX(w.s.x+P)}
  if(w.k==='pipe')top=-20;
  const cx=V.cx-(W.CAM?CAM.ox:0),cy=V.cy-(W.CAM?CAM.oy:0);let bot=V.h+40;
  x.save();if(w.k==='hell'){x.beginPath();x.ellipse(V.SX(w.c.x),V.SY(w.c.d),w.c.rx*K*1.08,w.c.ry*K*1.1,0,0,7);x.clip();bot=V.SY(w.c.d+w.c.ry*1.1)}
  // áttetsző lávaréteg a gép előtt (a felszínvonal alatt)
  const g=x.createLinearGradient(0,top,0,top+16*K);g.addColorStop(0,'rgba(255,150,40,.32)');g.addColorStop(.25,'rgba(230,80,15,.24)');g.addColorStop(1,'rgba(120,20,0,.22)');x.fillStyle=g;
  x.beginPath();x.moveTo(x0,top);for(let i=0;i<=24;i++){const px=x0+(x1-x0)*i/24;x.lineTo(px,top+Math.sin(t*2.2+i*.9)*.25*K)}x.lineTo(x1,bot);x.lineTo(x0,bot);x.closePath();x.fill();
  if(w.k!=='pipe'){x.strokeStyle='rgba(255,230,150,.85)';x.lineWidth=Math.max(1.5,.18*K);x.beginPath();for(let i=0;i<=24;i++){const px=x0+(x1-x0)*i/24,py=top+Math.sin(t*2.2+i*.9)*.25*K;i?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()}
  x.globalCompositeOperation='lighter';
  // izzás a gép körül
  {const r=6*K,gg=x.createRadialGradient(cx,cy,0,cx,cy,r);gg.addColorStop(0,'rgba(255,120,30,.16)');gg.addColorStop(1,'rgba(255,60,0,0)');x.fillStyle=gg;x.fillRect(cx-r,cy-r,2*r,2*r)}
  // bugyborékok (a gép körül felszállnak)
  const nB=q>=2?22:q>=1?12:6;while(LV.bub.length<nB)LV.bub.push({x:(R()-.5)*9,y:(R()-.2)*4,r:.12+R()*.3,v:.8+R()*1.6});
  for(const b of LV.bub){b.y-=b.v*dt;b.x+=Math.sin(t*3+b.r*40)*dt*.3;const py=cy+b.y*K;if((w.k!=='pipe'&&py<top+2)||b.y<-7){b.x=(R()-.5)*9;b.y=1+R()*3;continue}
   x.strokeStyle='rgba(255,220,140,.55)';x.lineWidth=1;x.beginPath();x.arc(cx+b.x*K,py,b.r*K,0,7);x.stroke()}
  // fröccsenő cseppek a fúrófej előtt, ha halad
  if(typeof S!=='undefined'&&S.st!=='idle'&&q>=1){for(let i=0;i<2;i++)if(LV.pts.length<70)LV.pts.push({x:(R()-.5)*4,y:(R()-.5)*2,vx:(R()-.5)*7,vy:-2-R()*5,l:1})}
  for(const p of LV.pts){p.vy+=9*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt*1.4}LV.pts=LV.pts.filter(p=>p.l>0);
  for(const p of LV.pts){x.fillStyle=`rgba(255,${150+p.l*90|0},50,${p.l*.9})`;x.beginPath();x.arc(cx+p.x*K,cy+p.y*K,Math.max(1,.16*K),0,7);x.fill()}
  x.restore()},
 hud(V){if(!LV.on)return;const x=V.x,w=V.w,t=(V.ts||0)/1000,a=Math.min(1,LV.banT/.4);
  let T=1150;try{T=Math.round(VOL.TLAVA||1150)}catch(e){}
  const tr=(W.I18N&&I18N.tr)||(q=>q),tx=tr('{i:volcano} LÁVÁBAN')+' · '+T+' °C',sub=tr(LV.kind==='hell'?'a Pokol lávatava · gyors haladás, nincs kopás':LV.kind==='pipe'?'magmavezeték · gyors haladás, nincs kopás':'kürtő-tó · gyors haladás, nincs kopás');
  x.save();x.globalAlpha=a*(.85+.15*Math.sin(t*4));x.textAlign='center';x.font='italic 11px "Zilla Slab",Georgia,serif';const sw=x.measureText(sub).width;x.font='bold 15px "Zilla Slab",Georgia,serif';const bw=Math.max(x.measureText(tx).width,sw,120)+40,by=Math.round((V.hv||V.h)*.66);
  x.fillStyle='rgba(60,12,0,.82)';x.strokeStyle='rgba(255,140,40,.9)';x.lineWidth=1.5;x.beginPath();x.roundRect?x.roundRect(w/2-bw/2,by,bw,44,10):x.rect(w/2-bw/2,by,bw,44);x.fill();x.stroke();
  x.fillStyle='#ffd08a';x.fillText(tx,w/2,by+20);x.font='italic 11px "Zilla Slab",Georgia,serif';x.fillStyle='#ffb070';x.fillText(sub,w/2,by+36);x.restore();
  const p=LV.pop;if(p){p.t+=V.dt||.016;if(p.t>2.6)LV.pop=null;else{const u=p.t/2.6;x.save();x.globalAlpha=Math.min(1,(1-u)*2);x.font='bold 18px "Zilla Slab",Georgia,serif';x.textAlign='center';x.fillStyle='#fff0c0';x.shadowColor='rgba(255,140,30,.9)';x.shadowBlur=14;x.fillText('{i:glint} '+p.n,w/2,(V.hv||V.h)*.42-u*30);x.restore()}}}
};
W.LAVA=LV;
if(W.on){on('frame',dt=>{if(W.PAU&&PAU.held)return;try{LV.frame(Math.min(+dt||0,.25))}catch(e){if(W.DBG)DBG.err='lava: '+(e.message||e)}});
 on('world.front',V=>{try{LV.world(V)}catch(e){if(W.DBG)DBG.err='lava2: '+(e.message||e)}});
 on('hud',V=>{try{if(!(W.CIN&&CIN.on))LV.hud(V)}catch(e){if(W.DBG)DBG.err='lava3: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
