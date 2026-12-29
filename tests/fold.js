/* Hajtogatott tér (2. lépés): a gép kívülről érezhető tömege – core/physics/fold.js, data/fold.js. Terv: docs/TERV_hajtogatott_ter.md.
   A modul még nincs bekötve a játékba, ezért itt külön töltődik be. */
const fs=require('fs'),vm=require('vm'),R=__dirname+'/../';
module.exports=({group,t,eq,near,ok})=>{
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
t('a rakomány helye m³-ben: a 7. szinttől több, mint az egész gép',()=>{near(F.room(2700),1,1e-12);near(F.room(C[6][1]),185.2,.1);near(F.room(C[9][1]),18518.5,.1);ok(F.room(C[4][1])<K.HOLD_M3,'az 5. szintig elfér');ok(F.room(C[5][1])>K.HOLD_M3)});
t('tiszta modul: nem nyúl a képernyőhöz, a hanghoz és a mentéshez, a számai fagyasztottak',()=>{const s=fs.readFileSync(R+'core/physics/fold.js','utf8');ok(!/document|localStorage|AudioContext|\bS\./.test(s));ok(Object.isFrozen(F)&&Object.isFrozen(K))});
};
