/* Drill Up – műhely: interaktív gépészeti blueprint (alkatrészenként százalék, ár, fejlesztés).
   Új alkatrészt a későbbi fázisok a BP.parts listához adnak (BP.register). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('blueprint');
const X=m=>326+24*m,Y=m=>124+24*m;
const PIN_HIT=35;// csap-találati sugár rajzegységben (a rajz ~0,64-szeres méretén ~44px átmérő)
const BP={sel:'d',sub:'g',parts:[],extras:[],
 tab(s){BP.sub=s;if(W.FOC)FOC.ask('top');view()},
 register(p){BP.parts.push(p)},
 pick(k){BP.sel=k;if(W.FOC)FOC.ask('.bpd');view()},
 // érintés a rajzon: a legközelebbi csap (PIN_HIT sugarú, ~44px-es találati kör), így az egymásba érő körök sem tévesztenek
 hit(ev){try{const sv=ev.currentTarget,m=sv&&sv.getScreenCTM&&sv.getScreenCTM();if(!m)return;const pt=sv.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;const q=pt.matrixTransform(m.inverse());
  let best=null,bd=PIN_HIT*PIN_HIT;sv.querySelectorAll('g.pin').forEach(g=>{const dx=q.x-(+g.dataset.x),dy=q.y-(+g.dataset.y),d=dx*dx+dy*dy;if(d<=bd){bd=d;best=g}});if(best)BP.pick(best.dataset.k)}catch(e){}},
 buy(){buy(BP.sel)},
 pct(p){const t=p.t();return Math.round(S.u[p.k]/(t.length-1)*100)}};
W.BP=BP;
BP.register({k:'d',lab:['Teljesítmény','Hatásfok','Üzemanyag'],n:'Meghajtás',t:()=>D,st:e=>`${e[1]} MW · η ${Math.round(e[2]*100)}% · ${F[e[3]].n}`,fx:'Fúrási és haladási teljesítmény, üzemanyagfajta.',s:'Meghajtás',c:'#ff9a3c',u:'MW',v:e=>e[1],cond:()=>null,pin:[26,40],at:[X(-10.6),Y(-1.9)]});
BP.register({k:'h',lab:['Hőtűrés','Nyomástűrés','Tömeg'],n:'Páncél és pajzs',t:()=>H,st:e=>`${e[1]} °C · ${e[2]} GPa · ${e[3]} t`,fx:'Mélységi hő- és nyomástűrés.',s:'Páncél',c:'#6fb4ff',u:'°C',v:e=>e[1],cond:()=>({l:'Páncél állapota',p:S.hp}),pin:[196,24],at:[X(-3.2),Y(-1.6)]});
BP.register({k:'f',lab:['Kőzetszilárdság-határ'],n:'Fúrófej',t:()=>HD,st:e=>`kőzetszilárdság-határ ${e[1]} MPa`,fx:'Milyen kemény kőzet bontható.',s:'Fúrófej',c:'#ff5f6d',u:'MPa',v:e=>e[1],cond:()=>({l:'Fúrófej élessége',p:W.BIT?100-S.hw:100}),pin:[322,24],at:[X(-.8),Y(-1.5)]});
BP.register({k:'t',lab:['Kapacitás'],n:'Üzemanyagtartály',t:()=>T,st:e=>fk(e[1]),fx:'Hatótáv egy tankolással.',s:'Tank',c:'#ffd23c',u:'kg',v:e=>e[1],cond:()=>({l:'Tank töltöttsége',p:S.fuel/tank()*100}),pin:[96,158],at:[X(-10.7),Y(.9)]});
BP.register({k:'c',lab:['Kapacitás'],n:'Raktér',t:()=>C,st:e=>fk(e[1]),fx:'Egy úton hazahozható rakomány.',s:'Raktér',c:'#5fd68a',u:'kg',v:e=>e[1],cond:()=>({l:'Raktér telítettsége',p:(W.DEP?DEP.used():cargoKg())/cap()*100}),pin:[196,158],at:[X(-7.5),Y(.9)]});
BP.register({k:'g',lab:['Teljesítmény','Üzemanyag','Tank'],n:'Áramfejlesztő (felszíni)',t:()=>W.GN||[['–']],st:e=>e[1]?`${e[1]} kW · ${F[e[3]].n} · tank ${fk(e[4])}`:'–',fx:'Világítás, a hajtómotor tehermentesítése (+~9% fúrási teljesítmény).',s:'Generátor',c:'#c78bff',u:'kW',v:e=>e[1]||0,cond:()=>{const g=W.GN&&GN[S.u.g];return g&&g[4]?{l:'Generátor-tank',p:S.gf/g[4]*100}:null},pin:[150,172],at:[62,160]});
const sel=k=>BP.sel===k?' sel':'',col=k=>(BP.parts.find(p=>p.k===k)||{}).c||'#7fc8ff';
function svg(){const tier=ERA('d'),hl=S.u.h,ex=ERA('h')+2,tk=Math.max(0,Math.min(1,S.fuel/tank())),cg=Math.max(0,Math.min(1,(W.DEP?DEP.used():cargoKg())/cap()));
 const R=(m,n,w,h,r=2)=>`<rect x="${X(m).toFixed(1)}" y="${Y(n).toFixed(1)}" width="${(w*24).toFixed(1)}" height="${(h*24).toFixed(1)}" rx="${r}"/>`,C=(m,n,r)=>`<circle cx="${X(m).toFixed(1)}" cy="${Y(n).toFixed(1)}" r="${r}"/>`,L=(a,b,c,d)=>`M${X(a).toFixed(1)} ${Y(b).toFixed(1)}L${X(c).toFixed(1)} ${Y(d).toFixed(1)}`;
 let s=`<svg viewBox="0 0 360 236" xmlns="http://www.w3.org/2000/svg" onclick="BP.hit(event)" role="img" aria-label="A gép gépészeti rajza"><defs><pattern id="bpg" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0V12" fill="none" stroke="#d9a35a" stroke-opacity=".10"/></pattern><pattern id="bpg5" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="#d9a35a" stroke-opacity=".16"/></pattern></defs><rect width="360" height="236" fill="url(#bpg)"/><rect width="360" height="236" fill="url(#bpg5)"/><text x="8" y="14" class="ttl">M.E.D.V.E. // MŰSZAKI ÁTTEKINTÉS</text>`+
 `<path class="dm" d="M246 17H352M246 13v8M352 13v8"/><text x="299" y="11" class="tt" text-anchor="middle">12,7 m</text>`;
 // ---- állandó váz: hátsó henger, karimák, ablakok, nyílás, korlát, antenna, tömlők, csuklós szakasz ----
 s+=`<g class="ln">${R(-12.2,-1.5,6.6,3,4)}<path d="${L(-12.2,-1.58,-12.2,1.58)}${L(-9.6,-1.58,-9.6,1.58)}${L(-5.7,-1.58,-5.7,1.58)}"/><path class="dash" d="${L(-12,-1.38,-5.8,-1.38)}${L(-12,1.31,-5.8,1.31)}" stroke-dasharray="1 5"/>`;
 for(let i=0;i<3;i++)s+=R(-9.1+i*1.05,-1.2,.95,.9,3)+`<path class="glass" d="${L(-9.1+i*1.05+.15,-.35,-9.1+i*1.05+.5,-1.1)}"/>`;
 s+=R(-10.75,-.12,1.2,.78,2)+`<path d="${L(-9.82,.2,-9.64,.2)}"/>`+R(-10,.1,.7,.8,2)+C(-9.7,-.65,5.8);
 s+=`<path d="${L(-9.2,-1.95,-6,-1.95)}${L(-9.2,-1.5,-9.2,-1.95)}${L(-8.1,-1.5,-8.1,-1.95)}${L(-7,-1.5,-7,-1.95)}${L(-6,-1.5,-6,-1.95)}${L(-5.9,-1.5,-5.9,-2.75)}"/>${C(-5.9,-2.78,2)}<path d="M${X(-7.95)} ${Y(-1.5)}a8 8 0 0 1 ${(.34*24).toFixed(1)} 0"/>`;
 s+=`<path d="M${X(-9.9)} ${Y(-1.62)}C${X(-9.6)} ${Y(-2.3)} ${X(-8.5)} ${Y(-2.3)} ${X(-8.2)} ${Y(-1.8)}M${X(-9.9)} ${Y(-1.62)}C${X(-9.6)} ${Y(-2.5)} ${X(-6.8)} ${Y(-2.5)} ${X(-6.5)} ${Y(-1.8)}"/>`;
 // stabilizátor-lapok (behúzva): dugattyúk + csuklós lap
 for(const sg of[-1,1]){s+=R(-8.78,sg<0?-1.9:1.76,2.8,.28,2)+`<path d="${L(-8.2,sg*1.78,-8.2,sg*1.55)}${L(-6.5,sg*1.78,-6.5,sg*1.55)}"/>`}
 // csuklós szakasz: nyomóhengerek + harmonika
 s+=R(-5.6,-1.5,.9,3,1)+`<path d="${L(-5.15,-1.5,-5.15,1.5)}${L(-4.9,-1.5,-4.9,1.5)}"/>`;for(const yy of[-1.15,-.45,.45,1.15])s+=R(-6.3,yy-.13,.8,.26,1);
 // lánctalp: ovális, láncszemek, hajtókerék (fogak), útgörgők, feszítőkerék
 for(const[ua,ub]of[[-10.85,-7.1],[-5.75,-1.75]]){s+=R(ua,1.1,ub-ua,.9,10.8)+`<path class="dash" d="${L(ua+.45,1.1,ub-.45,1.1)}${L(ua+.45,2,ub-.45,2)}" stroke-dasharray="2 2.4"/>`;
  // v5.95: kapaszkodó-bordák a lánc külső élén, 4 futógörgő, tartógörgő, feszítőkerék-agy
  let gp='';for(let q=ua+.5;q<ub-.5;q+=.22)gp+=L(q,1.1,q,.98)+L(q,2,q,2.12);s+=`<path d="${gp}"/>`;
  for(let i=0;i<4;i++)s+=C(ua+1.05+i*(ub-ua-2.1)/3,1.74,5);s+=C((ua+ub)/2,1.28,2.4)+C(ub-.45,1.55,7.7)+C(ub-.45,1.55,2.6)}
 s+=C(-10.4,1.55,7.6)+C(-10.4,1.55,3);let tp='';for(let k=0;k<9;k++){const a=k*Math.PI*2/9;tp+=`M${(X(-10.4)+7.6*Math.cos(a)).toFixed(1)} ${(Y(1.55)+7.6*Math.sin(a)).toFixed(1)}l${(3.4*Math.cos(a)).toFixed(1)} ${(3.4*Math.sin(a)).toFixed(1)}`}s+=`<path d="${tp}"/></g>`;
 // hátsó szerszámkészlet: vonóhorog, csörlő, kalapács-kar, szár-állvány, tartalék tárcsák, gázpalackok, láda
 s+=`<g class="ln">${R(-12.62,-.95,.4,1.95,2)}<path d="M${X(-12.78)} ${Y(-.1)}a4 4 0 0 0 0 ${(.3*24).toFixed(1)}"/>${R(-13.18,-.84,.62,.44,2)}<path d="${L(-13.05,-.84,-13.05,-.4)}${L(-12.9,-.84,-12.9,-.4)}${L(-12.75,-.84,-12.75,-.4)}"/>`+
  `<path d="${L(-11.9,-1.5,-12.45,-2.12)}${L(-12.45,-2.12,-13.25,-1.68)}"/>${R(-13.35,-1.72,.2,.34,1)}<path d="${L(-13.3,-1.38,-13.2,-1.1)}"/>`+
  [0,1,2,3].map(i=>`<path d="${L(-11.75,-1.66-i*.045,-9.45,-1.66-i*.045)}"/>`).join('')+
  [0,1,2].map(i=>C(-12.9,.65+i*.28,4)).join('')+R(-12.5,.28,.14,.72,2)+R(-12.33,.28,.14,.72,2)+R(-12.78,.82,.55,.34,2)+R(-6.0,.05,.14,.4,2)+`<path d="${L(-6.5,-.55,-6.5,.52)}"/></g>`;
 // ---- alkatrész-csoportok (színesek; a kijelölt kiemelve) ----
 s+=`<g class="part${sel('d')}"><g class="ln">`+(tier<2?R(-11.8,-2.1,2.4,1.1,12)+R(-11.5,-3.4,.7,1.3,1)+C(-10.5,-1.55,5)+`<path d="${L(-11.2,-2.1,-11.2,-1)}${L(-10.2,-2.1,-10.2,-1)}"/>`:tier<4?R(-11.8,-2,2.5,1.2,3)+(tier==3?C(-10.6,-1.3,13):'')+`<path d="${L(-11.5,-1.95,-11.5,-.85)}${L(-11,-1.95,-11,-.85)}${L(-10.5,-1.95,-10.5,-.85)}${L(-9.9,-2.9,-9.9,-2)}"/>`:R(-11.9,-2.2,2.7,1.3,15.6)+C(-10.55,-1.55,8)+`<path d="${L(-10.55,-1.55,-10.55,-2.1)}${L(-10.55,-1.55,-10,-1.2)}${L(-10.55,-1.55,-11.1,-1.2)}"/>`+(tier>4?`<ellipse cx="${X(-11.3)}" cy="${Y(-1.55)}" rx="3" ry="15"/><ellipse cx="${X(-9.7)}" cy="${Y(-1.55)}" rx="3" ry="15"/>`:''))
  +C(-11.4,.8,11)+C(-11.4,.8,4)+`<path d="${L(-11.7,.1,-10.6,.1)}${L(-11.7,.27,-10.6,.27)}${L(-11.7,.44,-10.6,.44)}${L(-11.7,.61,-10.6,.61)}"/></g></g>`;
 s+=`<g class="part${sel('h')}"><g class="ln">`+R(-4.7,-1.65,3.1,3.3,3);for(let i=0;i<ex;i++)s+=`<path d="${L(-1.9-i*.5,-1.65,-1.9-i*.5,1.65)}"/>`;
 for(let i=0;i<7;i+=2)s+=R(-4.7,-1.65+i*.47,.3,.47,0);s+=R(-4.2,-1.2,1.2,2.4,2)+R(-4,-1.05,.3,2.1,0)+R(-3.5,-1.05,.3,2.1,0)+C(-1.9,-1.33,4)+C(-1.9,1.32,4)+`<path class="dash" d="${L(-4.2,-1.52,-1.7,-1.52)}${L(-4.2,1.45,-1.7,1.45)}" stroke-dasharray="1 4"/></g></g>`;
 s+=`<g class="part${sel('f')}"><g class="ln"><path class="fl" d="M${X(-1.6)} ${Y(-1.85)}A38.4 44.4 0 0 1 ${X(-1.6)} ${Y(1.85)}Z"/>`;
 for(const sg of[-1,1]){let sp0='';for(let k=0;k<3;k++){const a0=(k-1)*.9*sg;sp0+=`M${X(-1.6)} ${Y(1.7*Math.sin(a0+sg*.4))}Q${X(-.9)} ${Y(1.1*Math.sin(a0+sg*.4))} ${X(-.15)} ${Y(.12*sg*(k-1)||0)}`}s+=`<path d="${sp0}"/>`}
 for(const[t,yy]of[[.3,-1.5],[.3,1.5],[.55,-1.05],[.55,1.05],[.78,-.65],[.78,.65]])s+=C(-1.6+1.6*t,yy,2.6);
 for(const yy of[-1.2,-.4,.4,1.2])s+=C(-1.42,yy,3.4);
 s+=`<path d="M${X(-.1)} ${Y(-.35)}L${X(.5)} ${Y(0)}L${X(-.1)} ${Y(.35)}Z"/></g></g>`;
 s+=`<g class="part${sel('t')}"><rect class="ln dash" x="${X(-11.8).toFixed(1)}" y="${Y(.35).toFixed(1)}" width="${(2.2*24).toFixed(1)}" height="22" rx="10"/><rect class="lv" x="${(X(-11.8)+2).toFixed(1)}" y="${(Y(.35)+3).toFixed(1)}" width="${((2.2*24-4)*tk).toFixed(1)}" height="16" rx="7"/></g>`;
 /* v6.11: a raktér a hátsó test teljes alsó rekesze (eddig egy vékony csík volt a lánctalp fölött): keret, töltöttség, ládák */
 {const x0=X(-9.25),y0=Y(-.02),bw=3.45*24,bh=1.02*24,fw=(bw-6)*cg;s+=`<g class="part${sel('c')}"><rect class="ln dash" x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="3"/>`+
  `<rect class="lv" x="${(x0+3).toFixed(1)}" y="${(y0+3).toFixed(1)}" width="${fw.toFixed(1)}" height="${(bh-6).toFixed(1)}" rx="2" opacity=".55"/><g class="ln">`;
  for(let i=0;i<4;i++){const cx=x0+6+i*19.5,cy=y0+bh-15;s+=`<rect x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" width="14" height="11" rx="1"/><path d="M${cx.toFixed(1)} ${cy.toFixed(1)}l14 11M${(cx+14).toFixed(1)} ${cy.toFixed(1)}l-14 11"/>`}
  s+=`</g></g>`}
 s+=`<g class="part${sel('g')}"><rect class="ln dash" x="8" y="166" width="50" height="36" rx="4"/><rect class="ln" x="13" y="177" width="40" height="19" rx="2"/><path class="ln" d="M21 177V170h6v7M34 187h6l-3 4h5l-7 7 2-5h-5z"/></g>`;
 
 const top=['d','h','f'],XS={d:X(-10.5),h:X(-3.2),f:X(-.6),t:X(-10.7),c:X(-7.5),g:33};
 BP.parts.forEach((p,n)=>{const up=top.includes(p.k),cx=Math.max(14,Math.min(346,XS[p.k]||40+n*50)),cy=up?31:222;s+=`<g class="pin${sel(p.k)}" style="--c:${p.c}" data-k="${p.k}" data-x="${cx}" data-y="${cy}"><circle cx="${cx}" cy="${cy}" r="10"/><text x="${cx}" y="${cy+4}">${n+1}</text><circle class="hit" cx="${cx}" cy="${cy}" r="${PIN_HIT}"/></g>`});
 // (a kiválasztott alkatrész neve a kártyán áll; a jobb alsó sarokban a gép fejlettsége)
 return s+'</svg>'}
// karbantartás: egy kártyában, soronként (állapot balra, gombok jobbra) – kevesebb görgetés
function svc(){const b=base(),d=calc(),dis=b?'':'disabled',pc=v=>Math.max(0,Math.min(100,Math.round(v)));
 const row=(ic,l,st,p,btns)=>`<div class="wsR"><div class="wsRl"><b>${ic} ${l}</b><span class="mu">${st}</span><i class="wsRb"><i style="width:${pc(p)}%"></i></i></div><div class="wsRb2">${btns}</div></div>`;
 let h=b?'':'<div class="card bad">A fejlesztés és a szerviz csak a bázison (a felszínen) érhető el.</div>';
 h+=`<div class="card wsS">`+row('{i:fuel}',`Tankolás <small class="mu">(${d.f.n}, ${ft(d.f.p*(W.SRF?SRF.disc('fu'):1))}/kg)</small>`,`${fk(S.fuel)} / ${fk(tank())}`,S.fuel/tank()*100,`<button class="du-btn du-btn--secondary b g" ${dis} onclick="fill(.25)">+25%</button><button class="du-btn du-btn--primary b" ${dis} onclick="fill(1)">Tele</button>`);
 if(W.GEN){const g=GN[S.u.g],f=F[g[3]];if(g[4])h+=row('{i:bolt}',`Generátor <small class="mu">(${f.n}, ${ft(f.p)}/kg)</small>`,`${fk(S.gf)} / ${fk(g[4])}`,S.gf/g[4]*100,`<button class="du-btn du-btn--secondary b g" ${dis} onclick="GEN.fill(.25)">+25%</button><button class="du-btn du-btn--primary b" ${dis} onclick="GEN.fill(1)">Tele</button>`)}
 return h+row('{i:wrench}','Páncél',`${nf(S.hp,1)}%`,S.hp,`<button class="du-btn du-btn--primary b" ${b&&S.hp<100?'':'disabled'} onclick="repair()">Javítás – ${ft(BP.armC())}</button>`)+'</div>'}
const pips=(i,mx)=>{let o='';for(let n=0;n<=mx;n++)o+=`<s class="${n<=i?'on':''}${n===i?' cur':''}"></s>`;return o};
const dl=(a,b,u)=>{const d=b-a,p=a>0?Math.round(d/a*100):null;return `<b>${nf(a)}</b> {i:arr} <b style="color:var(--c)">${nf(b)}</b> ${u}${d>0?` <span class="ok">(+${nf(d)}${p!==null?' · +'+p+'%':''})</span>`:''}`};
// összevető tábla: a p.st() „ · ”-tal tagolt értékeit a p.lab címkékkel párosítja
const vals=(p,e)=>String(p.st(e)).split(' · ');
function cmpTable(p,cur,nx){const a=vals(p,cur),b=nx?vals(p,nx):null,lab=p.lab||[];let h='<table class="bpt"><tr><th></th><th>'+L('Most','Now')+'</th>'+(b?'<th>'+L('Következő','Next')+'</th>':'')+'</tr>';
 a.forEach((v,k)=>{h+=`<tr><td>${lab[k]||''}</td><td>${v}</td>${b?`<td class="nx">${b[k]||''}</td>`:''}</tr>`});return h+'</table>'}
// alfül: f = fúrófej, l = lánctalp, p = haladás (a Tudás fülön), m = modulok (felszerelés)
const cat=f=>{const s=String(f);return /BIT\./.test(s)?'f':/WEAR\./.test(s)&&W.TRK?'l':/\b(STO|ST|QS|GL)\.html/.test(s)?'p':'m'};
const L=(hu,en)=>{try{return typeof I18N!=='undefined'&&I18N.lang==='en'?en:hu}catch(e){return hu}};
const ic=n=>W.ICN?ICN(n):'';
// alkatrész-ikonok (rajzolt, js/icons.js)
const PIC={d:'engine',h:'shield',f:'drill',t:'fuel',c:'box',g:'bolt'};
const dots=(i,mx)=>{let o='';for(let n=0;n<=mx;n++)o+=`<s${n<=i?' class="on"':''}></s>`;return o};
// ---- gyorsszerviz: minden javítás / tankolás egy gombbal (a Műhely minden alfülén) ----
BP.armC=()=>(100-S.hp)*2e3*ARMK()*(W.SRF?SRF.disc('ws'):1);
BP.svcList=function(){const L=[],add=(k,ic,l,need,c,fn,tab)=>{if(need)L.push({k,ic,l,c:Math.max(0,Math.round(c)),fn,tab})};
 try{add('h','{i:shield}','páncél '+Math.round(S.hp)+'%',S.hp<99.95,BP.armC(),()=>repair(),'k')}catch(e){}
 try{const f=calc().f,miss=tank()-S.fuel;add('t','{i:fuel}','tank '+Math.round(S.fuel/tank()*100)+'%',miss>tank()*.005,miss*f.p*(W.SRF?SRF.disc('fu'):1),()=>fill(1),'k')}catch(e){}
 try{if(W.BIT&&BIT.rc)add('f','{i:nut}','fúrófej kopás '+Math.round(S.hw)+'%',S.hw>.5,BIT.rc(),()=>BIT.repair(-1),'f')}catch(e){}
 try{if(W.WEAR)add('l','{i:track}','lánctalp kopás '+Math.round(WEAR.tk())+'%',WEAR.tk()>.5,WEAR.cost(),()=>WEAR.repair(),'l')}catch(e){}
 try{if(W.GEN){const g=GN[S.u.g];if(g&&g[4]){const fu=F[g[3]];add('g','{i:bolt}','generátor '+Math.round(S.gf/g[4]*100)+'%',g[4]-S.gf>g[4]*.005,(g[4]-S.gf)*fu.p,()=>GEN.fill(1),'k')}}}catch(e){}
 return L};
// minden tétel sorban (páncél, tank, fúrófej, lánctalp, generátor) – ami a pénzből kijön; egyetlen összegző üzenet
BP.fixAll=function(){if(!base())return toast('{i:wrench} A szerviz csak a bázison (a felszínen) érhető el.');const L=BP.svcList();if(!L.length)return toast('{i:check} Minden rendben – nincs mit javítani.');
 const c0=S.cash,done=[],t0=W.toast;try{W.toast=()=>{};for(const it of L){const m=S.cash;try{it.fn()}catch(e){}if(S.cash<m-.5||!BP.svcList().some(q=>q.k===it.k))done.push(it.ic)}}finally{W.toast=t0}
 const sp=Math.round(c0-S.cash),left=BP.svcList();try{if(W.hiss)hiss(.25)}catch(e){}
 toast(done.length?'{i:wrench} Szerviz kész: '+done.join(' ')+' – '+ft(sp)+(left.length?' · pénz híján kimaradt: '+left.map(q=>q.ic).join(' '):''):'{i:coin} Nincs elég pénzed a szervizre.');view()};
BP.qs=function(){const L=BP.svcList();if(!L.length)return'';const b=base(),tot=L.reduce((a,q)=>a+q.c,0);
 return`<div class="wsQ"><div class="wsQc">${L.map(q=>`<span class="wsQi">${q.ic} ${q.l}</span>`).join('')}${b?(S.cash<tot?'<span class="wsQi bad">pénz nem elég mindenre – a páncél és a tank előbb</span>':''):'<span class="wsQi mu">csak a bázison</span>'}</div><button class="du-btn du-btn--primary b wsQb" ${b&&S.cash>0?'':'disabled'} onclick="BP.fixAll()">{i:wrench} Mindent rendbe<small>${ft(tot)}</small></button></div>`};
// figyelmet kérő alfülek: pont a fül nevén (ne kelljen végigkattintgatni)
BP.attn=function(){const a={};for(const q of BP.svcList())a[q.tab]=1;return a};
// összecsukható kártya: egyszerre egy van nyitva, az állapot az újrarajzolást is túléli
BP.op=null;BP.tg=function(el){const k=el.getAttribute('data-k');if(el.open)BP.op=k;else if(BP.op===k)BP.op=null;if(el.open&&W.document){try{document.querySelectorAll('details.wsx[open]').forEach(d=>{if(d!==el)d.open=false})}catch(e){}}};
BP.acc=function(k,sum,body,lb){return`<details class="card wsx" data-k="${k}" ontoggle="BP.tg(this)"${BP.op===k?' open':''}><summary${lb?' class="hasLvb"':''}>${sum}</summary>${body}</details>`};
// egy kártyás modul-HTML (<div class="card">fejléc…</div>) -> összecsukható; a „Megnyitás” belső lenyitó feleslegessé válik
BP.wrap=function(html,k,bdg){const t=String(html||'').trim(),O='<div class="card">';if(!t.startsWith(O)||!t.endsWith('</div>'))return t;let body=t.slice(O.length,-6);
 const m=body.search(/<br|<div|<details|<button|<table|<p[ >]/),sum=m>0?body.slice(0,m):body,rest=m>0?body.slice(m).replace(/^<br\s*\/?>/,''):'';
 const r2=rest.replace(/<details([^>]*)>\s*<summary([^>]*)>\s*Megnyitás\s*<\/summary>/g,'<details$1 open><summary class="wsxH">Megnyitás</summary>');
 /* v5.99: egységes szint/mennyiség-jelvény a sor jobb szélén, lenyitás nélkül is (a régi „n/3” felirat helyett) */
 let sm=sum;if(bdg){sm=sum.replace(/\s*<span class="mu">\d+\/\d+<\/span>/,'')+bdg}
 return BP.acc(k,sm,r2,!!bdg)};
// a Haladás-kártyák (beszámolók, pályafutás, kihívások, mérföldkövek) a Tudás fül tetején, összecsukva
BP.prog=function(){try{const h=BP.extras.filter(f=>cat(f)==='p').map((f,i)=>BP.wrap(f(),'p'+i)).join('');return h?`<h3 class="kgH">${L('Haladás','Progress')}</h3>`+h:''}catch(e){return''}};
const SUBS=[['g','gear','Gépészet','Engineering'],['k','wrench','Szerviz','Service'],['f','drill','Fúrófej','Drill bits'],['l','track','Lánctalp','Tracks'],['m','grid','Modulok','Modules']];
BP.html=function(){const b=base(),p=BP.parts.find(q=>q.k===BP.sel)||BP.parts[0],t=p.t(),i=S.u[p.k]||0,mx=t.length-1,nx=t[i+1],price=nx?nx.at(-1):0,tot=Math.round(BP.parts.reduce((a,q)=>a+(S.u[q.k]||0)/(q.t().length-1),0)/BP.parts.length*100),cd=p.cond?p.cond():null,n=BP.parts.indexOf(p)+1;
 if(BP.sub==='l'&&!W.TRK)BP.sub='g';
 const at=BP.attn(),tabs=`<div class="wsT" role="tablist">${SUBS.filter(x=>x[0]!=='l'||W.TRK).map(([k,ik,hu,en])=>`<button role="tab" aria-selected="${BP.sub===k}" class="du-btn du-btn--tab${BP.sub===k?' on':''}" onclick="BP.tab('${k}')">${ic(ik)}<span>${L(hu,en)}</span>${at[k]&&BP.sub!==k?`<i class="wsDot" aria-label="${L('figyelmet kér','needs attention')}"></i>`:''}</button>`).join('')}</div>`+BP.qs();
 if(BP.sub==='k')return tabs+svc();
 if(BP.sub==='l'&&W.TRK)return tabs+TRK.html();
 if(BP.sub==='f')return tabs+BP.extras.filter(f=>cat(f)==='f').map(f=>f()).join('');
 if(BP.sub==='m')return tabs+BP.extras.filter(f=>cat(f)==='m').map((f,k)=>BP.wrap(f(),'x'+k,W.LVB?LVB.forFn(f):'')).join('');
 const chips=BP.parts.map((q,k)=>{const li=S.u[q.k]||0,lm=q.t().length-1;return`<button class="du-tile bpc${q.k===p.k?' sel':''}" style="--c:${q.c}" onclick="BP.pick('${q.k}')" aria-label="${k+1}. ${q.s} – ${li+1}/${lm+1}"><b>${ic(PIC[q.k]||'gear')}</b><span>${q.s}</span><small class="lvn">${li+1}/${lm+1}</small><small class="bpdt">${dots(li,lm)}</small></button>`}).join('');
 const btn=nx?`<button class="du-btn du-btn--primary b bpbuy" ${b&&S.cash>=price?'':'disabled'} onclick="BP.buy()">${ic('up')}${L('Fejlesztés','Upgrade')} – ${ft(price)}</button>${!b?`<div class="mu bad bpm">${L('Fejleszteni csak a bázison lehet.','Upgrades only at base.')}</div>`:S.cash<price?`<div class="mu bad bpm">${L('Nincs elég pénzed.','Not enough money.')}</div>`:''}`:`<div class="mu ok bpm"><b>${L('Maximális szint','Maximum level')} {i:check}</b></div>`;
 return tabs+`<div class="bpg"><div class="bpL"><div class="bpw">${svg()}<div class="bpo" title="${L('Gép fejlettsége','Machine progress')}">${L('Fejlettség','Progress')} <b>${tot}%</b><div class="bps"><i style="width:${tot}%"></i></div></div></div><div class="bpcs">${chips}</div></div>
 <div class="bpd" style="--c:${p.c}"><div class="bph"><b>${ic(PIC[p.k]||'gear')}${n}. ${p.n}</b><span>${L(`${i+1}/${mx+1}. szint`,`Level ${i+1}/${mx+1}`)}</span></div><div class="bpp">${pips(i,mx)}</div>
 <div class="bpnm"><div><small>${L('Most','Now')}</small><b>${t[i][0]}</b></div>${nx?`<div class="ar">{i:arr}</div><div><small>${L('Következő','Next')}</small><b class="nx">${nx[0]}</b></div>`:''}</div>
 ${cmpTable(p,t[i],nx)}${cd?`<div class="bpcd"><span>${cd.l}</span><b>${Math.round(cd.p)}%</b><div class="bar bpb"><i style="width:${Math.max(0,Math.min(100,cd.p))}%"></i></div></div>`:''}
 <div class="mu bpfx">${p.fx}</div>${btn}</div></div>`};
const st=document.createElement('style');st.textContent=`
.wsT{display:flex;gap:4px;margin:-4px 0 10px;border-bottom:1px solid #4a3a28}.wsT button{flex:1;background:none;border:0;border-bottom:3px solid transparent;color:#b9a585;font:700 14px var(--hd-font);padding:10px 4px 8px;cursor:pointer}.wsT button.on{color:#ffc65a;border-bottom-color:#ffb02e}
.bpw{position:relative;border-radius:12px;padding:10px;margin-bottom:8px;background:
 radial-gradient(circle at 9px 9px,#e8c38a 0 2px,#5a3d1c 2.6px,transparent 3.2px),radial-gradient(circle at calc(100% - 9px) 9px,#e8c38a 0 2px,#5a3d1c 2.6px,transparent 3.2px),
 radial-gradient(circle at 9px calc(100% - 9px),#e8c38a 0 2px,#5a3d1c 2.6px,transparent 3.2px),radial-gradient(circle at calc(100% - 9px) calc(100% - 9px),#e8c38a 0 2px,#5a3d1c 2.6px,transparent 3.2px),
 linear-gradient(160deg,#9a6a32,#5e3d1a 40%,#7a5226);box-shadow:0 6px 16px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,220,160,.35)}
.bpw svg{display:block;width:100%;height:auto;border-radius:6px;background:#221d19;box-shadow:inset 0 0 0 1px rgba(0,0,0,.6),inset 0 0 18px rgba(0,0,0,.55)}
.bpw .ln{stroke:#e9dcc0;stroke-opacity:.42;stroke-width:1;fill:none}.bpw .ln.dash{stroke-dasharray:4 3}.bpw .dm{stroke:#e9dcc0;stroke-opacity:.6;fill:none;stroke-width:.8}
.bpw .tt{fill:#e9dcc0;font:9px var(--hd-font);opacity:.8}.bpw .ttl{fill:#e9c98a;font:bold 9.5px var(--hd-font);letter-spacing:.06em}.bpw .tsel{fill:#ffb347;font:bold 10px var(--hd-font);letter-spacing:.05em}
.bpw .ln rect{fill:#e9dcc0;fill-opacity:.03}.bpw .ln .glass{fill:#e9dcc0;fill-opacity:.06;stroke-opacity:.4}
.bpw .part .ln{stroke:#d9a35a;stroke-opacity:.45}.bpw .part .lv{fill:#d9a35a;fill-opacity:.25;stroke:none}
.bpw .part.sel .ln{stroke:#ffb347;stroke-opacity:1;stroke-width:1.9;filter:drop-shadow(0 0 3px #ff8a1a) drop-shadow(0 0 7px rgba(255,138,26,.55))}
.bpw .part.sel .ln rect,.bpw .part.sel .ln circle,.bpw .part.sel rect.ln,.bpw .part.sel path.fl{fill:#ff9a2e;fill-opacity:.18}.bpw .part.sel .lv{fill:#ffb347;fill-opacity:.55}
.bpw .pin{cursor:pointer}.bpw .pin circle{fill:#2a231c;stroke:#c9a070;stroke-width:1.4}.bpw .pin text{fill:#e9dcc0;font:bold 11px var(--hd-font);text-anchor:middle;pointer-events:none}
.bpw .pin.sel circle{fill:#ffb347;stroke:#fff2d6;filter:drop-shadow(0 0 4px #ff8a1a)}.bpw .pin.sel text{fill:#2a1604}.bpw .pin circle.hit{fill:transparent;stroke:none;filter:none}
.bpo{margin:0 0 8px;color:#d9c7a6;font-size:13px}.bps{height:8px;border-radius:4px;overflow:hidden;background:#2a231c;margin-top:4px;box-shadow:inset 0 1px 2px #000}.bps i{display:block;height:100%;background:linear-gradient(90deg,#c97a1a,#ffb347)}
.bpcs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}
.bpc{display:flex;align-items:center;gap:6px;min-width:0;padding:8px 7px;border-radius:10px;border:1px solid #5a4630;background:linear-gradient(165deg,#2e2720,#1c1814);color:#e3d3b6;font:600 11.5px var(--hd-font);text-align:left;white-space:nowrap;overflow:hidden;box-shadow:inset 0 1px 0 rgba(255,220,170,.08)}
.bpc b{display:grid;place-items:center;flex:none;width:18px;height:18px;border-radius:50%;font-size:10.5px;background:#3a3027;color:#e9c98a;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 70%,transparent)}
.bpc span{overflow:hidden;text-overflow:ellipsis}.bpc small{margin-left:auto;opacity:.65;font-size:10px}
.bpc.sel{border-color:#ffb02e;background:linear-gradient(165deg,#4a351c,#2a1f14);box-shadow:0 0 0 1px #ffb02e inset,0 0 10px rgba(255,160,40,.25)}.bpc.sel b{background:#ffb347;color:#2a1604}
.bpd{border-radius:12px;padding:12px;background:linear-gradient(165deg,#2a231c,#191512);border:1px solid #5a4630;border-left:5px solid #ffb02e;color:#efe3cc}
.bph{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.bph b{color:#ffc65a;font-size:16px}.bph span{color:#b9a585;font-size:12px}
.bpp{display:flex;gap:3px;margin:8px 0}.bpp s{flex:1;height:9px;border-radius:2px;background:#3a3027;box-shadow:inset 0 1px 2px #000}.bpp s.on{background:linear-gradient(#ffc65a,#d9861a)}.bpp s.cur{box-shadow:0 0 6px #ff9a2e}
.bpnm{display:flex;align-items:center;gap:10px;margin:4px 0 6px}.bpnm small{display:block;color:#b9a585;font-size:11px}.bpnm b{font-size:15px}.bpnm .nx{color:#ffc65a}.bpnm .ar{color:#ffb02e;font-size:18px}
.bpt{width:100%;border-collapse:collapse;margin:4px 0;font-size:12.5px}.bpt th{color:#b9a585;font-weight:600;text-align:left;padding:3px 4px;border-bottom:1px solid #4a3a28}.bpt td{padding:4px;border-bottom:1px solid rgba(255,220,170,.07)}.bpt td:first-child{color:#b9a585}.bpt td.nx{color:#ffc65a;font-weight:700}
.bpb i{background:#ffb02e!important}
.bpw svg{max-height:min(172px,24vh);margin:0 auto}.bpc{padding:6px 7px}.bpo{font-size:12px}.bpw{padding:7px;margin-bottom:6px}.bpo{margin-bottom:6px}.bpcs{margin-bottom:8px}.bpd{padding:10px 12px}
.wsT button{position:relative}.wsDot{position:absolute;top:6px;right:6px;width:8px;height:8px;border-radius:50%;background:#ff5a3c;box-shadow:0 0 6px #ff5a3c}
.wsQ{display:flex;align-items:center;gap:8px;margin:0 0 8px;padding:7px 8px 7px 10px;border-radius:12px;border:1px solid #6a5028;background:linear-gradient(165deg,#3a2a16,#1e160d)}.wsQc{flex:1;min-width:0;display:flex;flex-wrap:wrap;gap:2px 9px;font-size:12px;color:#e8d9b8}.wsQi{white-space:nowrap}.wsQi.bad,.wsQi.mu{white-space:normal;font-size:11px}
.wsQb{flex:none;margin:0!important;padding:7px 12px;display:flex;flex-direction:column;align-items:center;line-height:1.15;background:linear-gradient(#ffcd5a,#e8860f);color:#2a1604;font-weight:700}.wsQb small{font-size:11px;font-weight:700}.wsQb:disabled{opacity:.45}
.wsS{padding:6px 12px}.wsR{display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid rgba(255,220,170,.08)}.wsR:last-child{border-bottom:0}.wsRl{flex:1;min-width:0}.wsRl b{display:block;font-size:14px}.wsRl b small{font-weight:400;font-size:11px}.wsRl .mu{font-size:12px}
.wsRb{display:block;height:5px;border-radius:3px;background:#2a231c;margin-top:4px;overflow:hidden}.wsRb i{display:block;height:100%;background:linear-gradient(90deg,#c97a1a,#ffb347)}.wsRb2{display:flex;gap:6px;flex:none}.wsRb2 .b{margin:0;padding:8px 10px;white-space:nowrap}
.wsx{padding:0;margin-bottom:6px!important}.wsx>summary{list-style:none;cursor:pointer;padding:10px 34px 10px 12px;position:relative}.wsx>summary::-webkit-details-marker{display:none}.wsx>summary::after{content:'';position:absolute;right:12px;top:50%;width:14px;height:14px;margin-top:-7px;background:var(--accent);-webkit-mask:var(--mask-caret) center/contain no-repeat;mask:var(--mask-caret) center/contain no-repeat;transition:transform .2s}
.wsx[open]>summary::after{transform:rotate(90deg)}.wsx[open]{padding-bottom:10px}.wsx>:not(summary){margin-left:12px;margin-right:12px}.wsxH{display:none}.bpbuy{width:100%;margin-top:10px!important;background:linear-gradient(#ffcd5a,#e8860f);color:#2a1604}.bpbuy:disabled{opacity:.45}
`;
(document.head||document.body).appendChild(typeof LAYER==='function'?LAYER(st):st);
})(typeof window!=='undefined'?window:globalThis);
