'use strict';
/* v6.15 C: Tudás fül – kattintható napló, olvasókártya, SVG statisztika (Z67). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),vm=require('vm'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z67) v6.15 C: Tudás fül – olvasókártya és statisztika');
// sok felfedezés minden fajtából (vágójelenet nélkül: közvetlenül a mentésbe)
const full=()=>{const g=boot(),sb=g.sb,S=g.T.S;S.max=3.25e6;S.gm={ms:{}};for(const m of sb.GM.MILES)if(m.d<=S.max)S.gm.ms[m.id]=1;
 const an=sb.ANOM.got();an.bio={t:1.7e12,d:4200,rw:1};an.rw={t:1.7e12,d:520e3,rw:1};
 S.cav={hell:1};for(const c of sb.CAV.near(-600,600,100,5000).slice(0,4))S.cav[c.id]=1;S.rel={};for(const r of sb.REL.list.slice(0,3))S.rel[r.id]=1.7e12;
 S.sty=sb.STO.DB.slice(0,8).map(e=>e.id);return{g,sb,S}};

t('minden bejegyzésnek egyedi kulcsa és ismert fajtája van; LOGB.get visszaadja; a barlang mélysége a determinisztikus helyből jön',()=>{const {sb,S}=full(),E=sb.LOGB.entries(),K=sb.KNOW;
 ok(E.length>15,'bejegyzések: '+E.length);eq(new Set(E.map(e=>e.k)).size,E.length,'egyedi kulcsok');for(const e of E){ok(K.ORDER.includes(e.kind),e.k+' fajta');ok(sb.LOGB.get(e.k)===null||sb.LOGB.get(e.k).k===e.k)}
 for(const id in S.cav){if(id==='hell'){eq(sb.LOGB.caveD(id),6660);continue}const p=id.split('_'),c=sb.CAV.cell(+p[1],+p[2]).find(q=>q.id===id);ok(c,'hely');eq(sb.LOGB.caveD(id),Math.round(c.d))}
 for(const bad of['x','cry_a_b_0','cry_1',null,'cry_999_0_9'])eq(sb.LOGB.caveD(bad),null,'hibás azonosító: '+bad);eq(sb.LOGB.get('nincs:ilyen'),null)});

t('statisztika: fajtánként megtalált ≤ összes; a barlangok típusonként számítanak; üres mentésnél minden 0',()=>{const {sb}=full(),st=sb.KNC.stats(),K=sb.KNOW;
 for(const k of K.ORDER){ok(st[k][1]>0,k+' összes');ok(st[k][0]>=0&&st[k][0]<=st[k][1],k+': '+st[k])}
 eq(st.zone[1],sb.GM.MILES.length);eq(st.relic,[3,sb.REL.list.length]);eq(st.cave[1],Object.keys(sb.CAV.T).length);
 const E=sb.LOGB.entries(),types=new Set(E.filter(e=>e.kind==='cave').map(e=>e.k==='cv:hell'?'hell':e.k.slice(3).split('_')[0]));eq(st.cave[0],types.size);
 const g2=boot(),s2=g2.sb.KNC.stats([]);for(const k of K.ORDER)eq(s2[k][0],0)});

t('a napló bejegyzései gombok (data-k), a fejlécben 5 gyűrű és a Föld-metszet pöttyei; nincs NaN az SVG-ben',()=>{const {sb}=full(),h=sb.LOGB.html(),E=sb.LOGB.entries();
 eq((h.match(/<button type="button" class="(?:du-tile )?lgE /g)||[]).length,Math.min(E.length,sb.LOGB.max));ok(/class="knH"/.test(h)&&/class="knE"/.test(h));eq((h.match(/class="knR"/g)||[]).length,5);
 const dots=(h.match(/stroke="#0b0806"/g)||[]).length;eq(dots,E.filter(e=>e.d!=null).length,'pötty minden ismert mélységű felfedezésnek');ok(!/NaN|Infinity|undefined/.test(h),'nincs NaN');
 // a szűrők tovább működnek
 sb.LOGB.f='relic';const hr=sb.LOGB.html();eq((hr.match(/class="(?:du-tile )?lgE /g)||[]).length,3);sb.LOGB.f='all'});

t('olvasókártya: cím, fajta, mélység + réteg, dátum, teljes szöveg, geológiai háttér; ismeretlen mélységnél is ép; a szöveg escape-elve',()=>{const {sb}=full(),E=sb.LOGB.entries();
 for(const e of E){const c=sb.KNC.card(e);ok(c.includes('kncX'),e.k);ok(!/NaN|undefined/.test(c),e.k+': nincs NaN')}
 const bio=sb.LOGB.get('an:bio'),c=sb.KNC.card(bio);ok(c.includes('Mélységi bioszféra')&&c.includes('Tudományos')&&c.includes('mélyen')&&c.includes('Geológiai háttér')&&c.includes('Felfedezve'));
 const rl=E.find(e=>e.kind==='relic'),cr=sb.KNC.card(rl);ok(cr.includes('Ismeretlen mélység')&&!cr.includes('Geológiai háttér'),'relikvia: nincs mélység');
 const x=sb.KNC.card({k:'t:1',kind:'sci',ic:'<i>',t:'<script>x</script>',sub:'a&b',d:NaN,x:'"q"'});ok(!/<script>|<i>/.test(x)&&x.includes('&lt;script&gt;')&&x.includes('a&amp;b'),'escape');ok(x.includes('Ismeretlen mélység'));
 ok(sb.KNC.card({k:'t:2',kind:'zzz',ic:'?',t:'T',d:6371e3}).includes('T'),'ismeretlen fajta: alapszín')});

t('görgetésvédelem: billentyűzet nyit; elmozdult ujj, érintés alatti vagy közvetlenül előtte lévő görgetés nem nyit; nyugodt koppintás nyit',()=>{const {sb}=full(),K=sb.KNC,P=sb.KNOW.SCROLL_PX,M=sb.KNOW.SCROLL_MS;
 K.scT=-1e9;K.dn={x:100,y:200,t:1000};ok(K.tap({detail:0},1100),'billentyűzet');ok(K.tap({detail:1,clientX:103,clientY:204},1100),'koppintás');
 ok(!K.tap({detail:1,clientX:100,clientY:200+P+1},1100),'elmozdult ujj');K.scT=1050;ok(!K.tap({detail:1,clientX:100,clientY:200},1100),'görgetés az érintés alatt');
 K.scT=1000-M/2;ok(!K.tap({detail:1,clientX:100,clientY:200},1100),'lendületes görgetés megállítása');K.scT=1000-M-5;ok(K.tap({detail:1,clientX:100,clientY:200},1100),'régebbi görgetés nem zavar');
 K.dn=null;K.scT=-1e9;ok(K.tap({detail:1,clientX:5,clientY:5},10),'pointerdown nélkül');ok(K.tap(null,0))});

t('bezárás: ✕, Esc és a háttérre koppintás (ha ott is kezdődött) – a kódban; kontrasztos fajtaszínek (≥ 4,5:1 a sötét háttéren)',()=>{const s=rd('js/kncard.js')+rd('ui/screens/knowledge.css'),{sb}=full(),K=sb.KNOW;
 ok(/ev\.target===el\)\{if\(KNC\.bdn!==false\)KNC\.close\(\)/.test(s),'háttér');ok(/closest\('\.kncX'\)\)KNC\.close\(\)/.test(s),'✕');ok(/ev\.key==='Escape'/.test(s),'Esc');ok(/\.kncX\{[^}]*width:44px;height:44px/.test(s),'44 px-es ✕');
 ok(!/@keyframes/.test(s),'nincs pulzáló animáció');ok(/prefers-reduced-motion/.test(s));
 const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*c[0]+.7152*c[1]+.0722*c[2]},bg=L('#1d1611');
 for(const k of K.ORDER){const cr=(L(K.KINDS[k].c)+.05)/(bg+.05);ok(cr>=4.5,k+' kontraszt '+cr.toFixed(2))}
 ok(Object.isFrozen(K)&&Object.isFrozen(K.KINDS.zone))});

t('angol szótár: a kártya és a fajták minden szövege megvan; az új fájlok az index.html és az sw.js listáján',()=>{const {sb}=full(),D=sb.I18N_DICT,miss=[];
 for(const v of Object.values(sb.KNC.TX))if(!D[v]&&!['mélyen'].includes(v))miss.push(v);for(const k of sb.KNOW.ORDER){const n=sb.KNOW.KINDS[k].n;if(!D[n])miss.push(n)}eq(miss,[]);ok(D['mélyen']);
 const h=rd('index.html'),w=rd('sw.js');for(const f of['data/knowledge.js','js/kncard.js']){ok(h.includes('<script src="'+f+'">'),f);ok(w.includes("'"+f+"'"),'sw: '+f)}
 ok(h.indexOf('js/deepanom.js')<h.indexOf('js/kncard.js'),'a kártya a napló után töltődik')});
};
