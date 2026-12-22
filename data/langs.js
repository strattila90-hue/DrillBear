/* DrillUp Core Quest – a választható nyelvek (tiszta adat). Új nyelv: egy sor ide + lang/<kód>.js + sw.js LANG_PRE.
   k: kód (a szótárfájl neve is) · n: a nyelv saját neve · loc: szám- és dátumformátum (latin számjegyekkel) · th/dc: ezres és tizedesjel ·
   rtl: jobbról balra írás · flag: a zászló rajza 24×16-os SVG-ben (emoji-zászló Windowson nem látszik). */
(function(W){'use strict';
const h=(...c)=>c.map((x,i)=>`<path fill="${x}" d="M0 ${i*16/c.length}h24v${16/c.length}H0z"/>`).join('');
const star=(x,y,r,c,a=0)=>{let d='';for(let i=0;i<10;i++){const q=(a-90+i*36)*Math.PI/180,k=i%2?r*.382:r;d+=(i?'L':'M')+(x+Math.cos(q)*k).toFixed(2)+' '+(y+Math.sin(q)*k).toFixed(2)}return`<path fill="${c}" d="${d}z"/>`};
W.LANGDATA={DEF:'en',KEY:'du_lang',LIST:[
 {k:'en',n:'English',loc:'en-US',th:',',dc:'.',flag:'<path fill="#012169" d="M0 0h24v16H0z"/><path stroke="#fff" stroke-width="3.2" d="M0 0l24 16M24 0L0 16"/><path stroke="#C8102E" stroke-width="1.4" d="M0 0l24 16M24 0L0 16"/><path stroke="#fff" stroke-width="5.2" d="M12 0v16M0 8h24"/><path stroke="#C8102E" stroke-width="3" d="M12 0v16M0 8h24"/>'},
 {k:'hu',n:'Magyar',loc:'hu-HU',th:'\u00a0',dc:',',flag:h('#CE2939','#fff','#477050')},
 {k:'de',n:'Deutsch',loc:'de-DE',th:'.',dc:',',flag:h('#111','#D00','#FFCE00')},
 {k:'sk',n:'Slovenčina',loc:'sk-SK',th:'\u00a0',dc:',',flag:h('#fff','#0B4EA2','#EE1C25')+'<path fill="#EE1C25" stroke="#fff" stroke-width=".8" d="M4 3.6h7v5.2c0 2.2-1.6 3.4-3.5 4.2C5.600 12.200 4 11 4 8.800z"/><path stroke="#fff" stroke-width="1.1" d="M7.500 4.800v5.600M5.700 6.200h3.600M5.200 8.100h4.600"/><path fill="#0B4EA2" d="M5 10.900c.8-1 1.700-.9 2.500-.3.8-.6 1.700-.7 2.500.3-.6.9-1.500 1.400-2.500 1.800-1-.4-1.900-.9-2.500-1.800z"/>'},
 {k:'cs',n:'Čeština',loc:'cs-CZ',th:'\u00a0',dc:',',flag:h('#fff','#D7141A')+'<path fill="#11457E" d="M0 0l12 8L0 16z"/>'},
 {k:'uk',n:'Українська',loc:'uk-UA',th:'\u00a0',dc:',',flag:h('#0057B7','#FFD700')},
 {k:'ar',n:'العربية',loc:'ar-u-nu-latn',th:',',dc:'.',rtl:1,flag:'<path fill="#006C35" d="M0 0h24v16H0z"/><text x="12" y="8.200" text-anchor="middle" font-size="6.500" font-weight="700" fill="#fff" font-family="Arial,sans-serif">عربي</text><path stroke="#fff" stroke-width="1" stroke-linecap="round" d="M6 12h12M7.600 11v2"/>'},
 {k:'zh',n:'中文',loc:'zh-CN',th:',',dc:'.',flag:'<path fill="#EE1C25" d="M0 0h24v16H0z"/>'+star(4.5,4.6,2.6,'#FFDE00')+star(8.6,1.9,.95,'#FFDE00',20)+star(10.3,3.700,.95,'#FFDE00',45)+star(10.300,6.200,.95,'#FFDE00')+star(8.600,8,.95,'#FFDE00',20)},
 {k:'ja',n:'日本語',loc:'ja-JP',th:',',dc:'.',flag:'<path fill="#fff" d="M0 0h24v16H0z"/><circle cx="12" cy="8" r="4.800" fill="#BC002D"/>'},
 {k:'hi',n:'हिन्दी',loc:'hi-IN',th:',',dc:'.',flag:h('#FF9933','#fff','#138808')+'<g fill="none" stroke="#000080" stroke-width=".55"><circle cx="12" cy="8" r="2.100"/><path d="M12 5.900v4.200M9.900 8h4.200M10.500 6.500l3 3M13.500 6.500l-3 3"/></g>'}
]};
W.LANGDATA.get=k=>W.LANGDATA.LIST.find(l=>l.k===k)||null;
})(typeof window!=='undefined'?window:globalThis);
