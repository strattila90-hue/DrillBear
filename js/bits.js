/* Drill Up – 3. fázis: fúrófej-kopás, javítás, csere, tartalék fúrófejek raktára.
   Állapot: S.hw = a felszerelt fej kopása (0–100%), S.hf = a felszerelt fej szintje (= S.u.f), S.hs = raktár [[szint, kopás], ...]. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('bits');
const MAXS=8,LIFE=[600,1200,2000,3000,8000,25000,80000,3e5,1e6,4e6]; // egy új fej élettartama méterben, kényelmes (r≈0,3) terhelésnél
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
if(W.Save)Save.addMig(4,o=>{o.u=o.u&&typeof o.u==='object'?o.u:{};o.hf=Number.isInteger(o.u.f)?o.u.f:0;if(typeof o.hw!=='number')o.hw=0;if(!Array.isArray(o.hs))o.hs=[]});
const price=t=>Math.max(15000,Math.round((HD[t][2]||0)*.5));
const repairPrice=(t,w)=>Math.round(price(t)*.6*w/100);
const BIT={
 cap(){return HD[S.u.f][1]*(1-.35*Math.pow(S.hw/100,1.5))},
 spd(){return W.GM?GM.wearSpd(S.hw):1-.45*Math.pow(S.hw/100,1.5)}, // 50%-ig nincs lassulás, 50–80% enyhe, 80% fölött erős (geomech.js)
 broken(){return S.hw>=100},
 life(t){return LIFE[t]},
 // kopás: kemény kőzetben (r közel 1) ~9x gyorsabb, mint r=0,3-nál (ott az élettartam = LIFE); puha kőzetben ~0,45x
 wear(dist,L){const r=Math.min(1.2,HR[LY.indexOf(L)]/HD[S.u.f][1]),before=S.hw;S.hw=Math.min(100,S.hw+dist*100/LIFE[S.u.f]*(.12+1.6*r*r)/.264);
  if(before<75&&S.hw>=75){msg('{i:nut} A fúrófej 75%-ban kopott – cseréld vagy javítsd a bázison.');if(W.beep)beep(900,.15,.1)}
  if(before<90&&S.hw>=90){msg('{i:warn} A fúrófej 90%-ban kopott! Hamarosan eltörik.');if(W.alarm3)alarm3()}
  if(S.hw>=100&&before<100)msg('{i:nut} A fúrófej elkopott – a fúrás leáll. Menj haza cserélni ({i:home}).')},
 stop(){S.st='idle';S.mode='';if(W.scr)scr(.4,900,200,.5);if(!S.log[0]||!/elkopott/.test(S.log[0]))msg('{i:nut} Elkopott fúrófej: fúrni nem lehet. Haladni a kész járatokban és a {i:home} hazatérés még működik.')},
 line(){const w=S.hw;return`<div class="mu">Kopás: <b class="${w>=90?'bad':''}">${nf(w,1)}%</b> · hatás: határ ${Math.round(BIT.cap())} MPa, sebesség ${Math.round(BIT.spd()*100)}%</div><div class="lad">${lad(1-w/100,0)}</div>`},
 // ---------- műhely ----------
 ok(){if(!base()){toast('{i:nut} A fúrófejet csak a bázison lehet cserélni.');return false}return true},
 buy(t){if(!BIT.ok())return;if(S.hs.length>=MAXS)return toast('A fúrófej-raktár tele van ('+MAXS+').');const p=price(t);if(S.cash<p)return toast('Nincs elég pénzed.');S.cash-=p;S.hs.push([t,0]);view()},
 install(i){if(!BIT.ok())return;const b=S.hs[i];if(!b)return;S.hs[i]=[S.hf,S.hw];S.u.f=b[0];S.hf=b[0];S.hw=b[1];msg('{i:nut} Fúrófej cserélve: '+HD[S.u.f][0]+' ('+nf(S.hw,0)+'% kopás).');if(W.clank)clank(.6);view()},
 rc(){return repairPrice(S.hf,S.hw)},   // a felszerelt fej javításának ára (gyorsszerviz)
 repair(i){if(!BIT.ok())return;const b=i<0?[S.hf,S.hw]:S.hs[i];if(!b||b[1]<=0)return;const c=repairPrice(b[0],b[1]);if(S.cash<c)return toast('Nincs elég pénzed.');S.cash-=c;if(i<0)S.hw=0;else b[1]=0;if(W.hiss)hiss(.2);view()},
 sell(i){if(!BIT.ok())return;const b=S.hs[i];if(!b)return;S.cash+=Math.round(price(b[0])*.4*(1-b[1]/100));S.hs.splice(i,1);view()},
 afterBuy(k){if(k!=='f')return;if(S.hs.length<MAXS)S.hs.push([S.hf,S.hw]);S.hf=S.u.f;S.hw=0}, // a régi fej a raktárba kerül
 reset(){S.hf=0;S.hw=0},
 html(){const b=base(),dis=b?'':'disabled',t=S.hf,w=S.hw;
  let h=`<div class="card">{i:nut} <b>Fúrófej-raktár</b> ${W.LVB?LVB.html({lv:S.hs.length,max:MAXS,tag:(W.I18N&&I18N.lang==='en'?'spare bits':'tartalék fej'),k:S.hs.length?'ok':'warn'}):`<span class="mu">(${S.hs.length}/${MAXS})</span>`}${b?'':'<div class="mu bad">Csere, javítás és vásárlás csak a bázison.</div>'}
  <div style="margin-top:8px"><b>Felszerelve:</b> ${HD[t][0]}<div class="mu">Kopás ${nf(w,1)}% · határ ${Math.round(BIT.cap())} MPa</div><div class="lad">${lad(1-w/100,0)}</div>
  <button class="du-btn du-btn--secondary b g" style="width:100%" ${b&&w>0&&S.cash>=repairPrice(t,w)?'':'disabled'} onclick="BIT.repair(-1)">Javítás – ${ft(repairPrice(t,w))}</button></div>`;
  S.hs.forEach((e,i)=>{h+=`<div style="margin-top:8px;padding-top:8px;border-top:1px solid #3a2c20"><b>${HD[e[0]][0]}</b><div class="mu">Kopás ${nf(e[1],0)}% · ${e[1]<=0?'új':'használt'}</div><div class="row"><button class="du-btn du-btn--primary b" ${dis} onclick="BIT.install(${i})">Felszerel</button><button class="du-btn du-btn--secondary b g" ${b&&e[1]>0&&S.cash>=repairPrice(e[0],e[1])?'':'disabled'} onclick="BIT.repair(${i})">Javít ${ft(repairPrice(e[0],e[1]))}</button><button class="du-btn du-btn--secondary b g" ${dis} onclick="BIT.sell(${i})">Elad</button></div></div>`});
  h+=`<div style="margin-top:10px"><b>Új tartalék fúrófej vásárlása</b><div class="mu">Csak már birtokolt szintű fejek vehetők.</div>`;
  for(let k=0;k<=S.u.f;k++)h+=`<button class="du-btn du-btn--secondary b g" style="width:100%" ${b&&S.hs.length<MAXS&&S.cash>=price(k)?'':'disabled'} onclick="BIT.buy(${k})">${HD[k][0]} – ${ft(price(k))}</button>`;
  return h+'</div></div>'}};
// ---------- fúrófej-katalógus: grafikus kártyák (rajz, keménységi határ, fúrható rétegek) ----------
// paletta: d/m/l = sötét/közép/fény fém-tónus, edge = kártya- és élszín, ins = betét, acc = kiemelés, k = vágóelem
const PAL=[{d:'#353c45',m:'#8a95a2',l:'#eef3f8',edge:'#dfe6ee',ins:'#c3ccd6',acc:'#6b7683',k:'#c9d2dc'},
 {d:'#1c2026',m:'#4d5560',l:'#a7b2bf',edge:'#9aa5b1',ins:'#1b1f26',acc:'#aeb9c6',k:'#e6ebf1'},
 {d:'#24272d',m:'#5a5f68',l:'#c4c8cf',edge:'#e8c25a',ins:'#f6e9b8',acc:'#e8c25a',k:'#101318'},
 {d:'#2e2213',m:'#7a6340',l:'#cdb27a',edge:'#d9c08a',ins:'#fff6d8',acc:'#ffe9a8',k:'#1a130b'},
 {d:'#6f8199',m:'#c9d3e0',l:'#ffffff',edge:'#8fd3ff',ins:'#8fd3ff',acc:'#bfe9ff',k:'#16304c'},
 {d:'#0b0614',m:'#2a1848',l:'#6e52a0',edge:'#c78bff',ins:'#c78bff',acc:'#ff8be6',k:'#c78bff'}];
const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)},f1=v=>(Math.round(v*10)/10)+'',
 mix=(a,b,f)=>{let s='#';for(let i=1;i<7;i+=2)s+=Math.round(parseInt(a.substr(i,2),16)*(1-f)+parseInt(b.substr(i,2),16)*f).toString(16).padStart(2,'0');return s},
 lgr=(id,cs,hz)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${hz?1:0}" y2="${hz?0:1}">${cs.map((x,i)=>`<stop offset="${(i/(cs.length-1)).toFixed(2)}" stop-color="${x}"/>`).join('')}</linearGradient>`,
 // 3/4 nézet: a tengely vízszintes, a homlok jobbra néz és kissé felénk fordul
 KP=.8,PJ=(a,r,p)=>[a+KP*r*Math.cos(p),32+r*Math.sin(p)],
 hull=p=>{p.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=(q,s)=>{for(const v of q){while(s.length>1&&cr(s[s.length-2],s[s.length-1],v)<=0)s.pop();s.push(v)}s.pop();return s};
  return 'M'+h(p,[]).concat(h(p.slice().reverse(),[])).map(q=>f1(q[0])+' '+f1(q[1])).join('L')+'Z'};
// görgős kúp (helyi koordinátában: alap x=0, csúcs x=L), fogak (k=0) vagy keményfém gombok (k=1)
function cone(x,y,ang,L,rb,k,c,id,w){let o=`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${ang})"><path d="M0 ${f1(-rb)}L${f1(L-3)} -2Q${L} 0 ${f1(L-3)} 2L0 ${f1(rb)}A${f1(rb*.3)} ${f1(rb)} 0 0 1 0 ${f1(-rb)}Z" fill="url(#${id}c)" stroke="${c.d}" stroke-width=".5"/>`;
 const tc=mix(c.k,'#3a3026',w*.7),th=1-w*.55;
 o+=`<g fill="${k?`url(#${id}k)`:tc}"${k?'':` stroke="${c.d}" stroke-width=".35"`}>`;[.1,.38,.64].forEach((f,ri)=>{const hw=rb*(1-f)-.4,xx=L*f+2;
  if(k){const r=1.45*(1-f*.35);for(const a of[-90,-50,-15,20,55,90]){const sa=Math.sin(a*Math.PI/180),ry=Math.max(.5,Math.cos(a*Math.PI/180))*r;o+=`<ellipse cx="${f1(xx)}" cy="${f1(hw*sa)}" rx="${f1(r)}" ry="${f1(Math.abs(a)===90?r*th:ry)}"/>`}}
  else{const tw=2.2*(1-f*.3),tl=2.8*th*(1-f*.3);o+=`<path d="M${f1(xx-tw)} ${f1(-hw)}L${f1(xx)} ${f1(-hw-tl)}L${f1(xx+tw)} ${f1(-hw)}ZM${f1(xx-tw)} ${f1(hw)}L${f1(xx)} ${f1(hw+tl)}L${f1(xx+tw)} ${f1(hw)}Z"/>`;
   for(const a of[-45,0,45]){const yy=hw*Math.sin(a*Math.PI/180),hh=1.5*Math.cos(a*Math.PI/180);o+=`<rect x="${f1(xx-tw*.9)}" y="${f1(yy-hh/2)}" width="${f1(tw*1.8)}" height="${f1(hh)}"/>`}}});o+='</g>';
 return o+`<path d="M1 ${f1(-rb*.62)}L${f1(L-4)} -1.2" stroke="#fff" stroke-opacity="${(.45-w*.3).toFixed(2)}" stroke-width=".8"/></g>`}
// ---------- fúrófej-rajz (műhely-katalógus): álló, termékfotó-szerű nézet – menetes csap fent, vágószerkezet lent ----------
// Valós felépítés: görgős (háromkúpos) fejek: 3 láb, mindegyiken egy befelé-lefelé néző kúp fogsorokkal / keményfém gombokkal;
// fix vágóelemes fejek: spirális pengék (bordák) a test palástján és homlokán, köztük öblítő-hornyok; PDC: kerek gyémánt-vágók a pengék élén;
// gyémántbetétes: sok keskeny borda, a mátrixban apró gyémántszemcsék; hibrid: pengék + két kis görgős kúp; szuperkemény: kristályos vágók.
const AX=42;
function bitDraw(t,wear,live){wear=Math.round(clamp(+wear||0,0,100)/5)*5;const L=clamp(t|0,0,HD.length-1);t=typeof ERA==='function'?ERA('f',L):clamp(L,0,PAL.length-1);t=PAL[t]?t:0;const c=PAL[t],id='bc'+L+'w'+wear+(live?'L':''),w=wear/100,dull=x=>mix(x,'#2b2520',w*.6);
 const steel=t>=4?c:PAL[t===2?2:0];
 let defs=lgr(id+'p',[steel.d,steel.l,steel.m,steel.d],1)+lgr(id+'s',[mix(steel.d,'#000000',.3),steel.m,steel.l,steel.m,steel.d,mix(steel.d,'#000000',.5)],1)+
  `<radialGradient id="${id}k" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${t===1?'#ffffff':c.l}"/><stop offset=".45" stop-color="${dull(t===4?c.ins:c.k)}"/><stop offset="1" stop-color="${mix(t===4?'#2a5a8a':c.k,'#000000',.55)}"/></radialGradient>`;
 // csap (API-menet) + vállrész
 const pin=`<path d="M35.5 2H48.5L50.5 13H33.5Z" fill="url(#${id}p)" stroke="${steel.d}" stroke-width=".5"/>`+[4,6.2,8.4,10.6].map(y=>`<path d="M${f1(35.4-(y-2)*.18)} ${f1(y-.7)}L${f1(48.6+(y-2)*.18)} ${f1(y+.5)}" stroke="${steel.d}" stroke-width=".7" opacity=".9"/>`).join('')+
  `<rect x="29" y="12.5" width="26" height="4.5" rx="1" fill="url(#${id}s)" stroke="${steel.d}" stroke-width=".5"/><path d="M30 13.4H54" stroke="#fff" stroke-opacity=".4" stroke-width=".6"/>`;
 const sh=`<ellipse cx="${AX}" cy="61" rx="27" ry="2.6" fill="#000" opacity=".4"/>`;
 let body='',clip='',nose=[AX,59];
 if(t<2){// ---- háromkúpos görgős fej ----
  defs+=lgr(id+'c',[c.l,c.m,c.d,mix(c.d,'#000000',.4)])+lgr(id+'m',[mix(c.d,'#000000',.3),c.m,c.l,c.m,mix(c.d,'#000000',.4)],1);
  // két elülső láb (±60°) a saját kúpjával, köztük az öblítő-horony mélyén a hátsó láb és kúp
  const legL='M28 17H41L40 35Q34 39 27 36.5L26.5 24Z',legR='M56 17H43L44 35Q50 39 57 36.5L57.5 24Z',legB='M38 17H46L45.5 37H38.5Z';
  clip=`<path d="${legL}"/><path d="${legR}"/><path d="${legB}"/>`;
  body=`<path d="${legB}" fill="${mix(c.d,'#000000',.35)}"/>`+cone(AX,34,90,20,8.2,t,c,id,w)+
   `<path d="M28 17H56V21.5Q42 24.5 28 21.5Z" fill="url(#${id}m)" stroke="${c.d}" stroke-width=".5"/>`+
   `<path d="${legL}" fill="url(#${id}m)" stroke="${c.d}" stroke-width=".7"/><path d="${legR}" fill="url(#${id}m)" stroke="${c.d}" stroke-width=".7"/>`+
   `<path d="M31 20V34" stroke="#fff" stroke-opacity=".38" stroke-width="1.4"/><path d="M53.5 20V34" stroke="#000" stroke-opacity=".3" stroke-width="1.4"/>`+
   `<circle cx="${AX}" cy="22.5" r="1.9" fill="#0d0f12" stroke="${c.l}" stroke-width=".5"/>`+
   cone(30.5,35,52,21,9.6,t,c,id,w)+cone(53.5,35,128,21,9.6,t,c,id,w);nose=[AX,56];
 }else{// ---- fix vágóelemes fej ----
  const R=19,Rn=14,Yg0=26,Yg1=t===3?40:37,Hc=t===3?16:20,tip=Yg1+Hc,
   prof=u=>[R*Math.cos(u*Math.PI/2),Yg1+Hc*Math.sin(u*Math.PI/2)],
   P=(r,y,ph)=>[AX+r*Math.sin(ph),y];
  // test-sziluett
  const sp=[[AX-Rn,17],[AX-Rn,22.5],[AX-R,Yg0],[AX-R,Yg1]];for(let i=1;i<=12;i++){const[r,y]=prof(i/12);sp.push([AX-r,y])}
  for(let i=11;i>=0;i--){const[r,y]=prof(i/12);sp.push([AX+r,y])}sp.push([AX+R,Yg0],[AX+Rn,22.5],[AX+Rn,17]);
  const sil='M'+sp.map(q=>f1(q[0])+' '+f1(q[1])).join('L')+'Z';clip=`<path d="${sil}"/>`;
  const bc=t===3?['#3a2a14','#6b5330','#a3875a','#6b5330','#241a0c']:t===5?['#08040f','#2a1848','#4a3478','#2a1848','#05020a']:[mix(steel.d,'#000000',.45),steel.d,steel.m,steel.d,mix(steel.d,'#000000',.6)];
  defs+=lgr(id+'b',bc,1)+`<radialGradient id="${id}v" cx=".5" cy=".15" r=".9"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>`;
  body=`<path d="${sil}" fill="url(#${id}b)" stroke="${t===5?'#7a4fc0':steel.d}" stroke-width=".7"/>`;
  const N=[0,0,5,11,3,6][t],ph0=[0,0,.25,.1,.5,.3][t],tw=t===3?.25:.55,bw=t===3?2.4:t===5?3.2:4.6,bl=[];
  for(let k=0;k<N;k++)bl.push(ph0+k*2*Math.PI/N);
  // pengék hátulról előre (a takarás miatt)
  const pts=ph=>{const a=[];for(let y=Yg0+.5;y<Yg1;y+=2.5)a.push([R,y,0]);for(let i=0;i<=14;i++){const u=i/14*.96,[r,y]=prof(u);a.push([r,y,u])}return a.map(([r,y,u])=>({r,y,u,ph:ph+u*tw}))};
  bl.sort((a,b)=>Math.cos(a)-Math.cos(b));
  const bladeC=t===3?'#c9a86a':t===5?'#3a2266':mix(steel.m,steel.l,.45),bladeE=t===3?'#5a4220':t===5?'#a070ff':steel.d;
  let cut='',sparkle='',crys=[[],[],[]];
  for(const b0 of bl){const A=pts(b0).filter(p=>Math.cos(p.ph)>-.05);if(A.length<2)continue;
   const d='M'+A.map(p=>P(p.r,p.y,p.ph).map(f1).join(' ')).join('L'),fr=Math.max(.25,Math.cos(b0));
   body+=`<path d="${d}" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="${f1(bw*fr+1.6)}" stroke-linecap="round" stroke-linejoin="round" transform="translate(.9 .7)"/>`+
    `<path d="${d}" fill="none" stroke="${bladeE}" stroke-width="${f1(bw*fr+1)}" stroke-linecap="round" stroke-linejoin="round"/>`+
    `<path d="${d}" fill="none" stroke="${mix(bladeC,'#000000',.25*(1-fr))}" stroke-width="${f1(bw*fr)}" stroke-linecap="round" stroke-linejoin="round"/>`+
    `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${f1((.45-w*.3)*fr)}" stroke-width=".6" transform="translate(${f1(-bw*fr*.3)} 0)"/>`;
   if(t===2||t===4){// kerek PDC-vágók a penge vezető élén
    for(const p of A){if(p.u<=0&&p.y<Yg1-3)continue;const cf=Math.cos(p.ph+.12);if(cf<.2)continue;const rr=(t===4?2.2:2.5)*(1-p.u*.35),q=P(p.r,p.y,p.ph+.12);
     cut+=`<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${f1(rr*(.45+.55*cf))}" ry="${f1(rr)}" fill="${dull('#2a2e35')}"/><ellipse cx="${f1(q[0]+.2)}" cy="${f1(q[1]-.15)}" rx="${f1(rr*.72*(.45+.55*cf))}" ry="${f1(rr*.72)}" fill="url(#${id}k)"/><path d="M${f1(q[0]-rr*.45)} ${f1(q[1]-rr*.35)}q${f1(rr*.35)} ${f1(-rr*.35)} ${f1(rr*.8)} ${f1(-rr*.1)}" stroke="#fff" stroke-opacity="${f1(.9-w*.6)}" stroke-width=".45" fill="none"/>`}}
   if(t===3)for(let i=0;i<A.length;i+=2){const p=A[i];if(Math.cos(p.ph)<.25)continue;const q=P(p.r,p.y,p.ph),j=hash(b0*9+i);sparkle+=j>.55?`<path d="M${f1(q[0])} ${f1(q[1]-1.3)}l.35 .95.95 .35-.95 .35-.35 .95-.35-.95-.95-.35.95-.35Z" fill="#fff" opacity="${f1(.95-w*.6)}"/>`:`<circle cx="${f1(q[0]+(j-.5)*1.5)}" cy="${f1(q[1])}" r=".5" fill="${c.ins}" opacity="${f1(.9-w*.5)}"/>`}
   if(t===5)for(let i=3;i<A.length;i+=3){const p=A[i],cf=Math.cos(p.ph);if(cf<.2)continue;const q=P(p.r+.6,p.y,p.ph),nx=Math.sin(p.ph)*(1-p.u)+.0001,ny=.35+p.u,n=Math.hypot(nx,ny),ux=nx/n,uy=ny/n,L=6.5*(1-w*.4)*(1-p.u*.3),Wd=2;
    const T=[q[0]+ux*L,q[1]+uy*L],Ap=[q[0]+ux*L*.35-uy*Wd,q[1]+uy*L*.35+ux*Wd],Bp=[q[0]+ux*L*.35+uy*Wd,q[1]+uy*L*.35-ux*Wd],Q=`M${f1(q[0])} ${f1(q[1])}`,Tt=T.map(f1).join(' ');
    crys[0].push(`${Q}L${Ap.map(f1).join(' ')}L${Tt}Z`);crys[1].push(`${Q}L${Bp.map(f1).join(' ')}L${Tt}Z`);crys[2].push(`${Q}L${Tt}`)}}
  // öblítő fúvókák (PDC / hibrid) a pengék között
  if(t===2||t===4)for(const b0 of bl){const ph=b0+Math.PI/N,cf=Math.cos(ph);if(cf<.35)continue;const[r,y]=prof(.45),q=P(r,y,ph+.2);body+=`<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${f1(1.5*cf)}" ry="1.5" fill="#07080a" stroke="${steel.l}" stroke-opacity=".6" stroke-width=".4"/>`}
  body+=`<path d="${sil}" fill="url(#${id}v)"/>`+cut+sparkle;
  // hibrid: két kis görgős kúp a pengék közti hornyokban
  if(t===4){defs+=lgr(id+'c',['#ffffff',c.m,c.d,'#3b4a60']);body+=cone(29,45,58,13,5.6,1,c,id,w)+cone(55,45,122,13,5.6,1,c,id,w)}
  if(t===3)body+=`<ellipse cx="${AX}" cy="${f1(tip-1.2)}" rx="3.2" ry="1.4" fill="#0b0805" stroke="${c.l}" stroke-width=".6"/>`;
  if(t===5){defs+=`<filter id="${id}gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>`;
   body+=`<ellipse cx="${AX}" cy="${f1(tip-4)}" rx="10" ry="6" fill="${c.edge}" opacity="${f1(.4-w*.25)}" filter="url(#${id}gl)"/><path d="${crys[0].join('')}" fill="${dull(c.edge)}"/><path d="${crys[1].join('')}" fill="${dull('#5b2a9e')}"/><path d="${crys[2].join('')}" stroke="#fff" stroke-opacity="${f1(.8-w*.5)}" stroke-width=".4"/>`+
    `<path d="M${AX-3} ${f1(tip-2)}L${AX} ${f1(tip+5*(1-w*.4))}L${AX+3} ${f1(tip-2)}Z" fill="${dull('#e9d2ff')}"/><path d="M${AX} ${f1(tip-2)}L${AX} ${f1(tip+5*(1-w*.4))}L${AX+3} ${f1(tip-2)}Z" fill="${dull('#8a4fe0')}"/>`}
  nose=[AX,tip];
 }
 let o=`<svg viewBox="0 0 84 64" class="bgs${L>=HD.length-1?' molten':t===5?' glow':''}"><defs><clipPath id="${id}">${clip}<path d="M33.5 2H50.5V17H29Z"/></clipPath><filter id="${id}r" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="${L+3}"/><feColorMatrix values="0 0 0 0 .58  0 0 0 0 .27  0 0 0 0 .09  9 0 0 0 ${(-9*(.8-w*.4)).toFixed(2)}"/></filter><filter id="${id}g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".18 .3" numOctaves="2" seed="${L+11}"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .07  0 0 0 0 .04  7 0 0 0 ${(-7*(.76-w*.34)).toFixed(2)}"/></filter>${defs}</defs>${sh}${pin}${body}`;
 // forgás-csillanás (függőleges tengely körül), rozsda és kosz a kopás arányában, szikrák az éppen használt fejen
 o+=`<g clip-path="url(#${id})"><g class="${live?'bgspin':'bgspin slow'}"><path d="${Array.from({length:8},(_,i)=>`M${i*14+14} 0h4l1 64h-4Z`).join('')}" fill="#fff" opacity="${(.13-w*.08).toFixed(2)}"/></g>`+
  (w>.02?`<rect x="18" y="0" width="48" height="64" filter="url(#${id}g)" opacity="${(.35+w*.5).toFixed(2)}"/><rect x="18" y="0" width="48" height="64" filter="url(#${id}r)" opacity="${(.2+w*.75).toFixed(2)}"/>`:'')+
  (w>.55?`<path d="M31 27l4 2 1 3-3 2-3-3ZM50 44l4-2 3 2-1 3-4 1Z" fill="#14100c" opacity=".5"/>`:'')+bitSkin(L)+`</g>`;
 if(live)o+=`<g class="bgsparks">${[0,1,2,3,4].map(i=>`<circle class="sp sp${i}" cx="${f1(nose[0])}" cy="${f1(nose[1])}" r="${(1+i%2*.5).toFixed(1)}"/>`).join('')}</g>`;
 return o+'</svg>'}
// v5.88: szintenkénti anyag-réteg a régi formák fölött – 1–2. szint rozsdatemető (rozsdafoltok, lyukak, foltozás),
// 3. szint gőzkori (sárgaréz szegecsek), 10. szint a Föld magjából kinyert olvadt idegen acél (izzó erezet, csillagpor)
function bitSkin(L){
 if(L<=1){const holes=L===0?'<circle cx="36" cy="31" r="1.6"/><circle cx="47" cy="38" r="1.2"/><circle cx="40" cy="46" r="1"/>':'<circle cx="44" cy="33" r="1"/>';
  return `<g opacity=".9"><path d="M24 22q6-3 9 2t-4 7-6-4ZM48 27q7-2 9 4t-6 5-4-5ZM33 40q5-2 8 2t-3 6-6-3Z" fill="#8a3e14" opacity=".55"/><path d="M27 24q3-1 4 1M51 30q3 0 4 2M35 42q2-1 4 1" stroke="#c4682a" stroke-width=".8" fill="none" opacity=".7"/>`+
   `<g fill="#0a0604" stroke="#5a2a10" stroke-width=".4">${holes}</g>`+
   (L===1?`<rect x="45" y="40" width="8" height="6" rx=".6" fill="#7a7466" stroke="#3a342c" stroke-width=".5" transform="rotate(-8 49 43)"/><g fill="#c8b890"><circle cx="46.3" cy="41.5" r=".5"/><circle cx="51.8" cy="40.8" r=".5"/><circle cx="46.8" cy="45.3" r=".5"/><circle cx="52.4" cy="44.5" r=".5"/></g><path d="M30 30q4 1 6 4" stroke="#d8c8a0" stroke-width=".9" stroke-dasharray="1 .7" fill="none"/>`:'')+'</g>'}
 if(L===2)return `<g fill="#d8a84a" stroke="#6a4a18" stroke-width=".35">${[[30,26],[37,24],[47,24],[54,26],[33,36],[51,36],[38,46],[46,46]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r=".9"/>`).join('')}</g><path d="M26 31h32" stroke="#a8742a" stroke-width="1.2" opacity=".6"/>`;
 if(L>=HD.length-1)return `<g class="bgmolt"><path d="M28 22q6 6 3 12t5 12M44 20q-3 8 3 13t-1 13M56 24q-5 5-2 11" stroke="#ff7a1a" stroke-width="1.6" fill="none" opacity=".85"/><path d="M28 22q6 6 3 12t5 12M44 20q-3 8 3 13t-1 13M56 24q-5 5-2 11" stroke="#ffe0a0" stroke-width=".5" fill="none"/></g><g fill="#fff6d8">${[[34,28],[50,31],[41,40],[55,22],[30,44]].map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${i%2?.45:.7}" opacity="${i%2?.6:.9}"/>`).join('')}</g>`;
 return ''}
// gyorsítótár: típus + kopás-fokozat (5%-os lépcső) + aktív-e szerint; az ID-k így egyediek és az SVG nem épül újra minden nézetfrissítésnél
const SVGC=new Map();
function bitSVG(t,wear,live){wear=Math.round(clamp(+wear||0,0,100)/5)*5;t=clamp(t|0,0,HD.length-1);const k=t+'|'+wear+'|'+(live?1:0);let v=SVGC.get(k);if(v===undefined){v=bitDraw(t,wear,live);SVGC.set(k,v)}return v}
BIT.gallery=function(){const mxL=Math.log(HD[HD.length-1][1]);
 const cards=HD.map((h,t)=>{const can=LY.map((l,i)=>HR[i]<=h[1]),n=can.filter(Boolean).length,inst=S.hf===t,sp=S.hs.filter(e=>e[0]===t).length,lock=t>S.u.f,c=(PAL[typeof ERA==='function'?ERA('f',t):t]||PAL[0]).edge;
  const strip=LY.map((l,i)=>`<s title="${l[0].split(' (')[0]}: ${HR[i]} MPa${can[i]?' {i:check}':' {i:close}'}" style="background:${l[4]};opacity:${can[i]?1:.18}"></s>`).join('');
  const spw=S.hs.filter(e=>e[0]===t),wr=inst?S.hw:spw.length?spw.reduce((q,e)=>q+e[1],0)/spw.length:0,badge=lock?'':`<div class="bgk${sp?'':' z'}">${sp?'× '+sp+' db':'0 db'}</div>`;
  const state=inst?'<b style="color:var(--ok)">Felszerelve</b> · kopás '+Math.round(S.hw)+'%'+(sp?' · tartalék: '+sp+' db':''):lock?(t===S.u.f+1?'Következő szint':'Zárolt'):'Birtokolt · '+(sp?'<b>készleten: '+sp+' db</b>'+(wr>0?' · átl. kopás '+Math.round(wr)+'%':' · új'):'nincs készleten');
    return `<div class="bgc${inst?' cur':''}${lock?' lock':''}" style="--c:${c}">${badge}${inst?'<div class="bgu"><i></i>HASZNÁLATBAN</div>':''}${bitSVG(t,wr,inst)}<div class="bgn">${h[0].replace(' fúrófej','')}</div><div class="mu">${state}</div>
  <div class="mu">Határ: <b>${h[1]} MPa</b></div><div class="bgb"><i style="width:${Math.max(4,Math.log(h[1])/mxL*100)}%"></i></div>
  <div class="mu">Fúrható rétegek: <b>${n}/${LY.length}</b></div><div class="bgl">${strip}</div></div>`}).join('');
 return `<div class="card">{i:nut} <b>Fúrófej-katalógus</b><div class="mu">Erősség (keménységi határ) és képesség (melyik rétegeket bontja) szerint. A sáv színei a rétegek, a halvány négyzet: még nem fúrható.</div><div class="bg">${cards}</div></div>`};
const sty=(typeof document.getElementById==='function'&&document.getElementById('bitsCss'))||document.createElement('style');sty.id='bitsCss';sty.textContent=`.bg{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:8px}.bgc{background:#0e1620;border:1px solid color-mix(in srgb,var(--c) 40%,#222c38);border-radius:10px;padding:6px;text-align:center}
.bgc{overflow:hidden;background:radial-gradient(ellipse at 50% 32%,color-mix(in srgb,var(--c) 14%,#162231),#0b121b 75%)}.bgc.cur{border-color:#59d65a;box-shadow:0 0 0 2px #59d65a inset,0 0 14px #59d65a88;animation:bgcg 2s ease-in-out infinite}@keyframes bgcg{50%{box-shadow:0 0 0 2px #8dff8d inset,0 0 22px #59d65acc}}.bgu{position:absolute;top:0;left:0;z-index:2;display:flex;align-items:center;gap:4px;background:linear-gradient(90deg,#1f8a2c,#46c556);color:#eaffea;font:800 9px var(--hd-font);letter-spacing:.6px;padding:3px 9px 3px 6px;border-radius:9px 0 9px 0;box-shadow:0 1px 4px #000a,0 0 8px #59d65a88;text-shadow:0 1px 1px #0008}.bgu i{width:6px;height:6px;border-radius:50%;background:#b8ffb8;box-shadow:0 0 6px 2px #7dff7d;animation:bgld 1s ease-in-out infinite}@keyframes bgld{50%{opacity:.3;transform:scale(.7)}}.bgc.lock{opacity:.55}.bgs{width:100%;display:block;margin:0 auto;height:auto;max-height:clamp(96px,11vw,150px)}.bgs.glow{filter:drop-shadow(0 0 4px #c78bff)}.bgs.molten{filter:drop-shadow(0 0 5px #ff8a2a)}.bgmolt{animation:bgmo 1.6s ease-in-out infinite}@keyframes bgmo{50%{opacity:.55}}.bgn{font:700 11px var(--hd-font);color:var(--c);margin:2px 0}
.bgc{position:relative}.bgk{position:absolute;top:5px;right:6px;background:var(--c);color:#10141a;font:800 11px var(--hd-font);padding:1px 7px;border-radius:9px;box-shadow:0 1px 3px #0008}.bgk.z{background:#2a3442;color:#8a97a8}\n@keyframes bgspin{to{transform:translateX(-14px)}}.bgspin{animation:bgspin .35s linear infinite}.bgspin.slow{animation-duration:2.4s}\n@keyframes bgsp{0%{transform:translate(0,0);opacity:1}100%{transform:translate(var(--dx),var(--dy));opacity:0}}.bgsparks .sp{fill:#ffd067;animation:bgsp .55s ease-out infinite}.sp0{--dx:-10px;--dy:3px}.sp1{--dx:11px;--dy:2px;animation-delay:.12s}.sp2{--dx:-6px;--dy:-4px;animation-delay:.25s}.sp3{--dx:7px;--dy:-5px;animation-delay:.34s}.sp4{--dx:-14px;--dy:-1px;animation-delay:.44s}\n@media(prefers-reduced-motion:reduce){.bgspin,.bgsparks .sp,.bgc.cur,.bgu i{animation:none}}\n.bgb{height:6px;border-radius:3px;background:#1d2a38;margin:3px 0;overflow:hidden}.bgb i{display:block;height:100%;background:var(--c)}.bgl{display:flex;gap:1px;margin-top:3px}.bgl s{flex:1;height:8px;border-radius:1px}`;
(document.head||document.body).appendChild(typeof LAYER==='function'?LAYER(sty):sty);
BIT.pal=PAL;BIT._svg=bitSVG;W.BIT=BIT;
/* a tennivaló (javítás, csere, vásárlás) elöl; a katalógus összecsukva alatta */
if(W.BP)BP.extras.push(()=>BIT.html()+(BP.wrap?BP.wrap(BIT.gallery(),'bcat'):BIT.gallery()));
})(typeof window!=='undefined'?window:globalThis);
