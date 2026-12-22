'use strict';
/* v6.13 / 4. szakasz: mágneses rávezetés az aknára, csillapított kamera, beragadás elleni megszakítás (Z61). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z61) v6.13: sima átmenetek és érintéses vezérlés');
const drv=g=>{const S=g.T.S;g.engineOn();S.fuel=900;S.depth=0;S.x=0;S.set.erect=0;return S};
t('rávezetés: kritikusan csillapított – nem lő túl, a sebesség korlátos, végül pontosan a tengelyen áll',()=>{const g=boot(),J=g.sb.JOY,S=g.T.S;S.depth=0;S.st='D';
 J.gl={x:3,v:0};S.x=0;let mx=0,px=0,vmax=0;for(let i=0;i<600&&J.gl;i++){J.glide(1/60);ok(S.x<=3+1e-9,'nincs túllövés');vmax=Math.max(vmax,(S.x-px)*60);px=S.x;mx=i}
 eq(S.x,3);eq(J.gl,null);ok(vmax<=J.GL_VMAX+1e-6,'sebességkorlát: '+vmax);ok(mx>20&&mx<240,'nem ugrik, de ~1–4 s alatt odaér: '+mx);
 // képkockaszám-független: 1/30 s-os lépésekkel is ugyanott, ugyanannyi idő alatt
 J.gl={x:-2,v:0};S.x=0;let n=0;while(J.gl&&n<300){J.glide(1/30);n++}eq(S.x,-2);ok(n>10)});
t('rávezetés: szélső esetek – 0 vagy NaN lépés, nem LE állapot, föld alatt: azonnal leáll, NaN nem jut ki',()=>{const g=boot(),J=g.sb.JOY,S=g.T.S;S.depth=0;S.st='D';S.x=1;
 J.gl={x:2,v:0};eq(J.glide(0),false);eq(J.gl,null);J.gl={x:2,v:0};eq(J.glide(NaN),false);eq(S.x,1);
 J.gl={x:2,v:0};S.st='idle';eq(J.glide(1/60),false);eq(J.gl,null);S.st='D';S.depth=5;J.gl={x:2,v:0};eq(J.glide(1/60),false);S.depth=0;
 J.gl={x:2,v:0};J.glide(7*86400);ok(isFinite(S.x));eq(S.x,2,'óriási lépésnél (felzárkózás) is pontosan')});
t('rávezetés közben a gép nem esik be az aknába és nem fúr új lyukat mellé; a hazaút-lista követi',()=>{const g=boot(),J=g.sb.JOY,S=drv(g);S.x=2;S.tn=[[0.5,0,0.5,40,(g.sb.__now||Date.now())]];S.tr=[];
 J.press('D');J.release();ok(J.gl);g.frames(3);ok(S.depth<1e-9,'még a felszínen');ok(!(g.sb.NET&&g.sb.NET.falling));const n0=S.tn.length;g.frames(400);eq(S.x,.5);eq(S.tn.length>=n0,true);
 ok(rd('js/tunnels.js').includes("!(W.JOY&&JOY.gl)"));ok(/const glA=!!\(window\.JOY&&JOY\.glide&&JOY\.glide\(dt\/Math\.max\(\.1,\+S\.set\.sc\|\|1\)\)\)/.test(rd('index.html')),'valós időben (az időgyorsítás nem gyorsítja)')});
t('kamera: másodrendű, kritikusan csillapított követés – folytonos sebesség, nincs túllövés, nagy ugrásnál azonnal',()=>{const g=boot(),C=g.sb.CAM;C.ox=0;C.oy=0;C.vx=C.vy=0;
 let prev=0,dv=0,mx=0;for(let i=0;i<180;i++){const o=C.ox;C.fol(100,0,1/60);mx=Math.max(mx,C.ox);const v=(C.ox-o)*60;if(i>0)dv=Math.max(dv,Math.abs(v-prev));prev=v}
 ok(mx<=100+1e-6,'nincs túllövés');near(C.ox,100,.5);ok(dv<60,'sima gyorsulás (nincs sebességugrás): '+dv);
 C.ox=0;C.vx=0;C.fol(1e5,0,1/60);eq(C.ox,1e5,'jelenetváltás');C.fol(NaN,0,1/60);eq(C.ox,1e5);C.fol(1,1,0);eq(C.ox,1e5)});
t('irányblokk: lecsúszó ujj, pointercancel, fókuszvesztés → azonnal megáll, nem marad rögzítve',()=>{const g=boot(),J=g.sb.JOY,S=drv(g);
 J.press('R');eq(S.st,'R');ok(J.abort());eq(S.st,'idle');eq(J.pd,null);eq(J.act(),null);ok(!J.abort(),'nincs lenyomás: nincs teendő');
 J.press('R');J.release();eq(S.st,'R','rendes koppintás továbbra is rögzít');ok(!J.abort(),'a rögzített menetet nem állítja le a fókuszvesztés');
 J.rc={left:10,right:110,top:10,bottom:50};ok(!J.out(60,30));ok(!J.out(110+J.SLOP-1,30));ok(J.out(110+J.SLOP+1,30));ok(J.out(60,-20));
 const s=rd('js/joy.js');for(const k of ["'pointercancel',ab","'lostpointercapture'","'pointermove'","'pointerleave'","'blur'","'visibilitychange'"])ok(s.includes(k),k)});
t('érintés: a pult gombjai és csúszkái gesztus nélkül (touch-action), szövegkijelölés nélkül; a menük csúszkái görgethetők',()=>{const c=require('./css').legacy();ok(/input\[type=range\]\{user-select:none;-webkit-user-select:none;[^}]*touch-action:pan-y\}/.test(c));ok(/\.dock input\[type=range\],#dWbI,#rpmIn\{touch-action:none\}/.test(c));
 ok(/\.joy\{[^}]*touch-action:none/.test(c));ok(/\.pb,\.dock,\.tb\{touch-action:none/.test(require('./css').page()))});
};
