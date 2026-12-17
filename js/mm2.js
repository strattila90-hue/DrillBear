/* DrillUp Core Quest – főmenü v3 (v5.88), a játékos által küldött „DRILL UP – CORE QUEST” látványterv alapján.
   Szegecselt, csiszolt sötét acél panelek borostyán/arany fényekkel; háttérben a M.E.D.V.E. (assets/medve_hero.jpg),
   mögötte rajzolt barlang izzó magmarepedésekkel, lebegő porral, parázzsal és a fúrófejnél pattogó szikrákkal.
   Minden adat a valódi játékállapotból jön (S): mélység, réteg, egyenleg, rekord, felszerelés, verzió.
   Gombok: FOLYTATÁS (hideMM), ÚJ JÁTÉK (megerősítéssel), GARÁZS & FEJLESZTÉS (a Műhely buy() logikájával),
   KÜLDETÉSEK (QS: napi és heti kihívások), BEÁLLÍTÁSOK (a meglévő showMM('set')), profil (statisztika, alkalmazás-linkek), megosztás (share()).
   A háttér a főciklusból, a heroTick-en át rajzolódik (~30 fps), csak amíg a menü látszik; a minőség-szabályzót (Gov) követi. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('mm2');
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const EN=()=>!!(W.I18N&&I18N.lang==='en'),L=(hu,en)=>EN()?en:hu;
const tr=s=>{try{return W.I18N&&I18N.tr&&EN()?I18N.tr(s):s}catch(e){return s}};
// számformátum: magyarul nem törő szóköz + tizedesvessző (4 694,2), angolul vessző + pont (4,694.2)
const num=(n,d=0)=>{const v=Number(n)||0,[i,f]=Math.abs(v).toFixed(d).split('.'),sep=EN()?',':' ';return(v<0?'−':'')+i.replace(/\B(?=(\d{3})+(?!\d))/g,sep)+(f?(EN()?'.':',')+f:'')};
const dist=m=>m<1e4?num(m,1)+' m':num(m/1e3,1)+' km';
const pct=p=>num(p,p<1?3:p<10?2:1)+'%';
const money=n=>num(Math.round(n))+' Ft';
const nm=s=>tr(String(s||'').split(' (')[0]);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const g=(f,d)=>{try{return f()}catch(e){return d}};
const RK=()=>typeof R!=='undefined'?R:6371e3;

/* ---------- ikonok (narancs vektor) ---------- */
const GEAR='M13.7 2l.5 2.6a8 8 0 0 1 2 1.2l2.5-.9 1.7 2.9-2 1.7a8 8 0 0 1 0 2.3l2 1.8-1.7 2.9-2.5-.9a8 8 0 0 1-2 1.2l-.5 2.6h-3.4l-.5-2.6a8 8 0 0 1-2-1.2l-2.5.9-1.7-2.9 2-1.8a8 8 0 0 1 0-2.3l-2-1.7 1.7-2.9 2.5.9a8 8 0 0 1 2-1.2l.5-2.6zM12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z';
const IC={
 play:'<svg viewBox="0 0 24 24"><defs><linearGradient id="m3pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a0"/><stop offset="1" stop-color="#f29a1c"/></linearGradient></defs><path d="M5 3.5v17L20.5 12z" fill="url(#m3pg)" stroke="#4a2d06" stroke-width="1.2" stroke-linejoin="round"/></svg>',
 newg:'<svg viewBox="0 0 24 24"><path fill="#f3a531" d="M10 2.5l1.6 4.9 4.9 1.6-4.9 1.6L10 15.5l-1.6-4.9L3.5 9l4.9-1.6zM18 13l.9 2.6 2.6.9-2.6.9L18 20l-.9-2.6-2.6-.9 2.6-.9zM18.5 2l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z"/></svg>',
 garage:'<svg viewBox="0 0 24 24"><path fill="#f3a531" d="M21.4 6.6l-3.3 3.3-2.8-.7-.7-2.8 3.3-3.3a5.5 5.5 0 0 0-7 6.9L3.6 17.3a2.1 2.1 0 1 0 3 3l7.3-7.3a5.5 5.5 0 0 0 6.9-7z"/><circle cx="5.1" cy="18.9" r="1" fill="#2a1a08"/></svg>',
 miss:'<svg viewBox="0 0 24 24"><rect x="4" y="3.5" width="16" height="18" rx="2.2" fill="#f3a531"/><rect x="8.5" y="2" width="7" height="3.6" rx="1.2" fill="#ffd27a" stroke="#2a1a08" stroke-width=".8"/><path d="M7.3 10.2l1.4 1.4 2.3-2.6M7.3 15.7l1.4 1.4 2.3-2.6" stroke="#2a1a08" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 10.5h4M13 16h4" stroke="#2a1a08" stroke-width="1.6" stroke-linecap="round"/></svg>',
 set:'<svg viewBox="0 0 24 24"><path fill="#f3a531" fill-rule="evenodd" d="'+GEAR+'"/></svg>',
 prof:'<svg viewBox="0 0 24 24" fill="none" stroke="#f3a531" stroke-width="1.8"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="9.6" r="3.3"/><path d="M5.8 18.4c1.4-2.4 3.6-3.6 6.2-3.6s4.8 1.2 6.2 3.6" stroke-linecap="round"/></svg>',
 share:'<svg viewBox="0 0 24 24"><path d="M8.6 10.7l6.8-3.6M8.6 13.3l6.8 3.6" stroke="#f3a531" stroke-width="1.9"/><circle cx="6.3" cy="12" r="2.9" fill="#f3a531"/><circle cx="17.8" cy="5.8" r="2.9" fill="#f3a531"/><circle cx="17.8" cy="18.2" r="2.9" fill="#f3a531"/></svg>',
 chip:'<svg viewBox="0 0 24 24" fill="none" stroke="#f3a531" stroke-width="1.5"><rect x="6.5" y="6.5" width="11" height="11" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5" fill="#f3a531" stroke="none" opacity=".75"/><path d="M9 3v3.5M12 3v3.5M15 3v3.5M9 17.5V21M12 17.5V21M15 17.5V21M3 9h3.5M3 12h3.5M3 15h3.5M17.5 9H21M17.5 12H21M17.5 15H21" stroke-linecap="round"/></svg>',
 coins:'<svg viewBox="0 0 32 32"><defs><linearGradient id="m3cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#f2b53a"/><stop offset="1" stop-color="#9a5e0e"/></linearGradient></defs><ellipse cx="12" cy="24" rx="9" ry="3.4" fill="#7a4a0a"/><rect x="3" y="18" width="18" height="6" fill="url(#m3cg)"/><ellipse cx="12" cy="18" rx="9" ry="3.4" fill="#ffe08a" stroke="#a8670f" stroke-width=".8"/><ellipse cx="21" cy="19" rx="8" ry="3" fill="#7a4a0a"/><rect x="13" y="12" width="16" height="7" fill="url(#m3cg)"/><ellipse cx="21" cy="12" rx="8" ry="3" fill="#ffe08a" stroke="#a8670f" stroke-width=".8"/><ellipse cx="14" cy="10" rx="7.5" ry="2.8" fill="#7a4a0a"/><rect x="6.5" y="5" width="15" height="5" fill="url(#m3cg)"/><ellipse cx="14" cy="5" rx="7.5" ry="2.8" fill="#fff0b0" stroke="#a8670f" stroke-width=".8"/></svg>',
 ok:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#8a8378"/><path d="M7 12.4l3.2 3.1L17.2 8.6" stroke="#1a1714" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 upd:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#f3a531"/><path d="M12 17V8M8 11.5l4-4 4 4" stroke="#2a1a08" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 f:'<svg viewBox="0 0 24 24"><path fill="#f3a531" d="M3 9h7l2-2h3l7 5-7 5h-3l-2-2H3z"/><path d="M13 9.5l2 5M16 9.8l1.4 3.6" stroke="#2a1a08" stroke-width="1.2"/></svg>',
 d:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="#f3a531" stroke-width="2"/><g fill="#f3a531">'+[0,1,2,3,4,5].map(i=>'<path transform="rotate('+i*60+' 12 12)" d="M12 12c0-4 1.5-6 3.5-6.5-.3 2.5-1.3 4.6-3.5 6.5z"/>').join('')+'</g><circle cx="12" cy="12" r="1.8" fill="#2a1a08" stroke="#f3a531"/></svg>',
 h:'<svg viewBox="0 0 24 24"><path fill="#f3a531" d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6z"/><path d="M12 5.5v13M7 9h10" stroke="#2a1a08" stroke-width="1.2"/></svg>',
 t:'<svg viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="16" rx="3" fill="#f3a531"/><rect x="9" y="2.5" width="6" height="3.5" rx="1" fill="#ffd27a"/><path d="M8 12h8M8 16h8" stroke="#2a1a08" stroke-width="1.4"/></svg>',
 c:'<svg viewBox="0 0 24 24"><path fill="#f3a531" d="M3 8l9-4.5L21 8v9l-9 4.5L3 17z"/><path d="M3 8l9 4.5L21 8M12 12.5v9" stroke="#2a1a08" stroke-width="1.3" fill="none"/></svg>',
 g:'<svg viewBox="0 0 24 24"><path fill="#f3a531" d="M13.5 2L5 13.5h6L9.5 22 19 9.5h-6.2z"/></svg>',
 /* v6.13: apró fúrógép a haladási csíkon, frissítés-nyíl, profil-jelvény */
 rig:'<svg viewBox="0 0 44 22"><rect x="2" y="15" width="24" height="5" rx="2.5" fill="#3a2a1a" stroke="#1a1006"/><circle cx="6" cy="17.5" r="1.6" fill="#D4A359"/><circle cx="14" cy="17.5" r="1.6" fill="#D4A359"/><circle cx="22" cy="17.5" r="1.6" fill="#D4A359"/><rect x="3" y="6" width="25" height="9" rx="2" fill="#a8742c" stroke="#2a1a06"/><rect x="6" y="8" width="7" height="4" rx="1" fill="#ffd27a"/><rect x="9" y="2" width="3" height="5" fill="#5a3a14"/><path d="M28 5.5h4l10 5.5-10 5.5h-4z" fill="#cfcac0" stroke="#2a1a06"/><path d="M32 7.5l2 7M35.5 9l1.2 4" stroke="#6a5a48" stroke-width="1.1"/></svg>',
 ref:'<svg viewBox="0 0 24 24"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" fill="none" stroke="#3a2203" stroke-width="2.6" stroke-linecap="round"/><path d="M20.5 3.5v5.2h-5.2z" fill="#3a2203"/></svg>',
 pb:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8.6" r="4" fill="#2a1a06"/><path d="M4.5 20.5c1.3-4 4.2-6 7.5-6s6.2 2 7.5 6z" fill="#2a1a06"/></svg>'};

/* ---------- stílus (csak a #mm.v3-ra hat) ---------- */
const CSS=`
#mm.v3{padding:0!important;display:block!important;overflow:hidden!important;background:#0d0a08;font-family:'Rajdhani','Chakra Petch',system-ui,sans-serif;color:#efe9df}
#mm.v3 #mc{position:absolute;inset:0;width:100%;height:100%;opacity:1}
#mm.v3 button:not(.st):not(.m3go){background:none}
#mm.v3 button{font:inherit;color:inherit;border:0;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#mm.v3 button:focus-visible{outline:2px solid #ffcf6a;outline-offset:2px}
.m3{position:relative;z-index:1;height:100%;width:min(100%,560px);margin:0 auto;container-type:size}
.m3,.m3 *{box-sizing:border-box}
.m3 .m3hero{position:absolute;z-index:0;pointer-events:none;aspect-ratio:900/638;width:110%;left:-5%;top:22%;
 -webkit-mask-image:linear-gradient(180deg,transparent 0,#000 18%,#000 76%,transparent 100%),linear-gradient(90deg,transparent 0,#000 7%,#000 93%,transparent 100%);-webkit-mask-composite:source-in;
 mask-image:linear-gradient(180deg,transparent 0,#000 18%,#000 76%,transparent 100%),linear-gradient(90deg,transparent 0,#000 7%,#000 93%,transparent 100%);mask-composite:intersect;
 animation:m3rum 6s ease-in-out infinite;filter:saturate(1.05) contrast(1.05)}
@keyframes m3rum{0%,100%{transform:translate(0,0) scale(1)}25%{transform:translate(.2%,-.25%) scale(1.006)}50%{transform:translate(-.15%,.2%) scale(1.012)}75%{transform:translate(.1%,.1%) scale(1.004)}}
.m3 .m3vig{position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,.5) 0,transparent 16%,transparent 58%,rgba(0,0,0,.5) 78%,rgba(0,0,0,.7) 100%)}
.m3s,.m3w{--u:min(1cqw,.5625cqh)}
.m3s{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + var(--u)*2.6) calc(var(--u)*3.4) calc(env(safe-area-inset-bottom,0px) + var(--u)*2.2)}
.m3 .st,#mm.v3 button.st{position:relative;border-radius:calc(var(--u)*1.6);
 background:radial-gradient(circle at calc(var(--u)*2.1) calc(var(--u)*2.1),#a39c90 0 calc(var(--u)*.45),#3a3530 calc(var(--u)*.62),transparent calc(var(--u)*.85)),
  radial-gradient(circle at calc(100% - var(--u)*2.1) calc(var(--u)*2.1),#a39c90 0 calc(var(--u)*.45),#3a3530 calc(var(--u)*.62),transparent calc(var(--u)*.85)),
  radial-gradient(circle at calc(var(--u)*2.1) calc(100% - var(--u)*2.1),#a39c90 0 calc(var(--u)*.45),#3a3530 calc(var(--u)*.62),transparent calc(var(--u)*.85)),
  radial-gradient(circle at calc(100% - var(--u)*2.1) calc(100% - var(--u)*2.1),#a39c90 0 calc(var(--u)*.45),#3a3530 calc(var(--u)*.62),transparent calc(var(--u)*.85)),
  repeating-linear-gradient(90deg,rgba(255,255,255,.028) 0 1px,transparent 1px 3px,rgba(0,0,0,.05) 3px 4px),
  linear-gradient(180deg,rgba(64,62,60,.94),rgba(34,33,32,.95) 48%,rgba(22,21,20,.96));
 border:1px solid #57524b!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),inset 0 -2px 0 rgba(0,0,0,.5),inset 0 0 0 1px rgba(0,0,0,.55),0 calc(var(--u)*1) calc(var(--u)*3) rgba(0,0,0,.65)}
.m3 .ge{border-color:#7a5a2c;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),inset 0 -2px 0 rgba(0,0,0,.5),0 0 0 1px rgba(0,0,0,.6),0 0 calc(var(--u)*2.2) rgba(243,165,49,.22),0 calc(var(--u)*1) calc(var(--u)*3) rgba(0,0,0,.65)}
.m3 .pr{transition:transform .08s ease,filter .12s ease}
.m3 .pr:active{transform:translateY(2px) scale(.985);filter:brightness(.92)}
.m3hud{display:flex;align-items:flex-start;justify-content:space-between;gap:calc(var(--u)*2)}
.m3hl{display:flex;align-items:center;min-width:0;flex:1}
.m3rad{position:relative;flex:none;width:calc(var(--u)*14);height:calc(var(--u)*14);border-radius:50%;z-index:2;background:radial-gradient(circle,#1d2a1a 0,#0c120b 70%);border:calc(var(--u)*.9) solid #3d3a36;box-shadow:0 0 0 1px #000,inset 0 0 calc(var(--u)*2) #000,0 0 0 calc(var(--u)*.6) #6f675c,0 calc(var(--u)*.8) calc(var(--u)*2.4) rgba(0,0,0,.7);overflow:hidden}
.m3rad::before{content:"";position:absolute;inset:0;border-radius:50%;background:repeating-radial-gradient(circle,transparent 0 calc(var(--u)*2.1),rgba(255,190,80,.28) calc(var(--u)*2.1) calc(var(--u)*2.25)),linear-gradient(90deg,transparent calc(50% - .5px),rgba(255,190,80,.3) calc(50% - .5px) calc(50% + .5px),transparent 0),linear-gradient(0deg,transparent calc(50% - .5px),rgba(255,190,80,.3) calc(50% - .5px) calc(50% + .5px),transparent 0)}
.m3rad i{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,rgba(255,176,60,0) 0deg,rgba(255,176,60,0) 290deg,rgba(255,176,60,.55) 358deg,rgba(255,226,150,.95) 360deg);animation:m3spin 2.8s linear infinite}
.m3rad b{position:absolute;width:calc(var(--u)*1.1);height:calc(var(--u)*1.1);border-radius:50%;background:#ffd277;box-shadow:0 0 6px #ffb340;opacity:0;animation:m3blip 2.8s linear infinite}
.m3rad u{position:absolute;left:50%;top:50%;width:calc(var(--u)*1.2);height:calc(var(--u)*1.2);margin:calc(var(--u)*-.6);border-radius:50%;background:#ffcf6a;box-shadow:0 0 6px #ffb340}
@keyframes m3spin{to{transform:rotate(360deg)}}
@keyframes m3blip{0%,100%{opacity:0}8%{opacity:1}40%{opacity:.15}}
.m3dp{margin-left:calc(var(--u)*-2.6);padding:calc(var(--u)*1.2) calc(var(--u)*2.4) calc(var(--u)*1.2) calc(var(--u)*3.6);min-width:0;flex:1;max-width:calc(var(--u)*66);clip-path:polygon(0 0,100% 0,100% 62%,calc(100% - var(--u)*3) 100%,0 100%);border-radius:calc(var(--u)*1.2) calc(var(--u)*1.2) 0 calc(var(--u)*1.2)}
.m3dl{display:block;font:700 calc(var(--u)*3.6)/1.08 'Rajdhani',system-ui,sans-serif;letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#e9e2d6;text-shadow:0 1px 0 #000}
.m3dl.l2{font-size:calc(var(--u)*3.05);color:#cfc5b6;margin-top:calc(var(--u)*.3)}
.m3dl b{color:#ffcf6a;font-weight:700}.m3dl.l2 b{color:#efe6d6}
.m3seg{display:flex;gap:calc(var(--u)*.55);margin-top:calc(var(--u)*1);height:calc(var(--u)*1.5);width:78%}
.m3seg span{flex:1;transform:skewX(-28deg);background:#2b2622;border:1px solid #000}
.m3seg span.on{background:linear-gradient(180deg,#ffe08a,#f39b1f 55%,#b85f0c);box-shadow:0 0 6px rgba(255,160,40,.6)}
.m3seg span.sc{animation:m3sp 1.4s ease-in-out infinite}@keyframes m3sp{50%{filter:brightness(1.45)}}
.m3co{flex:none;display:flex;align-items:center;gap:calc(var(--u)*1.2);padding:calc(var(--u)*1.3) calc(var(--u)*2.2);height:calc(var(--u)*8.6)}
.m3co svg{width:calc(var(--u)*4.8);height:calc(var(--u)*4.8);filter:drop-shadow(0 0 4px rgba(255,190,60,.5))}
.m3co b{font:700 calc(var(--u)*3.8)/1 'Rajdhani',system-ui,sans-serif;color:#ffcf6a;text-shadow:0 0 8px rgba(255,170,40,.35),0 1px 0 #000;white-space:nowrap}
.m3t{position:relative;text-align:center;margin-top:calc(var(--u)*5.5);user-select:none;z-index:1}
.m3t::before{content:"";position:absolute;left:-10%;right:-10%;top:-10%;bottom:-18%;z-index:-1;background:radial-gradient(closest-side,rgba(8,5,3,.62),rgba(8,5,3,.35) 60%,transparent);pointer-events:none}
.m3lg{position:relative;display:inline-block;margin:0;font:900 calc(var(--u)*14.6)/.95 'Orbitron','Chakra Petch',system-ui,sans-serif;letter-spacing:.01em;white-space:nowrap}
.m3lg>span{display:block}
.m3lg span,.m3sub span{text-shadow:none!important}
.m3lg .mt{color:transparent;-webkit-text-stroke:calc(var(--u)*.35) #1c1915;background:repeating-linear-gradient(90deg,rgba(255,255,255,.07) 0 1px,transparent 1px 3px),linear-gradient(180deg,#f2f1ec 0%,#c8c6c0 22%,#8d8a84 44%,#5d5a55 50%,#a19d96 60%,#d3cfc6 74%,#7a756d 100%);-webkit-background-clip:text;background-clip:text;filter:drop-shadow(0 calc(var(--u)*.5) 0 #0e0c0a) drop-shadow(0 calc(var(--u)*1.1) 0 #2b2620) drop-shadow(0 0 calc(var(--u)*2.4) rgba(255,110,20,.45))}
.m3lg .rv,.m3lg .sc,.m3lg .lv{position:absolute;inset:0;color:transparent;-webkit-background-clip:text;background-clip:text;pointer-events:none}
.m3lg .rv{background:radial-gradient(circle,#efe8da 0 calc(var(--u)*.34),#3b352e calc(var(--u)*.52),transparent calc(var(--u)*.62)) calc(var(--u)*1.1) calc(var(--u)*1.6)/calc(var(--u)*5.3) calc(var(--u)*10.4)}
.m3lg .sc{background:linear-gradient(115deg,transparent 0 30%,rgba(0,0,0,.35) 30.3%,transparent 30.8%,transparent 61%,rgba(0,0,0,.3) 61.2%,transparent 61.6%),linear-gradient(70deg,transparent 0 45%,rgba(255,255,255,.25) 45.2%,transparent 45.5%,transparent 82%,rgba(0,0,0,.3) 82.2%,transparent 82.5%)}
.m3lg .lv{background:linear-gradient(180deg,transparent 58%,rgba(255,120,20,0) 64%,rgba(255,110,20,.75) 88%,rgba(255,210,90,.95) 100%);mix-blend-mode:screen;animation:m3lava 3.2s ease-in-out infinite}
@keyframes m3lava{50%{opacity:.6}}
.m3lg::after{content:"";position:absolute;left:8%;right:8%;bottom:-6%;height:30%;background:radial-gradient(50% 60% at 50% 50%,rgba(255,110,20,.45),transparent 70%);filter:blur(calc(var(--u)*1.8));z-index:-1;animation:m3lava 3.2s ease-in-out infinite}
.m3sub{display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*3);margin-top:calc(var(--u)*2.6)}
.m3sub::before,.m3sub::after{content:"";height:calc(var(--u)*.55);flex:0 1 calc(var(--u)*13);border-radius:9px;background:linear-gradient(90deg,transparent,#c99232 30%,#ffe3a0 50%,#c99232 70%,transparent);box-shadow:0 0 8px rgba(255,180,60,.5)}
.m3sub span{white-space:nowrap;font:800 calc(var(--u)*6)/1 'Orbitron','Chakra Petch',system-ui,sans-serif;letter-spacing:.16em;margin-right:-.16em;color:transparent;background:linear-gradient(180deg,#fff6d6 0%,#f7cf74 35%,#d08a24 60%,#ffd98a 80%,#a86812 100%);-webkit-background-clip:text;background-clip:text;filter:drop-shadow(0 1px 0 #3a2508) drop-shadow(0 0 calc(var(--u)*1.6) rgba(255,160,40,.45))}
.m3tag{margin-top:calc(var(--u)*3.2);font:700 calc(var(--u)*4.7)/1.1 'Rajdhani',system-ui,sans-serif;letter-spacing:.02em;color:#f4efe6;text-shadow:0 2px 4px #000,0 0 10px rgba(0,0,0,.9)}
.m3sp{flex:1;min-height:calc(var(--u)*6)}
.m3c{display:flex;flex-direction:column;gap:calc(var(--u)*2.4)}
.m3go{position:relative;display:block;width:100%;padding:calc(var(--u)*.95)!important;border-radius:calc(var(--u)*2);background:linear-gradient(160deg,#fff0bf 0%,#d9a446 18%,#7e5212 38%,#f5cf7a 55%,#9a6514 76%,#ffe3a0 100%)!important;box-shadow:0 0 0 1px #2a1a05,0 0 calc(var(--u)*4) rgba(255,170,40,.45),0 calc(var(--u)*1.2) calc(var(--u)*3) rgba(0,0,0,.7);animation:m3pulse 2.4s ease-in-out infinite}
@keyframes m3pulse{50%{box-shadow:0 0 0 1px #2a1a05,0 0 calc(var(--u)*8) rgba(255,180,50,.75),0 calc(var(--u)*1.2) calc(var(--u)*3) rgba(0,0,0,.7)}}
.m3go .m3gi{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--u)*.6);border-radius:calc(var(--u)*1.3);height:calc(var(--u)*17.6);overflow:hidden;
 background:radial-gradient(circle at calc(var(--u)*2.2) calc(var(--u)*2.2),#ffe9b0 0 calc(var(--u)*.45),#5a3a0c calc(var(--u)*.65),transparent calc(var(--u)*.85)),radial-gradient(circle at calc(100% - var(--u)*2.2) calc(var(--u)*2.2),#ffe9b0 0 calc(var(--u)*.45),#5a3a0c calc(var(--u)*.65),transparent calc(var(--u)*.85)),radial-gradient(circle at calc(var(--u)*2.2) calc(100% - var(--u)*2.2),#ffe9b0 0 calc(var(--u)*.45),#5a3a0c calc(var(--u)*.65),transparent calc(var(--u)*.85)),radial-gradient(circle at calc(100% - var(--u)*2.2) calc(100% - var(--u)*2.2),#ffe9b0 0 calc(var(--u)*.45),#5a3a0c calc(var(--u)*.65),transparent calc(var(--u)*.85)),repeating-linear-gradient(90deg,rgba(255,255,255,.04) 0 1px,transparent 1px 3px),linear-gradient(180deg,#b9842e 0%,#8b5d1a 45%,#6b440f 55%,#8a5a16 100%);
 box-shadow:inset 0 2px 0 rgba(255,240,200,.5),inset 0 -3px 6px rgba(0,0,0,.45),inset 0 0 0 1px rgba(60,35,5,.8)}
.m3go .m3gi::after{content:"";position:absolute;top:0;bottom:0;width:35%;left:-40%;background:linear-gradient(100deg,transparent,rgba(255,240,200,.28),transparent);animation:m3shine 3.6s ease-in-out infinite}
@keyframes m3shine{0%,55%{left:-40%}100%{left:110%}}
.m3go .t{display:flex;align-items:center;gap:calc(var(--u)*2.2);font:700 calc(var(--u)*8.2)/1 'Chakra Petch','Rajdhani',system-ui,sans-serif;letter-spacing:.03em;color:#ffd86b;text-shadow:0 calc(var(--u)*.35) 0 #3d2504,0 0 calc(var(--u)*2.5) rgba(255,200,80,.55);-webkit-text-stroke:calc(var(--u)*.15) #4a2d06}
.m3go .t svg{width:calc(var(--u)*6.4);height:calc(var(--u)*6.4);filter:drop-shadow(0 calc(var(--u)*.35) 0 #3d2504)}
.m3go .s{font:600 calc(var(--u)*3.55)/1 'Rajdhani',system-ui,sans-serif;color:#fbe9c5;text-shadow:0 1px 2px #2a1703}
.m3go:active .in{box-shadow:inset 0 3px 10px rgba(0,0,0,.55),inset 0 0 0 1px rgba(60,35,5,.8)}
.m3g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:calc(var(--u)*2.4)}
.m3b{display:flex;align-items:center;gap:calc(var(--u)*2.4);height:calc(var(--u)*13.8);padding:0 calc(var(--u)*3)!important;text-align:left;min-width:0}
.m3b svg{flex:none;width:calc(var(--u)*7);height:calc(var(--u)*7);filter:drop-shadow(0 0 calc(var(--u)*1.2) rgba(255,150,30,.45))}
.m3b span{min-width:0;font:700 calc(var(--u)*4.5)/1.02 'Chakra Petch','Rajdhani',system-ui,sans-serif;letter-spacing:.02em;color:#f3ede3;text-shadow:0 1px 0 #000;text-transform:uppercase}
.m3p{padding:calc(var(--u)*2.6) calc(var(--u)*5) calc(var(--u)*2.4);text-align:center}
.m3p h3{margin:0;font:700 calc(var(--u)*4.7)/1 'Chakra Petch','Rajdhani',system-ui,sans-serif;color:#ffcf6a;letter-spacing:.03em;text-shadow:0 0 calc(var(--u)*1.6) rgba(255,170,40,.4)}
.m3bar{position:relative;height:calc(var(--u)*3.2);margin:calc(var(--u)*2.2) 0 calc(var(--u)*1.8);border-radius:99px;background:#0d0c0b;border:1px solid #4a4540;box-shadow:inset 0 2px 4px rgba(0,0,0,.8);overflow:hidden}
.m3bar i{position:absolute;left:0;top:0;bottom:0;min-width:calc(var(--u)*2.4);border-radius:99px;background:repeating-linear-gradient(-45deg,rgba(0,0,0,.22) 0 calc(var(--u)*1.3),transparent calc(var(--u)*1.3) calc(var(--u)*2.6)),linear-gradient(180deg,#ffe08a,#f39b1f 55%,#b2600c);background-size:calc(var(--u)*3.68) 100%,100% 100%;box-shadow:0 0 10px rgba(255,160,40,.6);animation:m3str 1s linear infinite}
.m3bar i::after{content:"";position:absolute;right:0;top:-30%;bottom:-30%;width:calc(var(--u)*1.2);background:#fff3c8;filter:blur(2px);opacity:.85}
@keyframes m3str{to{background-position:calc(var(--u)*3.68) 0,0 0}}
.m3p p{margin:0;font:600 calc(var(--u)*3.8)/1 'Rajdhani',system-ui,sans-serif;color:#d9d0c3}
.m3e{display:flex;align-items:center;gap:calc(var(--u)*2);min-height:calc(var(--u)*8.4);padding:calc(var(--u)*1.3) calc(var(--u)*3.4);border-radius:calc(var(--u)*1.3)}
.m3e svg{flex:none;width:calc(var(--u)*4.6);height:calc(var(--u)*4.6)}
.m3e .x{font:600 calc(var(--u)*3.45)/1.12 'Rajdhani',system-ui,sans-serif;color:#e6dfd3;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.m3e .x i{font-style:normal;color:#f3a531;margin:0 .3em}
.m3f{display:flex;align-items:center;justify-content:space-between;margin-top:calc(var(--u)*.6)}
.m3r{width:calc(var(--u)*11.6);height:calc(var(--u)*11.6);border-radius:calc(var(--u)*2);display:grid!important;place-items:center;flex:none;padding:0!important}
.m3r svg{width:calc(var(--u)*6);height:calc(var(--u)*6)}
.m3v{display:flex;align-items:center;gap:calc(var(--u)*1.4);font:600 calc(var(--u)*3.5)/1 'Rajdhani',system-ui,sans-serif!important;color:#cfc6b8!important;text-shadow:0 1px 2px #000;padding:calc(var(--u)*1.5)!important}
.m3v svg{width:calc(var(--u)*4.2);height:calc(var(--u)*4.2)}.m3v.up{color:#ffcf6a!important}
/* modál */
.m3w{position:absolute;inset:0;z-index:5;display:flex;align-items:flex-end;justify-content:center;padding:calc(var(--u)*3);background:rgba(5,3,2,.6);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
.m3w.ce{align-items:center}
.m3m{width:100%;max-height:88%;display:flex;flex-direction:column;border-color:#7a5a2c!important;animation:m3in .25s cubic-bezier(.2,.9,.2,1.1)}
@keyframes m3in{from{transform:translateY(8%) scale(.98);opacity:0}}
.m3mh{display:flex;align-items:center;gap:calc(var(--u)*2.4);padding:calc(var(--u)*3.4) calc(var(--u)*4) calc(var(--u)*2.6);border-bottom:1px solid #4d463e}
.m3mh svg{width:calc(var(--u)*6.4);height:calc(var(--u)*6.4)}
.m3mh h2{flex:1;margin:0;font:700 calc(var(--u)*5.6)/1 'Chakra Petch','Rajdhani',system-ui,sans-serif;letter-spacing:.04em;color:#ffcf6a;text-transform:uppercase;text-shadow:0 0 10px rgba(255,170,40,.35)}
.m3x{width:calc(var(--u)*9);height:calc(var(--u)*9);border-radius:calc(var(--u)*1.6);display:grid!important;place-items:center;font:700 calc(var(--u)*5)/1 'Rajdhani',sans-serif!important;color:#e8dccb!important;background:linear-gradient(#3b3836,#1e1d1c)!important;border:1px solid #5a534a!important}
.m3mb{padding:calc(var(--u)*3.2) calc(var(--u)*4) calc(var(--u)*4.2);overflow:auto;font:500 calc(var(--u)*4)/1.35 'Rajdhani',system-ui,sans-serif;color:#e4dccf;scrollbar-width:thin;scrollbar-color:#7a5a2c transparent}
.m3mb p{margin:0}.m3mb p+p{margin-top:.6em}
.m3ac{display:flex;gap:calc(var(--u)*2.4);margin-top:calc(var(--u)*4)}
.m3k{flex:1;height:calc(var(--u)*11);border-radius:calc(var(--u)*1.6);font:700 calc(var(--u)*4.4)/1 'Chakra Petch','Rajdhani',sans-serif!important;letter-spacing:.03em;text-transform:uppercase;background:linear-gradient(180deg,#45423f,#252322)!important;border:1px solid #5d564c!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 3px 8px rgba(0,0,0,.5);color:#eee5d6!important;text-decoration:none;display:flex;align-items:center;justify-content:center;gap:.4em}
.m3k.gd{color:#3a2203!important;border-color:#2a1a05!important;background:linear-gradient(180deg,#ffe39a,#e0a33c 45%,#b5741c)!important;box-shadow:inset 0 1px 0 #fff3c8,0 0 12px rgba(255,170,40,.4),0 3px 8px rgba(0,0,0,.5)}
.m3k.dg{color:#fff1e8!important;border-color:#5a1608!important;background:linear-gradient(180deg,#d9502c,#8c2410)!important}
.m3k:disabled{filter:grayscale(.9) brightness(.6);cursor:not-allowed}
.m3k.sm{flex:none;height:calc(var(--u)*8.6);padding:0 calc(var(--u)*3)!important;font-size:calc(var(--u)*3.6)!important}
.m3wl{display:flex;justify-content:space-between;align-items:center;margin-bottom:calc(var(--u)*3);font:600 calc(var(--u)*3.8)/1 'Rajdhani',sans-serif;color:#b9ada0}.m3wl b{color:#ffcf6a;font-size:1.15em}
.m3nt{margin:0 0 calc(var(--u)*3);padding:calc(var(--u)*2.2) calc(var(--u)*3);border-radius:calc(var(--u)*1.4);background:rgba(255,120,40,.1);border:1px solid #7a4a22;color:#ffc48a;font:600 calc(var(--u)*3.6)/1.25 'Rajdhani',sans-serif}
.m3pt{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:calc(var(--u)*1.6) calc(var(--u)*3);align-items:center;padding:calc(var(--u)*3);border-radius:calc(var(--u)*1.6);background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(0,0,0,.2));border:1px solid #47413a}
.m3pt+.m3pt{margin-top:calc(var(--u)*2.4)}
.m3pt .m3ic{width:calc(var(--u)*10.5);height:calc(var(--u)*10.5);border-radius:calc(var(--u)*1.6);display:grid;place-items:center;background:radial-gradient(circle,#3a2c18,#14110d);border:1px solid #6a4c22;box-shadow:inset 0 0 10px rgba(255,150,40,.25)}
.m3pt .m3ic svg{width:70%;height:70%}
.m3pt h4{margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:700 calc(var(--u)*3.2)/1.1 'Chakra Petch','Rajdhani',sans-serif;color:#b9ada0;letter-spacing:.06em;text-transform:uppercase}
.m3pt .nm{margin-top:calc(var(--u)*.6);font:700 calc(var(--u)*4.3)/1.1 'Rajdhani',sans-serif;color:#f6efe2}
.m3pt .sx{font:500 calc(var(--u)*3.3)/1.2 'Rajdhani',sans-serif;color:#b9ada0}.m3pt .sx b{color:#7ed66f;font-weight:700}
.m3lv{grid-column:1 / -1;display:flex;gap:calc(var(--u)*.7)}
.m3lv span{flex:1;height:calc(var(--u)*1.7);border-radius:2px;background:#24201c;border:1px solid #000}
.m3lv span.on{background:linear-gradient(180deg,#ffe08a,#e8901c);box-shadow:0 0 5px rgba(255,160,40,.55)}
.m3up{display:flex;flex-direction:column;align-items:stretch;gap:calc(var(--u)*1)}
.m3up small{font:600 calc(var(--u)*3.2)/1 'Rajdhani',sans-serif;color:#ffcf6a;text-align:center;white-space:nowrap}
.m3pt.fl{animation:m3fl .7s ease}@keyframes m3fl{30%{border-color:#ffcf6a;box-shadow:0 0 18px rgba(255,180,60,.55)}}
.m3qs{font-size:calc(var(--u)*3.8)}.m3qs .card{background:rgba(0,0,0,.25)!important;border:1px solid #47413a!important;border-radius:calc(var(--u)*1.6)!important;margin:0!important}
.m3pf{display:flex;align-items:center;gap:calc(var(--u)*4);margin-bottom:calc(var(--u)*3)}
.m3av{width:calc(var(--u)*16);height:calc(var(--u)*16);border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,#4a3418,#15110c);border:2px solid #b07a24;box-shadow:0 0 14px rgba(255,170,40,.35)}.m3av svg{width:60%;height:60%}
.m3sg{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*2)}
.m3sg div{padding:calc(var(--u)*2.4);border-radius:calc(var(--u)*1.4);background:rgba(0,0,0,.25);border:1px solid #47413a}
.m3sg small{display:block;font:600 calc(var(--u)*3)/1 'Rajdhani',sans-serif;color:#b9ada0;text-transform:uppercase;letter-spacing:.05em}
.m3sg b{display:block;margin-top:calc(var(--u)*1.2);font:700 calc(var(--u)*4.4)/1 'Rajdhani',sans-serif;color:#ffcf6a}
.m3ln{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*2);margin-top:calc(var(--u)*3)}
.m3ln .m3k{height:calc(var(--u)*10);font-size:calc(var(--u)*3.8)!important}
@media (prefers-reduced-motion:reduce){#mm.v3 *,#mm.v3 *::before,#mm.v3 *::after{animation:none!important}}
`;
function css(){if(typeof document==='undefined'||!document.createElement||!document.head)return;let s=document.getElementById&&document.getElementById('mm2Css');if(!s){s=document.createElement('style');s.id='mm2Css';document.head.appendChild(s)}const c=CSS+(W.MMHD?MMHD.CSS:'');if(s.textContent!==c)s.textContent=c}

/* ---------- adatok a játékállapotból ---------- */
function data(){
 const d=+S.depth||0,mx=Math.max(+S.max||0,d),Ly=g(()=>layer(d),null),lp=Ly?cl((d-Ly[1])/Math.max(1,Ly[2]-Ly[1]),0,1):0;
 return{d,mx,ground:Ly?nm(Ly[0]).toUpperCase():'–',lp,cash:+S.cash||0,core:cl(mx/RK()*100,0,100),
  has:(S.max>0||S.cash!=25e4),
  eq:[g(()=>nm(HD[S.u.f][0]),''),g(()=>nm(D[S.u.d][0]),''),g(()=>nm(H[S.u.h][0]),'')]}}
const ver=()=>'v'+(typeof VER!=='undefined'?VER:'')+(W.NAPP&&NAPP.build?'.'+NAPP.build:'');

function html(){const o=data(),N=10,on=Math.max(1,Math.round(o.lp*N));
 const seg=Array.from({length:N},(_,i)=>`<span class="${i<on?'on':''}${i===on-1?' sc':''}"></span>`).join('');
 const up=MM2.upd;
 return`<canvas id="mc"></canvas><div class="m3"><img class="m3hero" id="m3hero" alt="" src="assets/medve_hero.jpg" onload="MM2.place()"><div class="m3vig"></div>
<div class="m3s">
 <div class="m3hud"><div class="m3hl" role="button" tabindex="0" onclick="MM2.open('prof')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();MM2.open('prof')}" aria-label="${L('Profil és statisztika','Profile and statistics')}"><div class="m3rw"><div class="m3rad" role="img" aria-label="${L('Szonár','Sonar')}"><i></i><b style="left:64%;top:30%;animation-delay:.25s"></b><b style="left:28%;top:62%;animation-delay:1.55s"></b><u></u></div><span class="m3pb" aria-hidden="true">${IC.pb}</span></div>
  <div class="st m3dp"><span class="m3dl" id="m3d1">${L('MÉLYSÉG','DEPTH')}: <b>${dist(o.d)}</b></span><span class="m3dl l2" id="m3d2">${L('TALAJ','GROUND')}: <b>${esc(o.ground)}</b></span><div class="m3seg" aria-hidden="true">${seg}</div></div></div>
  <div class="st ge m3co" aria-label="${L('Egyenleg','Balance')}">${IC.coins}<b>${money(o.cash)}</b></div></div>
 <div class="m3t"><div class="m3lw"><span class="m3pipe" aria-hidden="true"><i></i></span><h1 class="m3lg" aria-label="DRILL UP"><span class="mt">DRILL UP</span><span class="rv" aria-hidden="true">DRILL UP</span><span class="sc" aria-hidden="true">DRILL UP</span><span class="lv" aria-hidden="true">DRILL UP</span></h1></div>
  <div class="m3plq"><div class="m3sub"><span>CORE QUEST</span></div><div class="m3tag">${L('FÚRJ LE A FÖLD MAGJÁIG','DRILL DOWN TO THE EARTH’S CORE')}: ${num(RK()/1e3)} km</div></div></div>
 <div class="m3sp" id="m3sp"></div>
 <div class="m3c">
  <button class="m3go pr" onclick="MM2.go()"><span class="m3lk l" aria-hidden="true"></span><span class="m3lk r" aria-hidden="true"></span><span class="m3gi"><span class="t">${IC.play}${o.has?L('FOLYTATÁS','CONTINUE'):L('INDULÁS','START')}</span><span class="s">${L('Rekord','Record')}: ${dist(o.mx)} • ${L('Út a magig','Way to the core')}: ${pct(o.core)}</span></span></button>
  <div class="m3g">
   <button class="st m3b pr" onclick="MM2.open('new')">${IC.newg}<span>${L('Új játék','New game')}</span></button>
   <button class="st m3b pr" onclick="MM2.open('gar')">${IC.garage}<span>${L('Garázs &amp;<br>fejlesztés','Garage &amp;<br>upgrades')}</span></button>
   <button class="st m3b pr" onclick="MM2.open('mis')">${IC.miss}<span>${L('Küldetések','Missions')}</span></button>
   <button class="st m3b pr" onclick="showMM('set')">${IC.set}<span>${L('Beállítások','Settings')}</span></button></div>
  <div class="st m3p" role="group"><h3>${L('ÚT A MAGIG','WAY TO THE CORE')} • ${pct(o.core)}</h3><div class="m3bw"><div class="m3bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${o.core.toFixed(3)}"><i style="width:${Math.max(o.core,.4)}%"></i></div><span class="m3drl" aria-hidden="true" style="left:${W.MMHD?MMHD.pos(o.core):o.core}%">${IC.rig}</span></div><p>${L('Rekord','Record')}: ${dist(o.mx)} (${num(RK()/1e3)} km)</p></div>
  <div class="st m3e">${IC.chip}<div class="x" id="m3eq"><b>${L('FÚRÓFEJ','DRILL HEAD')}:</b> ${esc(o.eq[0])}<i>•</i>${esc(o.eq[1])}<i>•</i>${esc(o.eq[2])}</div></div>
  <div class="m3f"><button class="m3fb m3fu pr${up?' up':''}" onclick="upd()" title="${up?L('Új verzió érhető el – frissítés most','A new version is available – update now'):L('Frissítés keresése','Check for updates')}">${IC.ref}<span>${L('Frissítés','Update')}</span>${up?'<i class="m3dot" aria-hidden="true"></i>':''}</button>
   <div class="m3fv" aria-label="${L('Verzió','Version')}">${L('VERZIÓ','VERSION')}:<b>${ver()} • Core Quest</b></div>
   <button class="st m3fb m3fs pr" onclick="share()">${IC.share}<span>${L('Megosztás','Share')}</span></button></div>
 </div>
</div>
<div id="m3w"></div></div>`}

/* ---------- modálok ---------- */
const PARTS=[['f','Fúrófej','Drill head'],['d','Meghajtás','Drive'],['h','Páncél','Armor'],['t','Üzemanyagtartály','Fuel tank'],['c','Raktér','Cargo hold'],['g','Áramfejlesztő','Generator']];
function modal(title,icon,body,center){return`<div class="m3w${center?' ce':''}" onclick="if(event.target===this)MM2.close()"><div class="st m3m" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="m3mh">${icon}<h2>${title}</h2><button class="m3x pr" onclick="MM2.close()" aria-label="${L('Bezárás','Close')}">{i:close}</button></div><div class="m3mb" id="m3mb">${body}</div></div></div>`}
function garage(){const b=g(()=>base(),false);let h=`<div class="m3wl"><span>${L('Egyenleg','Balance')}</span><b>${money(S.cash)}</b></div>`;
 if(!b)h+=`<p class="m3nt">${L('Fejleszteni csak a bázison lehet – előbb térj haza a felszínre.','Upgrades are only possible at the base – return to the surface first.')}</p>`;
 for(const[k,hu,en]of PARTS){const u=typeof U!=='undefined'&&U[k];if(!u)continue;const a=u[1],f=u[2],i=cl(S.u[k]|0,0,a.length-1),cur=a[i],nx=a[i+1],p=nx?nx[nx.length-1]:0;
  h+=`<div class="m3pt" id="m3p-${k}"><div class="m3ic">${IC[k]}</div><div style="min-width:0"><h4>${L(hu,en)} · ${L(i+1+'. szint',`level ${i+1}`)}</h4><div class="nm">${esc(nm(cur[0]))}</div><div class="sx">${esc(g(()=>f(cur),''))}${nx?` {i:arr} <b>${esc(nm(nx[0]))}</b>`:''}</div></div>
   <div class="m3up">${nx?`<button class="m3k gd sm pr" onclick="MM2.buy('${k}')" ${b&&S.cash>=p?'':'disabled'}>${L('Fejlesztés','Upgrade')}</button><small>${money(p)}</small>`:`<small style="color:#7ed66f">${L('MAX SZINT','MAX LEVEL')}</small>`}</div>
   <div class="m3lv">${a.map((_,j)=>`<span class="${j<=i?'on':''}"></span>`).join('')}</div></div>`}
 return h+`<div class="m3ac"><button class="m3k pr" onclick="MM2.shop()">${IC.garage}${L('Teljes műhely','Full workshop')}</button></div>`}
function missions(){const q=W.QS&&QS.html?g(()=>QS.html(),''):'';return q?`<div class="m3qs">${q}</div>`:`<p>${L('A küldetések a bázis Irányítóközpontjában is láthatók.','Missions are also shown in the base Control Centre.')}</p>`}
function profile(){const o=data(),ss=W.ST&&ST.ss?g(()=>ST.ss(),{}):{},pt=+ss.pt||0,hh=Math.floor(pt/3600),mm=Math.floor(pt%3600/60);
 const inst=W.NAT&&NAT.app?'':(typeof ip!=='undefined'&&ip?`<button class="m3k pr" onclick="ip.prompt()">{i:arrD} ${L('Telepítés','Install')}</button>`:'');
 return`<div class="m3pf"><div class="m3av">${IC.prof}</div><div><div style="font:700 calc(var(--u)*6)/1 'Chakra Petch',sans-serif;color:#f6efe2">M.E.D.V.E.</div><div style="color:#b9ada0;margin-top:.3em">${L('Fúrógép-kezelő','Drill operator')}</div></div></div>
 <div class="m3sg"><div><small>${L('Rekord','Record')}</small><b>${dist(o.mx)}</b></div><div><small>${L('Út a magig','Way to the core')}</small><b>${pct(o.core)}</b></div>
  <div><small>${L('Összes fúrás','Total drilled')}</small><b>${dist(+ss.dm||0)}</b></div><div><small>${L('Összes bevétel','Total income')}</small><b>${money(+ss.ce||0)}</b></div>
  <div><small>${L('Hazatérések','Returns home')}</small><b>${num(+ss.tr||0)}</b></div><div><small>${L('Játékidő','Play time')}</small><b>${hh} ${L('ó','h')} ${mm} ${L('p','min')}</b></div></div>
 <div class="m3ln"><button class="m3k pr" onclick="upd()">{i:refresh} ${L('Frissítés','Update')}</button>${inst}<a class="m3k" href="privacy.html" target="_blank" rel="noopener">{i:lock} ${L('Adatvédelem','Privacy')}</a><button class="m3k pr" onclick="window.open('https://github.com/strattila90-hue/DrillUp','_blank','noopener')">{i:starF} GitHub</button></div>`}
function confirmNew(){return`<p>${L('Biztosan új játékot kezdesz?','Start a new game?')}</p><p style="color:#b9ada0">${L('A mentés törlődik: a rekord','Your save will be deleted: the record')} (<b style="color:#ffcf6a">${dist(data().mx)}</b>), ${L('a pénz','the money')} (<b style="color:#ffcf6a">${money(S.cash)}</b>) ${L('és a gép fejlesztései. Ez nem vonható vissza.','and all machine upgrades. This cannot be undone.')}</p>
 <div class="m3ac"><button class="m3k pr" onclick="MM2.close()">${L('Mégse','Cancel')}</button><button class="m3k dg pr" onclick="MM2.reset()">${L('Új játék','New game')}</button></div>`}

const MM2={upd:false,tip:null,cur:null,
 on(){try{const m=document.querySelector('#mm');return!!(m&&m.classList&&m.classList.contains('v3'))}catch(e){return false}},
 css,html,
 // a menü kirajzolása után: szövegek illesztése, a gép-kép elhelyezése, frissítés-ellenőrzés
 after(){try{css();const hm=W.THEMEDATA&&THEMEDATA.HMM;if(hm&&document.documentElement)document.documentElement.style.setProperty('--mmToastTop',hm.TOAST_TOP+'px');MM2.fit('m3d1');MM2.fit('m3d2');MM2.place();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{MM2.fit('m3d1');MM2.fit('m3d2');MM2.place()});MM2.chk()}catch(e){}},
 fit(id){const el=document.getElementById(id);if(!el)return;el.style.fontSize='';const b=parseFloat(getComputedStyle(el).fontSize);let f=b;while(el.scrollWidth>el.clientWidth+1&&f>b*.7){f-=.25;el.style.fontSize=f+'px'}},
 place(){try{const sp=document.getElementById('m3sp'),h=document.getElementById('m3hero'),m=document.querySelector('#mm .m3');if(!sp||!h||!m)return;const s=sp.getBoundingClientRect(),r=m.getBoundingClientRect(),A=900/638;
  const hh=cl(s.height*1.9,r.width*.55,r.width*1.1/A),w=hh*A,top=s.top-r.top+s.height/2-hh*.52,left=(r.width-w)/2;
  Object.assign(h.style,{width:Math.round(w)+'px',left:Math.round(left)+'px',top:Math.round(top)+'px'});
  // a fúrófej csúcsa a képen (~88,5% / 72%) – innen pattognak a szikrák (a #mm-hez képest)
  const mm=document.getElementById('mm').getBoundingClientRect();MM2.tip=[r.left-mm.left+left+w*.885,r.top-mm.top+top+hh*.72]}catch(e){}},
 chk(){try{if(W.Capacitor||!navigator.serviceWorker||!navigator.serviceWorker.getRegistration)return;navigator.serviceWorker.getRegistration().then(r=>{const u=!!(r&&r.waiting);if(u!==MM2.upd){MM2.upd=u;if(MM2.on()&&!MM2.cur)showMM()}}).catch(()=>{})}catch(e){}},
 go(){MM2.cur=null;hideMM()},
 open(k){MM2.cur=k;const w=document.getElementById('m3w');if(!w)return;
  w.innerHTML=k==='gar'?modal(L('Garázs & fejlesztés','Garage & upgrades'),IC.garage,garage()):k==='mis'?modal(L('Küldetések','Missions'),IC.miss,missions()):k==='prof'?modal(L('Profil','Profile'),IC.prof,profile()):modal(L('Új játék','New game'),IC.newg,confirmNew(),true);},
 close(){MM2.cur=null;const w=document.getElementById('m3w');if(w)w.innerHTML=''},
 buy(k){const b=document.getElementById('m3mb'),st=b?b.scrollTop:0;try{if(W.FEEL&&FEEL.sys)FEEL.sys(()=>buy(k));else buy(k)}catch(e){}
  // a menü újrarajzolása (pénz, felszerelés), majd a garázs ugyanott nyílik meg újra
  showMM();MM2.open('gar');const b2=document.getElementById('m3mb');if(b2)b2.scrollTop=st;const c=document.getElementById('m3p-'+k);if(c)c.classList.add('fl')},
 shop(){MM2.close();hideMM();try{tab=1;view()}catch(e){}},
 reset(){MM2.close();try{S=init();hideMM();view();save()}catch(e){}},
 // ---------- háttér: barlang, magmarepedések, por, parázs, szikrák ----------
 bg:{key:'',rock:null,glow:null,parts:[],t0:0,last:0},
 draw(c,ts){const w=c.clientWidth,h=c.clientHeight;if(w<10||h<10)return;const dp=Math.min(1.5,typeof DPR==='function'?DPR():(W.devicePixelRatio||1));
  const cw=Math.round(w*dp),ch=Math.round(h*dp),B=MM2.bg;if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch}
  const hi=!(W.Gov&&Gov.dust&&!Gov.dust()),key=cw+'x'+ch;if(B.key!==key){B.key=key;build(cw,ch,dp);B.parts=[];if(W.MMHD)MMHD.seed(cw,ch,dp,hi);else seedP(cw,ch,dp,hi)}
  const x=c.getContext('2d'),t=ts/1000,dt=B.last?Math.min(.05,(ts-B.last)/1000):.03;B.last=ts;
  x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.drawImage(B.rock,0,0);
  x.globalCompositeOperation='lighter';/* v5.93: a teljes képernyős izzás lassan és alig pulzál (laptopon villogásnak hatott); Nyugodt képnél állandó */const cm=W.CALM&&CALM.on()?0:1;x.globalAlpha=.8+.05*cm*Math.sin(t*.6);x.drawImage(B.glow,0,0);x.globalAlpha=.24+.03*cm*Math.sin(t*.45+2);x.drawImage(B.glow,0,0);x.globalAlpha=1;
  /* v6.13: Float32Array-részecsketár (por, parázs, gőz, szikra) – képkockánként foglalás nélkül */
  if(W.MMHD){MMHD.draw(x,cw,ch,dp,t,dt,MM2.tip,hi);x.globalCompositeOperation='source-over';return}
  // szikrák a fúrófejnél (tartalék út)
  const tp=MM2.tip;if(tp&&Math.random()<(hi?.9:.35))for(let i=0;i<2;i++){const a=-Math.PI*(.15+Math.random()*.75),s=(60+Math.random()*160)*dp;B.parts.push({k:2,x:tp[0]*dp,y:tp[1]*dp,vx:Math.cos(a)*s*(Math.random()<.3?-.4:1),vy:Math.sin(a)*(60+Math.random()*150)*dp,r:(.7+Math.random()*1.1)*dp,l:0,m:.35+Math.random()*.6})}
  const P=B.parts;for(let i=P.length-1;i>=0;i--){const p=P[i];
   if(p.k===0){p.x+=(p.vx+Math.sin(t*.7+p.ph)*4*dp)*dt;p.y+=p.vy*dt;if(p.y<-10){p.y=ch+10;p.x=Math.random()*cw}x.fillStyle=`rgba(210,190,165,${(p.a*(.6+.4*Math.sin(t*2+p.ph))).toFixed(3)})`;x.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2)}
   else if(p.k===1){p.l+=dt;p.x+=(p.vx+Math.sin(t*2.2+p.ph)*10*dp)*dt;p.y+=p.vy*dt;const k=1-p.l/p.m;if(k<=0||p.y<-10){Object.assign(p,ember(cw,ch,dp,false));continue}
    x.fillStyle=`rgba(255,${150+80*k|0},60,${(k*(.6+.4*Math.sin(t*13+p.ph))).toFixed(3)})`;x.beginPath();x.arc(p.x,p.y,p.r,0,6.283);x.fill()}
   else{p.l+=dt;p.vy+=260*dp*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const k=1-p.l/p.m;if(k<=0){P.splice(i,1);continue}x.strokeStyle=`rgba(255,${190+60*k|0},90,${k.toFixed(3)})`;x.lineWidth=p.r;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*.025,p.y-p.vy*.025);x.stroke()}}
  if(P.length>400)P.splice(0,P.length-400);
  x.globalCompositeOperation='source-over'}};
// egyszer előre rajzolt réteg: sziklák, gerendák, kábelek, sötét repedés-árkok (rock) + a repedések izzása (glow)
function build(W2,H2,R){const B=MM2.bg;let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
 const mk=()=>{const c=document.createElement('canvas');c.width=W2;c.height=H2;return c};B.rock=mk();B.glow=mk();const x=B.rock.getContext('2d'),gx=B.glow.getContext('2d');
 let q=x.createLinearGradient(0,0,0,H2);q.addColorStop(0,'#120d0a');q.addColorStop(.45,'#241911');q.addColorStop(.75,'#1a120c');q.addColorStop(1,'#0a0605');x.fillStyle=q;x.fillRect(0,0,W2,H2);
 q=x.createRadialGradient(W2*.55,H2*.45,0,W2*.55,H2*.45,Math.max(W2,H2*.6)*.8);q.addColorStop(0,'rgba(150,110,70,.35)');q.addColorStop(.5,'rgba(70,45,25,.15)');q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(0,0,W2,H2);
 const slab=(cx,cy,r,c1,c2)=>{x.beginPath();const n=7+(rnd()*5|0);for(let i=0;i<n;i++){const a=i/n*6.283,rr=r*(.65+rnd()*.45);x[i?'lineTo':'moveTo'](cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.8)}x.closePath();
  const gg=x.createLinearGradient(cx-r,cy-r,cx+r,cy+r);gg.addColorStop(0,c1);gg.addColorStop(1,c2);x.fillStyle=gg;x.fill();x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=1.5*R;x.stroke()};
 const side=Math.min(W2,H2*.6);
 for(let Lr=0;Lr<3;Lr++){const k=1-Lr*.25,c1=['#3a2c21','#4b392a','#5a4532'][Lr],c2=['#100b08','#1a120d','#22180f'][Lr];
  for(let y=-H2*.05;y<H2*1.1;y+=(40+rnd()*50)*R){slab(-side*.05+rnd()*side*.22*k,y,(60+rnd()*80)*R*k,c1,c2);slab(W2+side*.05-rnd()*side*.22*k,y+rnd()*30*R,(60+rnd()*80)*R*k,c1,c2)}
  for(let xx=0;xx<W2;xx+=(50+rnd()*50)*R)slab(xx,-20*R+rnd()*H2*.06*k,(50+rnd()*60)*R*k,c1,c2)}
 for(let i=0;i<Math.round(70*W2/(400*R));i++)slab(rnd()*W2,H2*(.72+rnd()*.3),(8+rnd()*26)*R,'#3b2d22','#0d0907');
 x.strokeStyle='rgba(8,6,5,.9)';x.lineWidth=2.2*R;for(let i=0;i<6;i++){const a=rnd()*W2,b=rnd()*W2;x.beginPath();x.moveTo(a,-5);x.bezierCurveTo(a+(b-a)*.3,H2*(.18+rnd()*.14),a+(b-a)*.7,H2*(.18+rnd()*.14),b,-5);x.stroke()}
 const cr=[];const crack=(px,py,ang,len,dep)=>{const pts=[[px,py]];let a=ang;for(let i=0;i<len;i++){a+=(rnd()-.5)*.9;px+=Math.cos(a)*(8+rnd()*14)*R;py+=Math.sin(a)*(6+rnd()*10)*R;pts.push([px,py])}
  cr.push({pts,w:(dep?1.4:3.2)*R*(.7+rnd()*.6)});if(dep<2)for(let i=2;i<pts.length-2;i+=3)if(rnd()<.55)crack(pts[i][0],pts[i][1],a+(rnd()<.5?-1:1)*(.6+rnd()*.8),3+(rnd()*5|0),dep+1)};
 crack(0,H2*.74,.5,14,0);crack(W2*.02,H2*.9,-.1,12,0);crack(W2,H2*.79,2.7,13,0);crack(W2,H2*.93,3.2,10,0);crack(W2*.25,H2,-1.2,9,0);crack(W2*.7,H2,-1.9,8,0);
 const path=(c,o)=>{c.beginPath();o.pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0],p[1]))};
 x.lineJoin=gx.lineJoin='round';x.lineCap=gx.lineCap='round';
 cr.forEach(o=>{x.strokeStyle='#0a0503';x.lineWidth=o.w*2.4;path(x,o);x.stroke()});
 cr.forEach(o=>{path(gx,o);gx.strokeStyle='rgba(255,70,10,.22)';gx.lineWidth=o.w*5;gx.stroke();gx.strokeStyle='rgba(255,120,25,.75)';gx.lineWidth=o.w*1.6;gx.stroke();gx.strokeStyle='rgba(255,225,140,.85)';gx.lineWidth=o.w*.5;gx.stroke()});
 [[.1,.9,.5],[.95,.85,.45]].forEach(([fx,fy,r])=>{const q2=gx.createRadialGradient(W2*fx,H2*fy,0,W2*fx,H2*fy,side*r*1.6);q2.addColorStop(0,'rgba(255,90,20,.2)');q2.addColorStop(1,'rgba(255,60,0,0)');gx.fillStyle=q2;gx.fillRect(0,0,W2,H2)});
 if(W.MMHD)MMHD.lamps(gx,W2,H2,side)}
function ember(cw,ch,R,init){return{k:1,x:(Math.random()<.5?Math.random()*.3:.7+Math.random()*.3)*cw,y:init?ch*(.4+Math.random()*.6):ch*(.8+Math.random()*.25),vx:(Math.random()-.5)*14*R,vy:-(14+Math.random()*30)*R,r:(.8+Math.random()*1.6)*R,l:0,m:2.5+Math.random()*4,ph:Math.random()*6.28}}
function seedP(cw,ch,R,hi){const P=MM2.bg.parts,nd=hi?50:14,ne=hi?40:10;for(let i=0;i<nd;i++)P.push({k:0,x:Math.random()*cw,y:Math.random()*ch,vx:(Math.random()-.5)*6*R,vy:-(2+Math.random()*6)*R,r:(.6+Math.random()*1.6)*R,a:.15+Math.random()*.35,ph:Math.random()*6.28});for(let i=0;i<ne;i++)P.push(ember(cw,ch,R,true))}
if(typeof addEventListener==='function')addEventListener('resize',()=>{if(MM2.on()){MM2.fit('m3d1');MM2.fit('m3d2');MM2.place()}});
W.MM2=MM2;
})(typeof window!=='undefined'?window:globalThis);
