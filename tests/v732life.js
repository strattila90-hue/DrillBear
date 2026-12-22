'use strict';
/* v7.32 (Straszi): a depó élete és környezete – senki nem megy át épületen, és nem lebeg előtte; növények, parkoló; mérőgombok */
module.exports=({group,t,eq,near,ok,boot})=>{
const rd=f=>require('fs').readFileSync(__dirname+'/../'+f,'utf8');
group('Z149) v7.32 – depó: útvonalak, környezet, mérőgombok');
// a mozdulatlan testek [x, y, z, dx, dy, dz] (m): a sütött kép részei, amelyek fölé a mozgók rajzolódnak
const solids=g=>{const D=g.sb.THEMEDATA.HDEP,K=g.sb.DOCKDATA,G=g.sb.GDDATA,B=(q,h)=>[q[0],q[1],0,q[2],q[3],h],s=[B(D.WS,D.WS[4]),B(D.OF,D.OF[4]),B(D.YARD,2.6),B([K.FDRY[0],K.FDRY[1],K.FDRY[2],K.FDRY[3]],K.FDRY[4]),[17.5,27.2,0,2.2,2.2,3.2],[D.BELT[0],D.BELT[1],0,D.BELT[2]-D.BELT[0],D.BELT[4],D.BELT[5]+.35]];
 for(const p of D.BARRELS)s.push([p[0]-.4,p[1]-.4,0,.8,.8,1.1]);for(const p of D.LAMPS)s.push([p[0]-.15,p[1]-.15,0,.3,.3,3.5]);for(const p of D.PALLETS)s.push([p[0],p[1],0,1.4,1.4,.8]);for(const p of G.CRATE_AT)s.push([p[0],p[1],0,p[2],p[2],1.2]);
 s.push([D.TCR[0]-.8,D.TCR[1]-.8,0,1.6,1.6,D.TCR[2]]);for(const b of s)for(const v of b)if(!Number.isFinite(v))throw new Error('hibás test '+b);return s};
const hit=(b,x,y,z,m)=>x>b[0]-m&&x<b[0]+b[3]+m&&y>b[1]-m&&y<b[1]+b[4]+m&&z>=b[2]&&z<=b[2]+b[5];
// benne áll-e (r sugárral), illetve takarná-e valami: a nézősugár a képen lefelé, a néző felé (+k, +k, +k) halad
const bad=(S,x,y,r)=>{for(const b of S){if(hit(b,x,y,.1,r))return'benne: '+b;for(let k=.3;k<13;k+=.1)if(hit(b,x+k,y+k,.8+k,0))return'takarva: '+b}return''};
t('munkások: egyik út sem megy át épületen, tárgyon, és nem fut épület takarásában; a telken maradnak; hibás bemenetre is véges hely',()=>{const g=boot(),L=g.sb.LIFE,S=solids(g);ok(L.N>=5);
 for(let i=0;i<L.N;i++)for(let q=0;q<160;q+=.2){L.walk(i,q);const e=bad(S,L.x,L.y,.25);ok(!e,'munkás '+i+' ('+L.x.toFixed(1)+', '+L.y.toFixed(1)+') '+e);ok(Math.abs(L.dx)+Math.abs(L.dy)===1,'irány');ok(L.x>2&&L.x<44&&L.y>10&&L.y<45)}
 for(const v of[NaN,Infinity,-5,0,1e9]){L.walk(0,v);ok(Number.isFinite(L.x)&&Number.isFinite(L.y))}});
t('munkások: folytonos járás (nincs ugrás), és az út végén megállnak',()=>{const g=boot(),L=g.sb.LIFE,v=g.sb.LIFEDATA.WALK_MS;for(let i=0;i<L.N;i++){let px=NaN,py=0,st=0;for(let q=0;q<120;q+=.05){L.walk(i,q);if(px===px)ok(Math.hypot(L.x-px,L.y-py)<=v*.05+1e-3,'ugrás '+i+' '+q);px=L.x;py=L.y;if(!L.mv)st++}ok(st>0,'megáll '+i)}});
t('targonca: az öntöde halmától a raklapokhoz és vissza, akadály nélkül, folytonosan; rakottan oda, üresen vissza; a kutya útja is szabad',()=>{const g=boot(),L=g.sb.LIFE,D=g.sb.LIFEDATA,P=g.sb.THEMEDATA.HDEP.PALLETS,S=solids(g);ok(L.FT>10&&L.FT<200);let px=NaN,py=0,ld=0,em=0;
 for(let q=0;q<L.FT*2;q+=.05){L.fork(q);const e=bad(S,L.fx,L.fy,.75);ok(!e,'targonca ('+L.fx.toFixed(1)+', '+L.fy.toFixed(1)+') '+e);if(px===px)ok(Math.hypot(L.fx-px,L.fy-py)<.25,'ugrás '+q);px=L.fx;py=L.fy;L.fl?ld++:em++}ok(ld&&em);
 const d=D.FORK[4];ok(P.some(p=>Math.abs(p[0]+.7-d[0])<1.5&&d[1]-p[1]>1&&d[1]-p[1]<4.5),'a raklapoknál rakodik');
 for(let u=0;u<=1;u+=.02){const e=bad(S,D.DOG[0]+(D.DOG[2]-D.DOG[0])*u,D.DOG[1]+(D.DOG[3]-D.DOG[1])*u,.2);ok(!e,'kutya '+e)}
 for(const v of[NaN,Infinity,-5,0,1e9]){L.fork(v);ok(Number.isFinite(L.fx)&&Number.isFinite(L.fy)&&L.fh>=0&&L.fh<4)}
 for(const f of[L.walk,L.fork])ok(!/=>|\bnew\b|\[\]|`|\.map\(|\.push\(/.test(String(f)),'nem foglal')});
t('környezet: sok fa és bokor a füvön, de egy sem a telepen, vágányon, úton vagy a parkolóban; rendezve; a két rétegre osztva',()=>{const g=boot(),G=g.sb.GARDEN,D=g.sb.GARDENDATA,H=D.HAND.length,P=G.P;ok(P.length>150&&P.length<450,'db '+P.length);
 ok(P.filter(p=>p[3]<2).length>70,'fák');ok(P.filter(p=>p[3]===2).length>40,'bokrok');let gen=0;for(let i=0;i<P.length;i++){const p=P[i];ok(p.every(Number.isFinite));if(i)ok(p[0]+p[1]>=P[i-1][0]+P[i-1][1],'hátulról előre');
  const hand=D.HAND.some(q=>q[0]===p[0]&&q[1]===p[1]);if(!hand){gen++;for(const k of D.KEEP)ok(!(p[0]>k[0]&&p[0]<k[2]&&p[1]>k[1]&&p[1]<k[3]),'tiltott sávban: '+p);if(!p[4])ok(p[0]<46&&p[1]<0||p[0]<0,'hátsó réteg: '+p)}else{const c=g.sb.GDDATA.CONC;ok(!(p[0]>c[0]&&p[0]<c[0]+c[2]&&p[1]>c[1]&&p[1]<c[1]+c[3]),'bokor a betonon: '+p)}}
 eq(gen+H,P.length);const Q=boot().sb.GARDEN.P;eq(JSON.stringify(P),JSON.stringify(Q),'mindig ugyanúgy')});
t('autóparkoló: az úthoz csatlakozik, a vágányig nem ér; minden autó külön helyen, a parkolón belül; bekötés és rajz',()=>{const g=boot(),D=g.sb.GARDENDATA,G=g.sb.GARDEN,l=D.LOT,R=g.sb.GROUNDDATA.ROAD,s=D.STALL;near(D.DRIVE[1],R[1]+R[3],1e-6,'a bejáró az útnál');ok(l[1]>D.DRIVE[1]);ok(l[0]+l[2]<46,'a vágány előtt');ok(D.DRIVE[0]>=l[0]&&D.DRIVE[0]+D.DRIVE[2]<=l[0]+l[2]);
 const n=Math.floor((l[2]-1)/s[0]+1e-6),u={};for(const a of D.CARS){ok(a[0]<n&&!u[a[0]],'hely');u[a[0]]=1;ok(D.CAR_C[a[1]]);ok(G.stallX(a[0])+s[0]<=l[0]+l[2]+1e-6)}ok(s[1]+s[2]<=l[1]+l[3]&&s[0]>D.CAR_W+.6&&s[2]>D.CAR_L+.5);
 const h=rd('index.html'),sw=rd('sw.js');for(const f of['data/depotlife.js','js/depotlife.js','data/depotgarden.js','js/depotgarden.js']){ok(h.includes('src="'+f+'"'),f);ok(sw.includes("'"+f+"'"),'sw: '+f)}
 ok(/GARDEN\.place\(GDEP\.gd\[0\]/.test(rd('js/gfxdepot.js')));ok(!/=>|\bnew\b|\[\]/.test(String(G.place)))});
t('mérőgombok: a kitöltés a szinttel nő (Lv 20 = tele), zöld csak ha fejleszthető és van rá pénz; pénzváltozásra frissül; nincs „Raktártelep” és „Vonat” gomb',()=>{const g=boot(),X=g.sb,S=g.T.S,fl=h=>[...h.matchAll(/class="fl"[^>]*height:([\d.]+)%/g)].map(m=>+m[1]),okn=h=>(h.match(/upT ok"/g)||[]).length;
 S.cash=0;S.bd={s:0,b:0,v:9,m:19};let h=X.DX.strip(),f=fl(h);eq(f.length,3);near(f[0],5,.01);near(f[1],50,.01);near(f[2],100,.01);eq(okn(h),0,'pénz nélkül egyik sem zöld');ok(/MAX/.test(h));
 S.cash=1e18;eq(okn(X.DX.strip()),2,'a MAX szintű nem zöld');ok(/upT ok" id="up_s"/.test(X.DUI.tanks()));h=X.DEP.html();ok(!/Raktártelep|>Vonat</.test(h));for(const v of[NaN,-1,9])ok(fl(X.DX.btn('','',"",v,'','','','')).every(q=>q>=0&&q<=100))});
};
