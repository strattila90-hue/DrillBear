'use strict';
/* v6.13 / 5. szakasz: HD-2D látvány, egyesített gép-utófeldolgozás, tilt-shift védett zóna, ÁLL gomb (Z62). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z62) v6.13: HD-2D látvány és utófeldolgozás (5. szakasz)');
// rajzkörnyezet-utánzat: minden számszerű argumentumnak végesnek kell lennie
const ctx=()=>{const bad=[],n={calls:0},chk=(nm,a)=>{n.calls++;for(const v of a)if(typeof v==='number'&&!Number.isFinite(v))bad.push(nm)};
 const c={bad,n,globalAlpha:1,globalCompositeOperation:'source-over',fillStyle:'#000',strokeStyle:'#000',lineWidth:1,save(){},restore(){},
  createLinearGradient(...a){chk('grad',a);return{addColorStop(){}}}};
 for(const m of['fillRect','moveTo','lineTo','beginPath','closePath','fill','stroke','drawImage','arc','ellipse'])c[m]=(...a)=>chk(m,a);return c};
t('egyesített utófeldolgozás: a sziluett egyszer készül, a grade maszkja, árnyék + körvonal + gép egy pufferben, egy nagyítással',()=>{const h=rd('index.html'),m=rd('js/hd2dmach.js');
 ok(/const OLP=\{ox:0,oy:0,fx:0,fy:0,fw:0,fh:0\};/.test(h));ok(/HM\.grade\(c,sw,sh,OLM,olS\)/.test(h));ok(/grade\(c,bw,bh,m,mask\)\{[^]*const MK=mask\|\|mk/.test(m)||/MK=mask\|\|mk/.test(m),'a grade a kapott maszkot használja');
 const i=h.indexOf('function OUTLpx('),j=h.indexOf('function OUTL(',i),b=h.slice(i,j);ok(i>0&&j>i);
 eq((b.match(/x\.drawImage\(olF/g)||[]).length,1,'egyetlen nagyítás a világra');ok(!/x\.drawImage\(olS/.test(b),'nincs külön natív árnyék-másolás');
 ok(b.indexOf('f.globalAlpha=CA.A')<b.indexOf('f.drawImage(olC'),'az árnyék a gép alá kerül')});
t('kamera és fénykúp: Dioráma módban 1,8× közelebb; nappal a felszínen nincs kimosó fénykúp, alkonyatkor fokozatosan jön',()=>{const D=boot().sb.THEMEDATA,h=rd('index.html');near(D.CAM_Z,1.03,1e-9);/* v7.11: hátrébb */
 eq(D.HMACH.CONE_DAY,1);ok(/x\.globalAlpha=1-HM\.CONE_DAY\*clamp\(day,0,1\);if\(!dr&&x\.globalAlpha>\.01\)for/.test(h));
 for(const day of[0,.5,1]){const a=1-D.HMACH.CONE_DAY*day;ok(a>=0&&a<=1)}});
t('napsugarak: a háttérben (a távoli erdő mögött), nem a gép előtt; véges, rossz bemenetre nem rajzol',()=>{const g=boot(),H=g.sb.HWX,w=rd('js/hd2dweather.js'),s=rd('js/hd2dsky.js');
 ok(typeof H.rays==='function');const d=w.slice(w.indexOf(' draw(V){'),w.indexOf('W.HWX=H'));ok(!/RAY_SL/.test(d),'a draw (elülső réteg) már nem rajzol nyalábot');
 ok(/if\(l==='wood'&&W\.HWX&&HWX\.rays\)HWX\.rays\(x,w,Ys,day,V\.ts\)/.test(s));
 H.set(0);let c=ctx();H.rays(c,386,300,1,1234);ok(c.n.calls>0,'nappal, napsütésben rajzol');eq(c.bad.length,0);eq(c.globalAlpha,1);eq(c.globalCompositeOperation,'source-over');
 c=ctx();H.rays(c,386,300,0,0);eq(c.n.calls,0,'éjjel nem');for(const [w2,yb,dy] of[[0,300,1],[386,0,1],[386,NaN,1],[NaN,300,1],[386,300,NaN]]){c=ctx();H.rays(c,w2,yb,dy,NaN);eq(c.bad.length,0)}
 H.set(1);c=ctx();H.rays(c,386,300,1,0);eq(c.n.calls,0,'esőben nincs napsugár')});
t('dioráma-mélység: 4 parallaxis-réteg (+ párás erdősáv), légperspektíva a csempébe sütve, a távoli réteg alig nő a közelítéssel',()=>{const g=boot({store:{du_theme:'hd2d'}}),C=g.sb.THEMEDATA.HSKY,H=g.sb.HSKY;
 eq(C.L.length,4);ok(C.L.includes('wood'));eq(C.PF.length,4);eq(C.DY.length,4);eq(C.LZ.length,4);
 for(let i=1;i<4;i++){ok(C.PF[i]>C.PF[i-1],'közelebbi réteg gyorsabb');ok(C.LZ[i]>C.LZ[i-1],'közelebbi réteg jobban nő')}
 for(const l of C.L){const a=H.tile(l,.5);ok(a&&a===H.tile(l,.52),l);ok(C.HAZE_A[l]>=0&&C.HAZE_A[l]<1);ok(C.H[l]>0)}
 ok(C.HAZE_A.far>C.HAZE_A.mt,'a távolabbi réteg párásabb');const s=rd('js/hd2dsky.js'),p=s.slice(s.indexOf(' para(V){'),s.indexOf(' // derengés'));
 ok(/sc=HSKY\.lz\(zo,i\)/.test(p),'a réteg léptéke a HSKY.lz-ből');for(let i=0;i<4;i++){near(H.lz(2,i),Math.pow(2,C.LZ[i]-1),1e-9,'közelről változatlan');ok(H.lz(.5,i)<=1,'távolításkor nem nőnek a hegyek')}ok(!/createLinearGradient|new |\[\]|=>/.test(p),'a parallaxis rajza nem foglal');
 const sc=(zo,lz)=>zo>=1?Math.pow(zo,lz-1):1;ok(sc(1.8,C.LZ[0])<sc(1.8,C.LZ[3])&&sc(1.8,C.LZ[3])<=1);eq(sc(.5,.3),1)});
t('műhely részletei: véges, nem foglal, állapotot visszaállít; hiányzó/rossz bemenetre nem rajzol',()=>{const g=boot(),W=g.sb.HWS,T=g.sb.THEMEDATA.HWS;ok(W&&Object.isFrozen(T));
 for(const [lit,day] of[[true,0],[false,1],[false,.4],[true,NaN]]){const c=ctx();c.globalAlpha=.8;W.draw(c,-100,400,lit,day);ok(c.n.calls>20);eq(c.bad.length,0);near(c.globalAlpha,.8,1e-9)}
 let c=ctx();W.draw(c,NaN,400,false,1);eq(c.n.calls,0);c=ctx();W.draw(null,0,0,false,1);
 const s=rd('js/hd2dws.js'),b=s.slice(s.indexOf(' draw(x,x0'),s.indexOf('W.HWS=HWS'));ok(!/=>|\bnew\b|\[\]|`|\bfunction\b/.test(b),'zero-GC');
 const h=rd('index.html');ok(h.indexOf('js/hd2dws.js')>0&&rd('sw.js').includes("'js/hd2dws.js'"));ok(/if\(SKY&&wbx&&window\.HWS\)HWS\.draw\(x,x0,Y0,lit,day\)/.test(h))});
t('tilt-shift: szélesebb keret, de a gép körüli védett zónába sosem ér; lépcsőzött határ (ritka maszk-újraépítés)',()=>{const D=boot().sb.THEMEDATA,f=rd('js/hd2dfx.js');
 ok(D.TILT_SAFE_M>0&&D.TILT_Q>=1&&D.TILT_TOP>.07&&D.TILT_TOP<=.25&&D.TILT_BOT<=.25&&D.TILT_A<=.5);ok(/sz=Number\.isFinite\(V\.cy\)&&V\.K>0\?V\.cy\*zo:-1/.test(f));
 // a sávhatárok kiszámítása a hd2dfx.js képletével: a felső sáv alja és az alsó sáv teteje a védett zónán kívül marad
 const band=(cy,K,zo,hv,k2)=>{const hp=hv*k2,sz=cy*zo,sm=K*D.TILT_SAFE_M*zo,q=D.TILT_Q;return[Math.max(0,Math.min(hp*D.TILT_TOP,Math.floor((sz-sm)*k2/q)*q)),Math.max(0,Math.min(hp*D.TILT_BOT,Math.floor((hp-(sz+sm)*k2)/q)*q)),hp,(sz-sm)*k2,(sz+sm)*k2]};
 for(const [cy,K,zo] of[[300,10,1.8],[200,10,1.8],[90,12,2],[400,8,1],[10,10,1.8]]){const[tb,bb,hp,s0,s1]=band(cy,K,zo,700,3);ok(tb>=0&&bb>=0&&Number.isFinite(tb)&&Number.isFinite(bb));ok(tb<=Math.max(0,s0)+1e-9,'felső sáv a gép fölött marad');ok(hp-bb>=Math.min(hp,s1)-1e-9,'alsó sáv a gép alatt marad')}});
t('ÁLL gomb: rögzített menetben a középső gomb azonnal megállít; újabb koppintás ugyanarra az irányra is old',()=>{const g=boot(),J=g.sb.JOY,S=g.T.S;
 ok(typeof J.halt==='function'&&typeof J.moving==='function');S.st='idle';eq(J.moving(),false);eq(J.halt(),false,'állva nincs teendő');
 S.st='R';eq(J.moving(),true);J.gl={x:1,v:0};eq(J.halt(),true);eq(J.gl,null);eq(J.pd,null);eq(J.dir,null);
 const j=rd('js/joy.js');ok(/if\(JOY\.act\(\)===d\)\{JOY\.stopTap=true;JOY\.snapX=null;JOY\.gl=null;JOY\.go\(null\)/.test(j),'ugyanarra a gombra koppintás old');
 ok(/closest\('#jSt'\);if\(!t\|\|!JOY\.moving\(\)\)return;e\.preventDefault\(\);e\.stopPropagation\(\);JOY\.halt\(\)/.test(j));const ui=rd('js/drillui.js');ok(/\.jSt\.stop/.test(ui));
 ok(j.includes("L('ÁLL','STOP')")&&j.includes("'STOP – halt the machine'"),'kétnyelvű')});
};
