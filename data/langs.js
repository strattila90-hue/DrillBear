/* DrillUp Core Quest – a választható nyelvek (tiszta adat). Új nyelv: egy sor ide + lang/<kód>.js + sw.js LANG_PRE.
   k: kód (a szótárfájl neve és a választó betűjele is) · n: a nyelv saját neve · loc: szám- és dátumformátum (latin számjegyekkel) · th/dc: ezres és tizedesjel ·
   rtl: jobbról balra írás. v7.69: zászló nincs – egy nyelv nem egy ország. */
(function(W){'use strict';
W.LANGDATA={DEF:'en',KEY:'du_lang',LIST:[
 {k:'en',n:'English',loc:'en-US',th:',',dc:'.'},
 {k:'hu',n:'Magyar',loc:'hu-HU',th:'\u00a0',dc:','},
 {k:'de',n:'Deutsch',loc:'de-DE',th:'.',dc:','},
 {k:'es',n:'Español',loc:'es-ES',th:'.',dc:','},
 {k:'sk',n:'Slovenčina',loc:'sk-SK',th:'\u00a0',dc:','},
 {k:'cs',n:'Čeština',loc:'cs-CZ',th:'\u00a0',dc:','},
 {k:'uk',n:'Українська',loc:'uk-UA',th:'\u00a0',dc:','},
 {k:'ru',n:'Русский',loc:'ru-RU',th:'\u00a0',dc:','},
 {k:'ar',n:'العربية',loc:'ar-u-nu-latn',th:',',dc:'.',rtl:1},
 {k:'zh',n:'中文',loc:'zh-CN',th:',',dc:'.'},
 {k:'ja',n:'日本語',loc:'ja-JP',th:',',dc:'.'},
 {k:'hi',n:'हिन्दी',loc:'hi-IN',th:',',dc:'.'}
]};
// v7.73: első indításkor (nincs mentett választás) ezek a nyelvek a készülék elsődleges nyelvéből indulnak, minden más DEF
W.LANGDATA.AUTO=['hu'];
W.LANGDATA.first=n=>{const D=W.LANGDATA,t=n&&(n.languages&&n.languages[0]||n.language),k=typeof t==='string'?t.toLowerCase().split(/[-_]/)[0]:'';return D.AUTO.includes(k)?k:D.DEF};
W.LANGDATA.get=k=>W.LANGDATA.LIST.find(l=>l.k===k)||null;
})(typeof window!=='undefined'?window:globalThis);
