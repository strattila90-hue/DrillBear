'use strict';
/* v7.30 (tulajdonos): a gép remegése helyett lassú ringás; a legénység megvárása indításkor. */
module.exports=({group,t,eq,near,ok,boot})=>{
const rd=f=>require('fs').readFileSync(__dirname+'/../'+f,'utf8');
const run=(H,s,on)=>{for(let i=0;i<Math.round(s*60);i++)H.step(1/60,on)};
const out=(g)=>{const H=g.sb.HATCH,D=g.sb.HATCHDATA;g.sb.TBM.L=1.6;H.reset();H.open=0;H.pend='';for(let i=0;i<Math.round((D.IDLE_S+8)*60);i++)H.step(1/60,true);H.seen=H.now();return H};
group('Z147) v7.30 – lassú ringás, a gép megvárja a legénységet');
t('ringás: adat a data/ alatt, legfeljebb fél képpont, 1,5–2 Hz; 0-ás, hibás és túl nagy bemenetre véges; nem foglal',()=>{
 const g=boot(),D=g.sb.SWAYDATA,MX=g.sb.MX;ok(Object.isFrozen(D));ok(D.PX<=.5&&D.PX>0);for(const h of[D.HZ_X,D.HZ_Y])ok(h>=1.5&&h<=2,'Hz '+h);
 let m=0,zx=0,zy=0,px=0,py=0;for(let ts=0;ts<=10000;ts+=4){const o=MX.sway(ts,1);m=Math.max(m,Math.hypot(o[0],o[1]));if(ts&&o[0]*px<0)zx++;if(ts&&o[1]*py<0)zy++;px=o[0];py=o[1]}
 ok(m<=.5+1e-9&&m>.45,'csúcs '+m);near(zx/20,D.HZ_X,.15);near(zy/20,D.HZ_Y,.15);
 for(const e of[0,-1,NaN,undefined]){const o=MX.sway(1234,e);eq(o[0],0);eq(o[1],0)}const o=MX.sway(1234,99);ok(Math.hypot(o[0],o[1])<=.5+1e-9,'e korlát');const q=MX.sway(NaN,1);eq(q[0],0);
 ok(MX.sway(5,1)===MX.sway(9,1),'újrahasznált tömb');const src=MX.sway.toString();ok(!/=>|\bnew\b|\[\]/.test(src),'nincs foglalás');
 const ix=rd('index.html');ok(ix.includes('<script src="data/sway.js"></script><script src="data/hud.js"></script><script src="js/tutorial.js"></script>')&&rd('sw.js').includes("'data/sway.js'"))});
t('a gép rajza: nincs 7–8 Hz-es motorremegés (MX.jit), a fúrás/motor csak ringat; a rántások maradnak; „kevesebb mozgás”: semmi sem ráz (a fúrótorony képe sem)',()=>{
 const ix=rd('index.html');ok(!/MX\.jit\(/.test(ix),'MX.jit nincs a rajzban');ok(/const rdm=!!\(window\.NAT&&NAT\.reduced&&NAT\.reduced\(\)\),vb=rdm\?0:\(window\.DFX\?DFX\.vib\(\):0\)/.test(ix),'rántások, kevesebb mozgás');
 ok(/MX\.sway\(ts,rdm\?0:Math\.max\(clamp\(rate\/14,0,1\),window\.ENG\?ENG\.rpm:0\)\*pv/.test(ix),'ringás a motorból/fúrásból');ok(!/clamp\(rate\/14,0,1\)\*\.7\+/.test(ix)&&!/ENG\.rpm\*\.12/.test(ix),'a régi remegés kikerült');
 ok(/RIG\.shake>0&&!\(W\.NAT&&NAT\.reduced&&NAT\.reduced\(\)\)/.test(rd('js/rig.js')),'fúrótorony')});
t('legénység kint: az indítás visszahívja őket (HU/EN üzenet), a gép csak bent és csukott ajtónál indul, az utolsó irányba; legfeljebb CALL_MAX_S',()=>{
 const g=boot(),D=g.sb.HATCHDATA;let H=out(g);eq(H.M[0].s,3);eq(H.M[1].s,3);const fired=[];H.fire=d=>fired.push(d);
 ok(H.out());eq(H.want('R'),true);eq(H.call,1);eq(H.ph,2);eq(H.M[0].s,4);eq(H.want('L'),true);eq(H.pend,'L','az utolsó irány');
 let tt=0;while(H.ph!==0&&tt<D.CALL_MAX_S+1){run(H,.1,true);tt+=.1}ok(tt<=D.CALL_MAX_S+.05,'várakozás '+tt);ok(tt>.5,'nem ugranak be azonnal');eq(fired.length,0,'az ajtó még nyitva');
 run(H,D.SHUT_S+.1,true);eq(fired.join(),'L');eq(H.pend,'');eq(H.open,0);
 ok(D.CALL_MAX_S===8&&D.CALL_RUN<D.RUN&&D.CALL_CLIMB<D.CLIMB_IN);ok(/"\{i:home\} A legénység visszaszáll…":"\{i:home\} The crew is climbing back in…"/.test(rd('lang/en.js')));ok(rd('js/hatch.js').includes("toast('{i:home} A legénység visszaszáll…')"))});
t('a HAZA és a megálló azonnal megy, a megálló törli a várakozó indítást; vészhelyzetben (a gép mégis mozdul) gyors a visszaszállás; bent és másik lapon nincs várakozás',()=>{
 const g=boot(),D=g.sb.HATCHDATA;let H=out(g);eq(H.want('H'),false,'HAZA azonnal');eq(H.pend,'');eq(H.want('D'),true);eq(H.want('idle'),false,'megálló');eq(H.pend,'','törölve');
 H=out(g);H.want('R');run(H,.2,false);eq(H.call,0,'vészhelyzet: gyors');run(H,D.BACK_S+.05,false);eq(H.ph,0);
 H.reset();H.pend='';eq(H.want('R'),false,'bent: azonnal');H=out(g);H.seen=-1e12;eq(H.want('R'),false,'nem látszik: azonnal');
 const ix=rd('js/hatch.js');ok(/H\.wrap=\(\)=>\{if\(H\.wr\|\|typeof W\.go!=='function'\)return;const g0=W\.go;W\.go=function\(s\)\{if\(H\.want\(s\)\)return;return g0\.apply\(this,arguments\)\};H\.wr=1\}/.test(ix),'go() burkolás');
 ok(/world\(V\)\{if\(!H\.on\(\)\)return;if\(!H\.wr\)H\.wrap\(\)/.test(ix))});
t('sérülés és szonda: a go() burkolása az első képkockánál életbe lép; robbanás alatt minden irányparancs áll, szonda alatt csak a megálló megy',()=>{
 const g=boot(),vm=require('vm'),sb=g.sb,S=g.T.S,run=c=>vm.runInContext(c,sb);S.fuel=1e6;S.st='idle';for(const O of[sb.DMG,sb.SP]){ok(typeof O.wrap==='function');O.wrap();eq(O.wr,1);const f=sb.go;O.wrap();ok(sb.go===f,'csak egyszer')}
 sb.DMG.B={t:0};run("go('D')");eq(S.st,'idle','robbanás: tiltva');sb.DMG.B=null;
 sb.SP.A={t:0};run("go('D')");eq(S.st,'idle','szonda: tiltva');S.st='D';run("go('idle')");eq(S.st,'idle','szonda: a megálló megy');sb.SP.A=null;
 run("go('D')");eq(S.st,'D','szabad: indul');run("go('idle')");
 for(const[f,O]of[['js/damage.js','DMG'],['js/sensor.js','SP']]){const src=rd(f);ok(src.includes("on('frame',dt=>{if(!"+O+".wr)"+O+".wrap();"),f);ok(!/^if\(typeof W\.go==='function'\)/m.test(src),f+': nincs betöltéskori burkolás')}});
const noGC=(b,w)=>{b=String(b);b=b.slice(b.indexOf('{')).replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');const m=b.match(/=>|\bnew\b|\[\]|`|\bfunction\b|\+\s*'|'\s*\+|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(/);ok(!m,'zero-GC: '+w+(m?' → '+m[0]:''))};
t('Tesztüzem olvadása: fokozatos – a hő a fejtől hátrafelé halad, a vékony részek előbb, a lánctalp utoljára; minden a robbanás előtt kész',()=>{
 const g=boot(),M=g.sb.MELT,D=g.sb.TSTDATA,E=k=>M.ei(k);M.reset();ok(D.BOOM_S>=12,'hosszabb olvadás: '+D.BOOM_S);ok(D.FRONT_S>0&&D.GLOW_S>0&&D.GLOW_A>0);
 const tf=D.WHITE_S+1.2;ok(M.mf(E('f'),tf,1)>0,'a fej már olvad');eq(M.mf(E('trk'),tf,0),0,'a lánctalp hátul még ép');eq(M.mf(E('body'),tf,1),0,'a test még ép');
 near(M.mf(E('body'),9,1),M.mf(E('body'),9),1e-12,'u nélkül: a fej ideje');ok(M.mf(E('top'),D.WHITE_S+3,1)>M.mf(E('top'),D.WHITE_S+3,0),'előbb elöl');
 let last=0;for(const e of D.EL)last=Math.max(last,D.WHITE_S+e[1]+e[2]+D.FRONT_S);ok(last<=D.BOOM_S,'minden elem a robbanás előtt kész: '+last);
 for(const e of D.EL)near(M.mf(E(e[0]),D.BOOM_S,0),e[3],1e-9,e[0]+' teljes');
 ok(M.glow(1,.5)>M.glow(0,.5),'az izzás elöl kezdődik');eq(M.glow(0,0),0);near(M.glow(0,D.FRONT_S+D.GLOW_S),1,1e-9);
 for(const v of[NaN,Infinity,-Infinity,0,-5])ok(Number.isFinite(M.glow(v,v))&&Number.isFinite(M.mf(2,v,v)),'véges '+v)});
t('csepegő fém: a csepp gyűlik, leszakad, a nehézségi gyorsulással esik, a tócsába csobban és eltűnik; telt tárnál nincs új; hibás bemenet véges; nem foglal',()=>{
 const g=boot(),M=g.sb.MELT,D=g.sb.TSTDATA;M.reset();const i=M.drip(10,20,3);ok(i>=0);eq(M.drips(),1);for(let k=0;k<Math.floor(D.DRIP_GROW_S*.5*60);k++)M.dripStep(1/60,100,400);eq(M.DP[i*6+4],1,'gyűlik');near(M.DP[i*6+1],20,1e-9,'a helyén');
 for(let k=0;k<Math.ceil(D.DRIP_GROW_S*.55*60)+1;k++)M.dripStep(1/60,100,400);eq(M.DP[i*6+4],2,'esik');let n=0;while(M.DP[i*6+4]===2&&n<600){M.dripStep(1/60,100,400);n++}eq(M.DP[i*6+4],3,'csobban');near(M.DP[i*6+1],100,1e-6);eq(M.dl,1);
 const tf=Math.sqrt(2*80/400);ok(Math.abs(n/60-tf)<.1,'esési idő √(2h/g): '+(n/60).toFixed(2)+' ~ '+tf.toFixed(2));for(let k=0;k<60;k++)M.dripStep(1/60,100,400);eq(M.drips(),0,'eltűnt');
 for(let k=0;k<D.DRIP_N;k++)M.drip(k,0,2);eq(M.drip(1,1,2),-1,'telt tár');eq(M.drips(),D.DRIP_N);M.reset();eq(M.drips(),0);eq(M.dl,0);
 eq(M.drip(NaN,1,2),-1);eq(M.drip(1,Infinity,2),-1);const j=M.drip(1,1,NaN);ok(Number.isFinite(M.DP[j*6+3]));M.dripStep(NaN,NaN,NaN);M.dripStep(1/60,NaN,Infinity);for(let k=0;k<M.DP.length;k++)ok(Number.isFinite(M.DP[k]),'DP '+k);
 for(const k of['drip','dripStep','drips','glow','mf'])noGC(M[k],'MELT.'+k);for(const k of['drips','dripDraw','meltDraw'])noGC(g.sb.MFX[k],'MFX.'+k);
 const src=rd('js/meltfx.js');ok(/MFX\.drips\(Math\.min\(dt,D\.MAX_DT\),t\);MFX\.meltDraw\(t\)/.test(src),'bekötve');ok(!/fillStyle='#fff4c8';x\.fillRect\(0,0,w,h\)/.test(src),'nincs egyszerre felvillanó egész gép')});
t('zuhanás: „Halálos zuhanás” csak teljesen KI zuhanófékkel; a fék karján LED (KI sötét, részben borostyán, BE zöld)',()=>{
 const g=boot(),W_=g.sb.WRN,N=g.sb.NET,B=g.sb.BK;N.falling=true;N.vz=500;B.setLv(0);ok(W_.fall()&&W_.fall().dead,'KI: figyelmeztet');B.setLv(.5);eq(W_.fall(),null,'részben húzva: nincs');B.setLv(1);eq(W_.fall(),null,'BE: nincs');B.setLv(0);N.falling=false;N.vz=0;
 ok(/<span class="bkT"><i class="bkL" aria-hidden="true"><\/i>\$\{BK\.lng\(\)\?'BRAKE':'FÉK'\}<\/span>/.test(rd('js/tunnels.js')),'LED a karon');const css=rd('ui/screens.css');
 ok(/\.bkV \.bkL\{[^}]*background:var\(--c-redcopper-800\)/.test(css)&&/\.bkV\.bkp \.bkL\{background:var\(--warn\)/.test(css)&&/\.bkV\.bkon \.bkL\{background:var\(--ok\)/.test(css),'három állapot');ok(!/\.bkL\{[^}]*animation/.test(css),'nem villog')});
t('verzió: VER 7.30, drillup-v270',()=>{ok(/VER='7\.37\.1'/.test(rd('index.html')));ok(rd('sw.js').includes("V='drillup-v270'"))});
};
