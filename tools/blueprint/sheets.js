/* Tervlapok 3/3: négy kézzel rajzolt tervlap (oldalnézet, metszet, működés, kanyar) -> docs/tervlapok/*.jpg. Méretek a gép saját méterében (a: hossz, a fej alapja 0; h: magasság). */
// A játék képei (assets/sheets/s1–s4.webp, felirat nélkül) és a feliratok helye (data/sheets.js) is itt készülnek.
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),path=require('path'),D=process.argv[2]||'.',OUT=path.join(__dirname,'..','..','docs','tervlapok');
const b64=(f,t)=>`data:${t};base64,`+fs.readFileSync(f).toString('base64'),G=JSON.parse(fs.readFileSync(path.join(D,'geo.json')));
const face=(n,f,w)=>['latin','latin-ext'].map((r,i)=>`@font-face{font-family:${n};src:url(${b64(path.join(__dirname,`${f}-${r}-${w}-normal.woff2`),'font/woff2')});unicode-range:${i?'U+0100-02BA,U+1E00-1E9F':'U+0000-00FF,U+2000-206F,U+2122,U+2190-2193,U+2212'}}`).join('');
const html=`<style>${face('PH','patrick-hand',400)}${face('CV','caveat',700)}body{margin:0;background:#184a84}svg{display:block}text{fill:#eef5fb;font-family:PH}.h{font-family:CV;font-weight:700}</style><div id="r"></div>`;
const draw=(n,G,IM,bare)=>{const TX=[],mc=document.createElement('canvas').getContext('2d'),mw=(t,z,h)=>{mc.font=(h?'700 ':'')+z+'px '+(h?'CV':'PH');return mc.measureText(t).width};
 let s=11*n;const R=()=>{s=(s*16807)%2147483647;return s/2147483647},J=k=>(R()-.5)*2*k,W='#eef5fb',O='#ffb26b',B='#1a4d88',o=[],f=v=>v.toFixed(1);
 const add=x=>o.push(x);
 // kézi vonal: kétszer húzva, enyhén ívelve, a végén túlfutva
 const P=(d,c,w,x='')=>add(`<path d="${d}" fill="none" stroke="${c||W}" stroke-width="${w||1.5}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`);
 const L=(x0,y0,x1,y1,c,w,k=1,x)=>{const l=Math.hypot(x1-x0,y1-y0),j=Math.min(2.2,.5+l*.006)*k;let d='';for(let i=0;i<2;i++)d+=`M${f(x0+J(j))} ${f(y0+J(j))}Q${f((x0+x1)/2+J(j*1.4))} ${f((y0+y1)/2+J(j*1.4))} ${f(x1+J(j))} ${f(y1+J(j))}`;P(d,c,w,x)};
 const fill=(p,c,op=1)=>add(`<path d="M${p.map(q=>f(q[0])+' '+f(q[1])).join('L')}Z" fill="${c}" fill-opacity="${op}"/>`);
 const poly=(p,c,w,bg)=>{if(bg)fill(p,bg);for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];L(a[0],a[1],b[0],b[1],c,w)}};
 const rc=(x,y,w,h,c,lw,bg)=>poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c,lw,bg);
 const el=(x,y,r,q=r,c,w,bg)=>{if(bg)add(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(q)}" fill="${bg}"/>`);let d='';for(let k=0;k<2;k++){const a0=J(.6),j=.025+.6/Math.max(r,8);for(let i=0;i<=13;i++){const a=a0+i/12*6.283,e=1+J(j);d+=(i?'L':'M')+f(x+r*e*Math.cos(a))+' '+f(y+q*e*Math.sin(a))}}
  add(`<path d="${d}" fill="none" stroke="${c||W}" stroke-width="${w||1.5}" stroke-linejoin="round" style="stroke-linecap:round"/>`)};
 let cid=0;const hatch=(p,g=8,c=W,op=.45,sl=1,w=1)=>{const id='c'+cid++;add(`<clipPath id="${id}"><path d="M${p.map(q=>f(q[0])+' '+f(q[1])).join('L')}Z"/></clipPath><g clip-path="url(#${id})" opacity="${op}">`);const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),h=y1-y0;for(let x=x0-h;x<x1+h;x+=g*(1+J(.12)))P(`M${f(x+J(1))} ${f(sl>0?y1:y0)}L${f(x+h+J(1))} ${f(sl>0?y0:y1)}`,c,w);add('</g>')};
 // kézi nyíl: ívelt szár, nyitott hegy a (x1, y1) ponton
 const ar=(x0,y0,x1,y1,bend=0,c=W,w=1.8)=>{const l=Math.hypot(x1-x0,y1-y0)||1,mx=(x0+x1)/2-(y1-y0)/l*bend,my=(y0+y1)/2+(x1-x0)/l*bend;P(`M${f(x0)} ${f(y0)}Q${f(mx)} ${f(my)} ${f(x1)} ${f(y1)}`,c,w);P(`M${f(x0+J(1.5))} ${f(y0+J(1.5))}Q${f(mx+J(2))} ${f(my+J(2))} ${f(x1)} ${f(y1)}`,c,w*.6);
  const a=Math.atan2(y1-my,x1-mx),q=6+w*3;for(const e of[.42,-.46])P(`M${f(x1)} ${f(y1)}L${f(x1-q*Math.cos(a+e))} ${f(y1-q*Math.sin(a+e))}`,c,w)};
 // felirat; bare: a játék képe felirat nélküli, a szöveg a data/sheets.js-be kerül [x, y, méret, szöveg, igazítás, címbetű, szín, fedés, forgatás, szélesség, sorok, sorköz]
 const rec=(x,y,z,t,o,w,n,lh)=>TX.push([Math.round(x*10)/10,Math.round(y*10)/10,z,String(t),o.a==='middle'?1:o.a==='end'?2:0,o.h?1:0,o.c===O?1:0,o.o||1,o.r||0,Math.ceil(w),n,lh]);
 // több soros bekezdés: a sorok egy szövegként fordulnak
 const Q=(x,y,l,z,lh,o={})=>{if(bare)rec(x,y,z,l.join(' '),o,o.w||Math.max(...l.map(t=>mw(t,z,o.h)))*1.12,o.n||l.length,lh);else l.forEach((t,i)=>T(x,y+i*lh,t,z,o))};
 const T=(x,y,t,z=17,o={})=>bare?t!==''&&rec(x,y,z,t,o,o.w||mw(String(t),z,o.h)*1.3+6,1,z*1.1):add(`<text x="${f(x)}" y="${f(y)}" font-size="${z}" ${o.h?'class="h"':''} text-anchor="${o.a||'start'}" ${o.c?`style="fill:${o.c}"`:''} ${o.r?`transform="rotate(${o.r} ${f(x)} ${f(y)})"`:''} opacity="${o.o||1}">${t}</text>`);
 // sorszámozott felirat: szám körben, név, alatta jegyzet; nyíl a mutatott pontra
 const N=(k,x,y,name,note,to,from,bend=12,c=W,nw=0)=>{if(to)ar(from[0],from[1],to[0],to[1],bend,W,1.7);el(x+13,y-8,13,13,c,1.6,B);T(x+13,y-2,k,17,{a:'middle',c});T(x+33,y,name,23,{h:1,c});if(note)Q(x+33,y+19,note,16,17.5,{o:.92,w:nw||Math.max(150,...note.map(t=>mw(t,16)))*1.1,n:nw?4:0})};
 const dim=(x0,y0,x1,y1,t,dx,dy,r)=>{ar((x0+x1)/2,(y0+y1)/2,x0,y0,0,W,1.2);ar((x0+x1)/2,(y0+y1)/2,x1,y1,0,W,1.2);const e=y0===y1?[0,9]:[9,0];L(x0-e[0],y0-e[1],x0+e[0],y0+e[1],W,1.2);L(x1-e[0],y1-e[1],x1+e[0],y1+e[1],W,1.2);T((x0+x1)/2+dx,(y0+y1)/2+dy,t,20,{a:'middle',h:1,r})};
 const Wd=1600,Hd=1130;
 add(`<defs><radialGradient id="v" cx=".5" cy=".45" r=".8"><stop offset="0" stop-color="#2560a3"/><stop offset=".65" stop-color="#1a4d88"/><stop offset="1" stop-color="#103563"/></radialGradient><filter id="pn" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".035 .05" numOctaves="4" seed="${n}"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 .55 0 0 0 -.2"/></filter></defs><rect width="${Wd}" height="${Hd}" fill="url(#v)"/><rect width="${Wd}" height="${Hd}" filter="url(#pn)" opacity=".28"/>`);
 for(let x=20;x<Wd;x+=20)add(`<path d="M${x} 0V${Hd}" stroke="#fff" stroke-opacity="${x%100?.045:.1}"/>`);for(let y=20;y<Hd;y+=20)add(`<path d="M0 ${y}H${Wd}" stroke="#fff" stroke-opacity="${y%100?.045:.1}"/>`);
 rc(24,24,Wd-48,Hd-48,W,2);rc(32,32,Wd-64,Hd-64,W,1);
 const head=(t,sub)=>{T(60,92,t,58,{h:1});P(`M62 106Q240 ${100+J(3)} ${f(70+t.length*21)} 104`,W,2);T(62,133,sub,20)};
 const stamp=(no,t)=>{const x=1262,y=1010;rc(x,y,306,88,W,1.6,B);L(x,y+30,x+306,y+30);L(x+206,y+30,x+206,y+88);T(x+12,y+22,'DrillBear™ · M.E.D.V.E. fúrógép',18);T(x+12,y+56,t,25,{h:1});T(x+12,y+78,'kézi vázlat, a játék gépe után',15,{o:.85,w:188});T(x+256,y+52,'lap',15,{a:'middle'});T(x+256,y+79,no+' / 4',27,{a:'middle',h:1})};
 // a gép képe: M képpont/m, (X, Y) a fej alapjának tengelye a lapon; forgatás, vágás méterben
 const img=(k,M,X,Y,x='')=>{const q=M/G.s;add(`<g transform="translate(${X} ${Y})"><g transform="${x}"><image href="${IM[k]}" x="${f(-G.ox*q)}" y="${f(-G.oy*q)}" width="${f(G.w*q)}" height="${f(G.h*q)}"/></g></g>`)};
 const gear=(x,y,r,t,c,bg)=>{let p=[];for(let i=0;i<t*4;i++){const a=i/(t*4)*6.283,e=i%4<2?r:r*.82;p.push([x+e*Math.cos(a),y+e*Math.sin(a)])}if(bg)fill(p,bg);add(`<path d="M${p.map(q=>f(q[0]+J(.5))+' '+f(q[1]+J(.5))).join('L')}Z" fill="none" stroke="${c||W}" stroke-width="1.5" stroke-linejoin="round"/>`);el(x,y,r*.3,r*.3,c)};
 const LI=1.6;
 // a domború fej alakja: [hossz, sugár] a tövétől a csúcsig (data/jturn.js CONE, tools/head3d.py)
 const DOME=[[-1.02,2.05],[-.83,2.02],[-.64,1.94],[-.45,1.82],[-.26,1.66],[-.07,1.46],[.13,1.22],[.32,.93],[.51,.58],[.62,.32],[.7,0]];

 if(n===1){head('Mi hol van?','A fúrógép oldalnézete a felszínen, kitolt futóművel');
  const M=73,X=1296,Y=652,p=(a,h)=>[X+a*M,Y+(h-LI)*M],g=(a,b)=>[X+a*M,Y+b*M];img('side',M,X,Y);
  {const y=g(0,2.2)[1];L(150,y,1450,y,W,2);for(let x=160;x<1450;x+=26)L(x,y+2,x-13,y+15,W,1,.6)}
  // felül
  N(1,60,172,'Porszemcse-generátor',['Végső tartalék: üres tanknál a levegő','porából termel egy kevés üzemanyagot.'],p(-12.95,-2.55),[250,216],-16);
  N(2,372,172,'Kazán és kémény',['Magától tüzel, és ha túl nagy','a nyomás, magától enged a szelepen.'],p(-11.42,-3.4),[470,216],10);
  N(3,662,172,'Műszerárboc',['Radar, műszeróra, szélmérő.','Fúráskor behúzódik.'],p(-7.95,-4.0),[690,216],10);
  N(4,892,172,'Kormányhengerek',['Négy hidraulikus henger hajlítja','a gépet kanyarban.'],p(-4.9,-1.4),[985,216],10);
  N(5,1192,172,'Dörzspajzs',['Kanyarban kitolódik, és lehordja','a falat, hogy a farok is elférjen.'],p(-3,-2.05),[1240,216],14);
  N(6,1330,322,'Fényszórók',['Elöl kettő, fent és lent.'],p(-1.62,-2.42),[1326,322],16);
  N(7,1360,430,'Fúrófej',['Hornyolt kúp. Az első','kb. 1 m/s-mal halad,','a legjobb 65 m/s-mal.'],p(.05,-.6),[1392,510],-12,W,134);
  // bal
  N(8,46,392,'Létra',['A tetőre vezet.'],p(-12.95,-.6),[190,402],-14);
  N(9,46,756,'Farokgarat',['Itt hullik ki a','felaprított kőzet.'],p(-13.45,.95),[170,738],18);
  // alul
  N(10,60,900,'Szállítócsiga',['Forgó csavar a test oldalán:','hátrahordja a törmeléket.'],p(-12,.95),[215,876],-14);
  N(11,340,900,'Motortér',['A csapóajtó mögött ollós','emelő: a felszínen kiemeli','a motort, hogy lélegezzen.'],p(-11,.3),[400,876],-10);
  N(12,560,900,'Búvárajtó',['Szegecselt, zárkerekes,','mint egy tengeralattjárón.','Innen száll ki a legénység.'],p(-8.6,.42),[650,876],-14);
  N(13,800,900,'Oxigénpalack',['Szénszálas nyomástartály,','a fülke levegőjéhez.'],p(-7.1,-.32),[865,876],-10);
  N(14,1030,900,'Csukló',['A gép dereka: az elejét','és a hátulját köti össze,','legfeljebb 55°-ig hajlik.'],p(-5.1,.42),[1078,876],8);
  N(15,1262,900,'Daráló',['Két, egymással szemben forgó','fogas henger aprít.'],p(-2.6,.5),[1300,876],-10);
  N(16,1262,704,'Emelhető futómű',['A test 1,6 m-t emelkedik rajta,','a föld alatt behúzódik.'],g(-2.44,.27),[1256,694],6);
  N(17,1262,772,'Osztott lánctalp',['Két egység, a csuklóval fordul.'],g(-1.62,1.55),[1256,768],8);
  rc(60,992,900,92,W,1.5,B);[['Hossz','14,5 m'],['Szélesség','4,3 m'],['Járat','4,4 m'],['Kanyarsugár','9 m'],['Legénység','2 fő'],['Célmélység','6371 km']].forEach((q,i)=>{const u=82+i*148;T(u,1026,q[0],18,{o:.85});T(u,1062,q[1],29,{h:1,c:O});if(i)L(u-16,1002,u-16,1074,W,1)});
  const y=850;dim(g(-13.7,0)[0],y,g(.75,0)[0],y,'14,5 m',-60,-5);dim(1548,p(0,-4.55)[1],1548,g(0,2.2)[1],'kb. 8 m',-9,80,-90);stamp(1,'Oldalnézet')}

 if(n===2){head('Mi van belül?','Hosszmetszet: a páncél felénk eső oldala nélkül');
  T(610,92,'A narancsszín nyíl az energia útja, a széntől a fúrófejig.',19,{c:O});
  const M=72,X=1310,Y=690,p=(a,h)=>[X+a*M,Y+(h-LI)*M],x=a=>X+a*M,y=h=>Y+(h-LI)*M;img('side',M,X,Y);
  {const yy=Y+2.2*M;L(110,yy,1500,yy,W,2);for(let q=120;q<1500;q+=26)L(q,yy+2,q-13,yy+15,W,1,.6)}
  // nyitott páncél: a fal sraffozott metszete, belül üres
  const cut=(I,E)=>{fill(E,B);hatch(E,7,W,.75,1,1.2);poly(E,W,2.2);poly(I,W,1.8,'#174680')};
  cut([p(-13.75,-1.05),p(-13.2,-1.58),p(-5.72,-1.58),p(-5.72,1.58),p(-13.2,1.58),p(-13.75,1.05)],[p(-13.98,-1.15),p(-13.3,-1.81),p(-5.5,-1.81),p(-5.5,1.81),p(-13.3,1.81),p(-13.98,1.15)]);
  cut([p(-4.5,-1.56),p(-1.85,-1.56),p(-1.85,1.56),p(-4.5,1.56)],[p(-4.72,-1.8),p(-1.62,-1.8),p(-1.62,1.8),p(-4.72,1.8)]);
  // harmonika
  {const E=[p(-5.5,-1.5),p(-4.72,-1.5),p(-4.72,1.5),p(-5.5,1.5)];fill(E,'#174680');for(const h of[-1.5,1.5])for(let i=0;i<4;i++){const a=-5.5+i*.195;L(x(a),y(h),x(a+.0975),y(h*.84));L(x(a+.0975),y(h*.84),x(a+.195),y(h))}}
  // padló, válaszfalak
  rc(x(-13.72),y(.52),7.98*M,.09*M,W,1.3,B);rc(x(-9.4),y(-1.58),.1*M,2.1*M,W,1.3,B);rc(x(-12.75),y(.6),.07*M,.98*M,W,1.2,B);rc(x(-9.35),y(.6),.07*M,.98*M,W,1.2,B);
  // tűztér és kazáncső
  rc(x(-13.2),y(-1.0),1.15*M,1.5*M,W,1.6,B);rc(x(-13.0),y(-.35),.75*M,.62*M,O,1.4);for(let i=0;i<5;i++){const q=x(-12.9+i*.14),b=y(.22);P(`M${f(q-5)} ${f(b)}Q${f(q-8)} ${f(b-16)} ${f(q)} ${f(b-26-R()*9)}Q${f(q+8)} ${f(b-14)} ${f(q+5)} ${f(b)}`,O,1.6)}
  L(x(-12.75),y(-1),x(-12.75),y(-1.35));L(x(-12.75),y(-1.35),x(-11.4),y(-1.35));L(x(-12.55),y(-1),x(-12.55),y(-1.18));L(x(-12.55),y(-1.18),x(-11.4),y(-1.18));
  // gőzgép: három henger, dugattyúk, főtengely, lendkerék
  for(let i=0;i<3;i++){const a=-11.75+i*.58,d=[0,.24,.1][i];rc(x(a),y(-1.05),.44*M,.72*M,W,1.6,B);rc(x(a+.05),y(-.92+d),.34*M,.2*M,W,1.4);hatch([p(a+.05,-.92+d),p(a+.39,-.92+d),p(a+.39,-.72+d),p(a+.05,-.72+d)],4);L(x(a+.22),y(-.72+d),x(a+.22+[.08,-.08,.06][i]),y(.12),W,2.2);el(x(a+.22+[.08,-.08,.06][i]),y(.14),5)}
  L(x(-11.8),y(.24),x(-9.9),y(.24),W,3);gear(x(-9.85),y(-.08),.42*M,14,W,B);
  // generátor
  rc(x(-13.4),y(.78),.55*M,.66*M,W,1.5,B);for(let i=0;i<6;i++)L(x(-13.33+i*.08),y(.84),x(-13.33+i*.08),y(1.38),W,1.3);L(x(-13.55),y(1.1),x(-12.8),y(1.1),W,2);P(`M${x(-13.1)} ${y(.95)}l-7 11h11l-7 12`,O,2);
  // tank
  {const a0=-12.55,a1=-9.5;P(`M${x(a0+.3)} ${y(.72)}H${x(a1-.3)}Q${x(a1)} ${y(.72)} ${x(a1)} ${y(1.1)}Q${x(a1)} ${y(1.48)} ${x(a1-.3)} ${y(1.48)}H${x(a0+.3)}Q${x(a0)} ${y(1.48)} ${x(a0)} ${y(1.1)}Q${x(a0)} ${y(.72)} ${x(a0+.3)} ${y(.72)}Z`,W,1.8);hatch([p(a0+.12,.98),p(a1-.12,.98),p(a1-.12,1.44),p(a0+.12,1.44)],9,W,.5,-1);P(`M${x(a0+.05)} ${y(.97)}q12 -6 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t20 0`,W,1.5);for(const a of[-11.7,-10.4])L(x(a),y(.72),x(a),y(1.48))}
  // hajtótengely: hajtómű, padló alatti tengely, kardáncsukló, főtengely
  gear(x(-9.05),y(1.08),.38*M,12,W,B);L(x(-9.6),y(.2),x(-9.08),y(.75),W,1.6);
  const sh=(a0,h0,a1,h1,r=.075)=>{const l=Math.hypot(a1-a0,h1-h0),u=-(h1-h0)/l*r,v=(a1-a0)/l*r;poly([p(a0+u,h0+v),p(a1+u,h1+v),p(a1-u,h1-v),p(a0-u,h0-v)],W,1.5,B)};
  sh(-8.7,1.08,-5.95,1.08);for(const a of[-8.1,-7.1,-6.2])rc(x(a),y(.93),.16*M,.3*M,W,1.4,B);sh(-5.95,1.08,-4.35,0);el(...p(-5.95,1.08),11,11,W,1.8,B);el(...p(-4.35,0),11,11,W,1.8,B);sh(-4.25,0,-.2,0,.1);
  // vezetőfülke: Max és Lina, pult, műszerek, árboc
  L(x(-7.52),y(-1.8),x(-7.52),y(-1.3),W,2);L(x(-7.4),y(-1.8),x(-7.4),y(-1.3),W,2);rc(x(-7.62),y(-1.3),.32*M,.16*M,W,1.4,B);
  const man=(a,girl)=>{const q=(u,h)=>p(a+u,h);// ülő alak, jobbra néz
   rc(x(a-.3),y(-.42),.09*M,.72*M,W,1.4,B);rc(x(a-.3),y(.08),.55*M,.1*M,W,1.4,B);L(...q(0,.18),...q(0,.5),W,2);
   poly([q(-.17,.08),q(-.14,-.48),q(.1,-.5),q(.16,.08)],W,1.6,B);hatch([q(-.17,.08),q(-.15,-.2),q(.13,-.2),q(.16,.08)],5);poly([q(-.1,-.06),q(.5,-.06),q(.5,.42),q(.38,.42),q(.38,.1),q(-.1,.1)],W,1.5,B);poly([q(.36,.42),q(.62,.42),q(.62,.5),q(.36,.5)],W,1.4,B);
   poly([q(-.02,-.42),q(.1,-.42),q(.32,-.2),q(.56,-.27),q(.57,-.18),q(.3,-.08)],W,1.4,B);el(...q(0,-.72),.18*M,.2*M,W,1.6,B);
   P(`M${q(-.18,-.72)}Q${q(-.18,-1)} ${q(.02,-.97)}Q${q(.2,-.96)} ${q(.18,-.8)}Q${q(0,-.86)} ${q(-.08,-.72)}Z`,W,1.4);hatch([q(-.2,-.68),q(-.18,-.95),q(.05,-1),q(.2,-.8),q(-.06,-.76)],3.4,W,.8);if(girl){P(`M${q(-.16,-.82)}Q${q(-.46,-.8)} ${q(-.36,-.36)}Q${q(-.26,-.5)} ${q(-.17,-.66)}`,W,1.6);hatch([q(-.16,-.82),q(-.4,-.78),q(-.36,-.4),q(-.18,-.62)],3.4,W,.8)}
   el(...q(.09,-.72),1.4,1.8,W,1.6);P(`M${q(.07,-.6)}q5 2 7 -1`,W,1.3)};
  man(-8.55);man(-7.35,1);
  poly([p(-6.72,.5),p(-6.72,-.1),p(-6.5,-.42),p(-6.1,-.6),p(-5.76,-.6),p(-5.76,.5)],W,1.7,B);for(const q of[[-6.35,-.12],[-6.02,-.2],[-6.35,.2],[-6.02,.16]]){el(...p(...q),9.5,9.5,W,1.3);L(...p(...q),x(q[0])+R()*8-2,y(q[1])-7,W,1.2)}rc(x(-6.45),y(-1.32),.62*M,.45*M,W,1.4,B);P(`M${x(-6.4)} ${y(-1.05)}l8 -6 6 9 8 -14 7 12 9 -5`,W,1.3);
  // raktér: ércdarabok a tengely fölött és alatt
  for(const[h0,h1]of[[-1.42,-.32],[.32,1.42]]){rc(x(-4.38),y(h0),1.85*M,(h1-h0)*M,W,1.5);for(let i=0;i<44;i++){const r=6+R()*8,cx=x(-4.38)+r+2+R()*(1.85*M-2*r-4),cy=y(h1)-r-1-R()*(h1-h0)*M*.55,k=5+(R()*3|0),q=[];for(let j=0;j<k;j++){const a=j/k*6.283+J(.3);q.push([cx+r*(1+J(.2))*Math.cos(a),cy+r*(1+J(.2))*Math.sin(a)])}poly(q,W,1.1,B)}}
  // fogaskoszorú, főcsapágy, a fej belseje
  gear(x(-2.25),y(0),.3*M,10,W,B);for(const h of[-1.5,1.22]){rc(x(-1.95),y(h),.28*M,.28*M,W,1.5,B);el(x(-1.81),y(h+.14),8,8)}rc(x(-2.02),y(-1.2),.13*M,2.4*M,W,1.5,B);for(let i=0;i<13;i++)L(x(-2.02),y(-1.1+i*.18),x(-1.89),y(-1.1+i*.18),W,1.1);
  {const c=[p(-1.02,0),...DOME.map(q=>p(q[0]-.12,q[1]*.88))];poly(c,W,1.8,'#174680');for(const i of[2,4,6])L(x(DOME[i][0]-.12),y(0),x(DOME[i][0]-.12),y(DOME[i][1]*.88),W,1.4);sh(-1.6,0,.5,0,.09)}
  // energiaút
  const E=(a,b,k)=>ar(...p(...a),...p(...b),k,O,3);E([-12.35,-.05],[-11.7,-.35],-8);E([-10.35,-.62],[-9.9,-.45],-8);E([-9.75,.38],[-9.35,.98],8);E([-8.55,.78],[-6.4,.78],0);E([-5.75,.72],[-4.55,-.12],-8);E([-3.95,-.18],[-2.65,-.18],0);E([-1.45,.3],[.05,.3],0);
  // feliratok
  N(1,60,190,'Tűztér és kazán',['A szén hője gőzt fejleszt. Később','gázolaj, majd urán a tüzelő.'],p(-12.65,-.62),[222,232],14);
  N(2,352,190,'Hajtómotor',['Az első gép 0,2 MW-os,','a tizedik 30 000 MW-os.'],p(-11.62,-.95),[462,232],-10);
  N(3,612,190,'Vezetőfülke',['Max és Lina helye, műszerfallal és','a fúrófejet figyelő hőkamerával.'],p(-8.35,-1.2),[690,232],14);
  N(4,930,190,'Csukló és kardántengely',['A tengely a hajlított gépben','is átviszi a forgást.'],p(-5.0,.2),[1010,232],-22);
  N(5,1232,190,'Raktér',['Az értékes érc ide kerül.','600 kg-tól 50 000 tonnáig.'],p(-3.4,-1.2),[1270,232],-12);
  N(6,1352,330,'Főcsapágy',['Ez tartja a forgó','fejet, és állja','a kőzet nyomását.'],p(-1.78,-1.3),[1346,336],14);
  N(7,60,888,'Generátor',['Áram a lámpáknak és a','rendszereknek; segíti','a fúrást is.'],p(-13.1,1.4),[170,866],-16);
  N(8,290,888,'Üzemanyagtartály',['300 kg-tól 16 000 tonnáig.','Üresen a gép megáll, de','nem vész el.'],p(-11.2,1.35),[390,866],-10);
  N(9,540,888,'Hajtómű és tengely',['A fülke padlója alatt fut','előre, a csuklóig.'],p(-7.6,1.15),[640,866],-10);
  N(10,790,888,'Páncél',['A bádog 80 °C-ig bírja,','a legjobb 9000 °C-ig','és 1000 GPa-ig.'],p(-6.4,1.72),[850,866],-8);
  N(11,1010,888,'Fogaskoszorú',['Lassú, de óriási erejű','forgássá alakítja','a tengely fordulatát.'],p(-1.96,.95),[1130,866],-40);
  N(12,1262,888,'Üreges fúrófej',['Merevítőbordák, köztük a','főtengely, a csúcsig.'],p(-.4,.75),[1350,866],16);
  // két végpont
  {const X0=60,Y0=962;rc(X0,Y0,900,134,W,1.5,B);T(X0+14,Y0+30,'Roncstelepről a Föld közepéig',25,{h:1});const c=[X0+14,X0+190,X0+330,X0+500,X0+625,X0+765];[['','Motor','Páncél','Fúrófej','Tartály','Raktér'],['Az első gép','0,2 MW','80 °C','60 MPa','300 kg','600 kg'],['A legjobb gép','30 000 MW','9000 °C','12 000 MPa','16 000 t','50 000 t']].forEach((r,i)=>r.forEach((t,j)=>T(j&&!i?c[j]:c[j],Y0+[58,88,116][i],j||i?t:'',i&&!j?19:18,{o:i?1:.85,c:i===2&&j?O:undefined})));L(X0+12,Y0+66,X0+885,Y0+66,W,1)}
  stamp(2,'Hosszmetszet')}

 if(n===3){head('Hogyan működik?','Fúrás közben: az árboc, a kazán és a futómű behúzva');
  const M=70,X=1130,Y=440,x=a=>X+a*M,y=h=>Y+h*M,p=(a,h)=>[x(a),y(h)],top=y(-2.22),bot=y(2.22);
  // kőzet és járat
  const rock=[[60,215],[1540,215],[1540,665],[60,665]],dm=DOME.map(q=>[x(q[0]+.14),q[1]*M*1.08]),tun=`M60 ${top}`+dm.map(q=>`L${f(q[0])} ${f(Y-q[1])}`).join('')+dm.slice(0,-1).reverse().map(q=>`L${f(q[0])} ${f(Y+q[1])}`).join('')+`L${f(dm[0][0])} ${bot}H60Z`;
  add(`<clipPath id="rk" clip-rule="evenodd"><path clip-rule="evenodd" d="M60 215H1540V665H60Z ${tun}"/></clipPath><g clip-path="url(#rk)">`);hatch(rock,13,W,.3,1,1.1);for(let i=0;i<90;i++){const a=60+R()*1480,b=215+R()*450,r=5+R()*15,k=5+(R()*3|0),q=[];for(let j=0;j<k;j++){const t=j/k*6.283;q.push([a+r*(1+J(.25))*Math.cos(t),b+r*.7*(1+J(.25))*Math.sin(t)])}poly(q,W,1,'#1d5290')}
  for(let i=0;i<9;i++){const b=Y+(i-4)*30,h=Math.abs(i-4)*30/M/1.08,k=DOME.findIndex(q=>q[1]<=h),q0=DOME[k-1]||DOME[k],q1=DOME[k],a=x(q0[0]+.18+(q1[0]-q0[0])*(q0[1]-h)/((q0[1]-q1[1])||1))+J(6);let d=`M${f(a)} ${f(b)}`,u=a,v=b;for(let j=0;j<5;j++){u+=9+R()*13;v+=J(10)+(i-4)*2;d+=`L${f(u)} ${f(v)}`}P(d,W,1.6)}add('</g>');
  P(`M60 ${top}`+Array.from({length:52},(_,i)=>`L${f(60+(x(-.95)-60)*(i+1)/52)} ${f(top+J(3))}`).join('')+dm.map(q=>`L${f(q[0]+J(2))} ${f(Y-q[1]+J(2))}`).join('')+dm.slice(0,-1).reverse().map(q=>`L${f(q[0]+J(2))} ${f(Y+q[1]+J(2))}`).join('')+Array.from({length:52},(_,i)=>`L${f(x(-.95)-(x(-.95)-60)*(i+1)/52)} ${f(bot+J(3))}`).join(''),W,2.2);
  img('up',M,X,Y);
  // forgás a fej körül, előretolás, törmelék útja
  P(`M${x(-.75)} ${y(-1.75)}Q${x(.35)} ${y(-1.3)} ${x(.2)} ${y(-.5)}`,O,3);ar(x(.23),y(-.7),x(.02),y(.05),-10,O,3);ar(x(1.25),Y,x(3.1),Y,0,O,4);T(x(1.45),Y-14,'előre',22,{h:1,c:O});
  ar(x(-.5),y(1.5),x(-1.9),y(1.9),8,O,3);ar(x(-2.2),y(.95),x(-3.05),y(.35),-10,O,3);ar(x(-4.4),y(.86),x(-6.2),y(1.02),0,O,3);ar(x(-7),y(1.02),x(-9.3),y(1.02),0,O,3);ar(x(-10),y(1.02),x(-12.6),y(1.02),0,O,3);
  for(let i=0;i<46;i++){const r=3+R()*6,u=R(),a=95+u*105,b=bot-r-R()*70*Math.sin(u*2.6),q=[];for(let j=0;j<5;j++){const t=j/5*6.283;q.push([a+r*(1+J(.25))*Math.cos(t),b+r*(1+J(.25))*Math.sin(t)])}poly(q,W,1.1,B)}ar(x(-13.7),y(1.05),x(-14.05),bot-46,10,O,3);
  ar(x(-3.1),y(-1.95),x(-3.1),top-24,0,W,2.6);ar(x(-3.1),y(1.95),x(-3.1),bot+24,0,W,2.6);
  N(1,1240,168,'A fej forog és őröl',['A hornyolt kúp szétmorzsolja','a kőzetet maga előtt.'],p(.35,-.55),[1290,214],-40);
  N(2,896,168,'A pajzs kitámaszt',['Hidraulika feszül a falnak,','hogy a gép ne forduljon el.'],p(-2.75,-2.28),[960,214],8);
  N(3,560,168,'A daráló aprít',['Két fogas henger töri tovább,','ami a fej mögött bejut.'],p(-3.35,-.45),[700,214],-24);
  N(4,262,168,'A csiga hátravisz',['Mint a húsdarálóban: a forgó','csavar tolja a törmeléket.'],p(-10.6,.65),[340,214],20);
  N(5,64,168,'Garat',['Kihullik.'],[x(-13.55),y(.75)],[108,196],10);
  // négy vázlat
  const bx=[60,362,664,966],ti=['Felállás','Kanyar','Zuhanófék','Haza'];
  const box=(i,l)=>{rc(bx[i],690,290,400,W,1.5,'#19497f');T(bx[i]+14,722,ti[i],28,{h:1});Q(bx[i]+14,1040+(2-l.length)*18+18,l,16,18,{w:268})};
  box(0,['A hidraulika az orra állítja a gépet,','a daru közben a farkát húzza.','Innen indul lefelé a fúrás.']);
  {const m=11.5,gx=bx[0]+150,gy=900;L(bx[0]+16,gy,bx[0]+274,gy,W,1.8);for(let i=0;i<13;i++)L(bx[0]+26+i*20,gy+2,bx[0]+18+i*20,gy+11,W,1,.6);add('<g opacity=".38">');img('up',m,gx+58,gy-26,'rotate(0)');add('</g><g opacity=".65">');img('up',m,gx+48,gy-16,'rotate(45)');add('</g>');img('up',m,gx+40,gy-10,'rotate(90)');ar(gx-105,gy-62,gx+14,gy-166,-46,O,3)}
  box(1,['A csukló behajlik, a belső oldalon','a dörzspajzs szélesíti a járatot.','Legkisebb sugár: 9 m.']);
  {const m=11,cx=bx[1]+36,cy=770,q=9*m;for(const r of[q*1.95-2.3*m,q*1.95+2.3*m]){P(`M${cx} ${cy+0}`,W);P(`M${f(cx)} ${f(cy+q*1.95-r+40)}`,W)}
   const rr=150,ox=bx[1]+70,oy=960;/* ív középpontja */for(const r of[rr-26,rr+26])P(`M${ox-40} ${oy-r}H${ox}A${r} ${r} 0 0 1 ${ox+r} ${oy}V${oy+16}`,W,1.8);P(`M${ox-40} ${oy-rr}H${ox}A${rr} ${rr} 0 0 1 ${ox+rr} ${oy}`,O,1.4,'stroke-dasharray="7 7"');
   const a=.86,jx=ox+rr*Math.sin(a),jy=oy-rr*Math.cos(a),k=m/G.s;add(`<clipPath id="fr"><rect x="${-5.15*m}" y="-60" width="90" height="120"/></clipPath><clipPath id="re"><rect x="-170" y="-60" width="${170-5.15*m}" height="120"/></clipPath>`);
   for(const[id,r]of[['re',28],['fr',68]])add(`<g transform="translate(${f(jx-6)} ${f(jy)}) rotate(${r}) translate(${5.15*m} 0)"><g clip-path="url(#${id})"><image href="${IM.up}" x="${-G.ox*k}" y="${-G.oy*k}" width="${G.w*k}" height="${G.h*k}"/></g></g>`);
   el(jx-6,jy,7,7,O,2);T(jx+22,jy-22,'csukló',17,{c:O});ar(ox+8,oy,ox+66,oy-94,0,W,1.6);T(ox-56,oy-8,'R 9 m',20,{h:1})}
  box(2,['Ha üregbe zuhan: a rácsszárnyak fékezik','a levegőt, négy kitámasztó pedig','a falba kapaszkodik, blokkolás nélkül.']);
  {const m=13,cx=bx[2]+145,cy=955;for(const e of[-1,1]){L(cx+e*62,740,cx+e*62,1000,W,2);hatch([[cx+e*62,740],[cx+e*86,740],[cx+e*86,1000],[cx+e*62,1000]].map(q=>q),8,W,.5)}img('up',m,cx,cy,'rotate(90)');
   for(const e of[-1,1]){for(const a of[-2.2,-5.6]){const yy=cy+a*m;rc(cx+e*24-(e<0?22:0),yy-3,22,6,W,1.4,B);L(cx+e*46,yy,cx+e*56,yy,W,2.4);rc(cx+e*57-(e<0?5:0),yy-9,5,18,O,1.8,B)}const yy=cy-11.6*m;poly([[cx+e*22,yy],[cx+e*50,yy-10],[cx+e*50,yy+6],[cx+e*22,yy+12]],W,1.6,B);hatch([[cx+e*22,yy],[cx+e*50,yy-10],[cx+e*50,yy+6],[cx+e*22,yy+12]],6);}
   for(const e of[-52,52])ar(cx+e,995,cx+e,965,0,W,1.5);ar(cx+110,800,cx+110,900,0,O,3);T(cx+100,790,'esés',18,{c:O,a:'middle'})}
  box(3,['A felszíni daru a farkánál fogva húzza','fel. A csörlőt a bázis hajtja: üres','tankkal is hazajut, a rakománnyal.']);
  {const m=10,cx=bx[3]+120,cy=985,gy=800;L(bx[3]+14,gy,cx-26,gy,W,2);L(cx+26,gy,bx[3]+276,gy,W,2);for(const e of[-1,1])L(cx+e*26,gy,cx+e*26,1000,W,1.8);hatch([[bx[3]+14,gy],[cx-26,gy],[cx-26,gy+12],[bx[3]+14,gy+12]],7);hatch([[cx+26,gy],[bx[3]+276,gy],[bx[3]+276,gy+12],[cx+26,gy+12]],7);
   const tx=bx[3]+212;L(tx-9,gy,tx-9,738);L(tx+9,gy,tx+9,738);for(let i=0;i<4;i++){L(tx-9,gy-i*15,tx+9,gy-15-i*15);L(tx+9,gy-i*15,tx-9,gy-15-i*15)}rc(cx-14,730,tx-cx+44,9,W,1.6,B);rc(tx+34,gy-24,34,24,W,1.5,B);el(tx+51,gy-12,8);L(tx+42,gy-22,tx+8,736,W,1.2);
   L(cx-2,739,cx-2,cy-14.4*m);L(cx+2,739,cx+2,cy-14.4*m);img('up',m,cx,cy,'rotate(90)');ar(cx+48,960,cx+48,850,0,O,3)}
  {const X0=1268,Y0=690;rc(X0,Y0,296,300,W,1.5,'#19497f');T(X0+14,Y0+32,'Tudtad?',28,{h:1});Q(X0+14,Y0+60,['A csiga elve több mint kétezer éves:','arkhimédészi csavarként ismerjük.'],17,19.5,{w:270});Q(X0+14,Y0+118.5,['Valódi alagútfúró pajzsok is így','dolgoznak: forgó fej, kitámasztás,','hátul kihordott törmelék.'],17,19.5,{w:270});Q(X0+14,Y0+196.5,['A fúrófejet egy hőkamera figyeli,','mert a súrlódás akár izzásig','hevítheti a vágóéleket.'],17,19.5,{w:270});T(X0+14,Y0+275,'A legénység két fő: Max és Lina.',17,{w:270})}
  stamp(3,'Működési elv')}
 if(n===4){head('Hogyan kanyarodik?','A csuklós gép mechanikája és fizikája, 9 méteres sugarú ívben');
  // ívközéppont, lépték; a gép a pályán: orr, csukló, farok húrként (core/physics/joint.js ART.pose)
  const m=38,cx=300,cy=652,Rm=9,rad=Math.PI/180,q=(r,d)=>[cx+r*m*Math.sin(d*rad),cy-r*m*Math.cos(d*rad)],D1=112,pn=102,pj=pn-2*Math.asin(3.5/Rm)/rad,pt=pj-2*Math.asin(3.75/Rm)/rad;
  const arc=(r,d0,d1,c,w,x)=>{let d='';for(let k=0;k<=40;k++){const a=q(r+J(.02),d0+(d1-d0)*k/40);d+=(k?'L':'M')+f(a[0])+' '+f(a[1])}P(d,c,w,x)};
  const sec=(r0,r1,d0,d1)=>{const o=[];for(let k=0;k<=24;k++)o.push(q(r1,d0+(d1-d0)*k/24));for(let k=24;k>=0;k--)o.push(q(r0,d0+(d1-d0)*k/24));return o};
  const xl=62,yr=r=>cy-r*m,far=sec(6.8,11.2,0,D1);
  hatch(sec(11.2,12.1,0,D1),11,W,.35);hatch([[xl,yr(6.8)],[cx,yr(6.8)],[cx,yr(6)],[xl,yr(6)]],11,W,.35);
  fill(sec(6.03,6.8,8,88),B);hatch(sec(6.03,6.8,8,88),6,O,.75);arc(6.03,8,88,O,1.8);
  L(xl,yr(11.2),cx,yr(11.2),W,2.2);L(xl,yr(6.8),cx,yr(6.8),W,2.2);arc(11.2,0,D1,W,2.2);arc(6.8,0,D1,W,2.2);P(`M${xl} ${yr(9)}H${cx}`,O,1.4,'stroke-dasharray="8 8"');arc(9,0,D1,O,1.4,'stroke-dasharray="8 8"');
  const A=q(9,pn),C=q(9,pj),E=q(9,pt);
  // egy rész rajza: a az első vég (m, előre +), b oldalra (a belső oldal +)
  const part=(F,H)=>{const l=Math.hypot(F[0]-H[0],F[1]-H[1]),ux=(F[0]-H[0])/l,uy=(F[1]-H[1])/l;return(a,b)=>[H[0]+(ux*a-uy*b)*m,H[1]+(uy*a+ux*b)*m]};
  const u=part(A,C),v=part(C,E),h=2.15,pp=(g,l,c,w,bg)=>poly(l.map(t=>g(...t)),c,w,bg);
  pp(v,[[.0,-h+.5],[.5,-h],[7,-h],[7,h],[.5,h],[0,h-.5]],W,2.2,'#174680');pp(u,[[.5,-h],[7,-h],[7,h],[.5,h]],W,2.2,'#174680');
  const nz=[...DOME.map(q=>[7+(q[0]+1.02)*.45,-q[1]]),...DOME.slice(0,-1).reverse().map(q=>[7+(q[0]+1.02)*.45,q[1]])];pp(u,nz,W,2.2,'#174680');hatch(nz.map(t=>u(...t)),6);
  // hátul: kazán, tartály; elöl: fülke, két ülés
  el(...v(2,-.6),.75*m,.75*m,W,1.5);el(...v(2,-.6),.4*m,.4*m,W,1.3);pp(v,[[3.4,-1.5],[6,-1.5],[6,.3],[3.4,.3]],W,1.4);hatch([[3.4,-1.5],[6,-1.5],[6,.3],[3.4,.3]].map(t=>v(...t)),8,W,.4);pp(u,[[3.1,-1.4],[5.1,-1.4],[5.1,1.1],[3.1,1.1]],W,1.4);el(...u(4,-.65),10,10);el(...u(4,.4),10,10);pp(u,[[5.4,-1.6],[6.6,-1.6],[6.6,1.4],[5.4,1.4]],W,1.4);gear(...u(6,-.6),.42*m,10);gear(...u(6,.45),.42*m,10);
  // kormányhengerek a csukló két oldalán: kívül hosszú, belül rövid
  for(const b of[-1.75,1.75]){const a=v(5.4,b),z=u(1.6,b),mx=(a[0]+z[0])/2,my=(a[1]+z[1])/2;L(...a,mx,my,W,6);L(mx,my,...z,W,2.6);el(...a,6,6,W,1.6,B);el(...z,6,6,W,1.6,B)}
  // dörzspajzs (belül, narancs) és támasz (kívül)
  pp(u,[[.5,h+.12],[6.3,h+.12],[6.3,h+.44],[.5,h+.44]],O,2,B);hatch([[.5,h+.12],[6.3,h+.12],[6.3,h+.44],[.5,h+.44]].map(t=>u(...t)),5,O,.9);for(const a of[1.6,3.4,5.2])L(...u(a,h-.6),...u(a,h+.12),O,3);
  pp(u,[[1.4,-h-.05],[5.6,-h-.05],[5.6,-h-.22],[1.4,-h-.22]],W,1.6,B);
  el(...C,13,13,O,2.6,B);el(...C,4,4,O,2);
  // sugár, szög
  el(cx,cy,4,4);ar(cx,cy,...q(9,-1),0,W,1.6);T(cx-12,cy-3.2*m,'R = 9 m',24,{a:'end',h:1});
  {const a=v(7.5+2.9,0);P(`M${f(C[0])} ${f(C[1])}L${f(a[0])} ${f(a[1])}`,O,1.5,'stroke-dasharray="6 6"');const g=(p0,k)=>{const l=Math.hypot(p0[0]-C[0],p0[1]-C[1]);return[C[0]+(p0[0]-C[0])/l*k,C[1]+(p0[1]-C[1])/l*k]},b0=g(a,68),b1=g(A,68);P(`M${f(b0[0])} ${f(b0[1])}A68 68 0 0 1 ${f(b1[0])} ${f(b1[1])}`,O,2);const bt=g([(b0[0]+b1[0])/2,(b0[1]+b1[1])/2],92);T(bt[0],bt[1]+4,'47,5°',25,{a:'middle',h:1,c:O})}
  // nyilak
  ar(...u(7.95,0),...u(8.9,0),0,O,4);
  N(1,62,828,'A pálya',['Az orr, a csukló és a farok','is a szaggatott íven jár.'],[118,yr(9)+3],[118,808],-10);
  N(2,300,828,'Dörzspajzs',['A belső oldalon legfeljebb','1,1 m-t tolódik ki, és mar.'],u(4.6,h+.5),[395,808],20,O);
  N(3,560,828,'Támasz',['A külső falnak feszül, és','a gépet az ívbe tolja.'],u(4.2,-h-.25),[738,812],30);
  N(4,520,176,'Csukló',['Két rész: elöl 7 m,','hátul 7,5 m. Határa 55°.'],C,[590,222],-10,O);
  N(5,62,176,'Kormányhengerek',['Kívül nyúlnak, belül rövidülnek:','ettől hajlik be a gép.'],v(5.9,-1.8),[262,222],-14);
  Q(cx+20,cy-4.7*m,['lemart kőzet:','0,77 m széles sáv'],18,22,{c:O,w:140});ar(cx+110,cy-4.7*m-16,...q(6.35,28),-8,O,1.6);
  // jobb oldal: három magyarázat
  const px=800,pw=764;
  rc(px,160,pw,236,W,1.5,'#19497f');T(px+16,194,'Miért kell bele csukló?',28,{h:1});T(px+16,222,'Az ívben a merev test egyenes húr: a közepe befelé kilóg. Ez a belógás:',17,{w:732});T(px+16,256,'f = R − √(R² − c²/4)',28,{h:1,c:O});T(px+16,284,'R: a kanyar sugara, c: a merev rész hossza',16,{o:.88});
  [['egyben, 14,5 m',3.67,O],['hátsó rész, 7,5 m',.82,W],['első rész, 7 m',.71,W]].forEach((r,i)=>{const y=302+i*30;T(px+16,y+16,r[0],17,{w:140});rc(px+160,y+2,r[1]*52,17,r[2],1.5);hatch([[px+160,y+2],[px+160+r[1]*52,y+2],[px+160+r[1]*52,y+19],[px+160,y+19]],5,r[2],.8);T(px+170+r[1]*52,y+18,r[1].toFixed(2).replace('.',',')+' m',21,{h:1,c:r[2]})});
  {const k=17,ox=px+590,oy=384,pt2=(d,r=9)=>[ox+r*k*Math.sin(d*rad),oy-r*k*Math.cos(d*rad)],w=2*Math.asin(14.5/18)/rad/2,a=pt2(-w),b=pt2(w);let d='';for(let i=0;i<=30;i++){const z=pt2(-62+i*124/30);d+=(i?'L':'M')+f(z[0])+' '+f(z[1])}P(d,W,1.6,'stroke-dasharray="6 5"');L(...a,...b,O,2.6);const c0=pt2(w),c1=pt2(w-2*Math.asin(3.5/9)/rad),c2=pt2(w-2*Math.asin(3.5/9)/rad-2*Math.asin(3.75/9)/rad);L(...c0,...c1,W,2.8);L(...c1,...c2,W,2.8);el(...c1,5,5,W,1.6,B);ar(ox,a[1]-22,ox,pt2(0)[1]+3,0,O,1.6);ar(ox,pt2(0)[1]+22,ox,a[1]-2,0,O,1.6);T(ox-10,a[1]-18,'3,67 m',19,{h:1,c:O,a:'end'})}
  rc(px,410,376,246,W,1.5,'#19497f');T(px+16,444,'Mekkora erővel feszül?',27,{h:1});T(px+16,480,'F = p · π·d²/4 · n',27,{h:1,c:O});['p: olajnyomás, 12–40 MPa','d: a dugattyú átmérője, 12 cm','n: hengerek száma egy oldalon, 5'].forEach((t,i)=>T(px+16,506+i*20,t,17,{w:346}));
  T(px+16,584,'Alap pajzs:',18,{w:128});T(px+150,585,'679 kN',25,{h:1,c:O});T(px+232,584,'≈ 69 tonna súlya',16);T(px+16,614,'Legjobb pajzs:',18,{w:128});T(px+150,615,'2262 kN',25,{h:1,c:O});T(px+242,614,'≈ 231 tonna',16);T(px+16,642,'Fejlesztéskor az olajnyomás nő.',16,{o:.88,w:346});
  rc(px+388,410,376,246,W,1.5,'#19497f');T(px+404,444,'Milyen gyorsan mar?',27,{h:1});T(px+404,480,'A = 0,8 · v · k',27,{h:1,c:O});T(px+404,506,'v: a fúrás sebessége',17,{w:346});Q(px+404,526,['k: a pajzs határa / a kőzet szilárdsága,','de legfeljebb 1 és legalább 0,15'],17,20,{w:346});
  T(px+404,570,'Az alap pajzzsal (60 MPa):',16,{o:.88});[['60 MPa',1],['150 MPa',.4],['400 MPa',.15]].forEach((r,i)=>{const y=580+i*23;T(px+404,y+14,r[0],17);rc(px+482,y,r[1]*190,15,W,1.3);hatch([[px+482,y],[px+482+r[1]*190,y],[px+482+r[1]*190,y+15],[px+482,y+15]],5,O,.9);T(px+492+r[1]*190,y+14,Math.round(r[1]*100)+'%',18,{h:1,c:O})});
  rc(px,670,pw,162,W,1.5,'#19497f');T(px+16,704,'A szabály: csak akkor lép, ha elfér',27,{h:1});
  Q(px+16,732,['A gép 2 fokonként, legfeljebb pár deciméterenként megnézi a következő helyzetét. Ha a teste','körül megvan az 5 cm hely, továbbhalad. Ha nincs, áll, és a pajzs addig mar, amíg meg nem lesz.'],17,23,{w:732});
  Q(px+16,778,['Ezért fordul puha kőzetben szinte lassulás nélkül, gránitban pedig döcögve, de nem akad el.','Kívül nem kell marni: a külső sarok 11,0 m-re jár a középponttól, a fal 11,2 m-re van.'],17,23,{w:732});
  // menetrend
  rc(60,914,1180,184,W,1.5,'#19497f');T(76,946,'Egy kanyar menete',27,{h:1});T(300,945,'negyedkör az íven: 14,1 m',18,{c:O});
  const st=[['Nyitás','0,35 s','A pajzsok kinyílnak.'],['Feszítés','0,4 s','Felfut az olajnyomás.'],['Fordulás','kőzettől függ','Mar, lép, mar, lép.'],['Lazítás','0,3 s','Leengedi a nyomást.'],['Behúzás','0,4 s','A pajzsok visszabújnak.'],['Gyorsítás','0,6 s','Vissza teljes tempóra.']];
  st.forEach((r,i)=>{const x=80+i*193;el(x+13,984,13,13,W,1.6,B);T(x+13,990,i+1,17,{a:'middle'});T(x+34,991,r[0],24,{h:1,w:96});T(x+2,1030,r[1],i===2?22:26,{h:1,c:O});T(x+2,1060,r[2],16,{w:180});if(i<5)ar(x+130,984,x+182,984,0,W,1.6)});
  stamp(4,'Kanyar')}
 // használat nyoma: hajtások, bögrefolt
 add(`<path d="M${Wd/2} 0V${Hd}" stroke="#fff" stroke-opacity=".08" stroke-width="3"/><path d="M${Wd/2+3} 0V${Hd}" stroke="#000" stroke-opacity=".12" stroke-width="3"/>`);
 document.getElementById('r').innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="${Wd}" height="${Hd}" viewBox="0 0 ${Wd} ${Hd}">${o.join('')}</svg>`;return TX};
(async()=>{fs.mkdirSync(OUT,{recursive:true});const b=await chromium.launch(),IM={side:b64(path.join(D,'side_l.png'),'image/png'),up:b64(path.join(D,'up_l.png'),'image/png')};
await Promise.all(['1-mi-hol-van','2-metszet','3-mukodes','4-kanyar'].map(async(k,i)=>{const p=await b.newPage({viewport:{width:1600,height:1130},deviceScaleFactor:2});p.on('pageerror',e=>console.log('HIBA',k,e.message));await p.setContent(html);await p.evaluate(`(${draw})(${i+1},${JSON.stringify(G)},${JSON.stringify(IM)})`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(600);await p.screenshot({path:path.join(OUT,k+'.jpg'),type:'jpeg',quality:92})}));
const RT=path.join(__dirname,'..','..'),AS=path.join(RT,'assets','sheets'),LST=[];fs.mkdirSync(AS,{recursive:true});
for(let i=0;i<4;i++){const p=await b.newPage({viewport:{width:1600,height:1130},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log('HIBA',i,e.message));await p.setContent(html);await p.evaluate(()=>Promise.all(['17px PH','700 25px CV'].map(f=>document.fonts.load(f,'aőű'))));LST.push(await p.evaluate(`(${draw})(${i+1},${JSON.stringify(G)},${JSON.stringify(IM)},1)`));await p.waitForTimeout(500);const t=path.join(D,'bare'+(i+1)+'.png');await p.screenshot({path:t});execFileSync('python3',['-c','import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],quality=66,method=6)',t,path.join(AS,'s'+(i+1)+'.webp')])}
fs.writeFileSync(path.join(RT,'data','sheets.js'),`/* DrillBear™ – a tervlapok feliratai (v7.90). Ezt a fájlt a tools/blueprint/sheets.js állítja elő, kézzel ne módosítsd.
   Lapméret 1600 × 1130. Egy felirat: [x, y (alapvonal), betűméret, szöveg, igazítás 0 bal 1 közép 2 jobb, címbetű, narancs, fedés, forgatás (fok), szélesség, sorok, sorköz]. */
(function(W){'use strict';
const F=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')F(o[k]);return Object.freeze(o)};
W.SHEETD=F({W:1600,H:1130,DIR:'assets/sheets/',ZMAX:4,ZTAP:2.2,READ:.85,MAX:1.7,WHEEL:1.0015,TAP_PX:9,TAP_MS:350,SWIPE:.18,FIT_MIN:.55,FIT_STEP:.04,L:[
${LST.map(l=>'['+l.map(t=>JSON.stringify(t)).join(',\n')+']').join(',\n')}]});
if(typeof module!=='undefined'&&module.exports)module.exports=W.SHEETD;
})(typeof window!=='undefined'?window:globalThis);
`);
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
