'use strict';
/* v6.08: Dioráma felszín – térbeli talajsáv (js/hd2dslab.js, Z54). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z54) v6.08: térbeli talajsáv');
const cvs=()=>{const n={c:0};const c=new Proxy({},{get:(o,k)=>k in o?o[k]:(...a)=>{n.c++;for(const v of a)if(typeof v==='number'&&!Number.isFinite(v))n.bad=(n.bad||0)+1},set:(o,k,v)=>(o[k]=v,true)});return{c,n}};
t('regisztrálva; csak Dioráma módban rajzol (wbx); a hegyek a sáv hátsó szélén érnek véget, és a V.Ys visszaáll',()=>{const h=rd('index.html'),sw=rd('sw.js'),cx=rd('js/complex.js');
 ok(h.indexOf('js/hd2dslab.js')>0&&sw.includes("'js/hd2dslab.js'"));ok(/if\(wbx&&window\.HSLAB\)try\{HSLAB\.draw\(x,Ys,w,h,rx,cx,K,day,ts\)\}/.test(h));ok(/if\(window\.HSLAB\)HSLAB\.on=false;/.test(h));
 ok(/V\.Ys=Ys-sl;try\{HSKY\.para\(V\)\}finally\{V\.Ys=Ys\}/.test(cx))});
t('adatok: színpárok érvényesek, a mélység és a korlátok értelmesek',()=>{const g=boot(),D=g.sb.THEMEDATA.HSLAB,HEX=/^#[0-9a-f]{6}$/i;ok(Object.isFrozen(D));
 for(const k of['NEAR','FAR','ROADC','RUT','PAD','PADF','JNT','TUFT','TUFT2','STONE','STONEH','PUD','OIL','BUSH','LIP'])ok(D[k].length===2&&D[k].every(c=>HEX.test(c)),k);
 ok(D.DEPTH_M>0&&D.OBL>0&&D.OBL<1&&D.DMIN>0&&D.DMAX>D.DMIN&&D.BANDS>=2&&D.ROWS>0&&D.CELL>0&&D.PAR>=0&&D.PAR<1&&D.BASE[0]<D.BASE[1]&&D.ROAD[0]<D.ROAD[1])});
t('rajz: normál, éjjel, rossz bemenet (NaN, 0, végtelen) – nem dob hibát, nem ad ki nem véges számot; a sáv magassága korlátos',()=>{const g=boot(),H=g.sb.HSLAB,D=g.sb.THEMEDATA.HSLAB;
 for(const [Ys,rx,K,day] of[[300,0,10,1],[300,260,10,0],[300,-1e5,25,.5],[NaN,0,10,1],[300,NaN,10,1],[300,0,0,1],[300,0,Infinity,1],[-500,0,10,1],[5e3,0,10,1],[300,0,10,NaN]]){const {c,n}=cvs();H.draw(c,Ys,412,915,rx,206,K,day,0);
  ok(!n.bad,'nem véges: '+[Ys,rx,K,day]);ok(H.D===0||(H.D>=D.DMIN&&H.D<=D.DMAX),'D '+H.D);if(!(Ys>0&&Ys<915&&K>0&&Number.isFinite(K)&&Number.isFinite(rx)))ok(!H.on||Number.isFinite(H.D))}
 for(let k=-50;k<50;k++){const d=H.dep(k);ok(d>=D.TREE_D[0]&&d<=D.TREE_D[1])}});
t('zero-GC: a rajz képkockánként nem hoz létre closure-t, tömböt vagy szöveget (a színek napszakonként egyszer készülnek)',()=>{const s=rd('js/hd2dslab.js'),i=s.indexOf(' draw(x,Ys'),j=s.indexOf('\n};',i);ok(i>0&&j>i);
 ok(!/=>|\bnew\b|`|\[\s*\]|=\[|,\[|\+'|'\+/.test(s.slice(i,j)));ok(/if\(PAL\[b\]\)return PAL\[b\]/.test(s))});
t('épületek mélysége: minden épület hívja (műhely, tartály, irányítóközpont, raktár, állomás, energiaközpont, daru, betonlap, trafó, labor); csak látható sávnál rajzol; rossz bemenetre nem ad ki nem véges számot',()=>{
 const ix=rd('index.html');ok(/HSLAB\.bld\(x,V,-46,-24,9,10,0\);HSLAB\.bld\(x,V,-21,-15\.4,3\.2,2\.6,1\)/.test(ix));ok(/HSLAB\.bld\(x,V,CC\.x/.test(rd('js/complex.js'))&&/HSLAB\.bld\(x,V,WH\.x/.test(rd('js/complex.js')));
 ok(/HSLAB\.bld\(x,V,ST\.x/.test(rd('js/complex2.js'))&&/HSLAB\.bld\(x,V,EN\.x/.test(rd('js/complex2.js')));ok(/H\.post\(x,V,PAD\.X-PAD\.LEG/.test(rd('js/pad.js')));ok((rd('js/surface.js').match(/HSLAB\.bld\(/g)||[]).length>=3);
 const g=boot(),H=g.sb.HSLAB,D=g.sb.THEMEDATA.HSLAB,HEX=/^#[0-9a-f]{6}$/i;for(const q of D.BLD)ok(q.length===4&&q.every(c=>HEX.test(c)));
 const V={K:10,cx:206,rx:0,Ys:400,w:412};{const {c,n}=cvs();H.on=false;H.bld(c,V,-10,10,9,10,0);eq(n.c,0,'rejtett sávnál semmit')}
 {const {c}=cvs();H.draw(c,400,412,915,0,206,10,1,0)}ok(H.on);
 for(const a of[[-10,10,9,10,0],[-10,10,9,10,99],[10,-10,9,10,0],[NaN,1,9,10,0],[-10,10,0,10,0],[-10,10,9,0,0],[-10,10,9,1e6,0],[-1e6,1e6,9,10,0],[-15,15,17.6,6,7,16.6],[-15,15,17.6,6,7,99]]){const {c,n}=cvs();H.bld(c,V,...a);ok(!n.bad,String(a))}
 for(const a of[[0,.8,16,6,7],[NaN,1,1,1,1],[0,1,0,6,7],[0,1,5,1e6,7]]){const {c,n}=cvs();H.post(c,V,...a);ok(!n.bad,String(a))}
 for(const V2 of[{K:NaN,cx:0,rx:0,Ys:0,w:1},{K:Infinity,cx:0,rx:0,Ys:0,w:1},null]){const {c,n}=cvs();H.bld(c,V2,-1,1,1,1,0);H.post(c,V2,0,1,1,1,0);ok(!n.bad)}
 const s=rd('js/hd2dslab.js');for(const [a,b] of[[' bld(x,V',' // hátsó oszlop'],[' post(x,V',' // a sáv képpont']]){const i=s.indexOf(a),j=s.indexOf(b,i);ok(i>0&&j>i);ok(!/=>|\bnew\b|`|\[\s*\]|=\[|,\[|\+'|'\+/.test(s.slice(i,j)),a)}});
t('párkányok, perem, fénytócsa: bekötve (csak Dioráma, domb nélkül), rossz bemenetre nem ad ki nem véges számot',()=>{const h=rd('index.html'),g=boot(),H=g.sb.HSLAB;
 ok(/if\(wbx&&!hill&&window\.HSLAB\)try\{HSLAB\.cut\(x,LY,SY,Ys,w,h,rx,cx,K\)\}/.test(h));ok(/if\(wbx&&window\.HSLAB\)HSLAB\.lip\(x,Ys,w,rx,cx,K,day\)/.test(h));ok(/if\(wbx&&window\.HSLAB\)HSLAB\.pool\(x,lp\+13,1-day\)/.test(h));
 const LY=[[0,0,3],[0,3,40],[0,40,400]],SY=m=>300+m*10;H.draw(cvs().c,300,412,915,0,206,10,1,0);
 for(const [Ys,rx,K,sy] of[[300,0,10,SY],[300,260,10,SY],[NaN,0,10,SY],[300,NaN,10,SY],[300,0,0,SY],[300,0,Infinity,SY],[300,0,10,()=>NaN],[300,0,10,null]]){const {c,n}=cvs();H.cut(c,LY,sy,Ys,412,915,rx,206,K);H.lip(c,Ys,412,rx,206,K,1);H.pool(c,206,.8);H.pool(c,NaN,1);H.pool(c,206,NaN);ok(!n.bad,String([Ys,rx,K]))}
 const {c,n}=cvs();H.cut(c,null,SY,300,412,915,0,206,10);ok(n.c===0)});
t('verzió: VER 6.08, sw gyorsítótár v206',()=>{ok(/VER='6\.08'/.test(rd('index.html')));ok(/V='drillup-v206'/.test(rd('sw.js')))});
};
