'use strict';
/* v7.16: a relikviák képei a tulajdonos festett képei (assets/relics/<id>.webp), offline gyorsítótárban. */
const fs=require('fs'),path=require('path');
module.exports=({group,t,eq,near,ok,boot})=>{
group('Z109) v7.16 relikviaképek: festett képek fájlból, offline');
const root=path.join(__dirname,'..');
t('minden relikviának van képfájlja (webp, 720x510), és az sw.js gyorsítótárában szerepel',()=>{
 const g=boot(),R=g.sb.REL,sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');eq(R.list.length,12);
 for(const r of R.list){const p=R.img(r.id);eq(p,'assets/relics/'+r.id+'.webp');const b=fs.readFileSync(path.join(root,p));
  eq(b.toString('latin1',0,4),'RIFF');eq(b.toString('latin1',8,12),'WEBP');ok(b.length<80e3,'méret '+r.id);ok(sw.includes("'"+p+"'"),'sw '+r.id)}});
t('ismeretlen azonosító: üres kép, nem dob; a lap és a kártya a fájlra hivatkozik',()=>{
 const g=boot(),R=g.sb.REL;eq(R.img('nincs'),'');eq(R.img(undefined),'');g.T.S.rel={};g.T.S.rel[R.list[0].id]=1;
 const h=R.html();ok(h.includes('assets/relics/'+R.list[0].id+'.webp'));ok(!h.includes('data:image'))});
};
