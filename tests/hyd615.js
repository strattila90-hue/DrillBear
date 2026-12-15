'use strict';
/* v6.15 B: a felállító darujának terepre helyezése, a talpkeret dőlése, a HILL.tilt foglalásmentessége és a kútoszlop rétege (Z65). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z65) v6.15 B: daru a terepen, kútoszlop a gép mögött');
// nézet: K képpont/m, a bázis talajvonala Ys-nél, a kép közepén rx világ-x
const view=(sb,rx,o={})=>({x:null,w:o.w||400,h:o.h||800,cx:200,Ys:o.Ys!=null?o.Ys:500,rx,ry:0,K:o.K!=null?o.K:12});
const D=sb=>sb.THEMEDATA.HYDC;
// a szekvencia állapota, ahogy a HYD.start létrehozza
const seq=()=>({cw:NaN,cth:0,cfl:false});

t('HYD.gy: a terep képernyő-magassága ugyanaz a képlet, mint a talaj rajza; sík bázison Ys; NaN-ra Ys',()=>{const sb=boot().sb,H=sb.HYD,HL=sb.HILL;
 HL.e0=0;const V=view(sb,0);near(H.gy(V,200),500,1e-9,'bázis közepe');near(H.gy(V,0),500,1e-9);
 eq(H.gy(V,NaN),500,'NaN képernyő-x');
 HL.e0=HL.E(600);const V2=view(sb,600);for(const px of[0,77,200,333,400]){const m=600+(px-200)/12;near(H.gy(V2,px),500-(HL.E(m)-HL.e0)*12,1e-6,'hegyen px='+px)}
 ok(Math.abs(H.gy(V2,0)-H.gy(V2,400))>20,'hegyen a két szél magassága eltér')});

t('talpkeret dőlése: sík talajon 0, lejtőn követi, korlátozott; 0 hossz, NaN → 0; a pontátváltás oda-vissza pontos',()=>{const H=boot().sb.HYD;
 eq(H.frameRot(100,100,80,.6),0,'sík');near(H.frameRot(100,120,80,.6),Math.atan(20/80),1e-12,'lejtő jobbra');near(H.frameRot(100,120,-80,.6),-Math.atan(20/80),1e-12,'lejtő balra');
 eq(H.frameRot(0,500,10,.6),.6,'meredek: korlát');eq(H.frameRot(0,-500,10,.6),-.6);eq(H.frameRot(1,2,0,.6),0,'0 hossz');eq(H.frameRot(NaN,2,5,.6),0,'NaN');
 const out=[0,0];H.loc([130,80],100,200,0,out);eq(out,[130,80],'0 szög: változatlan');
 // a keret elforgatott rendszeréből vissza a képernyőre: R(fr)·(loc−P)+P = p
 const fr=.37,p=[143.5,71.25];H.loc(p,100,200,fr,out);const c=Math.cos(fr),s=Math.sin(fr),dx=out[0]-100,dy=out[1]-200;near(100+dx*c-dy*s,p[0],1e-9);near(200+dx*s+dy*c,p[1],1e-9)});

t('a daru a terepre áll: síkon a talajvonalon, hegyen a betonalap a lejtő alsó pontjáig ér (sehol nem lebeg)',()=>{const sb=boot().sb,H=sb.HYD,HL=sb.HILL,d=D(sb);
 HL.e0=0;let C=H.crane(view(sb,30),[200,483],12,1,d,seq(),NaN);ok(C.ok,'síkon elfér');near(C.gt,500,1e-9,'síkon a talajvonalon');near(C.gb,500,1e-9);
 let hills=0;for(let X=380;X<=900;X+=7){HL.e0=HL.E(X);for(const dir of[1,-1]){const V=view(sb,X),o=[200,500-1.4*12],C2=H.crane(V,o,12,dir,d,seq(),NaN);if(!C2.ok)continue;hills++;
   const cx=C2.cxs,bw=12*d.BASE_W,g=[H.gy(V,cx-bw),H.gy(V,cx),H.gy(V,cx+bw)];
   near(C2.gt,Math.min(...g),.05*12,'X='+X+': az alap teteje a legmagasabb talajponton');near(C2.gb,Math.max(...g),.05*12,'X='+X+': az alap a legalsó talajpontig ér');
   const wm=V.rx+(cx-V.cx)/V.K;ok(Math.abs(Math.atan(HL.g(wm)))*180/Math.PI<=d.SLOPE_MAX+1e-9,'X='+X+': csak enyhe lejtőn')}}
 ok(hills>10,'hegyen is van elhelyezhető daru: '+hills)});

t('meredek lejtőn nincs daru; a gémcsúcs sosem lóg ki a kép tetején (szükség esetén lapos tetejű), ha így sem fér el: nem jelenik meg',()=>{const sb=boot().sb,H=sb.HYD,HL=sb.HILL,d=D(sb);
 HL.e0=HL.E(620);let C=H.crane(view(sb,620),[200,483],12,-1,d,seq(),NaN);ok(!C.ok,'28°-os lejtőn nincs daru');eq(C.why,1);
 HL.e0=0;
 for(const Ys of[600,420,300,265,240,200,120]){const C2=H.crane(view(sb,30,{Ys}),[200,Ys-1.4*12],12,1,d,seq(),NaN);if(!C2.ok)continue;
  const apex=C2.gt-C2.th-12*(C2.flat?d.APEX_FLAT:d.APEX);ok(apex>=d.TOP_PX-1e-9,'Ys='+Ys+': a csúcs a kép tetején belül ('+apex.toFixed(1)+' px)');
  // a kötél a függőleges gép fülét is eléri: a futómacska a csigatest fölött
  ok(C2.gt-C2.th<=Ys-1.4*12-12*(d.LUG_UP+d.HOOK+d.ROPE_MIN)+1e-9,'Ys='+Ys+': a gém a legmagasabb fül fölött')}
 // a HYD.CR újrahasznosított objektum: az értékeket ki kell másolni
 const snap=Ys=>{const C3=H.crane(view(sb,30,{Ys}),[200,Ys-17],12,1,d,seq(),NaN);return{ok:C3.ok,flat:C3.flat}},big=snap(600),tight=snap(235),none=snap(120);
 ok(big.ok&&!big.flat,'bő helyen csúcsos gém');ok(tight.ok&&tight.flat,'szűkebb helyen lapos tetejű');ok(!none.ok,'túl kevés hely: nincs daru')});

t('a szekvencia alatt a daru helye és magassága rögzül (nem csúszik a csuklóval), 0/NaN bemenetre nem rajzol',()=>{const sb=boot().sb,H=sb.HYD,HL=sb.HILL,d=D(sb);HL.e0=0;
 const q=seq(),V=view(sb,30),C=H.crane(V,[200,483],12,1,d,q,NaN);ok(C.ok&&Number.isFinite(q.cw)&&q.cth>0,'rögzítve');const cx=C.cxs,th=C.th;
 const V2=view(sb,31),C2=H.crane(V2,[260,483],12,1,d,q,400);ok(C2.ok);near(C2.cxs,cx-12,1e-9,'a kamera 1 m-t ment: a daru a világban a helyén');eq(C2.th,th,'a magasság nem változik');
 for(const bad of[[NaN,1],[1,Infinity],null]){const Cb=H.crane(V,bad,12,1,d,seq(),NaN);ok(!Cb.ok,'hibás csuklópont')}
 ok(!H.crane(V,[200,483],0,1,d,seq(),NaN).ok,'0 lépték');ok(!H.crane(view(sb,30,{K:0}),[200,483],12,1,d,seq(),NaN).ok,'0 nézet-lépték')});

t('HILL.tilt foglalásmentes: ugyanazt az objektumot adja, nem hoz létre closure-t, és az eredmény változatlan',()=>{const HL=boot().sb.HILL;HL.e0=HL.E(600);HL.rot=0;
 const a=HL.tilt(.05,600,1,0,0),r1=a.rot,d1=a.dy,b=HL.tilt(.05,600,1,0,0);ok(a===b,'újrahasznosított eredmény');ok(Number.isFinite(r1)&&Number.isFinite(d1));
 const s=rd('js/hill.js'),i=s.indexOf(' tilt(dt,'),j=s.indexOf('\n _tr:',i),body=s.slice(i,j);ok(i>0&&j>i,'tilt törzse');
 ok(!/=>/.test(body),'nincs closure a tilt-ben');ok(!/return\s*\{/.test(body),'nincs új eredmény-objektum');ok(!/\[\s*[^\]\s]/.test(body.replace(/\w\[/g,'')),'nincs tömb-literál')});

t('kútoszlop a hátsó rétegen (a gép mögött), elöl csak a tankolótömlő; a színátmenet egyszer készül',()=>{const sb=boot().sb,FV=sb.FV,S=sb.S||boot().T.S;
 const src=rd('js/fuelvis.js');ok(/on\('world\.back',V=>\{try\{FV\.back\(V\)/.test(src),'world.back');ok(/on\('world\.front',V=>\{try\{FV\.draw\(V\)/.test(src),'world.front');
 let grads=0,ops=0;const ctx=new Proxy({},{get(o,k){if(k in o)return o[k];return(...a)=>{if(k==='createLinearGradient'){grads++;return{addColorStop(){}}}ops++}},set(o,k,v){o[k]=v;return true}});
 const V={x:ctx,w:400,h:800,Ys:400,SX:m=>200+m*10,ts:1000};FV.t=0;FV._g=null;FV._gc=null;
 FV.back(V);FV.back(V);FV.back(V);eq(grads,1,'a színátmenet egyszer készül');ok(ops>10,'rajzol');
 const before=ops;FV.draw(V);eq(ops,before,'nyugalomban elöl semmi');FV.t=.8;V.lw=(a,b)=>[200+a*10,400+b*10];FV.draw(V);ok(ops>before,'tankoláskor a tömlő elöl');FV.t=0});

t('zero-GC: a daru- és terepszámítás nem foglal (nincs tömb-, objektum-literál, closure, new)',()=>{const s=rd('js/hyd.js');
 for(const nm of[' gy(V,px){',' frameRot(ga,gb,dx,mx){',' loc(p,px,py,fr,out){',' top(){',' crane(V,o,m,dirx,D,q,trY){']){const i=s.indexOf(nm);ok(i>0,nm);let k=s.indexOf('{',i+nm.length-1),dep=0,j=k;for(;j<s.length;j++){if(s[j]==='{')dep++;else if(s[j]==='}'){dep--;if(!dep)break}}
  const b=s.slice(k+1,j);ok(!/=>|\bnew\b|function/.test(b),nm+': closure/new');ok(!/[=(,]\s*\[/.test(b),nm+': tömb-literál');ok(!/[=(,:]\s*\{/.test(b),nm+': objektum-literál')}
 const d=rd('data/theme.js');ok(/HYDC:Object\.freeze\(\{/.test(d),'állandók a data/theme.js-ben');for(const k of['TH','TH_MIN','APEX','APEX_FLAT','LUG_UP','HOOK','ROPE_MIN','TOP_PX','SLOPE_MAX','FRAME_MAX','BASE_W','FADE'])ok(new RegExp('\\b'+k+':').test(d),k)});
};
