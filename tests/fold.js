/* Hajtogatott tér: a gép kívülről érezhető tömege – core/physics/fold.js, data/fold.js; bekötés: index.html mass(), Raktár, Műhely, Tudás fül,
   előadás. Terv: docs/TERV_hajtogatott_ter.md. */
const fs=require('fs'),vm=require('vm'),R=__dirname+'/../';
module.exports=({group,t,eq,near,ok,boot})=>{
group('Hajtogatott tér – a gép külső tömege');
const c=vm.createContext({});c.window=c;for(const f of['data/units.js','data/physics.js','data/shell.js','core/physics/guard.js','data/fold.js','core/physics/fold.js'])vm.runInContext(fs.readFileSync(R+f,'utf8'),c);
vm.runInContext(fs.readFileSync(R+'data/catalog.js','utf8')+'\n;this.CAT={D,H,T,C}',c);
const F=c.FOLD,K=c.FOLDDATA,{D,H,T,C}=c.CAT,empty=i=>(D[i][4]+H[i][3])*1e3,full=i=>empty(i)+T[i][1]+C[i][1];
t('a határig (150 t) semmi nem változik: az 1–5. szint teli gépe és a 6. szint üres gépe a régi tömegű',()=>{eq(K.M0_KG,150e3);for(const m of[1,26e3,112e3,150e3])eq(F.outer(m),m);for(let i=0;i<5;i++)eq(F.outer(full(i)),full(i));eq(F.outer(empty(5)),empty(5))});
t('fölötte a tervben szereplő külső tömeg jön ki (6–10. szint, teli gép), tonnára',()=>{const want=[266,463,643,853,1069];for(let i=5;i<10;i++)eq(Math.round(F.outer(full(i))/1e3),want[i-5],'szint '+(i+1))});
t('a határon törés nélkül csatlakozik, és végig nő: több rakomány mindig nehezebb gép',()=>{const M=K.M0_KG,h=1;near(F.outer(M+h)-F.outer(M),h,1e-4);near(F.outer(M)-F.outer(M-h),h,1e-6);
 let p=-1;for(let m=0;m<=2e8;m=m*1.07+500){const v=F.outer(m);ok(v>p,'m='+m);ok(v<=m+1e-9,'nem nehezebb a valódinál: '+m);p=v}});
t('a legnehezebb teli gép átlagos sűrűsége a tömör acélé alatt van, és a feszítőtalpak megtartják',()=>{const S=c.SHELLDATA,V=Math.PI*S.R_M*S.R_M*(S.X1[S.N-1]-S.X0[0]),P=c.PHYSDATA,m=F.outer(full(9));
 ok(V>130&&V<160,'V='+V);ok(m/V<7850,'sűrűség '+m/V);ok(full(9)/V>4e5,'e nélkül lehetetlen');ok(m*P.G<P.GRIP_MU*P.GRIP_P_PA*P.GRIP_A_M2*P.GRIP_PADS)});
t('0, negatív, NaN, végtelen és nem szám: 0, a kimenet mindig véges',()=>{for(const f of[F.outer,F.room])for(const v of[0,-5,NaN,Infinity,-Infinity,undefined,null,'5'])eq(f(v),0,String(v));for(const v of[1e-9,1e30,Number.MAX_VALUE])ok(Number.isFinite(F.outer(v))&&F.outer(v)>0&&Number.isFinite(F.room(v)),String(v))});
t('a tört kőzet helye m³-ben: a 4. szintig elfér a 13,7 m³-es tartályban, az 5. színültig tölti, a 7.-től több, mint az egész gép',()=>{near(F.room(2700),1.3,1e-12);near(F.room(C[6][1]),240.7,.1);near(F.room(C[9][1]),24074,1);
 ok(F.room(C[3][1])<K.HOLD_M3);near(F.room(C[4][1]),K.HOLD_M3,1);ok(F.room(C[5][1])>4*K.HOLD_M3);eq(F.inner(C[0][1]),K.HOLD_M3);eq(F.inner(C[6][1]),F.room(C[6][1]));for(const v of[0,NaN,-1,undefined])eq(F.inner(v),K.HOLD_M3)});
t('tiszta modul: nem nyúl a képernyőhöz, a hanghoz és a mentéshez, a számai fagyasztottak',()=>{const s=fs.readFileSync(R+'core/physics/fold.js','utf8');ok(!/document|localStorage|AudioContext|\bS\./.test(s));ok(Object.isFrozen(F)&&Object.isFrozen(K))});

const run=(g,s)=>vm.runInContext(s,g.sb),lv=(g,n,o)=>{const S=g.T.S;for(const k of['d','h','f','t','c'])S.u[k]=n;S.fuel=g.T.tank();S.cg={'Vasérc':run(g,'cap()')};S.fin={};Object.assign(S,o||{});return S};
t('bekötés: a játék a külső tömeggel számol, a teljes tömeg megmarad; az 1–4. szint változatlan',()=>{const g=boot();for(const n of[0,3])  {lv(g,n);eq(run(g,'mass()'),run(g,'massIn()'));near(run(g,'mass()'),full(n),1)}
 lv(g,9);near(run(g,'massIn()'),full(9),1);near(run(g,'mass()'),F.outer(full(9)),1);eq(run(g,'calc().m'),run(g,'mass()'))});
t('a teli legjobb gép felfelé is tud fúrni; a kapacitás és a lefelé fúrás sebessége nem függ a külső tömegtől',()=>{const g=boot(),S=lv(g,9,{depth:3000});const u=g.sb.UT.climb(run(g,'calc()'));eq(u.slip,false);eq(u.warn,false);ok(u.k>0);eq(run(g,'cap()'),C[9][1]);eq(run(g,'tank()'),T[9][1]);
 const o={},r=m=>{g.sb.ROP.rate(o,1,2,100e6,500e6,m,-1,1);return o.v};eq(r(full(9)),r(F.outer(full(9))))});
t('Raktár: a teljes tömeg mellett a kívülről érezhető is látszik, de csak a hajtogatott térrel',()=>{const g=boot(),h=()=>run(g,'vStore()');lv(g,2);ok(!h().includes('kívülről'));ok(h().includes('A gép tömege</span><b>'+run(g,'fk(mass())')));lv(g,9);const s=h();ok(s.includes('A gép tömege</span><b>'+run(g,'fk(massIn())')));ok(s.includes('Ebből kívülről érződik</span><b>'+run(g,'fk(Math.round(mass()/1e3)*1e3)')));ok(s.includes('150 tonna fölött'))});
t('Műhely: a raktér belső helye a kártyán, a következő szinttel',()=>{const g=boot(),S=lv(g,6),p=()=>{g.sb.BP.sel='c';g.sb.BP.all=false;return g.sb.BP.html()};let h=p();ok(/<dt>Belül</.test(h)&&h.includes('241 m³')&&h.includes('963 m³'));S.u.c=0;h=p();ok(/Belül<\/dt><dd>14 m³<\/dd>/.test(h),'azonos értéknél nincs nyíl')});
t('Tudás fül: a leírás a 6. raktér- vagy tartályszinttől látszik; az előadás a teljes tömeget is mondja',()=>{const g=boot(),S=g.T.S,X=g.sb.DSC,D=g.sb.DESCD.X['Hajtogatott tér'];for(const k of['c','t']){S.u.c=S.u.t=4;eq(X.seen('Hajtogatott tér'),false);S.u[k]=5;eq(X.seen('Hajtogatott tér'),true);ok(X.html().includes(D))}
 ok(/Casimir/.test(D)&&/kitalált\.$/.test(D));const L=n=>{lv(g,n);const l=g.sb.LEC.build()||g.sb.LEC.L||[];return JSON.stringify(l)};ok(!/hajtogatott/.test(L(2)));ok(/hajtogatott térrel együtt összesen/.test(L(9)))});
t('kiadás: VER 8.20, drillup-v356',()=>{const rd=f=>fs.readFileSync(R+f,'utf8');ok(/VER='8\.20'/.test(rd('index.html')));ok(rd('sw.js').includes("V='drillup-v356'"))});
t('minden új szöveg mind a 11 idegen nyelven megvan; a két fájl a szkript- és az előtöltő listán',()=>{const rd=f=>fs.readFileSync(R+f,'utf8'),h=rd('index.html'),sw=rd('sw.js');for(const f of['data/fold.js','core/physics/fold.js'])ok(h.includes('"'+f+'"')&&sw.includes("'"+f+"'"),f);ok(h.indexOf('core/physics/guard.js')<h.indexOf('core/physics/fold.js'));
 const X=['Hajtogatott tér','Belül','Ebből kívülről érződik','150 tonna fölött a hajtogatott tér miatt a tömegnek kívülről csak egy része érződik, és a felfelé úthoz is csak ez számít.','Ez a kívülről érezhető tömeg; a hajtogatott térrel együtt összesen 68\u00a0750 tonna.'];
 const lec=l=>{const g=boot({store:{du_lang:l}});lv(g,9);return g.sb.I18N.tr(g.sb.LEC.build().find(e=>/hajtogatott/.test(e.s)).s)},E=lec('en');ok(/full mass with the folded space/.test(E)&&!/[őű]/.test(E),E);
 for(const l of['de','es','ja','ar'])ok(!/mass|tonnes|space/.test(lec(l)),lec(l));
 const hu=boot().sb.DESCD.X['Hajtogatott tér'],en=boot({store:{du_lang:'en'}}).sb.T;for(const l of['en','de','sk','cs','uk','ar','zh','ja','hi','es','ru']){const T0=boot({store:{du_lang:l}}).sb.T;for(const x of X.concat(hu)){const v=T0(x);ok(v&&v!==x&&!/hajtogat|kívül|érződik/i.test(v),l+': '+v);if(l!=='en')ok(v!==en(x),l+' angolul maradt: '+v);if(/68/.test(x))ok(/68/.test(v)&&/750/.test(v),l+': '+v)}}});
};
