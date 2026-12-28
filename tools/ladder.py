"""A páncél és a fúrófej tíz szintje mint egymásra épülő sor (v8.10, tulajdonosi döntés): minden szint megtartja az előzőt, és hozzátesz valamit.
1 csupa rozsda · 2 + acélfoltok · 3 + szegecselt kazánacél, a rozsda eltűnik · 4 + tiszta, vastag lapok · 5 + kék titánszegély · 6 + sötét kerámia-hatszögek
7 + gyémántszemcse · 8 + türkiz pajzsvezeték a varratokban · 9 + erősebb fény, az első izzó pontok · 10 izzó erekkel átszőtt idegen acél.
Az 1. és a 10. szint szövete a tools/machskin.py-ban van, itt a 2–9. szint (l = 1…8). Használja: tools/machskin.py (gép, fej) és tools/ws_parts.py (a Műhely h és f képe)."""
import numpy as np
HX=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],float)/255
RAMP=[None,('#1a120c','#6e5038','#b89a78'),('#14110f','#5d534b','#b9aa98'),('#15181b','#6a727a','#cdd3d8'),('#0d1826','#4a6a90','#b4d0ee'),('#08090b','#34373c','#9a9fa8'),('#0a0b0e','#4a5058','#d6dfe8'),('#07080b','#2a2f37','#8f9aa8'),('#050609','#20252d','#7f8c9c')]
def seams(y,x,pw,ph,st=13):
    """szegecselt táblák téglakötésben; y, x: koordináta-térkép; vissza: távolság a varrattól, a legközelebbi szegecstől, a tábla árnyalata"""
    r=np.floor(y/ph).astype(int);xx=x+(r%2)*pw*.5;d=np.minimum(np.abs((xx+pw/2)%pw-pw/2),np.abs((y+ph/2)%ph-ph/2));px,py=xx%pw,y%ph;e=6
    gx=np.minimum(np.abs(px-e),np.abs(px-(pw-e)));gy=np.minimum(np.abs(py-e),np.abs(py-(ph-e)))
    return d,np.minimum(np.hypot(gx,(y+st/2)%st-st/2),np.hypot(gy,(x+st/2)%st-st/2)),((np.floor(xx/pw)%2*3+r*13)%5)/5
def hexe(y,x,s,wrap=0):
    """távolság a szabályos hatszögrács éleitől; s: a hatszög sugara. Vízszintesen 3·s-enként ismétlődik"""
    h=s*np.sqrt(3);b=[np.full(np.shape(x),1e9),np.full(np.shape(x),1e9)]
    for ox,oy in((0,0),(1.5*s,h/2)):
        cx=np.round((x-ox)/(3*s))*3*s+ox;cy=np.round((y-oy)/h)*h+oy
        for i in(-1,0,1):
            for j in(-1,0,1):
                d=np.hypot(x-cx-i*3*s,y-cy-j*h);m=d<b[0];b[1]=np.where(m,b[0],np.minimum(b[1],d));b[0]=np.where(m,d,b[0])
    return(b[1]-b[0])/2
def maps(P,y,x,pw=150,ph=96,hs=11):
    """a táblák és hatszögek térképei a P mintatárba; y, x: képpont, ahol 64 képpont = 1 m"""
    P['D'],P['R'],P['V']=seams(y,x,pw,ph);P['E']=hexe(y,x,hs);return P
C=lambda a:np.clip(a,0,1)[...,None]
def mat(l,rgb,t,P,s,ink,dm=None,vein=None):
    """rgb: az eredeti kép, t: megvilágítás 0..1, s: az anyag aránya, P: mintatérképek (maps is), dm: hova kerülhet minta (a gép részleteire nem), vein: külön energiavonal távolsága (fej)"""
    d,m,L=map(HX,RAMP[l]);T=t[...,None];o=rgb*(1-s)+np.where(T<.5,d+(m-d)*T*2,m+(L-m)*(T*2-1))*s;g=np.zeros_like(rgb);N=P['N']
    r={1:.55,2:.16}.get(l,0)   # rozsda: a 2. szinten még fele, a 3.-on nyomokban, a 4.-től nincs
    if r:e=np.clip(C((P['M']-(.62-.3*r))*4)*s*r*1.3,0,1);o=o*(1-e*.8)+HX('#a04a1e')*((.3+T)*(.65+.7*P['F'][...,None]))*e*.8
    if l==1:   # ráhegesztett acélfoltok
        b=P['J'][...,3:]*.95*s;q=P['J'][...,:3];w=q.sum(-1,keepdims=True);q=np.where(w>2.2,HX('#d8c8a8'),np.where(w<.4,.06,HX('#7d8287')*(.85+.5*(w/3-.4))));o=o*(1-b)+q*(.35+.95*T)*b
    s0=s
    if dm is not None:s=s*dm[...,None]
    D,R,E=P['D'],P['R'],P['E']
    if l>=2:   # szegecselt táblák: innen minden szint ezekre épül
        if l>=3:o=o*(.86+.22*P['V'][...,None]*s+.14*(1-s));e=C(1-np.abs(D-4)/2.2)*s;o=o*(1+e*.55)+e*.05
        o=o*(1-C(1-D/1.7)*s*.85);e=C(2.7-R)*s;o=o*(1-e)+(HX('#d08a4c') if l<6 else HX('#c9b28c'))*(.35+.9*T)*e;o=o*(1-C(1-np.abs(R-3.3))*s*.6)
    if l>=4:e=C((15-D)/2)*C((D-2)/2)*s;o=o*(1-e*.75)+(HX('#5f94d0')*(.25+1.05*T))*e*.75
    if l>=5:
        q=C((D-15)/2)*s;e=C(1.5-E)*q;o=o*(1-e*.75);o=o*(1+C(1-np.abs(E-3)/1.6)*q*.5)
        if l>=6:e=C((E-2.6)/1.2)*np.where(N>.4,1.,.25)[...,None]*q;o=o*(1-e*.92)+HX('#d8f4ff')*(.5+T)*e*.92
    if l>=7:
        v=D if vein is None else vein;hi=l==8;ln=C(1-v/(3.8 if hi else 2.3));gl=C(1-v/(20 if hi else 10))**2;g=HX('#28d6f0')*(ln+.45*gl)*(1.25 if hi else .75)*s0
        if hi:e=C((N-.55)*6);g=g*(1-e)+HX('#ffa640')*(ln+.5*gl)*s0*e
    i=ink[...,None];return np.clip(o*(.3+.7*i)+g*(.4+.6*i),0,1)
