/* DrillBear – v8.69: az érclapok kicsomagolva várnak (js/orebind.js ORB.keep): fúrás közben ne a fő szál bontsa ki újra őket */
'use strict';
module.exports=({group,t,eq,ok,boot})=>{
group('Érclapok kicsomagolva');
// hamis háttérszál: a kért képek listája, az ígéretet a teszt teljesíti
const rig=()=>{const g=boot(),W=g.sb,O=W.ORB,Q=[];W.IMGB.ok=()=>true;W.IMGB.get=im=>({then(a,b){Q.push({im,a,b})}});O.img=[0,1,2,3].map(i=>({i}));O.ld=4;O.ptex=null;g.T.S.ot=null;
 const bm=i=>({bm:i,closed:0,close(){this.closed++}});return{g,W,O,Q,S:g.T.S,bm}};
t('melyik lap kell: a réteg ásványai szerint, a közeli és a közeledő réteggel együtt; hibás mélységnél semmi',()=>{const{W,O,S}=rig(),PK=W.PK,bits=d=>{const B=PK.BY[PK.layer(d)];let m=0;if(B)for(const k of B.ix)m|=1<<(k>>3);return m};
 for(const d of[0,300,5e3,9e5,35e5,6.3e6]){const m=O.sheets(d,0);ok(m>=0&&m<16);eq(m&bits(d),bits(d),'helyben: '+d)}
 const e0=PK.LB1[2];ok((O.sheets(e0-400,0)&bits(e0+1))===bits(e0+1),'a határ előtt a következő réteg is');const e=[...PK.LB1].find((z,i)=>z>1e5&&bits(z+1)&~bits(z-20000));ok(e>1e5);const far=e-20000;eq(O.sheets(far,0)&bits(e+1)&~bits(far),0,"állva csak a közelit");eq(O.sheets(far,10000.5)&bits(e+1),bits(e+1),'gyors süllyedésnél előre néz');
 for(const d of[NaN,-5,Infinity])eq(O.sheets(d,0)&7,0,'hibás: '+d);ok(Number.isInteger(O.sheets(500,NaN)));
 S.ot={o:'Kobalt'};ok(O.sheets(500,0)&8,'telérnél a negyedik lap');S.ot=null;eq(O.sheets(500,0)&8,0)});
t('csak a kellő lapot kéri, egyszer; kész laptól a rajz abból megy, addig a rendes képből; ha már nem kell, felszabadul',()=>{const{W,O,Q,S,bm}=rig();S.depth=300;const m=O.sheets(300,0);let n=0;for(let i=0;i<4;i++)if(m>>i&1)n++;ok(n>0&&n<4);
 O.keep(1e6);eq(Q.length,n);O.keep(1e6+100);eq(Q.length,n,'egy másodpercen belül nem néz újra');O.keep(1e6+1500);eq(Q.length,n,'nem kéri kétszer');
 const i=Q[0].im.i;eq(O.sh(i),O.img[i]);const b=bm(i);Q[0].a(b);eq(O.sh(i),b);S.depth=35e5;O.keep(1e6+3e3);eq(O.sh(i),b,'még megtartja');O.keep(1e6+3e3+6e4);eq(b.closed,1);eq(O.sh(i),O.img[i],'felszabadítva: a rendes kép')});
t('késve érkező, már nem kellő lap eldobva; hiba és régi böngésző: a rendes képpel megy; Pixi-zsebeknél nem foglal',()=>{{const{O,Q,S,bm}=rig();S.depth=300;O.keep(1e6);const q=Q[0],i=q.im.i,b=bm(i);S.depth=35e5;O.keep(1e6+1e5);q.a(b);eq(b.closed,1);eq(O.sh(i),O.img[i])}
 {const{O,Q,S}=rig();S.depth=300;O.keep(1e6);const n=Q.length,i=Q[0].im.i;Q[0].b(new Error('x'));eq(O.sh(i),O.img[i]);O.keep(1e6+5e3);eq(Q.length,n,'a hibás lapot nem kéri újra másodpercenként')}
 {const{W,O,Q,S}=rig();W.IMGB.ok=()=>false;S.depth=300;O.keep(1e6);eq(Q.length,0)}{const{O,Q,S}=rig();O.ptex=[];S.depth=300;O.keep(1e6);eq(Q.length,0)}{const{O,Q,S}=rig();O.ld=3;S.depth=300;O.keep(1e6);eq(Q.length,0)}});
t('a Canvas2D-rajz a kész lapból dolgozik, ugyanazzal a kivágással',()=>{const{O,bm}=rig(),x=c=>({drawImage:(...a)=>c.push(a),save(){},restore(){},translate(){},rotate(){},scale(){}}),A=[],B=[];O.c2d(x(A),180,200,0,100,15,360,420);ok(A.length>0);const b=[0,1,2,3].map(bm);O.bm=b;O.c2d(x(B),180,200,0,100,15,360,420);eq(B.length,A.length);
 for(let i=0;i<A.length;i++){eq(B[i][0],b[A[i][0].i]);eq(B[i].slice(1).join(),A[i].slice(1).join())}});
};
