/* Drill Up v7.16 F2 – nincs világítás a felszínen.
   A felszínen (a gép és a kamera is THEMEDATA.HMACH.SURF_D-nél sekélyebben) a teljes fény-ág kimarad:
   nincs sötétség-vászon, fénykúp, fényfolt, derengés, ablakfény és villogó jelzőfény. A napszak színe marad:
   éjjel egyetlen áttetsző sötétítés megy a képre (az ég fölé és a föld alá egy-egy kitöltés). A föld alatt minden változatlan.
   SFL.on = false: a régi világítás (A/B mérés). SFL.cur: az aktuális képkockában ki van-e kapcsolva (a modulok ezt olvassák).
   Foglalásmentes: nincs sablon-sztring, closure vagy új tömb a képkockánkénti úton. */
(function(W){
'use strict';
const NIGHT_COL='#02030a',UNDER_COL='#030202',HP_STEP=6,A_MIN=.005,DAY_LIT=.92;
const surfD=()=>{try{return W.THEMEDATA&&THEMEDATA.HMACH?THEMEDATA.HMACH.SURF_D:20}catch(e){return 20}};
const SFL={on:true,cur:false,st:{dark:0},
 // képkocka eleje: kikapcsolt-e a világítás (gép és kamera is a felszínen)
 // day: a napszak fénye (0 éj … 1 nappal; kikapcsolt generátornál a hívó 1-et ad): sötétben, járó generátorral a gép lámpái a felszínen is világítanak (v7.32)
 frame(depth,ry,day){const d=surfD(),a=+depth||0,b=+ry||0;SFL.cur=!!(SFL.on&&a<d&&b<d&&!(day<DAY_LIT));return SFL.cur},
 // villogó jelzőfény állapota (0/1): a felszínen kikapcsolt világításnál nem villog (0)
 blink(ts,p){return SFL.cur?0:Math.floor((+ts||0)/p)%2},
 // a napszak sötétítése egyetlen réteggel: ég (1-day)*nd, föld alatt un (domb: a terep vonala mentén)
 dark(x,w,h,Ys,day,nd,un,hp,L){if(!x)return false;SFL.st.dark++;const a=(1-(day>1?1:day<0?0:day))*nd,ys=Ys<0?0:Ys>h?h:Ys;x.save();x.globalCompositeOperation='source-over';
  if(hp&&hp.length>1){const n=hp.length;
   if(a>A_MIN){x.beginPath();x.moveTo(0,hp[0]);for(let i=1;i<n;i++)x.lineTo(i*HP_STEP,hp[i]);x.lineTo((n-1)*HP_STEP,-5);x.lineTo(0,-5);x.closePath();x.globalAlpha=a;x.fillStyle=NIGHT_COL;x.fill()}
   if(un>A_MIN){x.beginPath();x.moveTo(0,hp[0]);for(let i=1;i<n;i++)x.lineTo(i*HP_STEP,hp[i]);x.lineTo((n-1)*HP_STEP,h+5);x.lineTo(0,h+5);x.closePath();x.globalAlpha=un;x.fillStyle=UNDER_COL;x.fill()}}
  else{if(a>A_MIN&&ys>0){x.globalAlpha=a;x.fillStyle=NIGHT_COL;x.fillRect(0,0,w,ys)}x.globalAlpha=1;
   if(!(L>0&&W.HGND&&HGND.cut&&Ys<h&&HGND.cut(x,Ys,w,h,L,un))&&un>A_MIN&&ys<h){x.globalAlpha=un;x.fillStyle=UNDER_COL;x.fillRect(0,ys,w,h-ys)}}
  x.restore();return true}};
W.SFL=SFL;W.BLK=SFL.blink;
})(typeof window!=='undefined'?window:globalThis);
