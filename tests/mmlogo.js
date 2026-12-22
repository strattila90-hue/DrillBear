'use strict';
/* DrillBear logó és reteszes indítógomb a főmenüben (js/mmlogo.js, data/mmlogo.js) */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),R=__dirname+'/../',rd=f=>fs.readFileSync(R+f,'utf8');
group('Z151) DrillBear logó és reteszes indítógomb');
t('retesz: HOLD_S nyomva tartás alatt nyílik ki, elengedve BACK_S alatt záródik; 0…1 között marad',()=>{const g=boot().sb,L=g.LATCH,D=g.LOGODATA;let p=0,n=0;while(p<1&&n<1e4){p=L.step(p,1/60,true);n++}near(n/60,D.HOLD_S,.03);
 n=0;while(p>0&&n<1e4){p=L.step(p,1/60,false);n++}near(n/60,D.BACK_S,.03);eq(L.step(1,.5,true),1);eq(L.step(0,.5,false),0)});
t('retesz: hibás idő vagy állás (0, negatív, NaN, végtelen, óriási lépés) nem nyitja ki és nem ad NaN-t',()=>{const L=boot().sb.LATCH;for(const dt of[0,-1,NaN,Infinity,60])eq(L.step(.4,dt,true),.4);for(const p of[NaN,Infinity,undefined])eq(L.step(p,0,true),0)});
t('rövid nyomás nem indít; nyomva tartva a játék pontosan egyszer indul; újrarajzoláskor a retesz zárva kezd',()=>{const g=boot().sb,L=g.LATCH,D=g.LOGODATA;let go=0,q=[];const st={setProperty(){}},r={style:st,classList:{add(){}}};
 g.MM2.on=()=>true;g.MM2.go=()=>{go++};L.root=()=>r;L.snd=()=>{};g.requestAnimationFrame=f=>{q.push(f);return 1};let ts=1000;const run=s=>{for(let i=0;i<s*60;i++){const a=q;q=[];for(const f of a)f(ts);ts+=1000/60}};
 L.press();run(D.HOLD_S*.4);ok(L.p>.3&&L.p<.5,'p='+L.p);L.release();run(1);eq(L.p,0);eq(go,0);eq(q.length,0,'nyugalomban nem fut ciklus');
 L.press();run(D.HOLD_S+.1);ok(L.run>0,'kinyílt');eq(go,0);L.release();run(D.RUN_S+.2);eq(go,1);run(1);eq(go,1);eq(L.p,0);
 L.press();run(.3);g.MM2.html();eq(L.p,0);eq(L.held,false)});
t('menü: a gép neve magyarul M.E.D.V.E. 01, más nyelven B.E.A.R. 01 képpel; felirat és reteszfelirat megvan',()=>{const hu=boot(),h=hu.sb.MM2.html(),e=boot({store:{du_lang:'de'}}).sb.MM2.html();
 ok(/aria-label="DrillBear"/.test(h));ok(h.includes('logo/rear-hu.webp')&&h.includes('"assets/medve_hero.jpg"')&&h.includes('Tartsd nyomva'));ok(e.includes('logo/rear-en.webp')&&e.includes('medve_hero_en.jpg'));
 ok(/id="m3go"/.test(h)&&!/m3go[^>]*onclick/.test(h),'nincs azonnali indítás kattintásra');for(const k of['de','sk','cs','uk','ar','zh','ja','hi'])ok(rd('lang/'+k+'.js').includes('"Press and hold":"'),k)});
t('minden kép létezik, offline is elérhető, és a teljes logó kicsi; a szkriptek sorrendje jó',()=>{const sw=rd('sw.js'),h=rd('index.html');let sum=0;
 for(const k of['joint','rear-hu','rear-en','front','cone','pin','heat-rear','heat-front']){const f='assets/logo/'+k+'.webp';ok(sw.includes("'"+f+"'"),f);sum+=fs.statSync(R+f).size}ok(sum<300*1024,'méret: '+sum);ok(sw.includes("'assets/medve_hero_en.jpg'"));
 ok(h.indexOf('data/mmlogo.js')>0&&h.indexOf('data/mmlogo.js')<h.indexOf('js/mmlogo.js')&&h.indexOf('js/mmlogo.js')<h.indexOf('js/mm2.js'));
 ok(/steps\(6\)/.test(rd('ui/screens/mainmenu.css'))&&boot().sb.LOGODATA.FRAMES===6,'kockaszám a stílusban is')});
t('billentyűzet, képernyőolvasó és „kevesebb mozgás”: külön út',()=>{const s=rd('js/mmlogo.js');ok(/'keydown'/.test(s)&&/'keyup'/.test(s)&&/e\.detail===0/.test(s));ok(/RUN_CALM_S/.test(s)&&/if\(!c\)r\.classList\.add\('run'\)/.test(s));ok(/'m3shk'/.test(rd('js/appshell.js')))});
};
