'use strict';
/* v6.15 E: Szeizmikus-Szonár Vezérlőhíd – szeizmika (SEIS), determinisztikus ér-mező (VEINS) és a jutalma (VEINB),
   szonár (SON), hőkamera-periszkóp (PERI), elrendezés a lebegő gombok köré és a rázkódó pult (BRG) (Z70). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),vm=require('vm'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z70) v6.15 E: vezérlőhíd, szonár és érctelérek');
const fresh=()=>{const g=boot(),sb=g.sb;return{g,sb,K:sb.PHYSDATA,B:sb.BRIDGEDATA,SE:sb.SEIS,V:sb.VEINS}};
const rec=()=>{const n={};const x=new Proxy({},{get:(o,k)=>k in o?o[k]:k==='measureText'?()=>({width:40}):k==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):(...a)=>{n[k]=(n[k]||0)+1},set:(o,k,v)=>{o[k]=v;return true}});return{x,n}};
const body=(s,a,b)=>{const i=s.indexOf(a),j=b?s.indexOf(b,i+a.length):s.length;ok(i>=0&&j>i,'törzs: '+a);return s.slice(i,j)};
const noGC=(b,w)=>{b=b.replace(/catch\(\w*\)\{\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.measureText\(|\.toFixed\(/);ok(!m,'zero-GC: '+w+(m?' → '+b.slice(Math.max(0,m.index-30),m.index+20):''))};
const fin=v=>typeof v==='number'&&Number.isFinite(v);

t('adatok: a szeizmika és az ér-mező állandói a PHYSDATA-ban (rétegenként 11 érték), a híd megjelenése a befagyasztott BRIDGEDATA-ban',()=>{const {sb,K,B}=fresh();
 const nL=vm.runInContext('LY.length',sb);eq(K.SEIS_VP_MPS.length,nL);eq(K.SEIS_RHO_KGM3.length,nL);for(const v of K.SEIS_VP_MPS.concat(K.SEIS_RHO_KGM3))ok(v>0);
 ok(K.SEIS_VP_MPS[9]<K.SEIS_VP_MPS[8],'a folyékony külső mag lassabb (P-hullám árnyék)');
 for(const k of['SEIS_F_HZ','SEIS_Q','SEIS_TVG','SEIS_PING_S','SEIS_SWEEP_S','SEIS_GLOW_TAU_S','SEIS_FRONTS','SON_RK','SON_RMAX_M','SON_FOV_RAD','VEIN_CELL0_M','VEIN_D0_M','VEIN_P','VEIN_W_K','VEIN_BONUS','VEIN_SUB','SEIS_VEIN_ZK'])ok(K[k]>0,k);
 ok(Object.isFrozen(B)&&Object.isFrozen(B.KC)&&Object.isFrozen(B.IRON),'befagyasztva');eq(B.LEG.length,5);eq(B.LAMPS.length,5)});

t('szeizmika: R = (Z₂−Z₁)/(Z₂+Z₁) – azonos közegben 0, üreg felé ≈ −1, |R| ≤ 1; csillapítás és szóródás 0…1, csökken; kétutas idő 2r/vp; NaN/∞ → véges',()=>{const {SE,K}=fresh();
 const z=SE.zl(3);eq(SE.refl(z,z),0);ok(SE.refl(z,SE.imp(K.SEIS_AIR[0],K.SEIS_AIR[1]))<-.999,'üreg');near(SE.refl(1,3),.5,1e-12);near(SE.refl(3,1),-.5,1e-12);eq(SE.refl(0,0),0);
 for(const a of[NaN,Infinity,-5,0,1e30])for(const b of[NaN,1,1e30]){const r=SE.refl(a,b);ok(fin(r)&&r>=-1&&r<=1,a+'/'+b)}
 eq(SE.att(0,3000),1);ok(SE.att(100,3000)<1&&SE.att(1000,3000)<SE.att(100,3000),'csökken');ok(SE.att(100,6000)>SE.att(100,1500),'gyors kőzetben kisebb csillapítás');
 near(SE.att(100,3000),Math.exp(-Math.PI*K.SEIS_F_HZ/(K.SEIS_Q*3000)*200),1e-12,'α = πf/(Qvp)');
 eq(SE.spread(0,5),1);near(SE.spread(20,5),.5,1e-12);near(SE.twt(300,1500),.4,1e-12);eq(SE.twt(NaN,0),0);
 for(const r of[0,10,1e6,NaN,-1,Infinity]){const a=SE.amp(z,z*2,r,5,3000,K.SEIS_TVG);ok(fin(a)&&a>=0&&a<=1,'amp r='+r)}
 ok(SE.amp(z,SE.zl(4),50,5,6000,.85)>SE.amp(z,z,50,5,6000,.85),'a réteghatár erősebb, mint a kőzet belseje');
 eq(SE.vp(-3),K.SEIS_VP_MPS[0]);eq(SE.vp(99),K.SEIS_VP_MPS[10]);
 let p=0;for(const d of[0,100,1e4,1e6,6371e3]){const r=SE.range(d);ok(r>=p&&r<=K.SON_RMAX_M,'hatótáv '+d);p=r}ok(fin(SE.range(NaN)))});

t('hullámfrontok (gyűrűpuffer) és utánvilágítás: indul, halad, kifut és felszabadul; τ alatt e-ad részére cseng le',()=>{const {SE,K}=fresh(),F=new Float32Array(3);SE.clear(F);
 eq(SE.ping(F,0),0);eq(SE.ping(F,.5),1);eq(SE.ping(F,1),2);eq(SE.ping(F,1.5),0,'a legrégebbi helyére');
 near(SE.front(F,1,.5+K.SEIS_SWEEP_S/2,K.SEIS_SWEEP_S),.5,1e-6);eq(SE.front(F,1,.5+K.SEIS_SWEEP_S*1.01,K.SEIS_SWEEP_S),-1);eq(F[1],-1,'kifutott → szabad');eq(SE.front(F,2,.9,1),-1,'még nem indult');
 const G=new Float32Array([1,.5,0]);SE.decay(G,3,K.SEIS_GLOW_TAU_S,K.SEIS_GLOW_TAU_S);near(G[0],Math.exp(-1),1e-6);near(G[1],.5*Math.exp(-1),1e-6);eq(G[2],0);
 SE.decay(G,3,NaN,0);ok(G.every(fin))});

t('ér-mező: determinisztikus (ugyanaz a mag → ugyanaz), más mag → más; fokozat 0…1; sekélyen / a magban / NaN → 0; sávonként duplázódó cellák; 1–15% fedettség',()=>{const {V,K}=fresh();
 eq(V.cs(0),K.VEIN_CELL0_M);eq(V.cs(K.VEIN_D0_M*2.5),K.VEIN_CELL0_M*2);eq(V.cs(K.VEIN_D0_M*8.1),K.VEIN_CELL0_M*8);eq(V.band(NaN),0);
 for(const d of[300,3000,40000,420000]){const cs=V.cs(d);let hit=0,diff=0,n=6000;for(let i=0;i<n;i++){const x=i*cs*.013,a=V.at(x,d,4242),b=V.at(x,d,4242),c=V.at(x,d,777);eq(a,b);ok(a>=0&&a<=1);if(a>K.VEIN_MIN_G)hit++;if(Math.abs(a-c)>1e-9)diff++}
  ok(hit/n>.01&&hit/n<.15,'fedettség '+d+': '+(hit/n).toFixed(3));ok(diff>0,'más mag más mezőt ad')}
 for(const d of[0,K.VEIN_DMIN_M*.9,K.VEIN_DMAX_M+1,6371e3,NaN,-5,Infinity])eq(V.at(10,d,1),0,'d='+d);eq(V.at(NaN,300,1),0)});

t('ér-jutalom: az éren áthaladva a réteg legjobb ásványából VEIN_BONUS × fokozat × út; éren kívül 0; a raktér határa; egy ér = egy üzenet',()=>{const {g,sb,K,V}=fresh(),S=g.T.S,VB=sb.VEINB;S.depth=300;S.cg={};
 const L=vm.runInContext('layer(300)',sb),sd=VB.seed();let x=-1;for(let i=0;i<20000&&x<0;i++){const xx=100+i*.5;if(V.at(xx,300,sd)>.5)x=xx}ok(x>0,'ér a 300 m-es szinten');const gr=V.at(x,300,sd),r=V.r;
 let best=0;L[5].forEach((m,k)=>{if(m[2]>L[5][best][2])best=k});const idx=r<.6?best:Math.min(L[5].length-1,Math.floor((r-.6)/.4*L[5].length)),nm=L[5][idx][0];
 let n=0;sb.msg=()=>{n++};const before=sb.DEP?sb.DEP.room():0;const kg=VB.drill(x-.005,300,x+.005,300,.01,L);ok(kg>0,'hozam');near(kg,L[5][idx][1]*K.VEIN_BONUS*gr*.01,L[5][idx][1]*K.VEIN_BONUS*.01*.05,'kg = kg/m × bónusz × g × út');eq(n,1,'új ér: üzenet');
 VB.drill(x-.005,300,x+.005,300,.01,L);eq(n,1,'ugyanaz az ér: nincs új üzenet');ok(S.vein.n===1&&S.vein.kg>0,'statisztika');
 let y=-1;for(let i=0;i<20000&&y<0;i++){const xx=100+i*.5;if(V.at(xx,300,sd)===0)y=xx}eq(VB.drill(y,300,y+.01,300,.01,L),0,'éren kívül');
 for(const d of[0,-1,NaN,Infinity])eq(VB.drill(x,300,x,300,d,L),0,'dist='+d);eq(VB.drill(x,300,x+.01,300,.01,null),0);
 const oldRoom=VB.room;VB.room=()=>0;VB.cur=0;eq(VB.drill(x-.005,300,x+.005,300,.01,L),0,'tele raktér');VB.room=oldRoom;ok(before>=0&&nm)});

t('ér-jutalom a játékban: a fúrási lépés (step) éren át extra ásványt ad; a mentés régi S.vein nélkül is betölt',()=>{const {g,sb,V}=fresh(),S=g.T.S;g.engineOn();const sd=sb.VEINB.seed();
 let x=-1;for(let i=0;i<40000&&x<0;i++){const xx=60+i*.5;if(V.at(xx,300,sd)>.6&&V.at(xx-3,300,sd)>.3)x=xx}ok(x>0);S.depth=300;S.x=x-3;S.tn=[[x-40,300,x-3,300]];S.tr=[['R',37]];S.cg={};S.fuel=1e9;
 const was=JSON.stringify(S.vein||null);sb.go('R');g.frames(90);ok(S.vein&&S.vein.n>=1&&S.vein.kg>0,'éren át: '+JSON.stringify(S.vein)+' (előtte '+was+')');
 const g2=boot({store:{drillup1:JSON.stringify(Object.assign({},S,{vein:'rossz'}))}});ok(g2.sb.VEINB.st().n===0,'hibás érték → 0')});

t('szonár: a gép előtti cellák anyaga (réteg / üreg / tó / ér), a front végigfut és felvillantja a cellákat; az ér a fúrás vonalában jelez; minden puffer véges',()=>{const {g,sb,B,V}=fresh(),SON=sb.SON,S=g.T.S;ok(SON.init());
 // egy üreg a CAV-ból: a szonár ablakába téve az osztályozás üreg / víz
 const L=sb.CAV.near(-3000,3000,100,2000);ok(L.length>0,'üregek');const c=L.find(q=>q.t==='lake')||L[0];SON.X=c.x-SON.R*0+0;SON.D=c.d;SON.R=sb.SEIS.range(c.d);SON.cvT=-1e9;SON.caves(1e9);
 eq(SON.cls(c.x,c.d),c.t==='lake'?B.K_WATER:c.t==='hell'?B.K_MAGMA:B.K_CAVE,'üreg: '+c.t);eq(SON.cls(0,-5),B.K_SKY);eq(SON.cls(0,4e6),B.K_MAGMA,'folyékony külső mag');
 // ér a fúrás vonalában (jobbra haladva)
 const sd=sb.VEINB.seed();let x=-1;for(let i=0;i<40000&&x<0;i++){const xx=200+i;if(V.at(xx,300,sd)>.5)x=xx}ok(x>0);const R=sb.SEIS.range(300),X=x-R*.5;
 for(let f=0;f<SON.nb()/B.BEAMS_PER_FRAME*2+2;f++)SON.step(1/30,X,300,'R',f*33);ok(SON.aheadL>0&&SON.aheadL<R,'ér előtte: '+SON.aheadL.toFixed(1)+' m (várt ≈ '+(R*.5).toFixed(1)+')');
 let k=0;const K0=SON.kind();for(let i=0;i<K0.length;i++)if(K0[i]===B.K_VEIN)k++;ok(k>0,'ér-cellák a képen');
 for(let f=0;f<60;f++)SON.step(1/30,X,300,'R',2000+f*33);const G=SON.glow(),A=SON.amp();let mx=0;for(let i=0;i<G.length;i++){ok(fin(G[i])&&G[i]>=0&&G[i]<=1);mx=Math.max(mx,G[i]);ok(fin(A[i]))}ok(mx>.2,'a front felvillantja: '+mx);
 SON.step(NaN,NaN,NaN,'?',NaN);for(let i=0;i<G.length;i++)ok(fin(G[i]));
 // rajz: felvett vásznon lefut, csak a téglalapon belül (clip), a görbe ív középen magasabb
 const r=rec();SON.draw(r.x,0,0,400,160);ok(r.n.clip>=1&&r.n.stroke>=3);ok(SON.hgt(160,.5)>SON.hgt(160,0),'panoráma-ív');ok(S)});

t('elrendezés: 360×640, 412×915 és asztali nézeten a szonár és a periszkóp-rés nem fedi a lebegő gombokat (HAZA is); a pult a gombok közé fér; véletlen gombokkal is',()=>{const {sb,B}=fresh(),BR=sb.BRG;const out=new Float32Array(12);
 const hit=(o,R,n)=>{for(let i=0;i<n;i++){const x=R[i*4],y=R[i*4+1],w=R[i*4+2],h=R[i*4+3];for(let r=0;r<2;r++){const X=o[r*4],Y=o[r*4+1],W2=o[r*4+2],H=o[r*4+3];if(x<X+W2&&x+w>X&&y<Y+H&&y+h>Y)return true}}return false};
 // a mért helyek (a vászonhoz képest): [vászon w, látható magasság, gombok…]
 const cases=[[360,358,[[8,282,40,40],[250,300,101,42]]],[412,578,[[8,505,40,40],[302,523,101,42]]],[1000,366,[[8,293,40,40],[54,293,40,40],[100,293,40,40],[146,293,40,40],[721,295,166,58]]]];
 for(const [w,hv,bt] of cases){const R=new Float32Array(64);bt.forEach((q,i)=>R.set(q,i*4));BR.lay(w,hv,R,bt.length,out);ok(!hit(out,R,bt.length),'nincs takarás: '+w);
  ok(out[3]>60&&out[7]>=B.SLIT_MINH-1,'a szonár és a rés elég nagy ('+w+'): '+out[3].toFixed(0)+' / '+out[7].toFixed(0));ok(out[1]+out[3]<=out[5]&&out[5]+out[7]<=out[9],'sorrend: szonár → rés → pult');
  const cx=out[8],cw=out[10];let between=true;for(const q of bt)if(q[1]+q[3]>out[9]&&cx<q[0]+q[2]&&cx+cw>q[0])between=false;ok(between,'a pult a gombok között ('+w+'): '+cx.toFixed(0)+'…'+(cx+cw).toFixed(0))}
 let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 for(let k=0;k<300;k++){const w=320+rnd()*900,hv=300+rnd()*600,n=1+(rnd()*6|0),R=new Float32Array(64);for(let i=0;i<n;i++){const bw=36+rnd()*130,bh=36+rnd()*30;R[i*4]=rnd()*(w-bw);R[i*4+1]=hv*.45+rnd()*(hv*.55-bh);R[i*4+2]=bw;R[i*4+3]=bh}
  BR.lay(w,hv,R,n,out);ok(!hit(out,R,n),'véletlen '+k);for(let i=0;i<12;i++)ok(fin(out[i]))}
 for(const [w,hv] of[[NaN,0],[0,NaN],[Infinity,-5],[10,10]]){BR.lay(w,hv,new Float32Array(4),0,out);for(let i=0;i<12;i++)ok(fin(out[i]),'hibás méret: '+w+'×'+hv+' ['+i+']')}});

t('pult: fúrás közben az RPM-mel arányosan rázkódik, „kevesebb mozgás” beállításnál és álló gépnél mozdulatlan; a műszerek, lámpák, kijelzők lefutnak',()=>{const {g,sb}=fresh(),BR=sb.BRG,S=g.T.S;BR.L.set([10,34,380,120,10,160,380,90,40,260,300,90]);
 S.mode='drill';S.st='R';sb.SPIN.om=sb.SPIN.omega(120);let calm=false;const nr=sb.NAT.reduced;sb.NAT.reduced=()=>calm;let mx=0;for(let i=0;i<40;i++){BR.t=i*.031;const r=rec();BR.console(r.x,1/30,300,'R');mx=Math.max(mx,Math.hypot(BR.sx,BR.sy))}
 ok(mx>.5&&mx<=sb.BRIDGEDATA.SHAKE_PX*1.6+1e-9,'rázkódás: '+mx.toFixed(2));
 sb.SPIN.om=sb.SPIN.omega(30);let m30=0;for(let i=0;i<40;i++){BR.t=i*.031;BR.console(rec().x,1/30,300,'R');m30=Math.max(m30,Math.hypot(BR.sx,BR.sy))}ok(m30<mx,'kisebb fordulat → kisebb rázkódás');
 calm=true;for(let i=0;i<20;i++){BR.t=i*.05;BR.console(rec().x,1/30,300,'R');eq(BR.sx,0);eq(BR.sy,0)}calm=false;sb.NAT.reduced=nr;S.st='idle';BR.console(rec().x,1/30,300,'idle');eq(BR.sx,0,'álló gép');
 const r=rec();sb.SPIN.om=sb.SPIN.omega(90);S.st='R';BR.console(r.x,1/30,300,'R');ok(r.n.fillText>=2&&r.n.stroke>=2,'kijelző + mutatók: '+JSON.stringify(r.n));const s0=BR.sD;BR.console(rec().x,1/30,300,'R');ok(BR.sD===s0,'a szöveg nem épül újra változatlan értéknél');
 eq(BR.geom(500,90)[0],1);eq(BR.geom(200,90)[0],0,'keskeny: kompakt mód');eq(BR.geom(200,90)[3],-1,'kompakt: 2 műszer')});

t('periszkóp: hőkamera a vágóél hőmérsékletéhez (S.gm.ct) igazított skálán; a forró él világosabb a kőzetnél; a forgó fej (HEADFX) és a szikrák rajza lefut',()=>{const {g,sb}=fresh(),P=sb.PERI,S=g.T.S;S.depth=420e3;S.gm=S.gm||{};S.gm.ct=1500;
 P.temps();ok(P.lo<P.rt&&P.rt<P.ct&&P.ct<P.hi,'skála: '+[P.lo,P.rt,P.ct,P.hi].map(Math.round).join(' < '));const s=P.sCt;P.temps();ok(P.sCt===s,'a felirat csak változáskor épül');
 const lum=c=>{const m=c.match(/\d+/g).map(Number);return .3*m[0]+.59*m[1]+.11*m[2]};ok(lum(P.col(P.ct))>lum(P.col(P.rt)),'a vágóél világosabb');ok(lum(P.col(P.hi))>lum(P.col(P.lo)));
 S.gm.ct=NaN;P.temps();ok(fin(P.ct)&&fin(P.lo)&&fin(P.hi));S.gm.ct=900;
 sb.SPIN.om=sb.SPIN.omega(120);const r=rec();let cone=0;const oc=sb.HEADFX.cone;sb.HEADFX.cone=function(){cone++;return oc.apply(this,arguments)};P.draw(r.x,0,0,500,120,3.3);sb.HEADFX.cone=oc;eq(cone,1,'a forgó fej');ok(r.n.clip>=2&&r.n.stroke>=2,'szikrák / célkereszt')});

t('zero-GC: a szonár, a periszkóp, a pult és a híd képkockája nem hoz létre closure-t, tömböt, objektumot vagy szöveget (a DOM-mérés 2 Hz-en és a ritka gyorsítótár-építés kivétel)',()=>{
 const so=rd('js/sonar.js'),pe=rd('js/periscope.js'),br=rd('js/bridge.js'),se=rd('core/physics/seismic.js'),ve=rd('core/terrain/veins.js'),vb=rd('js/veinbind.js'),ck=rd('js/cockpit.js');
 noGC(body(so,' dir(st){',' // a kép (NB×NR)'),'SON.dir…step/front');noGC(body(so,' paint(){if(!SON.ok','if(!ICV){')+body(so,'const px=IMG.data;','W.SON=SON'),'SON.paint/draw');
 noGC(body(pe,'col(T){','temps(){')+body(pe,' draw(x,x0,y0,w,hh,t){','W.PERI=PERI'),'PERI.draw');
 noGC(body(br,' frame(c,dt,now){',' // a kijelzett szövegek'),'BRG.frame/geom/console');noGC(body(br,' // a szonár felirata',' // ---- statikus réteg'),'BRG.legend/needle');
 noGC(body(br,' lay(w,hv,R,n,out){',' // ütközik-e'),'BRG.lay');noGC(body(se,'const SEIS={','W.SEIS=SEIS'),'SEIS');noGC(body(ve,'const VEINS={','W.VEINS=VEINS'),'VEINS');
 noGC(body(vb,' drill(x0,d0,x1,d1,dist,L){',' found(name)'),'VEINB.drill');noGC(body(ck,' frame(dt){','W.CK=CK'),'CK.frame');
 ok(!/\bdat\(\)\{|crew\(x,|const seat=/.test(ck),'a régi, foglaló CK.dat() és a két kezelő megszűnt');ok(/Float32Array/.test(so)&&/createImageData/.test(so))});

t('bekötés: index.html és sw.js listák helyes sorrendben; a step() hívja az ér-jutalmat; a fordítások megvannak; a #stage újraépülésekor a vászon visszakerül',()=>{const {g,sb}=fresh(),ix=rd('index.html'),sw=rd('sw.js');
 const F=['data/bridge.js','core/terrain/veins.js','core/physics/seismic.js','js/veinbind.js','js/sonar.js','js/periscope.js','js/bridge.js'];for(const f of F){ok(ix.includes('src="'+f+'"'),'index: '+f);ok(sw.includes("'"+f+"'"),'sw: '+f)}
 ok(ix.indexOf('src="data/physics.js"')<ix.indexOf('src="core/terrain/veins.js"')&&ix.indexOf('src="core/physics/guard.js"')<ix.indexOf('src="core/physics/seismic.js"'));ok(ix.indexOf('src="js/bridge.js"')<ix.indexOf('src="js/cockpit.js"'));
 ok(/if\(!inL&&window\.VEINB\)VEINB\.drill\(x0,d0,S\.x,S\.depth,dist,c\.L\);/.test(ix),'step → VEINB.drill');
 const e=boot({store:{du_lang:'en'}}),tr=s=>e.sb.I18N.tr(s);for(const s of['{i:compass} VEZÉRLŐHÍD · C: vissza','SZEIZMIKUS SZONÁR','HŐKAMERA · PERISZKÓP','ÉR ELŐTTE','Vezérlőhíd'])ok(tr(s)!==s,'EN: '+s);ok(/Ore vein/.test(tr('{i:pick} Érctelér: Arany – extra hozam ×2,5')),tr('{i:pick} Érctelér: Arany – extra hozam ×2,5'));
 // a #stage újraépül → a vászon visszakerül az újra (kamu DOM)
 const mkSt=()=>{const st={kids:[],appendChild(c){if(c.parentNode&&c.parentNode!==st)c.parentNode.kids=c.parentNode.kids.filter(k=>k!==c);c.parentNode=st;c.isConnected=true;st.kids.push(c)}};return st};let st=mkSt();
 const D=sb.document,og=D.getElementById,oc=D.createElement,ob=D.body;D.getElementById=id=>id==='stage'?st:null;D.createElement=()=>({style:{},id:'',isConnected:false,parentNode:null});D.body=D.body||{classList:{toggle(){}}};
 try{const CK=sb.CK;CK.cv=null;CK.on=false;CK.toggle(true);ok(CK.cv&&CK.cv.parentNode===st,'a vászon a színpadon');const old=st;old.kids=[];CK.cv.isConnected=false;st=mkSt();CK.lt=-1e9;CK.frame(1/60);ok(CK.cv.parentNode===st&&st.kids.length===1,'újraépült színpad: visszakerült');eq(CK.cv.style.display,'block');CK.toggle(false);eq(CK.cv.style.display,'none')}
 finally{D.getElementById=og;D.createElement=oc;D.body=ob}ok(g)});
};
