'use strict';
/* v6.03: Dioráma föld alatt – éles gép, szabálytalan (rács nélküli) kőzetminták, beágyazott részletek, keresztmetszet-fény (Z49). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const HEX=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
group('Z49) v6.03: Dioráma föld alatt');
t('éles gép: a világ-pixel 1 CSS-képpont; a gép lámpái nem kapnak halót; fúrás közben a kúp nem világít a gépre (a sötétet oszlatja)',()=>{const g=boot(),D=g.sb.THEMEDATA;
 eq(D.PIX_CSS,.5);const fx=rd('js/hd2dfx.js');ok(/if\(HDFX\.lt1>0&&i>=HDFX\.lt0-1&&i<HDFX\.lt1\)continue;/.test(fx));const h=rd('index.html');ok(/if\(!dr(?:&&x\.globalAlpha>\.01)?\)for\(let i=0;i<CN\.length;i\+\+\)\{const c=CN\[i\];if\(sf&&\(c\.dx\*hx\+c\.dy\*hy<HM\.CONE_FWD\|\|ry<1&&window\.LCONE&&LCONE\.ok\(\)\)\)continue;cone\(c,x,HM\.CONE\)\}/.test(h))});
t('kőzetminták: nincs rács (tégla, járólap) – a régi kőtömb-rajzoló eltűnt, a repedéshálózat rétegenként érvényes',()=>{const s=rd('js/hd2dtex.js'),C=boot().sb.THEMEDATA.HTEX;
 ok(!/function blocks\(|function corner\(|blocks\(c,/.test(s),'nincs kőtömb-rács');ok(!/rect\(c,xx,y\+1,1,h-1\)/.test(s),'nincs téglaszerű hasadék');eq(C.NET.length,11);
 for(let i=0;i<C.NET.length;i++){const r=C.NET[i];if(!r)continue;ok(r[0]>0&&r[1]>1&&r[2]>0&&r[3]>=0&&r[4]>=0&&r[4]<1,'NET '+i)}for(const li of C.GLOW_LY)ok(C.NET[li],'izzó rétegnek van repedéshálózata '+li)});
t('kőzet-csempék: minden réteg csempéje és az izzó csempék hibátlanul elkészülnek Dioráma módban',()=>{const g=boot({store:{du_theme:'hd2d'}}),H=g.sb.HTEX,x=g.cv.getContext();H.flush();
 for(let li=0;li<11;li++){let e=null;try{H.tile(x,li)}catch(er){e=er.message}eq(e,null,'réteg '+li)}for(const li of[7,8]){let e=null;try{H.glow(x,li)}catch(er){e=er.message}eq(e,null,'izzás '+li)}});
t('részletek adatai: rétegenként szabály (a mag kivételével), érvényes színek, korlátos méretek',()=>{const g=boot(),C=g.sb.THEMEDATA.HGND,LY=g.T.LY;eq(C.RULE.length,LY.length);
 for(let i=0;i<C.RULE.length;i++){const r=C.RULE[i];if(!r)continue;ok(r[0]>0&&r[0]<=1&&r[1]>=0&&r[1]<=1,'sűrűség '+i);for(const k of[r[2],r[3]])ok([0,2,4,5].includes(k),'v8.21: nincs pixelkő (1) és pixelcsiga (3): '+i);if(r[2]===4||r[3]===4)ok(r[4]>=0&&r[4]<C.CRY.length,'kristály '+i)}
 for(const p of C.CRY)for(const c of p)ok(HEX.test(c),c);for(const k of['ROOT','EMBER','GRASS_N','GRASS_D','FLOWER'])for(const c of C[k])ok(HEX.test(c),k+' '+c);
 ok(C.CELL>0&&C.MAX_CELLS>0&&C.GLOW_MAX>0&&C.CUT_M>0&&C.CUT_A0>=0&&C.CUT_A0<=1&&C.CUT_STEPS>0)});
t('részletek: szélsőértékekre (0 vagy NaN lépték, a Föld közepe, távoli nézet) sem dob hibát; a kristály-fények száma korlátos; klasszikusban nincs',()=>{const g=boot({store:{du_theme:'hd2d'}}),H=g.sb.HGND,x=g.cv.getContext(),LY=g.T.LY,C=g.sb.THEMEDATA.HGND;ok(H);
 for(const [ry,K,w,h,zs] of[[140,10,412,560,1],[9000,10,412,560,2],[6.371e6,10,412,560,1],[8e5,10,4000,4000,.3],[140,0,412,560,1],[140,NaN,412,560,1],[NaN,10,412,560,1],[0,10,412,560,1]]){
  let e=null;try{H.decor(x,LY,w,h,-ry*K+280,206,280,0,ry,K,zs);H.hole(x);H.glow(x,1000)}catch(er){e=er.message}eq(e,null,ry+' '+K);ok(H.n()>=0&&H.n()<=C.GLOW_MAX)}
 const s=rd('index.html');ok(/if\(wbx&&window\.HGND\)try\{HGND\.decor\(/.test(s),'csak Dioráma módban')});
t('részletek zero-GC: a képkockánkénti rajz (decor, hole, glow, turf) nem hoz létre closure-t, tömböt vagy szöveget',()=>{const s=rd('js/hd2dground.js');
 const body=(a,b)=>{const i=s.indexOf(a);ok(i>=0,a);return s.slice(i,s.indexOf(b,i+a.length))};
 for(const b of[body(' decor(x,LYv',' /* a sötétítő'),body(' hole(d,a)',' /* halvány'),body(' glow(x,ts)',' /* a föld alatti'),body(' turf(x,Ys',' /* beágyazott')])ok(!/=>|\bnew\b|`|\[\s*\]|=\[|\+'|'\+/.test(b),b.slice(0,30));
 ok(/const GX=new Float32Array\(C\.GLOW_MAX\*4\)/.test(s),'előre lefoglalt fény-lista')});
t('keresztmetszet-fény: a sötétség a felszíntől fokozatosan erősödik; az átmenet lépcsőnként gyorsítótárazott; rossz bemenetre nem rajzol',()=>{const g=boot({store:{du_theme:'hd2d'}}),H=g.sb.HGND,x=g.cv.getContext();
 eq(H.cut(x,100,400,600,140,.5),true);eq(H.cut(x,100,400,600,0,.5),false);eq(H.cut(x,100,400,600,NaN,.5),false);eq(H.cut(x,100,400,600,140,NaN),true,'NaN átlátszóság: 0-ra kerekítve');
 const s=rd('index.html');ok(/HGND\.cut\(d2,Ys,w,h,THEMEDATA\.HGND\.CUT_M\*K,undN\)\)\)\{d2\.fillStyle=undA;d2\.fillRect\(0,ys,w,h-ys\)\}/.test(s),'klasszikusban a régi kitöltés')});
t('Dioráma képkockák hibátlanok a felszíntől a belső magig (részletekkel, új mintákkal), és a klasszikus is',()=>{for(const th of['hd2d','classic'])for(const d of[0,1600,9000,3e4,5e5,8e5,2.8e6,5.5e6]){const g=boot({store:{du_theme:th}});g.engineOn();const S=g.T.S;S.x=0;S.depth=d;S.tn=d?[[0,0,0,d]]:[];S.tr=d?[['D',d]]:[];S.fuel=5e4;S.st=d?'D':'idle';eq(g.frames(20,30),[],th+' '+d)}});
};
