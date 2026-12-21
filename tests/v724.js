'use strict';
/* v7.24 (docs/TERV_v724.md): B – a járatrajz a megjelenített fúrófejnél ér véget (js/tntrim.js) */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const noGC=(b,w)=>{b=b.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(/);ok(!m,'zero-GC: '+w+(m?' → '+m[0]:''))};
/* rögzítő rajzfelület: minden számpár (x, y) a rajzhívásokból */
const rec=()=>{const P=[];let px=null;const fn=function(){for(let i=0;i+1<arguments.length;i+=2){const a=arguments[i],b=arguments[i+1];if(typeof a==='number'&&typeof b==='number')P.push([a,b])}return px};
 const grad={addColorStop(){}};px=new Proxy({globalAlpha:1,lineWidth:1,canvas:{width:400,height:800}},{get(o,k){if(k in o)return o[k];if(k==='createLinearGradient'||k==='createRadialGradient'||k==='createPattern')return()=>grad;if(k==='getTransform')return()=>({a:1,b:0,c:0,d:1,e:0,f:0});if(k==='measureText')return()=>({width:0});return fn},set(o,k,v){o[k]=v;return true}});return{px,P}};

group('Z130) v7.24 B: kocka a fúrófej előtt – a járatrajz vége a megjelenített fúrófejnél, nagy sebességnél is');
t('vágás: függőleges akna, a sokszögvonal végéről L hossz; ív apró szakaszain át; nincs vágás régi járatban, kis eltérésnél, hibás bemenetnél',()=>{
 const g=boot(),T=g.sb.TNT;ok(T,'a modul betölt');
 T.upd({x:0,depth:100,tn:[[0,0,0,100]]},0,89);ok(T.on);eq(T.k,0);near(T.ex,0,1e-9);near(T.ey,89,1e-9);near(T.L,11,1e-9);ok(!T.z);ok(T.vis(0)&&!T.vis(1));
 /* ív: 0,5 m-es átlós lépcsők, a vágás több szakaszon át */
 const tn=[[0,0,0,50]];let x=0,d=50;for(let i=0;i<40;i++){const nx=x+.4,nd=d+.3;tn.push([x,d,nx,nd]);x=nx;d=nd}
 T.upd({x,depth:d,tn},x-.4*6.5,d-.3*6.5);ok(T.on);eq(T.k,tn.length-7,'6 teljes lépcső rejtett, a 7. vágott');near(T.ex,x-.4*6.5,1e-9);near(T.ey,d-.3*6.5,1e-9);
 /* a lánc megszakad: a megszakadás előtti szakasz már nem vágódik */
 T.upd({x:0,depth:30,tn:[[5,0,5,40],[0,20,0,30]]},0,0);ok(T.on);eq(T.k,1);near(T.ey,20,1e-9);ok(T.z,'teljesen rejtett szakasz');
 /* régi járatban jár (a legújabb szakasz nem a gépnél végződik) */T.upd({x:0,depth:50,tn:[[0,0,0,100]]},0,40);ok(!T.on);
 T.upd({x:0,depth:100,tn:[[0,0,0,100]]},0,99.99);ok(!T.on,'1 cm alatt nincs vágás');
 for(const a of[[NaN,0],[0,Infinity]]){T.upd({x:0,depth:100,tn:[[0,0,0,100]]},a[0],a[1]);ok(!T.on,'hibás hely')}
 T.upd({x:0,depth:0,tn:[]},0,0);ok(!T.on);T.upd(null,0,0);ok(!T.on);
 noGC(T.upd.toString(),'TNT.upd');noGC(T.vis.toString(),'TNT.vis')});
t('rajz (tunLoop): vágással a járat sehol sem jár a fej előtt (tűrés: a homlokfal), vágás nélkül a mostani rajz',()=>{
 const g=boot(),sb=g.sb,S=g.T.S,T=sb.TNT,K=10,oy=0,ox=200;S.tn=[[20,0,20,100]];S.x=20;S.depth=100;
 const draw=()=>{const r=rec();sb.tunLoop(r.px,ox-20*K+20*K,oy,K,400,1200,'#888',1,null,false);return r.P.reduce((m,p)=>Math.max(m,p[1]),-1e9)};
 T.on=false;const full=draw();ok(full>=95*K,'vágás nélkül a teljes akna: '+full);
 T.upd(S,20,89);ok(T.on);const cut=draw();ok(cut<=89*K+.5*K,'vágással legfeljebb a fejig (+ a homlokfal érdessége, ≤ 0,5 m): '+cut+' (fej '+89*K+')');ok(full-cut>9*K,'≈ 11 m-rel rövidebb')});
t('nagy sebességű fúrás (180 m/s, lefelé és oldalra): a rajzolt vég a megjelenített fejnél, a valódi hely mögött; megállás után utoléri a valódit',()=>{
 const g=boot(),sb=g.sb,S=g.T.S,T=sb.TNT;g.engineOn();g.frames(3);
 for(const dir of['D','R']){S.st='idle';S.mode='';const x0=S.x,d0=Math.max(S.depth,40);S.depth=d0;S.tn=[[x0,0,x0,d0]];if(dir==='R')S.tn.push([x0,d0,x0,d0]);g.frames(30);
  let maxL=0;for(let i=0;i<90;i++){const v=3;/* 3 m / képkocka ≈ 180 m/s */const g1=S.tn[S.tn.length-1];if(dir==='D'){S.depth+=v;g1[3]=S.depth}else{S.x+=v;g1[2]=S.x}g.frames(1);
   ok(T.on,dir+' '+i+': vág');const dx=dir==='D'?S.depth-T.ey:S.x-T.ex;ok(dx>=-1e-9,'a vég sosem jár a valódi hely előtt');/* a harness 60 fps-es ütemezője minden második képkockát rajzolja: a vágás a legutóbbi rajzhoz tartozik */maxL=Math.max(maxL,T.L)}
  ok(maxL>5,dir+': nagy sebességnél jelentős a különbség ('+maxL.toFixed(1)+' m)');
  g.frames(60);ok(!T.on||T.L<.05,dir+': megállás után utoléri ('+T.L+')')}});
t('a szimuláció változatlan: a járatlista, a gyűjtés és a mélység azonos a vágással és nélküle; a forrás bekötései',()=>{
 const run=off=>{const g=boot(),S=g.T.S;if(off)g.sb.TNT=undefined;g.engineOn();S.fuel=1e5;g.T.go('D');g.frames(240);g.T.go('R');g.frames(120);return JSON.stringify({tn:S.tn.map(s=>s.slice(0,4)),cg:S.cg,d:S.depth,x:S.x})};
 eq(run(false),run(true));
 const ix=rd('index.html');ok(ix.includes('if(window.TNT)TNT.upd(S,rx,ry);'),'a simítás után');ok(ix.includes('<script src="js/aging.js"></script><script src="js/tntrim.js"></script>'));ok(rd('sw.js').includes("'js/tntrim.js'"));
 ok(rd('js/gfxworld.js').includes('x2=ox+(tr?TT.ex:t[2])*ppm'),'Pixi falsáv');ok(/WCH\.trim\(tn,n\)/.test(rd('js/wchunk.js')),'sütött darabok')});
t('sütött darabok: a vágás helyének változása a régi és az új vágási ponttól a végig érvényteleníti a darabokat; változatlan vágásnál nincs munka',()=>{
 const g=boot(),sb=g.sb,W2=sb.WCH,T=sb.TNT;if(!W2||!W2.trim)return ok(false,'nincs WCH.trim');const box=[];const i0=W2.inv;W2.inv=function(a,b,c,d){box.push([a,b,c,d])};
 const tn=[[0,0,0,100]];T.upd({x:0,depth:100,tn},0,90);W2.trim(tn,1);eq(box.length,1);eq(box[0],[0,0,0,100]);
 box.length=0;W2.trim(tn,1);eq(box.length,0,'változatlan');T.upd({x:0,depth:100,tn},0,100);W2.trim(tn,1);eq(box.length,1,'kikapcsoláskor is');box.length=0;W2.trim(tn,1);eq(box.length,0);W2.inv=i0});
group('Z131) v7.24 A2: a pálya felszíni oldalhatára – jelzés 150/50 m, pontos megállás a vonalon, föld alatt nincs határ');
const drive=(g,dir,n)=>{const S=g.T.S;g.T.go(dir);let maxX=-1e9;for(let i=0;i<n;i++){g.frames(1);maxX=Math.max(maxX,Math.abs(S.x));if(S.st==='idle'&&i>5)break}return maxX};
t('felszínen kifelé: a gép pontosan x ±1150-nél áll meg, túllépés és sérülés nélkül; befelé és lefelé azonnal indul',()=>{
 for(const sg of[1,-1]){const g=boot(),S=g.T.S,E=g.sb.EDG;g.sb.VOL.gearOk=()=>true;g.engineOn();S.x=1100*sg;S.depth=0;S.tr=[[sg>0?'R':'L',1100]];S.fuel=1e5;S.hp=80;g.frames(3);g.toasts.length=0;
  const mx=drive(g,sg>0?'R':'L',4000);near(Math.abs(S.x),1150,1e-6,'a vonalon áll ('+sg+')');ok(mx<=1150+1e-6,'nem lépett túl: '+mx);eq(S.st,'idle');eq(S.hp,80,'nincs sérülés');
  ok(g.toasts.filter(x=>/pálya széle/.test(x)).length===1,'egy üzenet: '+JSON.stringify(g.toasts));
  g.T.go(sg>0?'R':'L');g.frames(10);near(Math.abs(S.x),1150,1e-6,'kifelé nem indul');eq(S.st,'idle');
  g.T.go(sg>0?'L':'R');g.frames(20);ok(Math.abs(S.x)<1150&&S.st!=='idle','befelé azonnal indul: '+S.x);g.frames(120);ok(Math.abs(S.x)<1149.5,'és halad befelé (a fordulás lassú indulása bárhol ugyanennyi): '+S.x);g.T.go('idle');g.frames(2);
  S.x=1150*sg;g.T.go('D');for(let i=0;i<400&&!(S.depth>.5);i++)g.frames(1);ok(S.depth>0.5,'a vonalon lefelé is: '+S.depth+' '+S.st)}});
t('föld alatt nincs határ: 40 m mélyen a gép átfúr a határon; a határon túlról (x 6960 m, 22 m) a HAZA továbbra is hazavisz',()=>{
 const g=boot(),S=g.T.S;g.sb.VOL.gearOk=()=>true;g.engineOn();S.x=1120;S.depth=40;S.tr=[['D',40],['R',1120]];S.tn=[[0,0,0,40],[0,40,1120,40]];S.fuel=1e5;g.frames(2);
 g.T.go('R');for(let i=0;i<4000&&S.x<1160;i++)g.frames(1);ok(S.x>1160&&S.depth>39,'föld alatt túlmegy: '+S.x);
 const h=boot(),H=h.T.S,V=h.sb.VOL;V.gearOk=()=>true;H.x=6960;H.depth=22;H.st='idle';H.tr=[['D',22],['R',6960]];H.tn=[];H.fuel=1e5;h.engineOn();h.frames(2);
 for(let p=0;p<3&&!(H.depth<.01&&Math.abs(H.x)<1);p++){h.T.go('H');for(let i=0;i<8000;i++){h.frames(1);if(H.st==='idle'&&!(h.sb.WIN&&h.sb.WIN.on()))break}}
 ok(Math.abs(H.x)<1&&H.depth<.01,'hazaért: x '+H.x.toFixed(1)+', '+H.depth.toFixed(2)+' m')});
t('jelző: 150 m-től borostyán, 50 m-től vörös, a határon „fordulj vissza”; HU/EN; föld alatt nincs; a felirat csak változáskor épül; nem villog',()=>{
 const g=boot(),sb=g.sb,S=g.T.S,E=sb.EDG,D=sb.EDGEDATA;eq([D.X_M,D.WARN_M,D.RED_M,D.SURF_M],[1150,150,50,3]);eq(sb.VOL.EDGE,1150,'egy forrás');
 const r=rec(),V={x:r.px,ts:0};S.depth=0;
 S.x=900;E.hud(V);ok(!E.on,'200 m: nincs');S.x=1030;E.hud(V);ok(E.on);eq(E.lv,1);eq(E.txt,'Pálya széle: 120 m');const t1=E.txt;E.hud(V);ok(E.txt===t1,'változatlan felirat');
 S.x=-1105;E.hud(V);eq(E.lv,2);eq(E.txt,'Pálya széle: 50 m');S.x=1150;E.hud(V);eq(E.txt,'Pálya széle – fordulj vissza');
 sb.I18N.lang='en';E.hud(V);eq(E.txt,'Map edge – turn back');S.x=1030;E.hud(V);eq(E.txt,'Map edge: 120 m');sb.I18N.lang='hu';
 S.depth=40;S.x=1140;E.hud(V);ok(!E.on,'föld alatt nincs jelző');
 ok(!/ts|sin\(|CALM/.test(E.hud.toString()),'nincs időfüggő villogás');
 noGC(E.cap.toString(),'EDG.cap');noGC(E.world.toString(),'EDG.world');noGC(E.arcOk.toString(),'EDG.arcOk')});
t('határoszlop és sorompó a felszínen, csak ha a képen van; merülő ív a határ közelében nem indul (egyenes merülés)',()=>{
 const g=boot(),sb=g.sb,E=sb.EDG,K=10;const mk=rx=>{const r=rec();return{r,V:{x:r.px,K,Ys:400,w:400,h:800,SX:m=>(m-rx)*K+200}}};
 let q=mk(1140);E.world(q.V);ok(q.r.P.some(p=>Math.abs(p[0]-(200+10*K-.15*K))<1),'oszlop a vonalnál');q=mk(0);E.world(q.V);eq(q.r.P.length,0,'messze: nincs rajz');
 const legs=sb.ARC.legs('R','D',sb.ARC.RD,sb.ARC.ND);ok(!E.arcOk(1140,legs,'R'),'a határ előtt 10 m-rel nem fér el');ok(E.arcOk(1100,legs,'R'),'40 m-re elfér');ok(E.arcOk(1140,legs,'L'),'befelé elfér');
 const ix=rd('index.html');ok(ix.includes('dist=ARC.cap(dist);if(window.EDG&&dx)dist=EDG.cap(dist,dx);')&&ix.includes('ARC.after(dist);if(window.EDG&&EDG.hit)EDG.stop();'));
 ok(ix.includes('<script src="data/edge.js"></script><script src="js/aging.js"></script><script src="js/tntrim.js"></script><script src="js/edge.js"></script>'),'az adat a modul és a volcano.js előtt töltődik');ok(ix.indexOf('src="data/edge.js"')<ix.indexOf('src="js/volcano.js"'));const sw=rd('sw.js');ok(sw.includes("'data/edge.js'")&&sw.includes("'js/edge.js'"));
 ok(rd('js/arc.js').includes('if(dive&&W.EDG&&!EDG.arcOk(S.x,legs,cur))return null;'))});
group('Z132) v7.24 E: vízjel (főmenü, Menü fül, Beállítások), A licenc, README jelvény, THIRD_PARTY.md');
t('vízjel HU/EN a főmenüben, a Menü fülön és a Beállítások alján; halvány, kis sor; a licenc, a README és a PixiJS-licenc a helyén',()=>{
 const ix=rd('index.html'),W='<div class="wmk">Fejlesztő: Strasszer Attila · © 2026</div>';eq(ix.split(W).length-1,3,'három helyen');
 ok(/\.wmk\{[^}]*font-size:11px[^}]*opacity:\.5/.test(ix),'halvány, kis sor');ok(ix.includes('${inst}</div>'+W),'főmenü: a verzió-csempék alatt');ok(ix.includes('Frissítés keresése (v${VER})</button>'+W),'Menü fül: a verzió alatt');
 ok(ix.includes(W+'<button class="du-btn du-btn--primary mb pri" onclick="showMM()">{i:left} Vissza</button>`;'),'Beállítások alja');
 const g=boot({store:{du_lang:'en'}});eq(g.sb.I18N.tr('Fejlesztő: Strasszer Attila · © 2026'),'Developer: Strasszer Attila · © 2026');
 const h=boot(),v=require('vm').runInContext('vMenu()',h.sb);ok(v.includes('Strasszer Attila · © 2026'));
 const L=rd('LICENSE');ok(/Copyright \(c\) 2026 Strasszer Attila\. Minden jog fenntartva \/ All rights reserved/.test(L));ok(/before v7\.23[\s\S]*MIT License/.test(L)&&/v7\.23 előtt[\s\S]*MIT licenc/.test(L),'a korábbi kiadások MIT alatt maradnak');
 ok(/commercial use/.test(L)&&/watermark/.test(L)&&/viewing the source/.test(L));
 for(const f of['README.md','README.hu.md']){const r=rd(f);ok(r.includes('license-All%20rights%20reserved')&&r.includes('© 2026 Strasszer Attila. All rights reserved. See [LICENSE](LICENSE).')&&!r.includes('License: MIT'),f)}
 const T=rd('THIRD_PARTY.md');ok(/PixiJS v7\.4\.3/.test(T)&&/MIT License/.test(T)&&T.includes('Mathew Groves'))});

group('Z133) v7.24 D: fékbetét-izzás és szikrák – a súrlódási teljesítménnyel arányos; „kevesebb mozgás” (telefon) mellett nincs villódzás');
const fall=lv=>{const g=boot();g.engineOn();const S=g.T.S,N=g.sb.NET,B=g.sb.BFX;S.tn=[[0,0,0,900]];S.fuel=800;S.set.abk=0;S.tr=[];S.cg={};S.st='idle';N.begin();
 const r={g,N,B,mxP:0,mxK:0,drawn:0,bad:0};for(let i=0;i<200;i++){g.frames(1);if(i===60&&lv!=null)g.sb.BK.setLv(lv);r.mxP=Math.max(r.mxP,N.bkP);r.mxK=Math.max(r.mxK,B.kv);r.drawn=Math.max(r.drawn,B.st.drawn);
  for(let j=0;j<B.P.length;j++)if(!Number.isFinite(B.P[j]))r.bad++}return r};
t('erősség: k = log10(P/P0)/DEC, 0 és 1 közé szorítva; 0-ás, kis, hibás bemenet 0; szélsőérték 1',()=>{
 const g=boot(),B=g.sb.BFX,D=g.sb.FXDATA.BK;eq(B.k(0),0);eq(B.k(D.P0_W),0);eq(B.k(-5),0);eq(B.k(NaN),0);eq(B.k(Infinity),1);eq(B.k(1e12),1);near(B.k(1e6),.4,1e-9);near(B.k(D.P0_W*Math.pow(10,D.DEC)),1,1e-9);
 ok(g.sb.FXDATA.SP_MAX>=55+D.N,'a Pixi-szikrapool a vágóél és a fék szikráit együtt fedi')});
t('fékezett zuhanás: a súrlódási teljesítmény (P = m·a·v) szikrát ad mind a négy betétből; fék nélkül és álló gépnél nincs szikra; nincs NaN',()=>{
 const r=fall(1);ok(r.mxP>1e6,'P '+r.mxP);ok(r.mxK>.3,'k '+r.mxK);ok(r.B.st.emit>5,'kibocsátás '+r.B.st.emit);eq(r.g.sb.ARM.pn,4,'négy érintkezési pont');eq(r.bad,0,'véges értékek');ok(r.drawn>0,'rajzolt '+r.drawn);
 const z=fall(null);eq(z.B.st.emit,0,'fék nélkül nincs szikra');
 const g=boot(),B=g.sb.BFX;g.sb.NET.bkP=5e7;g.sb.NET.falling=false;g.sb.ARM.e=1;g.sb.ARM.pn=4;eq(B.emit(.1,{K:10,rx:0,ry:0,cx:0,cy:0}),0,'nem zuhan: nincs')});
t('v7.25.2: a szikrák száma egyféle (nincs Nyugodt kép); „kevesebb mozgás” mellett villódzás és ABS-felvillanás nélkül; zero-GC',()=>{
 const g=boot(),B=g.sb.BFX,N=g.sb.NET,A=g.sb.ARM,V={K:10,rx:0,ry:0,cx:0,cy:0};N.falling=true;N.vz=30;N.bkP=3.2e7;A.e=1;A.pn=4;
 B.clear();B.st.emit=0;for(let i=0;i<100;i++)B.emit(.01,V);const full=B.st.emit;const nr=g.sb.NAT.reduced;g.sb.NAT.reduced=()=>true;ok(B.calm(),'követi a telefont');B.clear();B.st.emit=0;for(let i=0;i<100;i++)B.emit(.01,V);const rm=B.st.emit;g.sb.NAT.reduced=nr;
 ok(full>=100&&Math.abs(rm-full)<=2,'egyféle szikraszám: '+rm+' / '+full);eq(g.sb.FXDATA.BK.CALM_K,undefined);
 const src=B.world.toString();ok(/if\(!calm\)a\*=/.test(src)&&/calm\(\)\{return !!\(W\.NAT&&NAT\.reduced&&NAT\.reduced\(\)\)\}/.test(rd('js/brakefx.js')),'villódzás csak „kevesebb mozgás” nélkül');ok(!/Math\.random/.test(src),'a rajzban nincs véletlen (villódzás a magból)');
 ok(rd('js/brakearms.js').includes("&&!(W.NAT&&NAT.reduced&&NAT.reduced())/* v7.25.2"),'ABS-felvillanás „kevesebb mozgás” mellett nincs');
 noGC(B.emit.toString(),'BFX.emit');noGC(B.step.toString(),'BFX.step');noGC(src,'BFX.world');
 const ix=rd('index.html');ok(ix.indexOf('src="js/brakearms.js"')<ix.indexOf('src="js/brakefx.js"')&&ix.indexOf('src="js/brakefx.js"')<ix.indexOf('src="js/gfxfx.js"'),'a karok után, a Pixi-ürítés előtt');ok(rd('sw.js').includes("'js/brakefx.js'"))});
const g0=()=>boot();
group('Z134) v7.24 C: oldalmaró lapát – húrhelyzet, kimart sáv, a farok nem ütközik kőzetnek, lassabb kanyar kemény kőzetben, ingyenes alapszint');
const arcLegs=(c,s2,R,N)=>{const L=[];for(let k=1;k<=N;k++){const p0=(k-1)/N*Math.PI/2,p1=k/N*Math.PI/2;L.push([c,R*(Math.sin(p1)-Math.sin(p0))],[s2,R*(Math.cos(p0)-Math.cos(p1))])}return L};
const sweep=(G,D,legs,maxSeg)=>{const P=new Float64Array(400),Lc=new Float64Array(200),n=G.build(P,Lc,0,500,legs,D.EXT_M),o=new Float64Array(6),T2=new Float64Array(2),Q=new Float64Array(2*(2*(D.EDGE_N+1)+1)),R=new Float64Array(4*4000),B=new Float64Array(5*16);
 const sOut=Lc[n-1]-D.EXT_M+D.L_M,k=G.need(P,Lc,n,D.EXT_M,sOut,D,null,0,R,4000,T2,o,Q);G.sortR(P,Lc,n,R,k,T2);const m=G.cover(R,k,D.HW_M,B,maxSeg);
 let bad=0,worst=0,late=0;const seg=new Float64Array(64);
 for(let s=D.EXT_M;s<=sOut;s+=.1){G.pose(P,Lc,n,s,D.L_M,o,T2);near(Math.hypot(o[0]-o[2],o[1]-o[3]),D.L_M,1e-6,'húr');const q=G.outline(o,D.L_M,D.HALF_W_M,D.HEAD_M,D.EDGE_N,Q);
  let mm=0;for(let i=0;i<m;i++)if(B[i*5+4]<=s+1e-9){for(let j=0;j<4;j++)seg[mm*4+j]=B[i*5+j];mm++}
  for(let j=0;j<q;j++){const x=Q[j*2],y=Q[j*2+1];if(G.inPath(P,n,x,y,D.HW_M+D.TOL_M)||G.inSeg(seg,mm,x,y,D.HW_M+D.TOL_M))continue;
   let all=false;for(let i=0;i<m;i++)if(G.dseg(B[i*5],B[i*5+1],B[i*5+2],B[i*5+3],x,y)<=D.HW_M+D.TOL_M)all=true;if(all)late++;else{bad++;let d=1e9;for(let i=0;i+1<n;i++)d=Math.min(d,G.dseg(P[i*2],P[i*2+1],P[i*2+2],P[i*2+3],x,y));worst=Math.max(worst,d-D.HW_M)}}}
 return{m,k,bad,late,worst}};
t('tiszta geometria: húr pontosan L, a farok a pályán; a test körvonala végig a kifúrt pálya + kimart sáv belsejében (5 cm), mind a 8 irányban, R 4,5 / 9 / 12 m, és teljes U-ban; legfeljebb 4 szakasz negyedívenként',()=>{
 const g=boot(),G=g.sb.PDLG,D=g.sb.PDLDATA;ok(G&&D,'betöltve');const OPP={L:'R',R:'L',U:'D',D:'U'};
 for(const[c,s2]of[['R','D'],['R','U'],['L','D'],['L','U'],['D','R'],['D','L'],['U','R'],['U','L']])for(const R of[4.5,9,12]){const r=sweep(G,D,arcLegs(c,s2,R,16),D.MAX_SEG);
  ok(r.m>=1&&r.m<=D.MAX_SEG,c+'>'+s2+' R'+R+': '+r.m+' szakasz');eq(r.bad,0,c+'>'+s2+' R'+R+' fedetlen (legrosszabb '+r.worst.toFixed(3)+' m)');eq(r.late,0,c+'>'+s2+' R'+R+': a sáv időben kerül be')}
 for(const[c,s2]of[['D','R'],['R','D']]){const r=sweep(G,D,arcLegs(c,s2,9,16).concat(arcLegs(s2,OPP[c],9,16)),2*D.MAX_SEG);ok(r.m>=1&&r.m<=2*D.MAX_SEG,'U: '+r.m);eq(r.bad,0,'U fedetlen');eq(r.late,0,'U időben')}});
t('szélső bemenetek: üres terv, hibás pont, 0-ás sugár; sebességtényező k = clamp(határ/σ, 0,15, 1); tolóerő 20 MPa, 0,12 m: ~226 kN; véges kimenet',()=>{
 const g=boot(),G=g.sb.PDLG,D=g.sb.PDLDATA,P=new Float64Array(20),Lc=new Float64Array(10),o=new Float64Array(6),T2=new Float64Array(2);
 eq(G.build(P,Lc,0,0,[],16),0);eq(G.build(P,Lc,NaN,0,[['R',1]],16),0);const n=G.build(P,Lc,0,0,[['R',0],['D',0]],16);ok(n>=3);G.pose(P,Lc,n,16,D.L_M,o,T2);ok(Array.from(o).every(Number.isFinite),'véges');
 eq(G.k(60,30,.15),1);near(G.k(60,80,.15),.75,1e-12);eq(G.k(60,4000,.15),.15,'soha nem áll meg');eq(G.k(60,0,.15),1);eq(G.k(0,100,.15),.15);eq(G.k(60,NaN,.15),1);eq(G.k(2000,1500,.15),1);
 near(G.force(20,.12)/1e3,226.2,.1);eq(G.force(0,.12),0);eq(G.force(NaN,.12),0);
 eq(D.LV.length,6);eq(D.LV.map(l=>l[2]),[60,120,300,500,900,2000]);eq(D.LV.map(l=>l[4]),[0,1.5e5,5e5,1e7,2.5e8,8e9])});
const gturn=(dirs,d,o={})=>{const g=boot(),T=g.T,S=T.S,A=g.sb.ARC,P=g.sb.PDL,G=g.sb.PDLG,D=g.sb.PDLDATA;if(o.lv!=null)S.pdl=o.lv;if(o.lim)P.lim=()=>o.lim;g.engineOn();S.depth=d;S.x=0;S.tn=[[0,0,0,d]];S.tr=[['D',d]];S.st='idle';S.fuel=1e6;S.set.sc=60;S.cg={};S.ahd='D';
 S.set.grid=o.old?0:1;S.set.arc=o.old?1:0;g.sb.on('step',()=>{S.cg={}});T.go(dirs[0]);g.frames(40,30);T.go(dirs[1]);const r={g,S,A,P,R:A.pl&&(A.pl.R||A.R),n0:S.tn.length,pose:0,minK:1,t:0,pts:[],PP:null};const Q=new Float64Array(200);
 for(let i=0;i<9000&&(A.pl||P.on||i<5);i++){g.frames(1,30);r.t++;if(!P.on)continue;r.pose++;r.minK=Math.min(r.minK,P.kv);if(!r.PP)r.PP=Array.from(P.P.slice(0,P.n*2));if(i%4)continue;const q=G.outline(P.O,D.L_M,D.HALF_W_M,D.HEAD_M,D.EDGE_N,Q);for(let j=0;j<q;j++)r.pts.push(Q[j*2],Q[j*2+1])}
 r.bad=0;for(let k=0;k<r.pts.length;k+=2){let md=1e9;for(const t of S.tn)md=Math.min(md,G.dseg(t[0],t[1],t[2],t[3],r.pts[k],r.pts[k+1]));const PP=r.PP||[];for(let q=2;q+3<PP.length-2;q+=2)md=Math.min(md,G.dseg(PP[q],PP[q+1],PP[q+2],PP[q+3],r.pts[k],r.pts[k+1]));if(md>D.HW_M+D.TOL_M)r.bad++}
 return r};
t('játékban: rácsos fél-U (R 9) lefelé menetből jobbra és balra, fölfelé menetből; a régi ív (R 12): húrhelyzet, a test végig a fúrt járatban; a sáv 1–4 szakasz; a kanyar véget ér',()=>{
 for(const[dirs,d,o]of[[['D','R'],61,{}],[['D','L'],61,{}],[['U','R'],140,{}],[['D','R'],61,{old:1}]]){const r=gturn(dirs,d,o);const tag=dirs.join('>')+(o.old?' (régi ív)':'');
  ok(r.R>0,tag+': ív '+r.R);ok(r.pose>50,tag+': húrhelyzet '+r.pose);eq(r.bad,0,tag+': a test a fúrt járatban');ok(r.P.last.segs>=1&&r.P.last.segs<=4,tag+': sáv '+r.P.last.segs);ok(!r.P.on&&!r.A.pl,tag+': véget ért');
  ok(r.pose&&r.g.sb.PDL.last.need>0)}
 const r=gturn(['D','R'],61);const pz=r.P.pose();eq(pz,null,'a farok kiérése után nincs húrhelyzet (a régi tájolás)')});
t('kimart sáv a járatlistában: a 6. elem (1) jelzi, a fúrt fej-szakasz elé kerül – a fúrt lánc összefüggő, a fej az utolsó, a rajz átlép a sávon (TNNX); tengelyirányban a szokásos tájolás; a szűk ív pontosan a csomópontban ér véget',()=>{
 const r=gturn(['D','R'],61),S=r.S,vm=require('vm');const B=S.tn.filter(t=>t[5]===1),C=S.tn.filter(t=>t[5]!==1);eq(B.length,r.P.last.segs,'minden sáv jelölt');ok(B.length>=1);
 for(let i=1;i<C.length;i++)ok(Math.hypot(C[i][0]-C[i-1][2],C[i][1]-C[i-1][3])<2.3,'fúrt lánc szakadás @'+i);ok(S.tn[S.tn.length-1][5]!==1,'a fej-szakasz az utolsó');
 const NX=vm.runInContext('TNNX',r.g.sb),L3=[[0,0,0,5],[9,9,9,12,0,1],[9,12,9,14,0,1],[0,5,0,8]];eq(NX(L3,0),L3[3],'átlép a sávokon');eq(NX(L3,1),null,'a sávnak nincs folytatása');eq(NX(L3,3),undefined);
 const P=r.P;P.on=true;P.hx=0;P.hy=1;eq(P.pose(),null,'függőleges húr: a szokásos tájolás (nincs fc-váltás)');P.hx=-.6;P.hy=.8;const z=P.pose();eq(z.fc,-1);near(z.ang,Math.atan2(-.8,.6),1e-12);P.on=false;
 const g=boot(),T=g.T,Z=T.S,A=g.sb.ARC;g.engineOn();Z.depth=63;Z.x=0;Z.tn=[[0,0,0,63]];Z.tr=[['D',63]];Z.st='idle';Z.fuel=900;Z.set.sc=60;Z.cg={};Z.ahd='D';Z.set.grid=1;Z.set.arc=0;g.sb.on('step',()=>{Z.cg={}});
 /* v7.25.2: kanyarban lassabb (TURN_K) – az ív egy képkocka közben is véget érhet, ezért a végpontot abban a fix lépésben mérjük, amelyben az ív véget ér */let ex=null;g.sb.on('step',()=>{if(ex===null&&A.pl===null&&Z.x<-1)ex=[Z.x,Z.depth]});
 T.go('L');eq(A.pl.R,4.5);for(let i=0;i<6000&&A.pl;i++)g.frames(1,30);ok(ex,'az ív véget ért');near(ex[0],-4.5,.05,'szűk ív állóhelyből: a csomópontban');near(ex[1],67.5,.05)});
t('a lapát határánál keményebb kőzet: lassabb, de befejezi (61 m, 5 MPa, 2 MPa-ra vett határ: k = 0,6 · 0,4); a határon belül is lassabb (v7.25.2: TURN_K); Nyugodt kép halkabb, kevesebb szikra',()=>{
 const a=gturn(['D','R'],61,{lim:2}),b=gturn(['D','R'],61,{});const TK=g0().sb.PDLDATA.TURN_K;near(a.minK,Math.max(.15,TK*.4),1e-6,'k = 0,6 · 2/5');near(b.minK,TK,1e-6,'puha kőzetben is lassabb (TURN_K)');ok(a.t>b.t,'lassabb: '+a.t+' > '+b.t);ok(!a.P.on&&!a.A.pl,'befejezte');eq(a.bad,0,'a test lassan is a járatban');
 const g=boot(),S=g.T.S,P=g.sb.PDL;S.depth=500;P.on=true;P.nb=1;P.B[4]=0;P.s=1;P.sOut=99;P.n=0;ok(g.sb.PDLG.k(P.lim(),80,g.sb.PDLDATA.MIN_K)===.75,'500 m-en (80 MPa) a 0. szint 0,75-ös');
 const src=rd('js/paddle.js');ok(!/CALM|calm/.test(src)&&g.sb.PDLDATA.CALM_K===undefined,'v7.25.2: egyféle szikra és hang (nincs Nyugodt kép)')});
t('zuhanáskor a fék az elsőbb (a lapát visszahúzódik); felszíni merülő ívnél nincs lapát; alapszint ingyenes, régi mentésben 0; Műhely-kártya HU/EN; vásárlás; zero-GC; bekötés',()=>{
 const g=boot(),sb=g.sb,P=sb.PDL,S=g.T.S;eq(P.lv(),0,'régi / új mentés: 0. szint');P.on=true;P.o=1;sb.NET.falling=true;P.step(.016);ok(!P.on,'zuhanás: vége');P.frame(.2);ok(P.o<.01,'azonnal visszahúzódik');sb.NET.falling=false;
 const pl={legs:[['R',3],['D',3]],i:0,rem:3,tgt:'D',cur:'R'};S.depth=1;S.x=0;ok(!P.begin(pl),'merülő ív (felszín közelében): nincs lapát');
 let h=P.html();ok(/Oldalmaró lapát/.test(h)&&/Alap hidraulikus lapát/.test(h)&&/60 MPa/.test(h)&&/Edzett acél marólapát/.test(h));
 const e=boot({store:{du_lang:'en'}});h=e.sb.PDL.html();ok(/Side-grinder paddle/.test(h)&&/Basic hydraulic paddle/.test(h)&&/Upgrade/.test(h),'angol kártya');
 S.cash=2e5;S.depth=0;S.x=0;S.st='idle';P.buy();eq(S.pdl,1,'vásárlás');near(S.cash,5e4,1e-6);P.buy();eq(S.pdl,1,'nincs elég pénz');
 g.T.save();const r=boot({store:{drillup1:g.store.drillup1}});eq(r.T.S.pdl,1,'mentésben megmarad');
 const nc=f=>f.toString().replace(/catch\(e\)\{\}/g,'catch(e){0}');noGC(nc(P.step).replace(/PDL\.push\([^)]*\)/,''),'PDL.step');noGC(nc(P.frame),'PDL.frame (az üres catch-ág nem foglal)');noGC(nc(P.draw),'PDL.draw');noGC(sb.PDLG.pose.toString(),'PDLG.pose');noGC(sb.PDLG.tail.toString(),'PDLG.tail');noGC(sb.PDLG.locate.toString(),'PDLG.locate');
 const ix=rd('index.html');ok(ix.includes('<script src="js/brakefx.js"></script><script src="data/paddle.js"></script><script src="core/physics/paddle.js"></script><script src="js/paddle.js"></script>'));
 ok(ix.includes('const _ah=(window.PDL&&PDL.pose())')&&ix.includes('if(window.PDL&&PDL.kv<1&&!trav)dist*=PDL.kv;'));const sw=rd('sw.js');ok(['data/paddle.js','core/physics/paddle.js','js/paddle.js'].every(f=>sw.includes("'"+f+"'")));
 ok(sb.MODS.includes('pdl'),'saját sáv a képkocka-mérőben (modulnév: pdl)');ok(!/document|canvas|AudioContext/.test(rd('core/physics/paddle.js')),'a mag tiszta')});

group('Z135) v7.24 F: Műhely – élő, színes szerkezeti rajz (data/workshop.js, js/bpdraw.js, js/blueprint.js)');
t('színek: a modulok, a kártyák és a csapok egy forrásból; pontosan egy kijelölt csap; a kijelölt zóna teljes fényű, a többi halvány; zónák a helyükön',()=>{
 const g=boot(),sb=g.sb,D=sb.WSDATA,B=sb.BPD,BP=sb.BP;ok(D&&B,'betölt');
 for(const p of BP.parts)eq(p.c,D.COL[p.k],'szín: '+p.k);eq(BP.trk.c,D.COL.l);
 eq(B.zone(0,0),'f');eq(B.zone(-11,-3),'d');eq(B.zone(-11,1),'t');eq(B.zone(-3,0),'c');eq(B.zone(-13.5,1),'g');eq(B.zone(-8,2.4),'l');eq(B.zone(-7,-1),'cab');eq(B.zone(-5.5,0),'h');eq(B.zone(-12,-1),'h');eq(B.zone(NaN,1),'h');
 const st=B.st('f');eq(B.lum('f',st),1);eq(B.lum('d',st),D.DIM);eq(B.lum('cab',st),D.CAB_K);
 for(const k of BP.keys()){BP.sel=k;const h=BP.html(),i0=h.indexOf('<svg viewBox'),sv=h.slice(i0,h.indexOf('</svg>',i0));eq((sv.match(/class="pin sel/g)||[]).length,1,'egy kijelölt csap: '+k);
  ok(new RegExp('class="pin sel[^"]*" style="--c:'+BP.part(k).c+'" data-k="'+k+'"').test(sv),'a kijelölt csap a modul színében: '+k);ok(h.includes('--g:'+BP.part(k).c),'ragyogás színe: '+k)}
 eq(new Set(D.PINS.map(q=>q[0])).size,D.PINS.length,'csaponként egy modul');for(const q of D.PINS)ok(q[1]>D.X0&&q[1]<D.X1&&q[2]>D.Y0&&q[2]<D.Y1,'csap a rajzon belül: '+q[0])});
t('kopás és sérülés: a kopott fúrófej és lánctalp sötétebb, sérülésjel csak sérült páncélnál, a javítás után eltűnik; szélsőértékek biztonságosak',()=>{
 const g=boot(),sb=g.sb,S=g.T.S,B=sb.BPD,BP=sb.BP;S.hw=0;const a=B.col('f',B.st('f'));S.hw=80;const b=B.col('f',B.st('f'));ok(b[0]<a[0]&&b[1]<a[1],'kopott fúrófej sötétebb');
 const l0=B.col('l',{tk:0}),l1=B.col('l',{tk:100});ok(l1[1]<l0[1],'kopott lánctalp sötétebb');
 BP.sel='d';S.hp=100;ok(!/class="dmg"/.test(BP.html()),'ép páncél: nincs jel');S.hp=55;const h=BP.html();ok(/class="dmg"/.test(h)&&/class="pin warn/.test(h),'sérült páncél: repedés és jelzés a csapon');
 S.hp=100;ok(!/class="dmg"/.test(BP.html()),'javítás után eltűnik');
 S.hw=NaN;S.hp=-50;S.fuel=-1;let o=B.st('d');ok([o.hw,o.hp,o.fuel,o.cargo,o.gen].every(Number.isFinite),'NaN/negatív bemenet: véges');eq(o.hp,0);S.hp=1e9;S.hw=1e9;o=B.st('d');eq(o.hp,100);eq(o.hw,100);
 const c=B.col('f',{hw:1e9});ok(c.every(v=>v>=0&&v<=255),'szín 0..255');eq(B.hex('rossz').join(),'255,255,255');ok(Number.isFinite(B.vx(0))&&Number.isFinite(B.vh()))});
t('HU/EN címtábla és felirat; a fejlesztés felvillantja a csoportot (Nyugodt képben nem villog); bekötés: szkriptsor, sw, PULSE',()=>{
 const g=boot(),BP=g.sb.BP;let h=BP.html();ok(h.includes('M.E.D.V.E. // MŰSZAKI ÁTTEKINTÉS')&&h.includes('Fejlettség')&&h.includes('A gép szerkezeti rajza'));
 const e=boot({store:{du_lang:'en'}});h=e.sb.BP.html();ok(h.includes('M.E.D.V.E. // TECHNICAL OVERVIEW')&&h.includes('Progress')&&h.includes('Machine structure drawing'),'angol');
 const S=g.T.S;S.cash=1e9;S.depth=0;S.x=0;BP.sel='t';const u=S.u.t;BP.buy();eq(S.u.t,u+1,'fejlesztés');eq(g.sb.BPD.flashK,'t');ok(g.sb.BPD.flash>0);
 const src=rd('js/bpdraw.js');ok(src.includes("const calm=!!(W.NAT&&NAT.reduced&&NAT.reduced())")&&src.includes('!calm&&BPD.flash'),'kevesebb mozgás: nincs felvillanás');ok(rd('js/appshell.js').includes("'bpdFl'"),'PULSE lista');
 ok(rd('index.html').includes('<script src="data/workshop.js"></script><script src="js/bpdraw.js"></script><script src="data/wscards.js"></script><script src="js/blueprint.js"></script>'));ok(rd('sw.js').includes("'data/workshop.js','js/bpdraw.js','data/wscards.js','js/blueprint.js'"));
 ok(!/requestAnimationFrame|setInterval/.test(src),'nem fut a fő ciklusban')});
};
