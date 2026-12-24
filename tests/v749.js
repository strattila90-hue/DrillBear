'use strict';
/* Zuhanás-gyorsítás: sütött darabok a videokártyán (js/wchunkgl.js), mozgásirányú előre sütés, C-készlet emelkedés közben, homály a kőzettel együtt. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const rig=(tn,w,h,dp)=>{const g=boot(),sb=g.sb,W=sb.WCH,cx=()=>new Proxy({canvas:{}},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>{o[k]=v;return true}});
 sb.document.createElement=()=>({width:0,height:0,getContext:cx});for(const k of['STRA','HROCK'])sb[k]={draw(){}};sb.HSLAB=Object.assign({},sb.HSLAB,{cut(){}});sb.ORB=Object.assign({},sb.ORB,{c2d(){},ok:()=>true});sb.HGND=Object.assign({},sb.HGND,{decor(){},ok:()=>true});sb.tunLoop=()=>{};
 W.off=false;W.flush();sb.GPUB=null;sb.performance={now:()=>0};g.T.S.tn=tn||[[0,0,0,3000,Date.now()]];const x=cx(),LY=sb.LY||g.T.LY;w=w||394;h=h||853;dp=dp||2;
 const fr=(ry,rx)=>{const v=W.frame(x,dp,w,h,w/2,h/2,rx||0,ry,10,h/2-ry*10,LY);W.P.lcc='#abc';return v};return{g,sb,W,x,fr,D:sb.WCHDATA}};
group('v749) zuhanás: videokártyás kőzetdarabok, előre sütés, homály');
t('álló gépnél a sütés leáll: nincs egymást kiürítő perem, bármilyen állásban',()=>{for(const dp of[1,2,3.25])for(let q=0;q<8;q++){const r=rig(null,0,0,dp),W=r.W;for(let i=0;i<120;i++){r.fr(1500+q*3.1,q*1.7);W.draw(r.x,W.A);W.draw(r.x,W.B)}
  const b=W.st.built,e=W.st.evict;for(let i=0;i<30;i++){r.fr(1500+q*3.1,q*1.7);ok(W.draw(r.x,W.A)&&W.draw(r.x,W.B),'teljes kép');}eq(W.st.built,b,'dp '+dp+' állás '+q);eq(W.st.evict,e)}});
t('gyors mozgásnál a mozgás irányában sül előre (le és fel), a memória-korláton belül',()=>{for(const s of[1,-1]){const r=rig(),W=r.W,D=r.D;let d=1500;for(let i=0;i<60;i++){d+=s*.4;r.fr(d);W.draw(r.x,W.A);W.draw(r.x,W.B)}
  ok(W.dy*s>D.FAST_PX,'sebesség '+W.dy);const j=s>0?W.A.j1+1:W.A.j0-1;let n=0;for(let i=W.A.i0;i<=W.A.i1;i++)if(W.A.map.has(W.key(i,j)))n++;ok(n>0,'következő sor '+s);ok(W.A.map.size+W.B.map.size<=D.MEM_CH)}});
t('emelkedéskor a felszíni járatdarabok előre elkészülnek, a váltáskor nem kell sütni; üres darabnak nincs vászna',()=>{const r=rig(null,1100),W=r.W;let d=150,b=-1;for(;d>30;d-=.4){const dp=r.fr(d);if(dp){W.draw(r.x,W.A);W.draw(r.x,W.B);W.warm()}else{b=W.st.built;ok(W.C.map.size>0,'C kész');W.draw(r.x,W.C);break}}
  ok(b>0,'váltás megvolt');ok(W.st.built-b<=1,'a váltáskor legfeljebb egy darab: '+(W.st.built-b));let e=0;W.C.map.forEach(t=>{if(!t.cv)e++});ok(e>0,'üres darab vászon nélkül')});
t('warm: lefelé, állva és mélyen nem dolgozik; járat nélkül és hibás listával sincs hiba',()=>{const r=rig(),W=r.W;for(let i=0;i<20;i++){r.fr(100+i);W.warm()}eq(W.C.map.size,0);for(let i=0;i<20;i++){r.fr(1500-i);W.warm()}eq(W.C.map.size,0);r.g.T.S.tn=[];r.fr(1400);eq(W.hasTun(0,0),false);r.g.T.S.tn=[null];eq(W.hasTun(0,0),false);r.g.T.S.tn=null;eq(W.hasTun(0,0),true)});
t('videokártyás készlet: darabonként egy feltöltés; az elveszett textúra újra sül; váltáskor kiürül',()=>{const r=rig(),W=r.W;let up=0,dr=0;const dead=new Set();r.sb.WGL=Object.assign({},r.sb.WGL,{tile:()=>({cv:{width:r.D.SZ,height:r.D.SZ},c:r.x,u:0,gl:true}),up(){up++},live:t=>!dead.has(t),drop(){dr++}});
  W.mode(W.A,true);for(let i=0;i<60;i++){r.fr(1500);W.fit(W.A)}const n=up;ok(n>0);eq(W.draw(r.x,W.A),false,'2D-ben nem másolódik');for(let i=0;i<20;i++){r.fr(1500);ok(W.fit(W.A))}eq(up,n,'nincs új feltöltés');
  dead.add(W.A.map.get(W.key(W.A.i0,W.A.j0)));r.fr(1500);ok(W.fit(W.A));eq(up,n+1,'pótolva');eq(dr,1);W.mode(W.A,false);eq(W.A.map.size,0);ok(dr>1,'a fölösleg felszabadul')});
t('homálysávok = a js/hd2dfx.js tilt0 képlete; hibás kameránál a teljes sáv, sosem negatív',()=>{const g=boot(),G=g.sb.WGL,T=g.sb.THEMEDATA;const f=(k,cy,K,zo,hv)=>{const hp=hv*k,sz=Number.isFinite(cy)&&K>0?cy*zo:-1,sm=K*T.TILT_SAFE_M*zo;return sz>0?[Math.max(0,Math.min(hp*T.TILT_TOP,Math.floor((sz-sm)*k/T.TILT_Q)*T.TILT_Q)),Math.max(0,Math.min(hp*T.TILT_BOT,Math.floor((hp-(sz+sm)*k)/T.TILT_Q)*T.TILT_Q))]:[hp*T.TILT_TOP,hp*T.TILT_BOT]};
  for(const a of[[2,270,10,1,515],[3.25,200,14,1.4,480],[1,20,10,1,515],[1,NaN,10,1,515]]){const R=G.bands(1700,...a),e=f(...a);near(R[0],e[0],1e-9);near(R[1],e[1],1e-9);ok(R[0]>=0&&R[1]>=0)}});
t('izzó réteg a képen: a B-készlet a 2D úton marad; Pixi nélkül minden a régi úton, hiba nélkül',()=>{const r=rig(),G=r.sb.WGL,LY=r.sb.LY||r.g.T.LY,li=r.sb.THEMEDATA.HTEX.GLOW_LY[0];ok(G.hot(LY,LY[li][1]+5,LY[li][1]+50));ok(!G.hot(LY,100,150));
  ok(G.frame(r.x,2,394,853,197,426,0,1500,10,426-15000,LY,'#abc'));ok(!G.A&&!G.B&&!G.all&&!G.tilt);eq(r.W.A.gl,false)});
t('bekötés: lista, sorrend, sw.js, profilozó; képkockánként nincs foglalás',()=>{const ix=rd('index.html'),s=rd('js/wchunkgl.js');ok(ix.indexOf('js/wchunk.js"')<ix.indexOf('js/wchunkgl.js"')&&ix.includes('js/wchunkgl.js"'));ok(rd('sw.js').includes("'js/wchunkgl.js'"));ok(/\['WGL','frame'\]/.test(rd('js/fprof.js')));
  const b=s.slice(s.indexOf(' hide(){'),s.indexOf('\n};\nW.WGL')).replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\.map\(|\.forEach\(|\.slice\(|\.push\(/);ok(!m,'foglalás: '+(m&&m[0]))});
};
