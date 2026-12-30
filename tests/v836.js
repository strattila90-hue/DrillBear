'use strict';
/* v8.36: valódi naponta legfeljebb egy csapadék; a legénységet a gép kürtje hívja vissza. */
module.exports=({group,t,eq,near,ok,boot})=>{
group('Z836) v8.36: ritka eső, hajókürt');
t('időjárás: egy valódi napon legfeljebb egy csapadék, utána napsütés; másnap újra jöhet; hibás óránál sincs hiba',()=>{const X=boot().sb,H=X.HWX;let day=20260101,wet=0,s=7;H.day=()=>day;H.rnd=()=>(s=s*16807%2147483647)/2147483647;H.set(0);H.last=0;const tot=[];
 for(let d=0;d<5;d++){day=20260101+d;let n=0,was=0;for(let i=0;i<20000;i++){H.upd(1);const c=H.cur!==0;if(c&&!was)n++;was=c;if(c)wet++}tot.push(n)}
 ok(tot.every(n=>n<=1),tot.join());ok(tot.reduce((a,b)=>a+b)>=4,tot.join());ok(wet<100000*.05*4,'összes: '+wet);eq(H.pick(),0)});
t('kürt: mély alaphang, véges ütemezés, minden hang leáll; némítva nem szól',()=>{const X=boot().sb,D=X.HATCHDATA.HORN,K=X.HORN;ok(D.F[0]>50&&D.F[0]<100);ok(K.dur()>1&&K.dur()<4);let bad=0,on=0,off=0;const pr=()=>({value:0,setValueAtTime(v,q){c(v,q)},linearRampToValueAtTime(v,q){c(v,q)}}),c=(...a)=>{for(const v of a)if(!Number.isFinite(v)||v<0)bad++},node=()=>({connect(){},frequency:pr(),gain:pr(),Q:pr(),start(){on++},stop(q){c(q);off++}}),C={destination:{},createBiquadFilter:node,createGain:node,createOscillator:node};
 eq(K.play(C,1,1),D.F.length*2);eq(bad,0);eq(on,off);eq(K.play(C,1,0),0);eq(K.play(C,NaN,1),0);eq(on,off)});
t('kürt: csak akkor szól, ha a legénység kint van és a játékos indulna; ismételt nyomásra nem újra',()=>{const X=boot().sb,H=X.HATCH;let n=0;const b=X.HORN.blow,o=H.out;X.HORN.blow=()=>{n++};try{H.pend='';H.call=0;H.out=()=>false;H.want('R');eq(n,0);H.out=()=>true;ok(H.want('R'));eq(n,1);ok(H.want('R'));eq(n,1);H.want('idle');eq(n,1)}finally{X.HORN.blow=b;H.out=o;H.pend='';H.call=0}});
};
