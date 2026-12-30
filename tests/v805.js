'use strict';
/* v8.05 – a gép körbejárása 3D-ben a játékon belül: kártya a Tudás fülön, ablak (ui/screens/walk.js), benne a medve/ mappa csúszkás oldala */
const fs=require('fs'),path=require('path'),vm=require('vm'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const LN=['de','es','sk','cs','uk','ru','ar','zh','ja','hi'],all=(s,re)=>[...s.matchAll(re)].map(m=>m[1]);
const ev=f=>{const w={};w.window=w;vm.createContext(w);vm.runInContext(rd(f),w);return w};
const text=()=>{const c=vm.createContext({});vm.runInContext(rd('medve/js/text.js').replace(/^export /gm,'')+'\n;OUT=TEXT',c);return c.OUT};
// minden fájl, amelyet az ablak betölt: a kártya stílusából és az oldal index.html-jéből indulva
const used=()=>{const S=new Set(),add=(dir,u)=>{const p=path.posix.normalize(path.posix.join(dir,u));if(S.has(p)||!p.startsWith('medve/'))return;S.add(p);
  if(p.endsWith('.html')){const h=rd(p);for(const x of all(h,/(?:src|data-model)="([^"]+)"/g).concat(all(h,/<link[^>]+href="([^":]+)"/g)))add('medve',x)}
  else if(p.endsWith('.css'))for(const x of all(rd(p),/url\(([^)]+)\)/g))add('medve',x);
  else if(p.startsWith('medve/js/')){const s=rd(p);for(const x of all(s,/(?:from|import\()\s*'([^']+)'/g))add('medve/js',x);for(const x of all(s,/'(img\/[^']+)'/g))add('medve',x);if(s.includes('img/pancel${'))for(let i=1;i<=10;i++)add('medve','img/pancel'+i+'.webp')}};
 add('','medve/index.html');for(const x of all(rd('ui/screens/walk.css'),/url\(([^)]+)\)/g))add('ui/screens',x);return[...S].sort()};
module.exports=({group,t,eq,ok,boot})=>{
group('v8.05) Körbejárás 3D-ben a játékban');
t('v8.05 hálózat nélkül: az ablak minden fájlja az előtöltő listán van, és semmi más; a csomagok és az app-kiadás is viszik',()=>{const m=/WALK_PRE=\[([^\]]*)\]/.exec(rd('sw.js'));ok(m,'WALK_PRE');const L=all(m[1],/'([^']+)'/g);eq([...L].sort(),used());eq(new Set(L).size,L.length);
 for(const f of L)ok(fs.existsSync(path.join(ROOT,f)),f);ok(/OPT=\[[^\]]*WALK_PRE\b[^\]]*\]/.test(rd('sw.js')));ok(/WALK_PRE/.test(rd('tools/webfiles.js')));ok(rd('.github/workflows/mobile.yml').includes("'medve/**'"))});
t('v8.05 az oldal minden felirata a játék szótárából jön, angolul az önálló oldallal azonosan, és mind a 10 további nyelven megvan',()=>{const T=text(),en=ev('lang/en.js').I18N_DICT,P=LN.map(k=>[k,ev('lang/'+k+'.js').I18N_PACK]),bad=[];let n=0;
 const see=(hu,e,k)=>{if(typeof hu==='function')return;if(typeof hu!=='string'){for(const q in hu)see(hu[q],e&&e[q],k+q+'.');return}
  if(/^(play|other|otherName|jointC)\.$/.test(k))return;/* a játékban nem látszik, illetve jel áll helyette */n++;if(en[hu]!==e)bad.push(k+' '+en[hu]+' ≠ '+e);if(k!=='name.')for(const [l,p] of P)if(!p[e])bad.push(l+': '+e)};
 for(const k in T.hu)see(T.hu[k],T.en[k],k+'.');ok(n>35,'feliratok '+n);
 const W=rd('ui/screens/walk.js');for(const [h,e] of[['Körbejárás 3D-ben','Walk around in 3D'],['Bezárás','Close'],[T.hu.net,T.en.net],[T.hu.again,T.en.again]]){ok((W+rd('ui/screens/wsparts.js')).includes(h),h);ok(rd('medve/index.html').includes(h)||![T.hu.net,T.hu.again].includes(h),h);eq(en[h],e);for(const [l,p] of P)if(!p[e])bad.push(l+': '+e)}eq(bad.slice(0,12),[]);
 eq(boot({store:{du_lang:'de'}}).sb.T('Körbejárás 3D-ben'),'Rundgang in 3D');eq(boot({store:{du_lang:'ja'}}).sb.T('M.E.D.V.E. 01'),'B.E.A.R. 01')});
t('v8.05 bekötés: kártya a Tudás fülön, egy gombbal; nyitva a játék áll, a Vissza gomb csak az ablakot zárja; a 3D csak nyitáskor töltődik, záráskor felszabadul',()=>{const h=rd('index.html'),sw=rd('sw.js'),s=rd('ui/screens/walk.js'),w=boot().sb;
 for(const f of['ui/screens/walk.js','ui/screens/walk.css'])ok(h.includes('"'+f+'"')&&sw.includes("'"+f+"'"),f);ok(!/WLK\.html/.test(h));ok(!/medve\//.test(h),'az index.html semmit nem tölt a medve/ mappából');ok(!/on\('frame'|requestAnimationFrame|setInterval/.test(s));
 w.BP.sub='g';w.BP.whole();const c=w.BP.html();eq((c.match(/onclick="WLK\.open\(\)"/g)||[]).length,1);ok(!/<iframe/.test(c));w.BP.pick('d');ok(!/WLK\.open/.test(w.BP.html()));eq([w.WLK.on,w.WLK.el],[false,null]);w.WLK.close();
 vm.runInContext('tab=0',w);const a=w.PAU.cover();w.WLK.on=true;eq([!!a,w.PAU.cover()],[false,true]);let n=0;w.WLK.close=()=>{n++;w.WLK.on=false};ok(w.NAT.back());eq([n,w.WLK.on],[1,false]);
 ok(/MEDVE;if\(m\)m\.free\(\)/.test(s)&&/free\(\) \{[^}]*forceContextLoss/.test(rd('medve/js/stage.js')))});
t('v8.05 licencek: a three.js és a meshoptimizer a játék licenclistájában is benne van, ugyanazzal a szöveggel',()=>{const L=rd('licenses.txt'),D=ev('data/about.js').ABOUTDATA.PARTS.map(p=>p.join()),V=rd('medve/vendor/LICENSES.txt').split('\n== ').filter(v=>v.startsWith('vendor/'));eq(V.length,2);
 for(const v of V){const [name,ver]=v.split('\n')[1].split(' '),body=v.slice(v.indexOf('\n\n')).trim();ok(/^(three\.js|meshoptimizer)$/.test(name)&&body.length>900,name);ok(D.some(p=>p.startsWith(name)&&p.endsWith(',MIT')),name);ok(L.includes(name+' '+ver)&&L.includes(body),name+' '+ver);ok(rd('THIRD_PARTY.md').includes(name),name)}});
};
