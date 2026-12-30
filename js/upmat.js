/* DrillBear – a fejlesztések alapanyagának polca (UMT, v8.19). Szabályok: core/game/upmat.js (UMTC), számok: data/upmat.js (UPMAT).
   Mentés: S.mt = {m: {ásvány: kg}, b: {modul: a valaha megépített legmagasabb szint}}; a két oldal (js/farside.js) közös polca.
   Félretevés kirakodáskor (js/depot.js), vásárláskor (buy, index.html) és betöltéskor; képkockánként nem fut. A sor a kártyán: ui/screens/wsparts.js.
   Sandboxban és Tesztüzemben nem kell anyag. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('upmat');
const C=W.UMTC,KS=Object.keys(W.UPMAT.K),NM=[...new Set(W.UPMAT.MAT.filter(Boolean).map(a=>a[0]))],P=new Float64Array(NM.length);
const free=o=>o.sbx===1||!!(W.TST&&TST.on),fix=o=>{o.mt=C.fix(o.mt,o.u);return o.mt};
// régi mentés (9 -> 10): a polc megkapja, amennyit egyetlen akna az eddigi legnagyobb mélységig adott, hogy senkinek ne kelljen visszamennie
if(W.Save)Save.addMig(9,o=>{C.credit(fix(o),o.u,o.max,LY)});
let ok=null;
const st=()=>{let q=S.mt;if(!q||q!==ok)q=ok=fix(S);for(let i=0;i<KS.length;i++){const k=KS[i];if(S.u[k]>q.b[k])q.b[k]=S.u[k]}return q};
// a meglévő mennyiség lefelé kerekítve, hogy a kiírás sose mutasson eleget, amíg nem az
const down=k=>k<1?k:k<1e4?Math.floor(k*10+1e-6)/10:Math.floor(k/10+1e-6)*10;
// „18 / 40 kg”: a közös mértékegység egyszer
const qty=(a,b)=>{const x=fk(down(a)),y=fk(b),i=x.lastIndexOf(' '),j=y.lastIndexOf(' ');return(!(a>0)?'0':x.slice(i)===y.slice(j)?x.slice(0,i):x)+' / '+y};
const UMT={got:{},st,free:()=>free(S),
 DONE:'{i:crane} Kirakodás kész. A műhely félretett a fejlesztésekhez: ',OLD:'Egyszer már megépítetted: csak pénz kell.',
 // megvan-e a k modul l. szintjéhez az anyag, és mennyire (0..1)
 ok(k,l){return free(S)||C.ok(st(),k,l)},
 part(k,l){if(free(S))return 1;const n=C.need(k,l);return n>0?PHX.clamp(1-C.short(st(),k,l)/n,0,1):1},
 pay(k,l){return free(S)||C.pay(st(),k,l)},
 // a kártya sora: null, ahol nem kell anyag; old: egyszer már megépült
 row(k,l){const n=free(S)?0:C.need(k,l);if(!(n>0))return null;const s=st(),m=C.mat(l),L=C.lay(LY,m);
  return{n:m,q:qty(s.m[m]||0,n),p:UMT.part(k,l),ok:C.ok(s,k,l),old:l<=s.b[k],lay:L?L[0].replace(/ \([^)]*\)$/,''):'',at:L?nf(L[1]/1e3,1)+'–'+nf(L[2]/1e3,1)+'\u00a0km':''}},
 miss(k,l){const r=UMT.row(k,l);return r?'Hiányzik az alapanyag: '+r.n+', '+r.q:''},
 // félretevés az o állapot készletéből; a készlet minősége és az előre kifizetett rész követi. Igaz, ha mozgott valami
 sweep(o){o=o||S;if(free(o))return false;const s=o===S?st():fix(o),d=o.dp;for(let i=0;i<NM.length;i++)P[i]=s.m[NM[i]]||0;if(!C.sweep(s,o.u,d))return false;
  for(let i=0;i<NM.length;i++){const n=NM[i],a=(s.m[n]||0)-P[i];if(a===0)continue;if(a>0&&o===S&&W.DEP&&(DEP.job||S.dh))UMT.got[n]=(UMT.got[n]||0)+a;
   if(!(d[n]>0)){if(o.dq)delete o.dq[n];if(o.dpp)delete o.dpp[n]}else if(a>0){if(o.dpp&&o.dpp[n]){o.dpp[n]-=a;if(!(o.dpp[n]>1e-6))delete o.dpp[n]}}
   else if(o.dq&&o.dq[n]!=null)o.dq[n]=PHX.clamp(PHX.div(o.dq[n]*(d[n]+a)-a,d[n]),0,1)}return true},
 // a kirakodás alatt félretett anyag egy sorban, és a számláló nullázása; '' ha nem volt
 note(){let t='';for(const n in UMT.got){const a=down(UMT.got[n]);if(a>=.1)t+=(t?' · ':'')+n+' '+fk(a);delete UMT.got[n]}return t?UMT.DONE+t:''},
 // betöltött mentés (sanitizeSave, a szintek és a készlet javítása után)
 san(o){fix(o);UMT.sweep(o)}
};
W.UMT=UMT;
})(typeof window!=='undefined'?window:globalThis);
