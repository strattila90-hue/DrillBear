# A nyitófilm vágókönyve: jelenet, hossz (mp), kép. seq: kiszámolt kockák, plate: rétegelt álló kép kameramozgással, varos: soronként kialvó ablakok, off: fekete
SEG=[('ki0','off',.8),('ful','seq',6.6),('field','plate',11),('lap','seq',7),('konyv','plate',7.5),('muszer','seq',3.6),('hangar','seq',8),('varos','varos',6.4),('dawn','plate',11),('fulke','plate',6),
 ('gear','seq',58/24),('joint','seq',60/24),('roof','seq',58/24),('legs','seq',86/24),('head','seq',101/24),('ki1','off',.9),('akna','seq',16),('ki2','off',.6),('szikla','seq',10),('ki3','off',2.4)]
AT={};t=0
for n,k,d in SEG:AT[n]=t;t+=round(d*24)/24
DUR=t
# lassú úsztatás a jelenet elején, végén (mp); a többi kemény vágás
FADE=dict(ful=(1.4,.5),field=(1.1,.35),lap=(.35,0),hangar=(.5,.3),varos=(.5,.5),dawn=(1,.6),fulke=(.35,0),akna=(.6,1.6),szikla=(1.2,0))
# rétegelt képek: háttér nagyítás, elcsúszás x, y (képpont); előtér ugyanígy
MOVE=dict(field=((.09,18,3),(.10,-22,4)),dawn=((.13,-34,2),(.13,-52,3)),konyv=((.13,-26,-12),None),fulke=((.12,14,-8),None))
