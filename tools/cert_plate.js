// Az oklevél szöveg nélküli lemezének rétegmaszkjai (h: domborulat, e: vésés, z: izzó akna) az aktuális mappába; utána ugyanott: python3 tools/cert_plate.py -> plate.webp, lit.webp (assets/cert)
const fs=require('fs'),{chromium}=require('playwright');const F='/home/user/DrillUp/assets/fonts/';
const f64=n=>fs.readFileSync(F+n).toString('base64');
const W=1500,H=2100,CX=750;
const face=['ZillaSlab-600.woff2:600:Z','ZillaSlab-700.woff2:700:Z','IBMPlexSans-400.woff2:400:P','IBMPlexSans-600.woff2:600:P'].map(s=>{const[a,w,f]=s.split(':');let o=`@font-face{font-family:${f};font-weight:${w};src:url(data:font/woff2;base64,${f64(a)})}`;const e=a.replace('.woff2','-ext.woff2');if(fs.existsSync(F+e))o+=`@font-face{font-family:${f}x;font-weight:${w};src:url(data:font/woff2;base64,${f64(e)})}`;return o}).join('');
const gear=(cx,cy,r,n,d)=>{let p='';for(let i=0;i<n*4;i++){const a=(i/(n*4))*2*Math.PI,q=(i%4<2)?r+d:r;p+=(i?'L':'M')+(cx+q*Math.cos(a)).toFixed(1)+' '+(cy+q*Math.sin(a)).toFixed(1)}return p+'Z'};
const T=(y,s,t,o='')=>``;const T0=(y,s,t,o='')=>`<text x="${CX}" y="${y}" font-size="${s}" text-anchor="middle" ${o}>${t}</text>`;
const EY=872,ER=292;
// ---- domborulat (fehér = magas)
let h='';
h+=`<rect x="26" y="26" width="${W-52}" height="${H-52}" rx="46" fill="#777"/><rect x="74" y="74" width="${W-148}" height="${H-148}" rx="26" fill="#000"/>`;
h+=`<rect x="98" y="98" width="${W-196}" height="${H-196}" rx="16" fill="none" stroke="#555" stroke-width="7"/>`;
for(const[x,y]of[[104,104],[W-104,104],[104,H-104],[W-104,H-104]]){h+=`<path d="${gear(x,y,60,14,13)}" fill="#999"/><circle cx="${x}" cy="${y}" r="44" fill="#444"/><circle cx="${x}" cy="${y}" r="26" fill="#eee"/>`}
for(let i=1;i<12;i++)for(const y of[50,H-50]){const x=104+(W-208)*i/12;h+=`<circle cx="${x}" cy="${y}" r="10" fill="#eee"/>`}
for(let i=1;i<17;i++)for(const x of[50,W-50]){const y=104+(H-208)*i/17;h+=`<circle cx="${x}" cy="${y}" r="10" fill="#eee"/>`}
// a Föld: lépcsős héjak, a negyed kivágva
const sh=[[1,'#5a5a5a'],[.965,'#747474'],[.9,'#686868'],[.546,'#8a8a8a'],[.192,'#d0d0d0']];
h+=`<circle cx="${CX}" cy="${EY}" r="${ER+20}" fill="#3a3a3a"/><circle cx="${CX}" cy="${EY}" r="${ER+9}" fill="#141414"/>`;
for(const[k,c]of sh)h+=`<circle cx="${CX}" cy="${EY}" r="${(ER*k).toFixed(1)}" fill="${c}"/>`;
// cím domborúan
const title=T(322,112,'EGYETEMES OKLEVÉL','font-family="Z,Zx" font-weight="700" letter-spacing="5" fill="#bbb"');
// pecsét
const sx=1165,sy=1832;h+=`<path d="${gear(sx,sy,132,36,9)}" fill="#8a8a8a"/><circle cx="${sx}" cy="${sy}" r="116" fill="#4c4c4c"/><circle cx="${sx}" cy="${sy}" r="82" fill="#7a7a7a"/><circle cx="${sx}" cy="${sy}" r="76" fill="#4c4c4c"/>`;
const drill=(x,y,s,c,up)=>{const g=v=>`rgb(${v},${v},${v})`;let o=`<g transform="translate(${x} ${y}) scale(${s} ${up?s:-s})">`;
 for(const q of[-1,1]){o+=`<rect x="${q*25-5}" y="-4" width="10" height="66" rx="5" fill="${g(120)}"/>`;for(let i=0;i<7;i++)o+=`<rect x="${q*25-7}" y="${-1+i*9}" width="14" height="4.5" rx="1" fill="${g(185)}"/>`}
 o+=`<rect x="-20" y="-10" width="40" height="78" rx="6" fill="${g(190)}"/><rect x="-14" y="-6" width="28" height="70" rx="5" fill="${g(225)}"/>`;
 for(const v of[2,22,42,60])o+=`<rect x="-22" y="${v}" width="44" height="5" rx="2" fill="${g(250)}"/>`;o+=`<circle cy="34" r="6.5" fill="${g(130)}"/><rect x="-24" y="-17" width="48" height="8" rx="3" fill="${g(250)}"/>`;
 o+=`<path d="M-22 -17L0 -70L22 -17Z" fill="${g(170)}"/>`;for(let i=0;i<5;i++){const y0=-19-i*10,w=22*(1-(i*10+2)/53),w2=22*(1-(i*10+11)/53);o+=`<path d="M${-w} ${y0}L${w2} ${y0-9}L${w2*.75} ${y0-11}L${-w} ${y0-4}Z" fill="${g(250)}"/>`}
 return o+'</g>'};
h+=drill(sx,sy+2,1.0,'#eee',1);
// ---- vésés
let e='';
// guilloche a Föld körül
let g='';for(let k=0;k<36;k++){let p='';for(let i=0;i<=240;i++){const a=i/240*2*Math.PI,r=378+27*Math.sin(9*a+k*Math.PI/18)+3*Math.sin(27*a);p+=(i?'L':'M')+(CX+r*Math.cos(a)).toFixed(1)+' '+(EY+r*Math.sin(a)).toFixed(1)}g+=`<path d="${p}Z"/>`}
e+=`<g fill="none" stroke="#5a5a5a" stroke-width="1.5">${g}</g>`;
// héjhatárok szaggatással, szélességi skála
for(const k of[.99,.965,.9,.546,.192])e+=`<circle cx="${CX}" cy="${EY}" r="${(ER*k).toFixed(1)}" fill="none" stroke="#888" stroke-width="2.4"/>`;
for(let i=0;i<120;i++){const a=i/120*2*Math.PI,r0=ER+11,r1=ER+(i%10?15:19);e+=`<path d="M${CX+r0*Math.cos(a)} ${EY+r0*Math.sin(a)}L${CX+r1*Math.cos(a)} ${EY+r1*Math.sin(a)}" stroke="#aaa" stroke-width="2"/>`}
// köpeny áramlás ívek
for(let q=0;q<8;q++){const a0=q*Math.PI/4+.12+(q>=0?0:0);for(let j=0;j<4;j++){const r0=ER*(.6+.03*j),r1=ER*(.86-.03*j),da=.52-.1*j,m=a0+.27;const P=(r,a)=>`${(CX+r*Math.cos(a)).toFixed(1)} ${(EY+r*Math.sin(a)).toFixed(1)}`;e+=`<path d="M${P(r0,m-da/2)}Q${P((r0+r1)/2,m-da*.72)} ${P(r1,m-da/2)}M${P(r1,m+da/2)}Q${P((r0+r1)/2,m+da*.72)} ${P(r0,m+da/2)}" fill="none" stroke="#6a6a6a" stroke-width="2"/>`}}
e+=T(322,112,'EGYETEMES OKLEVÉL','font-family="Z,Zx" font-weight="700" letter-spacing="5" fill="none" stroke="#cfcfcf" stroke-width="5" stroke-linejoin="round"');
const line=(y,x0,x1)=>`<path d="M${x0} ${y}H${x1}" stroke="#ccc" stroke-width="3"/>`,dia=(x,y,r)=>`<path d="M${x-r} ${y}L${x} ${y-r}L${x+r} ${y}L${x} ${y+r}Z" fill="#ddd"/>`;
e+=line(372,330,700)+line(372,800,1170)+dia(750,372,13)+dia(716,372,6)+dia(784,372,6);
const zt='font-family="Z,Zx" fill="#fff"',pt='font-family="P,Px" fill="#fff"';
e+=T(200,33,'DRILLBEAR™','font-family="Z,Zx" font-weight="700" letter-spacing="14" fill="#fff"');
e+=T(438,43,'A Föld lakóinak nevében',zt+' font-weight="600"');
e+=T(1378,80,process.env.NEV||'Kovács Anna',zt+' font-weight="700" letter-spacing="2"')+line(1406,390,1110);
e+=T(1458,34,'átszelte bolygónkat, és feljutott a túloldalra.',pt+' font-weight="600"');
['Tudományos eredményei hozzájárultak a Föld belső szerkezetének','megismeréséhez. A mélyből felhozott ritka kincsek áttörést hoztak a','tudományban és a mesterséges intelligenciában, egységes fizetési','rendszert teremtettek, és elhozták az általános geopolitikai békét.'].forEach((t,i)=>e+=T(1518+i*40,29,t,pt+' font-weight="400"'));
const col=(x,a,b,y=1782)=>`<text x="${x}" y="${y}" font-size="43" text-anchor="middle" ${zt} font-weight="700">${a}</text><text x="${x}" y="${y+35}" font-size="23" text-anchor="middle" ${pt} font-weight="400">${b}</text>`;

e+=`<path d="M440 1745V1822M680 1745V1822" stroke="#bbb" stroke-width="2.5"/>`;
e+=line(1910,190,560)+line(1910,610,900);
for(let q=0;q<7;q++){const x=375+(q-3)*44,y=1882;e+=`<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="#ddd" stroke-width="2.6"/><circle cx="${x}" cy="${y}" r="4.5" fill="#ddd"/>`;if(q<6)e+=`<path d="M${x+14} ${y}h16" stroke="#ddd" stroke-width="2.6"/>`}
const arc=(id,r,sw)=>`<path id="${id}" d="M${sx-r} ${sy}A${r} ${r} 0 0 1 ${sx+r} ${sy}" fill="none"/>`,arb=(id,r)=>`<path id="${id}" d="M${sx-r} ${sy}A${r} ${r} 0 0 0 ${sx+r} ${sy}" fill="none"/>`;
e+=`<defs>${arc('sa',91)}${arb('sb',108)}</defs>`;
// ---- izzó út (külön maszk): átmenő akna
let z='';z+=`<path d="M${CX} ${EY+ER+2}V${EY-ER-2}" stroke="#fff" stroke-width="11"/>`;for(let y=EY-ER+20;y<EY+ER;y+=26)z+=`<path d="M${CX-13} ${y}h26" stroke="#888" stroke-width="3"/>`;
// a gép a túloldalon kibukkan (domború)
let m=drill(CX,EY-ER-46,.95,'#eee',1);
const svg=b=>`<!doctype html><style>${face}body{margin:0;background:#000}</style><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${b}</svg>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:W,height:H}});for(const[n,c]of[['h',h+m],['e',e],['z',z]]){await p.setContent(svg(c));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);await p.screenshot({path:n+'.png'})}await b.close()})()
