'use strict';
/* DrillBear logó és indító fúrófej a főmenüben (js/mmlogo.js, js/mmdrill.js, data/) */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),R=__dirname+'/../',rd=f=>fs.readFileSync(R+f,'utf8');
group('Z151) DrillBear logó és indító fúrófej');
const mk=()=>{const g=boot().sb,M=g.MMD;let q=[];const cls=[],st={o:{},setProperty(k,v){st.o[k]=v}},r={style:st,classList:{add:c=>cls.push(c)}};g.MM2.on=()=>true;let go=0;g.MM2.go=()=>{go++};M.root=()=>r;M.snd=()=>{};M.paint=()=>{};M.fx=()=>{};M.shat=()=>{};g.requestAnimationFrame=f=>{q.push(f);return 1};let ts=1e3;
 return{g,M,cls,st,go:()=>go,run(s){for(let i=0;i<s*60;i++){const a=q;q=[];for(const f of a)f(ts);ts+=1e3/60}}}};
t('fúrófej: az indulás görbéje 0-ról a teljes süllyedésig nő, a hő és a forgás emelkedik, a végén áttűnik; hibás idő nem ad NaN-t',()=>{const g=boot().sb,M=g.MMD,D=g.MMDDATA,o=[0,0,0,0];M.pose(0,o);eq(o[0],0);near(o[1],D.IDLE_RPS,1e-9);near(o[2],D.IDLE_HEAT,1e-9);eq(o[3],1);
 let p=-1,h=-1;for(let i=0;i<=100;i++){M.pose(i/100*D.RUN_S,o);ok(o[0]>=p&&o[2]>=h-1e-9&&o[1]<=D.MAX_RPS+1e-9);p=o[0];h=o[2]}near(o[0],1,1e-9);near(o[2],1,1e-9);near(o[3],0,1e-9);for(const v of[NaN,-5,Infinity,1e9,undefined])for(const z of M.pose(v,o))ok(Number.isFinite(z),'t='+v)});
t('fúrófej: a gombok belső éle a kúp vonalát követi, sor és fej nem fedi egymást; a sorok fentről lefelé törnek, mind az indulás vége előtt',()=>{const g=boot().sb,M=g.MMD,D=g.MMDDATA;eq(M.half(1e9),0);ok(M.half(NaN)>=0);for(const[y,h]of D.ROWS){for(const v of[y,y+h])ok(M.half(v)<D.W/2-20,'marad hely a feliratnak');ok(y+h<=D.H)}
 for(let i=1;i<D.ROWS.length;i++)ok(D.ROWS[i][0]>=D.ROWS[i-1][0]+D.ROWS[i-1][1],'sorok nem érnek össze');for(let i=0;i<D.ROWS.length;i++)ok(M.hitAt(i)>0&&M.hitAt(i)<.95,'törés '+i)});
t('egy koppintás elindítja, a játék pontosan egyszer indul RUN_S múlva; második koppintás átugorja; indulás után visszajátszás jár',()=>{const m=mk(),D=m.g.MMDDATA;m.M.start();m.run(D.RUN_S*.6);eq(m.go(),0);ok(m.cls.includes('run'));m.run(D.RUN_S);eq(m.go(),1);eq(m.M.mode,0);ok(m.M.back,'visszatéréskor lejátszódik');m.run(1);eq(m.go(),1);
 const n=mk();n.M.start();n.run(.3);n.M.start();eq(n.go(),1);n.run(3);eq(n.go(),1)});
t('„kevesebb mozgás”: nincs felpörgés, rövid áttűnés után indul; nyugalomban a fej ritkán rajzolódik',()=>{const m=mk(),D=m.g.MMDDATA;m.M.calm=()=>true;m.M.start();ok(!m.cls.includes('run'));m.run(D.CALM_S+.1);eq(m.go(),1);
 const n=mk();let c=0;n.M.paint=()=>{c++};n.M.wake();n.run(2);ok(c>=D.IDLE_FPS&&c<=D.IDLE_FPS*2+12,'rajz 2 mp alatt: '+c)});
t('menü: a mélység-panel és a radar kikerült, a profil a kerek ikonról nyílik; hat gomb a fúrófej két oldalán, minden művelet megvan',()=>{const h=boot().sb.MM2.html();ok(!/m3rad|m3dp|m3seg|m3lt|m3hero/.test(h));ok(/m3pr pr" onclick="MM2\.open\('prof'\)"/.test(h));eq((h.match(/m3b pr [lr] r[012]/g)||[]).length,6);for(const a of["MM2.open('new')","MM2.open('sav')","MM2.open('mis')","showMM('set')","upd()","MM2.open('about')","MMD.start()"])ok(h.includes('onclick="'+a+'"'),a);
 for(const f of['data/mmdrill.js','render/mmdrill.js','render/mmrider.js','js/mmdrill.js'])ok(rd('index.html').includes('"'+f+'"')&&rd('sw.js').includes("'"+f+"'"),f)});
t('bányász a rúdon: a póz minden időben véges és korlátos (0, NaN, vég); koppintásra integet és a játék nem indul; induláskor kapaszkodik, „kevesebb mozgás” mellett mozdulatlan; a koponyája fölött is belefér a fenntartott helybe',()=>{const g=boot().sb,R=g.MMRD,D=g.MMDDATA,V=D.RIDER,o=new Float32Array(8);
 for(const T of[0,.1,3.6,1e4,NaN,Infinity,-3])for(const h of[0,.5,1,NaN,9])for(const w of[0,.8,1e9,NaN])for(const c of[false,true])for(const z of R.pose(T,h,w,c,o))ok(Number.isFinite(z)&&Math.abs(z)<=1.0001,T+'/'+h+'/'+w);
 const a=[...R.pose(1,0,0,true,new Float32Array(8))],b=[...R.pose(77,0,0,true,new Float32Array(8))];eq(a.join(),b.join(),'mozdulatlan');ok(R.pose(1,1,0,false,o)[4]===1&&o[5]===0);ok(V.HEAD>=D.SHAFT+20.5,'a sisak nem ér a táblába');
 const m=mk();m.M.wave();m.M.wake();ok(m.M.wv>0);m.run(1);eq(m.go(),0);eq(m.M.mode,0);m.run(1.5);eq(m.M.wv,0);m.M.start();m.run(.5);eq(m.M.hold,1);m.M.wave();eq(m.M.wv,0,'indulás közben nem integet');const h=boot().sb.MM2.html();ok(/id="m3rd"[^>]*onclick="MMD\.wave\(\)"/.test(h))});
t('menü: a gép neve magyarul M.E.D.V.E. 01, más nyelven B.E.A.R. 01 képpel; felirat megvan',()=>{const hu=boot(),h=hu.sb.MM2.html(),e=boot({store:{du_lang:'de'}}).sb.MM2.html();
 ok(/aria-label="DrillBear™"/.test(h));ok(h.includes('logo/rear-hu.webp'));ok(e.includes('logo/rear-en.webp'));});
t('minden kép létezik, offline is elérhető, és a teljes logó kicsi; a szkriptek sorrendje jó',()=>{const sw=rd('sw.js'),h=rd('index.html');let sum=0;
 for(const k of['joint','rear-hu','rear-en','front','cone','pin','heat-rear','heat-front']){const f='assets/logo/'+k+'.webp';ok(sw.includes("'"+f+"'"),f);sum+=fs.statSync(R+f).size}ok(sum<300*1024,'méret: '+sum);ok(!sw.includes('medve_hero'),'a nagy kép csak a poszterekhez kell, a játék nem tölti le');
 ok(h.indexOf('data/mmlogo.js')>0&&h.indexOf('data/mmlogo.js')<h.indexOf('js/mmlogo.js')&&h.indexOf('js/mmlogo.js')<h.indexOf('js/mm2.js'));
 ok(/steps\(6\)/.test(rd('ui/screens/mainmenu.css'))&&boot().sb.LOGODATA.FRAMES===6,'kockaszám a stílusban is')});
t('alkalmazásikon és MS-vízjel: minden méret megvan és jó méretű; a vízjel a főmenüben és a megosztott képeken',()=>{const sz=f=>{const b=fs.readFileSync(R+f);return b.readUInt32BE(16)+'x'+b.readUInt32BE(20)},A='mobile/android/app/src/main/res/';
 for(const [f,n] of[['icon-180.png',180],['icon-192.png',192],['icon-512.png',512],['icon-maskable-192.png',192],['icon-maskable-512.png',512],['mobile/ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png',1024]])eq(sz(f),n+'x'+n,f);
 for(const [d,k] of[['mdpi',1],['hdpi',1.5],['xhdpi',2],['xxhdpi',3],['xxxhdpi',4]]){eq(sz(A+'mipmap-'+d+'/ic_launcher.png'),48*k+'x'+48*k);for(const l of['background','foreground'])eq(sz(A+'mipmap-'+d+'/ic_launcher_'+l+'.png'),108*k+'x'+108*k)}
 for(const f of['ic_launcher','ic_launcher_round'])ok(!/inset/.test(rd(A+'mipmap-anydpi-v26/'+f+'.xml')),'a rétegek teljes 108 dp-t töltenek');
 ok(rd('sw.js').includes("'assets/logo/mark.svg'"));ok(/class="m3wm">[^<]*MedveApp Studio™/.test(boot().sb.MM2.html()));ok(/\.m3wm::before\{[^}]*mark\.svg/.test(rd('ui/screens/mainmenu.css'))&&/\.wmk::before\{[^}]*mark\.svg/.test(rd('ui/screens/topbar.css')));ok(/html\+WM\(w,h\)/.test(rd('tools/promo.js')))});
};
