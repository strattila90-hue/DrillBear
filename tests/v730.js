'use strict';
/* v7.30 (Straszi): a gép remegése helyett lassú ringás; a legénység megvárása indításkor. */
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
 ok(/MX\.sway\(ts,rdm\?0:Math\.max\(clamp\(rate\/14,0,1\),window\.ENG\?ENG\.rpm:0\)\)/.test(ix),'ringás a motorból/fúrásból');ok(!/clamp\(rate\/14,0,1\)\*\.7\+/.test(ix)&&!/ENG\.rpm\*\.12/.test(ix),'a régi remegés kikerült');
 ok(/RIG\.shake>0&&!\(W\.NAT&&NAT\.reduced&&NAT\.reduced\(\)\)/.test(rd('js/rig.js')),'fúrótorony')});
t('legénység kint: az indítás visszahívja őket (HU/EN üzenet), a gép csak bent és csukott ajtónál indul, az utolsó irányba; legfeljebb CALL_MAX_S',()=>{
 const g=boot(),D=g.sb.HATCHDATA;let H=out(g);eq(H.M[0].s,3);eq(H.M[1].s,3);const fired=[];H.fire=d=>fired.push(d);
 ok(H.out());eq(H.want('R'),true);eq(H.call,1);eq(H.ph,2);eq(H.M[0].s,4);eq(H.want('L'),true);eq(H.pend,'L','az utolsó irány');
 let tt=0;while(H.ph!==0&&tt<D.CALL_MAX_S+1){run(H,.1,true);tt+=.1}ok(tt<=D.CALL_MAX_S+.05,'várakozás '+tt);ok(tt>.5,'nem ugranak be azonnal');eq(fired.length,0,'az ajtó még nyitva');
 run(H,D.SHUT_S+.1,true);eq(fired.join(),'L');eq(H.pend,'');eq(H.open,0);
 ok(D.CALL_MAX_S===8&&D.CALL_RUN<D.RUN&&D.CALL_CLIMB<D.CLIMB_IN);ok(/"\{i:home\} A legénység visszaszáll…":"\{i:home\} The crew is climbing back in…"/.test(rd('js/i18n_en2.js')));ok(rd('js/hatch.js').includes("toast('{i:home} A legénység visszaszáll…')"))});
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
t('verzió: VER 7.30, drillup-v256',()=>{ok(/VER='7\.30'/.test(rd('index.html')));ok(rd('sw.js').includes("V='drillup-v256'"))});
};
