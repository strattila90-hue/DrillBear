/* Körbejárható gép: a /medve/ oldal, amelyre a Facebook-bejegyzés visz. A játéktól független: saját betűi, képei, 3D modellje és magyar–angol szövege van.
   A játék sw.js-e a megnyitott oldalt is eltárolja: a medve/ mappa módosításakor is emeld a V-t, különben a visszatérő játékos a régit látja. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),D=path.join(__dirname,'..','medve'),rd=f=>fs.readFileSync(path.join(D,f),'utf8'),size=f=>fs.statSync(path.join(D,f)).size;
const all=(s,re)=>[...s.matchAll(re)].map(m=>m[1]),SITE='https://drillbear.vercel.app/medve/';
const glb=()=>{const b=fs.readFileSync(path.join(D,'model/medve.web.glb'));return{b,J:JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))}};
// a modulokból csak a tiszta rész kell: import nélkül, sima szkriptként
const load=(f,names)=>{const c=vm.createContext({Math,Array,Matrix4:function(){},Vector3:function(){}});vm.runInContext(rd(f).replace(/^import .*$/gm,'').replace(/^export /gm,'')+'\n;OUT={'+names+'}',c);return c.OUT};
module.exports=({group,t,eq,near,ok,boot})=>{
group('v8.04) Körbejárható gép: a /medve/ oldal');
t('minden hivatkozott fájl megvan, és az oldal kizárólag a saját mappájából tölt',()=>{const bad=[],see=(dir,u,from)=>{const p=path.posix.normalize(path.posix.join(dir,u.split(/[?#]/)[0]));if(/^(https?:)?\/\//.test(u)||p.startsWith('..')||!fs.existsSync(path.join(D,p)))bad.push(from+' → '+u)};
 for(const u of all(rd('index.html'),/(?:src|data-model)="([^"]+)"/g).concat(all(rd('index.html'),/<link[^>]+href="([^"]+)"/g).filter(u=>!u.startsWith('https://drillbear.vercel.app/'))))see('',u,'index.html');
 for(const u of all(rd('medve.css'),/url\(([^)]+)\)/g))see('',u,'medve.css');for(const f of fs.readdirSync(path.join(D,'js')))for(const u of all(rd('js/'+f),/(?:from|import\()\s*'([^']+)'/g))see('js',u,'js/'+f);
 for(const u of all(rd('js/app.js'),/'(img\/[^']+)'/g))see('',u,'js/app.js');eq(bad,[])});
t('a linkre készülő nagy kép magyarul és angolul is létezik, 1200 × 630-as',()=>{for(const f of['index.html','en.html']){const u=(/property="og:image" content="([^"]+)"/.exec(rd(f))||[])[1]||'';ok(u.startsWith(SITE),f+': '+u);const b=fs.readFileSync(path.join(D,u.slice(SITE.length)));
 let i=2;while(i<b.length&&!(b[i+1]>=0xC0&&b[i+1]<=0xC2))i+=2+b.readUInt16BE(i+2);eq([b.readUInt16BE(i+7),b.readUInt16BE(i+5)],[1200,630],u)}});
t('a betöltés százaléka a fájlok valódi méretéből számol; a modell ép glTF 2.0',()=>{const m=/data-model="([^"]+)" data-size="(\d+)"/.exec(rd('index.html'));eq(+m[2],size(m[1]));
 const L=[...rd('js/app.js').matchAll(/\['(img\/[^']+)', (\d+)\]/g)];ok(L.length>=3);for(const q of L)eq(+q[2],size(q[1]),q[1]);
 const {b,J}=glb();eq([b.toString('latin1',0,4),b.readUInt32LE(4),b.readUInt32LE(8)],['glTF',2,b.length]);for(const x of['plate_hu','plate_en'])ok(J.images.some(i=>i.name===x),x)});
t('magyar és angol szöveg: ugyanazok a kulcsok, üres szöveg nélkül',()=>{const T=load('js/text.js','T:TEXT').T,keys=(o,p='')=>Object.keys(o).flatMap(k=>{const v=o[k];if(typeof v==='string')ok(v.trim(),p+k);return v&&typeof v==='object'?keys(v,p+k+'.'):[p+k+':'+typeof v]});eq(keys(T.en),keys(T.hu));ok(keys(T.hu).length>40)});
t('a csúszkák a modell létező részeit mozgatják; a futómű számai végig végesek, és a test legfeljebb süllyed',()=>{const {J}=glb(),N=new Set(J.nodes.map(n=>n.name)),s=rd('js/pose.js');for(const n of new Set(all(s,/set\('(\w+)', /g)))ok(N.has(n),n);
 const K=J.scenes[0].extras.kin,kin=load('js/pose.js','kin').kin;let last=Infinity;for(let q=0;q<=1.0001;q+=.05){const k=kin(K,q);for(const x in k)ok(Number.isFinite(k[x]),x+' '+q);ok(k.hull<=last+1e-9,'süllyed '+q);last=k.hull}ok(kin(K,0).axle-kin(K,1).axle>1.6,'1,6 m emelés, utána még behúzódik a testbe')});
group('v8.16) A gép belseje 3D-ben: a kőzet útja');
const flow=()=>load('js/flow.js','ROCK,HEAD,FUEL,HOLD,advance,mined,loosen,speed,mass,energy,WAY,TURN,pile,CAP,END,LAST,trip,place');
t('v8.16 térfogatáram: 0 fordulatnál minden áll, 60-nál π·R²·v, lazulva 1,3-szoros; hibás bemenetnél is véges, a lazulás 1,15 és 1,40 között marad',()=>{const F=flow(),q=r=>F.loosen(F.mined(F.advance(r)));
 eq([q(0),F.speed(q(0),.2),F.mass(0),F.energy(0)],[0,0,0,0]);near(F.advance(60),.04,1e-9);near(F.mined(.04),Math.PI*2.2*2.2*.04,1e-9);near(q(60),.608212*1.3,1e-4);ok(q(120)>q(60)&&q(1e9)===q(120),'felső határ');
 near(F.loosen(1,9),1.40,1e-9);near(F.loosen(1,0),1.15,1e-9);near(F.mass(1.3),2700,1e-6);for(const v of[NaN,undefined,Infinity,-Infinity,-5])for(const x of[F.advance(v),F.mined(v),F.loosen(v),F.loosen(1,v),F.speed(v,.2),F.speed(1,v||0),F.mass(v),F.energy(v)])ok(Number.isFinite(x)&&x>=0,String(v))});
t('v8.16 anyagmegmaradás: ami bement a fejnél, az a raktárban, az úton vagy hátul kint van; a raktár sosem telik túl, és 10–20 tonna fér bele',()=>{const F=flow(),W=F.WAY,o={};ok(F.mass(F.CAP)>1e4&&F.mass(F.CAP)<2e4,'tonna '+F.mass(F.CAP)/1e3);ok(F.CAP<3.2*2.2*1.95);
 const N=4000,de=F.LAST/N;for(const D of[0,1,W[0].w,5,F.CAP,F.CAP+2,F.LAST,F.END-.5,F.END]){let way=0,out=0;for(let i=0;i<N;i++){const e=(i+.5)*de;if(e>D)break;if(F.place(e,D,{}))way+=de;else if(e>=F.CAP)out+=de}
  const h=F.trip(D,o).hold;near(h+way+out,Math.min(D,F.LAST),.02,'D='+D);ok(h<=F.CAP)}
 let last=2;for(let D=0;D<=F.END;D+=.25){const f=F.trip(D,o).fuel;ok(f<=last&&f>.2&&f<=1,'üzemanyag '+f);last=f}eq([F.trip(0,o).stage,F.trip(F.CAP+W[0].w,o).stage,F.trip(F.END,o).stage,F.trip(NaN,o).hold],['fill','full','home',0])});
t('v8.16 az út folytonos: a szemcse sehol nem ugrik, a két út a darálónál válik szét, és a hibás szám kimarad',()=>{const F=flow();for(const e of[0,F.CAP-.001,F.CAP,F.LAST-.001]){let p=null,n=0,s=new Set();for(let a=0;a<4;a+=.002){const o={};if(!F.place(e,e+a,o))break;n++;s.add(o.name);for(const k of['x','y','z','r','u'])ok(Number.isFinite(o[k]),k);if(p)ok(Math.hypot(o.x-p.x,o.y-p.y,o.z-p.z)<.35,o.name+' '+a);p=o}ok(n>1000);eq([s.has('lift'),s.has('screw')],e<F.CAP?[true,false]:[false,true])}
 for(const D of[NaN,-1,undefined])eq(F.place(0,D,{}),false);eq(F.place(F.LAST,F.END,{}),false)});
t('v8.16 a halom: alulról, kúposan telik, a térfogata a cellák összege, az árboc aknája üres, és semmi nem áll a tartályon kívül',()=>{const F=flow(),H=F.HOLD;for(const d of[.1,.15,.2]){const p=F.pile(d);near(p.n*p.vol,F.CAP,.35);let l=-9;for(let i=0;i<p.n;i++){const[x,y,z,t]=p.at.slice(i*4,i*4+4);ok(t>=l,'sorrend');l=t;ok(x>H.x0&&x<H.x1&&Math.abs(y)<H.y&&z>H.z0&&z<H.z1);ok(!(x>H.mast[0]+1e-3&&x<H.mast[1]-1e-3&&Math.abs(y)<H.mast[2]-1e-3),'akna')}}});
t('v8.16 kapcsolók: páncél, ajtó, belső nézet – mindhárom gomb jelzi az állását, alaphelyzetben kikapcsolva; a belső nézet és a nyitott burkolat sosem látszik egyszerre',()=>{const h=rd('index.html'),a=rd('js/app.js'),s=rd('js/stage.js');
 for(const id of['arm','door','xr'])ok(h.includes('<button id="'+id+'" type="button" aria-pressed="false">'),id);ok(/START = \{[^}]*arm: 0, door: 0, xr: 0 \}/.test(a));ok(a.includes("setAttribute('aria-pressed', !!w[id])"));
 ok(a.includes('w.arm = w.door = 0; w.s = 1;')&&a.includes('else if (on && w.xr) { w.xr = 0;'),'a két mód kizárja egymást');ok(s.includes("turn('arm', now.xr > 0 ? 0 : want.arm")&&s.includes("turn('door', now.xr > 0 ? 0 : want.door")&&s.includes('want.xr && !now.arm && !now.door ? 1 : 0'),'előbb mindent visszacsuk')});
t('v8.16 minden koppintható résznek van neve és leírása; a megbontott és a tömören maradó részek megvannak a modellben',()=>{const T=load('js/text.js','T:TEXT').T,i=rd('js/inside.js'),P=/const PICK = \[([\s\S]*?)\n\];/.exec(i)[1],K=[...new Set(all(P,/\['(\w+)', /g))],{J}=glb(),N=new Set(J.nodes.map(n=>n.name));
 ok(K.length>=12,'rész: '+K);for(const k of K.concat('arm','door','inner','full','home'))for(const l of['hu','en'])ok(T[l].parts[k]&&T[l].parts[k].length===2,l+' '+k);
 for(const n of['rear','front','hull','drill','shred0','shred3','augL','augR','engine','chim'])ok(N.has(n),n)});
t('v8.16 a képkockánkénti lépés nem foglal memóriát: a szemcsék és a szintjelzők kész tömbökbe írnak',()=>{const i=rd('js/inside.js'),cut=(a,b)=>{const x=i.indexOf(a);ok(x>0,a);return i.slice(x,i.indexOf(b,x))};
 const B=[['function grains(yaw) {','\n  }'],['const raise = ',';\n'],['function level() {','\n  }'],['function flow(dt, q) {','\n  }'],['function spin(ph) {','\n  }']].map(([a,b])=>cut(a,b));
 for(const b of B)ok(!/\bnew |\.\.\.|\.map\(|\.slice\(|\bof \[|= [[{]/.test(b),b.slice(0,60));ok(/for \(let i = 0; i < n; i\+\+\)/.test(B[0]))});
};
