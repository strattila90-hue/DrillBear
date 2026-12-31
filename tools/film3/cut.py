# (a gép először a telephely napkeltéjében látszik: a csarnok, a régi hajnal és a fülke kimaradt, mert ismétlés volna)
# A nyitófilm vágókönyve: jelenet, hossz (mp), kép. seq: kiszámolt kockák, plate: rétegelt álló kép kameramozgással, varos: soronként kialvó ablakok, ind: a gépindítás (inkep.py), off: fekete
SEG=[('ki0','off',.8),('ful','seq',6.6),('field','plate',9),('konyv','plate',7.5),('muszer','seq',8),('varos','varos',6.4),
 ('indit','ind',2668/24),('akna','seq',16),('ki2','off',.6),('szikla','seq',10),('ki3','off',2.4)]
AT={};t=0
for n,k,d in SEG:AT[n]=t;t+=round(d*24)/24
DUR=t
# lassú úsztatás a jelenet elején, végén (mp); a többi kemény vágás
FADE=dict(ful=(1.4,.5),field=(1.1,.35),konyv=(.6,0),hangar=(.5,.3),varos=(.5,.5),dawn=(1,.6),fulke=(.35,0),akna=(.6,1.6),szikla=(1.2,0))
# rétegelt képek: háttér nagyítás, elcsúszás x, y (képpont); előtér ugyanígy
MOVE=dict(field=((.09,18,3),(.10,-22,4)),dawn=((.13,-34,2),(.13,-52,3)),konyv=((.13,-26,-12),None),fulke=((.12,14,-8),None))
HEG=((1.3,2.5),(4.1,6.0))# a tervkönyv jelenetében ekkor hegesztenek a háttérben (mp): a kép villanása és a hang is ebből jön
def szel(t):g=min(1,max(0,(t-1.2)/5.2));return g*g*(3-2*g)# a mezőn feltámadó szél ereje
