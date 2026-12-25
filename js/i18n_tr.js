/* DrillUp Core Quest – angol -> választott nyelv fordító (tiszta logika, DOM nélkül). A szótár (lang/<kód>.js): {"English":"fordítás"}.
   - a számok helyőrzőre cserélődnek, így „60 kg/s” és „180 kg/s” egyetlen szótári sor és egyetlen gyorsítótár-elem;
   - a {0}, {1}… kulcsok mondatsablonok: a változó rész (név, szám) külön fordul, a szórend nyelvenként más lehet;
   - az élek ikonjelölői ({i:név}), írásjelei és a kis/nagybetű nem igényelnek külön szótári sort;
   - ami egészben nincs meg, az tagolásnál (· : – sorvég, mondatvég) szétbontva, végül szavanként fordul. */
(function(W){'use strict';
const PU=0xE000,NUM=/(?<![\p{L}\p{N}_{]|\p{L}-)\d+(?:[.,\u00a0\u202f]\d+)*(?!\p{N}|\})/gu,
 LEAD=/^(?:\s|\{i:\w+\}|[·•–:,;>\u2192(+])+/,TRAIL=/(?:\s|\{i:\w+\}|[:.!?…,;)])+$/,MK='\uF8FF',ISO=/[\uE000-\uE0FF]/g,
 SEP=/\n| [·•|] | {2,}|(?<=[.!?…]) (?=\p{Lu}|\{i:)|: | – |; | \(|, | \/ /gu,LET=/\p{L}{2}/u,CLOCK=/^\d{1,2}:\d{2}:\d{2}(?:\s\p{L}{1,3}(?=\s))?\s(?=\S)/u;
const esc=k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function make(dict,opt){opt=opt||{};const RAW=new Map(),VAL=new Set(),D=new Map(),CI=new Map(),TPL=[],cache=new Map(),LIT=[],lit=new Map(),out=new Set(),miss=new Map(),loc=opt.loc||'en-US',U=opt.units||null;
 const up=s=>{try{return s.toLocaleUpperCase(loc)}catch(e){return s.toUpperCase()}},cap=s=>s?up(s[0])+s.slice(1):s;
 for(const k in dict){const v=dict[k];if(typeof v!=='string'||!v)continue;RAW.set(k,v);VAL.add(v);const ns=[];let kn=k.replace(NUM,m=>{ns.push(m);return String.fromCharCode(PU+ns.length-1)}),vn=v,ok=true;
  for(let i=0;i<ns.length;i++){let re=new RegExp('(?<![\\p{N}.,{])'+esc(ns[i])+'(?![\\p{N}}])','u');if(!re.test(vn)){re=new RegExp('(?<![\\p{N}.,{])'+esc(ns[i].replace('.',','))+'(?![\\p{N}}])','u');if(!re.test(vn)){ok=false;break}}vn=vn.replace(re,String.fromCharCode(PU+i))}
  if(!ok){kn=k;vn=v;const w=k.replace(LEAD,'').replace(TRAIL,'');if(ns.length&&w.length>=12&&!/\{\d\}/.test(k))LIT.push([w,v.replace(LEAD,'').replace(TRAIL,'').replace(/[。।]$/,'')])}
  if(/\{\d\}/.test(kn)){if(kn.replace(/\{\d\}/g,'').replace(/[^\p{L}]/gu,'').length>=2){const ord=[],src=esc(kn).replace(/\\\{(\d)\\\}/g,(m,d)=>{ord.push(+d);return'([^\\n]+?)'});TPL.push([kn.replace(/\{\d\}/g,'').length,new RegExp('^'+src+'$','u'),vn,ord])}continue}
  D.set(kn,vn);VAL.add(vn);const lo=kn.toLowerCase();if(!CI.has(lo))CI.set(lo,vn)}
 /* v7.69: a kettősponttal végződő címke („Ore vein:”) a felirat elején is egészben forduljon, ne szavanként */
 for(const [k,v] of [...D]){if(!/[^\s:]:$/.test(k))continue;const q=k.slice(0,-1),x=v.replace(/\s?[:：]$/,'');if(x!==v&&!CI.has(q.toLowerCase())){D.set(q,x);CI.set(q.toLowerCase(),x)}}
 TPL.sort((a,b)=>b[0]-a[0]);LIT.sort((a,b)=>b[0].length-a[0].length);
 let rx=null,cur='';
 const words=()=>{const ks=[...D.keys()].filter(k=>k.replace(/[^\p{L}]/gu,'').length>=3&&k.length<=90).sort((a,b)=>b.length-a.length);
  try{rx=ks.length?new RegExp('(?<![\\p{L}\\p{N}]|\\{i:)(?:'+ks.map(esc).join('|')+')(?![\\p{L}\\p{N}])','giu'):false}catch(e){rx=false}};
 function one(c){let v=D.get(c);if(v!==undefined)return v;
  const lo=c.toLowerCase();v=CI.get(lo);if(v!==undefined){if(c!==lo&&c===c.toUpperCase()&&/\p{L}{2}/u.test(c))return up(v);
   /* a szótárban csak csupa nagybetűvel szerepel: a kis-nagybetűs felirat ne legyen nagybetűs */if(/\p{L}{3}/u.test(v)&&v===up(v)&&c!==c.toUpperCase())v=v.toLocaleLowerCase(loc);return c[0]!==c[0].toLowerCase()?cap(v):v}
  return null}
 function full(c,dp){let v=one(c);if(v!==null)return v;
  /* egy hosszabb felirat tagja: a helyőrzők sorszáma itt nem 0-tól indul */
  const f=c.search(ISO);if(f>=0&&c.charCodeAt(f)!==PU){const id=[],k=c.replace(ISO,x=>{id.push(x);return String.fromCharCode(PU+id.length-1)});v=full(k,dp);return v===null?null:v.replace(ISO,x=>id[x.charCodeAt(0)-PU]||x)}
  let m=LEAD.exec(c);if(m&&m[0].length<c.length){v=full(c.slice(m[0].length),dp);if(v!==null)return m[0]+v}
  for(const t of TPL){m=t[1].exec(c);if(!m)continue;return t[2].replace(/\{(\d)\}/g,(x,d)=>{const i=t[3].indexOf(+d);return i<0?'':dp>4?m[i+1]:part(m[i+1],dp+1)})}
  m=TRAIL.exec(c);if(m&&m.index>0){v=full(c.slice(0,m.index),dp);if(v!==null)return v+m[0]}
  return null}
 function split(c,re,dp){const a=c.split(re);if(a.length<2)return null;return a.map((x,i)=>i%2?x:part(x,dp+1)).join('')}
 function part(c,dp){if(!/\p{L}/u.test(c.replace(/\{i:\w+\}/g,'')))return c;
  let v=full(c,dp);if(v!==null)return v;
  if(VAL.has(c)||VAL.has(c.replace(LEAD,'').replace(TRAIL,'')))return c;/* már a célnyelven van */
  /* v7.46: ha a felirat eleje vagy vége egy tagolásig egészben a szótárban van, az egyben fordul (a leghosszabb egyezés nyer) –
     különben a „66 millió éve: … vége. (140 m)” a kettőspontnál széttörne, és szavanként, félig angolul maradna */
  if(dp<8){const P=[...c.matchAll(SEP)];for(let i=P.length-1;i>=0;i--){const q=P[i].index,a=c.slice(0,q);if(!LET.test(a))continue;v=full(a,dp);if(v!==null)return v+P[i][0]+part(c.slice(q+P[i][0].length),dp+1)}
   for(let i=0;i<P.length;i++){const q=P[i].index+P[i][0].length,z=c.slice(q);if(!LET.test(z))break;v=full(z,dp);if(v!==null)return part(c.slice(0,P[i].index),dp+1)+P[i][0]+v}}
  if(dp<8){for(const re of [/(\n| [·•|] | {2,})/,/((?<=[.!?…]) (?=\p{Lu}|\{i:))/u,/(: )/,/( – |; )/,/( \(|\)(?= |$))/,/(, | \/ )/]){if(!re.test(c))continue;v=split(c,re,dp);if(v!==null)return v}}
  let r=c;  if(rx===null)words();if(rx)r=r.replace(rx,k=>{const x=one(k);return x===null?k:x});
  if(U)r=r.replace(/([\uE000-\uE0FF]\s?)([a-z]+)(?!\p{L})/gu,(x,n,u)=>U[u]!==undefined?n+U[u]:x);
  if(r===c&&/\p{Ll}{3}/u.test(c)&&miss.size<400)miss.set(c,cur);
  return r}
 const T=s=>{if(typeof s!=='string'||s.length<2||out.has(s))return s;
  if(s.charCodeAt(1)===58||s.charCodeAt(2)===58){const p=CLOCK.exec(s);if(p)return p[0]+T(s.slice(p[0].length))}/* v7.46: a napló időbélyege után a mondat egészben fordul */
  let raw=RAW.get(s);if(raw!==undefined)return raw;if(VAL.has(s))return s;cur=s;
  let n=0,big=false;const ns=[];const k=s.replace(NUM,m=>{if(n>=250){big=true;return m}ns.push(m);return String.fromCharCode(PU+n++)});if(big)return s;
  let v=cache.get(k);
  /* v7.46: ahol a fordításban más alakú a szám („66 million” -> „6600万”), a helyőrzős kulcs nem jó: a mondat a hosszabb szövegen belül is szó szerint keresendő */
  if(v===undefined&&n&&LIT.length){const y=lit.get(s);if(y!==undefined)return y;for(const p of LIT){const i=s.indexOf(p[0]);if(i<0||/[\p{L}\p{N}]/u.test(s[i-1]||'')||/[\p{L}\p{N}]/u.test(s[i+p[0].length]||''))continue;
    /* a kész rész egy jelként marad bent, így a körülötte lévő mondatsablon is működik */
    const w=T(s.slice(0,i)+MK+s.slice(i+p[0].length));if(!w.includes(MK))continue;const r=w.replace(/\uF8FF(\.?)/,(x,d)=>p[1]+(d&&/[\u3040-\u30ff\u4e00-\u9fff)]$/.test(p[1])?'\u3002':d));if(lit.size>500)lit.clear();lit.set(s,r);out.add(r);return r}}
  if(v===undefined){const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(k),l=LEAD.exec(s),t=l?s.slice(l[0].length).trim():s.trim();raw=RAW.get(t);v=raw!==undefined&&!ns.length?(l?l[0]:'')+raw+m[3]:m[1]+part(m[2],0)+m[3];if(raw!==undefined&&ns.length)return(l?l[0]:m[1])+raw+m[3];if(cache.size>5000)cache.clear();cache.set(k,v)}
  if(n)v=v.replace(ISO,c=>{const x=ns[c.charCodeAt(0)-PU];return x===undefined?'':x});
  if(v!==s){if(out.size>8000)out.clear();out.add(v)}return v};
 T.miss=miss;T.has=s=>RAW.has(s)||T(s)!==s;return T}
W.I18N_TR={make,LEAD,CLOCK};
})(typeof window!=='undefined'?window:globalThis);
