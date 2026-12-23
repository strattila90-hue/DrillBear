/* Drill Up – felderített terület (tiszta számítás, méterben; DOM és rajz nélkül). Felderített egy pont, ha a géptől vagy egy járattól R_MACH-nál,
   illetve egy kihelyezett szondától annak sugaránál nincs messzebb. Hibás bemenet (NaN, végtelen): nem felderített. */
(function(W){
'use strict';
const SURV={
 // pont és szakasz távolságának négyzete
 seg2(x,d,x0,d0,x1,d1){const ex=x1-x0,ed=d1-d0,l=ex*ex+ed*ed;let t=l>1e-9?((x-x0)*ex+(d-d0)*ed)/l:0;t=t<0?0:t>1?1:t;const a=x-x0-ex*t,b=d-d0-ed*t;return a*a+b*b},
 near(x,d,cx,cd,r){const a=x-cx,b=d-cd,q=a*a+b*b;return r>0&&q<=r*r},
 // tn: járatok [x0,d0,x1,d1], sens: szondák [x,d], m: a tárgy fél mérete (már a széle is számít)
 covered(x,d,mx,md,tn,rm,sens,rs,m){if(!Number.isFinite(x)||!Number.isFinite(d))return false;const e=m>0?m:0;
  if(md>0&&SURV.near(x,d,mx,md,rm+e))return true;if(sens)for(let i=0;i<sens.length;i++)if(SURV.near(x,d,sens[i][0],sens[i][1],rs+e))return true;
  const q=(rm+e)*(rm+e);if(tn)for(let i=tn.length-1;i>=0;i--){const t=tn[i];if(SURV.seg2(x,d,t[0],t[1],t[2],t[3])<=q)return true}return false}
};
W.SURV=SURV;if(typeof module!=='undefined'&&module.exports)module.exports=SURV;
})(typeof window!=='undefined'?window:globalThis);
