'use strict';
/* v7.93 – a Műhely kijelölése élénk arany (tulajdonos): kártya, fül, lánctalp; telefonon a lánctalp-sor gombja a leírás alá kerül */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
module.exports=({group,t,ok})=>{
group('v7.93) műhely kijelölése');
t('v7.93 a kijelölés színe a tokens.css-ben él, és a kártya, a fül, a lánctalp-sor és a kinézet is ezt használja',()=>{
 const tk=rd('ui/tokens.css'),ws=rd('ui/screens/workshop.css'),wp=rd('ui/screens/wsparts.css');
 for(const v of['--ws-sel:','--ws-glow:','--ws-glow-lo:'])ok(tk.includes(v),v);
 const rule=(s,sel)=>{const i=s.indexOf(sel+'{');return i<0?'':s.slice(i,s.indexOf('}',i))};
 for(const [s,sel] of[[wp,'#v .wpc.sel'],[ws,'#v .wsT .du-btn--tab.on'],[ws,'.tkRow.on'],[ws,'#v .tkSw.on'],[ws,'.tkRow.ash.on:not(.lock)']]){const r=rule(s,sel);ok(r.includes('var(--ws-sel)'),sel);ok(r.includes('var(--ws-glow)'),sel+' fény')}
 /* a gomb alapstílusa rétegen kívül van: a fül színei csak !important-tal érvényesülnek */
 ok(/--btn-top:[^;]+!important/.test(rule(ws,'#v .wsT .du-btn--tab.on')))});
t('v7.93 telefonon a lánctalp-sor gombja új sorba kerül (a leírás nem tördelődik betűnként)',()=>{
 ok(/@media \(max-width:560px\)\{\.tkRow\{grid-template-columns:auto minmax\(0,1fr\)\}\.tkRow>\.du-btn\{grid-column:1\/-1/.test(rd('ui/screens/workshop.css')))});
};
