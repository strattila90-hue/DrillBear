'use strict';
/* Újradizájn F1: dizájnrendszer – tokenek egy forrásban (ui/tokens.css), betűk offline (Zilla Slab, IBM Plex Sans, JetBrains Mono),
   közös gomb- (.du-btn) és panelcsalád (.du-panel). Megjelenést itt nem mérünk – a szabályokat és a specifikáció értékeit védjük. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
group('Z78) Újradizájn F1: dizájn-tokenek, betűtípusok, .du-btn és .du-panel család');
const tok=rd('ui/tokens.css'),cmp=rd('ui/components.css');
const root=(tok.match(/:root\{([\s\S]*?)\n\}/)||[])[1]||'';
const v=n=>{const m=new RegExp('--'+n+':([^;]+);').exec(root);return m?m[1].trim():null};
const FONTS=[['Zilla Slab',600,'ZillaSlab-600'],['Zilla Slab',700,'ZillaSlab-700'],['IBM Plex Sans',400,'IBMPlexSans-400'],['IBM Plex Sans',600,'IBMPlexSans-600'],['JetBrains Mono',500,'JetBrainsMono-500'],['JetBrains Mono',700,'JetBrainsMono-700']];

t('betűk: 6 @font-face (Zilla Slab 600/700, IBM Plex Sans 400/600, JetBrains Mono 500/700), font-display: block, a fájlok a repóban és az sw.js előtöltésében; licenc mellette',()=>{
 const ff=tok.match(/@font-face\{[^}]*\}/g)||[];eq(ff.length,6);const sw=rd('sw.js'),A=sw.slice(0,sw.indexOf('];'));
 for(const [fam,w,f] of FONTS){const r=ff.find(x=>x.includes(`'${fam}'`)&&x.includes('font-weight:'+w));ok(r,fam+' '+w);ok(/font-display:block/.test(r),'block: '+f);
  ok(r.includes(`url(../assets/fonts/${f}.woff2)`),'útvonal: '+f);const st=fs.statSync(path.join(ROOT,'assets/fonts',f+'.woff2'));ok(st.size>8e3&&st.size<40e3,'szűkített méret: '+f+' '+st.size);
  ok(A.includes(`'assets/fonts/${f}.woff2'`),'sw.js A: '+f)}
 ok(/SIL Open Font License/.test(rd('assets/fonts/OFL-ZillaSlab-IBMPlexSans-JetBrainsMono.txt')))});

t('tokenek: a betűcsalád-, a tipográfia- (12–28 px; 11 px csak HUD) és a sortáv-skála a specifikáció szerint; a régi --hd-font/--ui-font is innen jön',()=>{
 ok(/^'Zilla Slab'/.test(v('font-display')));ok(/^'IBM Plex Sans'/.test(v('font-body')));ok(/^'JetBrains Mono'/.test(v('font-mono')));eq(v('track-display'),'.05em');
 const S={'text-xs':'13px','text-sm':'15px','text-base':'17px','text-lg':'18px','text-xl':'22px','text-2xl':'28px','text-2xs':'12px','lh-tight':'1.2','lh-body':'1.45'};for(const k in S)eq(v(k),S[k],k);
 eq(v('hd-font'),'var(--font-display)');eq(v('ui-font'),'var(--font-body)');ok(!/--hd-font:'|--ui-font:system/.test(require('./css').legacy()),'a ui.css nem definiálja újra');
 eq(v('touch-min'),'44px');eq(v('btn-h'),'48px')});

t('színek a specifikáció szerint (réz, kovácsoltvas, vörösréz, letiltott vas) – egy helyen, a tokenekben',()=>{
 const C={'c-copper-500':'#C98A3A','c-copper-700':'#8A5319','c-copper-300':'#ECC078','c-ink':'#19110A','c-iron-700':'#25282E','c-iron-900':'#17191D','c-bronze-600':'#7D5E3A',
  'c-parchment-200':'#EDE2CC','c-redcopper-600':'#9B2B23','c-redcopper-800':'#5E1611','c-redcopper-400':'#D66840','c-parchment-100':'#F7EFE2','c-iron-600':'#2A2C30'};
 for(const k in C)eq(v(k),C[k],k);
 const lit=cmp.replace(/\/\*[\s\S]*?\*\//g,'').match(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/g);ok(!lit,'a komponens-CSS-ben nincs beégetett szín: '+(lit||[]).join(' '))});

t('.du-btn: közös alap (4 px sarok, 48 px magas, 0 18px belső margó, manipulation, 8 px ikonköz, 20 px currentColor ikon, display-betű .05em) és 3 változat',()=>{
 const b=(cmp.slice(cmp.indexOf('@layer ds{')).match(/\.du-btn\{([\s\S]*?)\}/)||[])[1]||'';
 ok(/border-radius:var\(--radius-sm\)/.test(b)&&v('radius-sm')==='4px','sarok');ok(/min-height:var\(--btn-h\)/.test(b));ok(/padding:0 18px/.test(b));ok(/touch-action:manipulation/.test(b));
 ok(/@layer dsbase\{\n\.du-btn\{[^}]*gap:var\(--sp-2\)/.test(cmp)&&v('sp-2')==='8px');ok(/var\(--font-display\)/.test(b)&&/letter-spacing:var\(--track-display\)/.test(b));
 ok(/background:var\(--rivets\),var\(--tex-brushed\),linear-gradient/.test(b),'szegecs + fémtextúra csak háttérrétegekkel');ok(/box-shadow:var\(--sh-sunk\),var\(--btn-hi\),var\(--sh-lo\)/.test(b));
 ok(/\.du-btn \.icn\{width:20px;height:20px/.test(cmp));ok(/stroke:currentColor/.test(cmp));
 const vr=(n,re)=>{const m=new RegExp('\\.du-btn--'+n+'\\{([^}]*)\\}').exec(cmp);ok(m&&re.every(r=>r.test(m[1])),n)};
 vr('primary',[/--btn-top:var\(--c-copper-500\)/,/--btn-bot:var\(--c-copper-700\)/,/--btn-edge:var\(--edge-copper\)/,/--btn-ink:var\(--text-on-copper\)/]);
 vr('secondary',[/--btn-top:var\(--c-iron-700\)/,/--btn-bot:var\(--c-iron-900\)/,/--btn-edge:var\(--edge-bronze\)/,/--btn-ink:var\(--c-parchment-200\)/]);
 vr('danger',[/--btn-top:var\(--c-redcopper-600\)/,/--btn-bot:var\(--c-redcopper-800\)/,/--btn-edge:var\(--c-redcopper-400\)/,/--btn-ink:var\(--c-parchment-100\)/]);
 eq(v('edge-copper'),'var(--c-copper-300)');eq(v('text-on-copper'),'var(--c-ink)');eq(v('edge-bronze'),'var(--c-bronze-600)')});

t('.du-btn állapotok: fókuszgyűrű, lenyomva translateY(2px) + mély belső árnyék, letiltva vas/.45/pointer-events:none; Nyugodt képben nincs fénylés; a kis változat is ≥ 44 px',()=>{
 ok(/\.du-btn:focus-visible\{[^}]*var\(--ring\)/.test(cmp),'fókusz');ok(/\.du-btn:active[^{]*\{transform:translateY\(2px\);box-shadow:var\(--sh-sunk\),var\(--sh-press\)\}/.test(cmp),'lenyomva');
 eq(v('sh-press'),'inset 0 3px 6px rgba(0,0,0,.7)');
 const d=(cmp.match(/\.du-btn:disabled,\.du-btn\[aria-disabled="true"\]\{([\s\S]*?)\}/)||[])[1]||'';ok(/--btn-top:var\(--c-iron-600\)/.test(d)&&/opacity:\.45/.test(d)&&/pointer-events:none/.test(d)&&/box-shadow:var\(--sh-sunk\)/.test(d),'letiltva, fényél nélkül');
 ok(/@media \(prefers-reduced-motion:reduce\)\{:root\{--sh-glow:0 0 0 2px var\(--focus\)\}\}/.test(tok),'kevesebb mozgás: statikus keret a fénylés helyett');ok(/@media \(prefers-reduced-motion:reduce\)\{\.du-btn\{transition:none\}/.test(cmp));ok(!/html\.calm/.test(tok+cmp),'nincs Nyugodt kép');
 ok(/\.du-btn--compact\{min-height:var\(--touch-min\)/.test(cmp));ok(/min-width:var\(--touch-min\)/.test(cmp))});

t('.du-panel család: fejléc (bőr, display-betű, ≥ 44 px), keret, vas háttértextúra, egységes belső margó, lábléc; ikonállapotok (normál / .is-on / .is-off)',()=>{
 for(const s of['.du-panel{','.du-panel__head{','.du-panel__body{','.du-panel__foot{','.du-panel--inset{'])ok(cmp.includes(s),s);
 ok(/\.du-panel\{[^}]*background:var\(--rivets\),var\(--tex-iron\),var\(--surface-1\)/.test(cmp));ok(/\.du-panel__head\{[^}]*min-height:var\(--touch-min\)[^}]*var\(--font-display\)/.test(cmp));
 ok(/\.du-panel__body\{padding:var\(--sp-4\)\}/.test(cmp));ok(/\.du-num\{[^}]*font-variant-numeric:tabular-nums/.test(cmp));
 ok(/\.icn\.is-on/.test(cmp)&&/\.icn\.is-off/.test(cmp)&&/\[disabled\]>\.icn/.test(cmp));ok(/^\.icn\{/m.test(cmp)&&!/^\.icn\{/m.test(require('./css').legacy()),'az ikon-alap egy helyen')});

t('bekötés: tokens.css a ui.css előtt, components.css utána; F3: rétegsorrend dsbase < legacy (régi ui.css) < ds < screens – a dizájnrendszer a szelektor erősségétől függetlenül felülír; sw.js; mintalap',()=>{
 const h=rd('index.html'),a=h.indexOf('href="ui/tokens.css"'),b=h.indexOf('@import url("ui/theme/base.css") layer(legacy)'),c=h.indexOf('href="ui/components.css"'),d=h.indexOf('href="ui/screens.css"');ok(a>0&&a<b&&b<c&&c<d,'sorrend');
 ok(h.indexOf('@layer dsbase,legacy,ds,screens;')>0&&h.indexOf('@layer dsbase,legacy,ds,screens;')<a,'rétegsorrend a fej elején');for(const f of require('./css').files())ok(!h.includes('href="'+f+'"'),f+' csak rétegben');
 const cm=rd('ui/components.css');ok(/@layer dsbase\{/.test(cm)&&/@layer ds\{/.test(cm));ok(/^\/\*[\s\S]*?\*\/\s*@layer screens\{/.test(rd('ui/screens.css')));
 const sw=rd('sw.js');ok(sw.includes("'ui/tokens.css'")&&sw.includes("'ui/components.css'"));const m=rd('docs/redesign/minta.html');ok(m.includes('../../ui/tokens.css')&&m.includes('../../ui/components.css'))});
};
