# A telephelyi gépindítás vágókönyve: (kép, kockák). Kevés, hosszú, folyamatos beállítás, egymásra épülő feszültséggel; oldalról csak egyszer, az elején látszik a gép.
# A járat távolodó bejárata már a film következő jelenete (akna).
L=[('h1',264),('h2',300),('k6',224),('kab',262),('g8',216),('g10',240),('g12',192),('zz',170),('g13',168),('g14',432)]
A={};t=0
for n,k in L:A[n]=t/24;t+=k
NF=t;D=t/24
# események a hosszú képeken belül (kocka): a kép és a hang is innen veszi
UGR=66# h1: a szöcske elugrik
CON,NYOM=94,210# kab: a kar beugrik; a gomb lenyomva
IG=20# g8: begyújt
DOKK=165# g12: a gép a gyűrűben
C14=130# g14: a fej a talajhoz ér
A.update(n1=A['h2']+96/24,n2=A['h2']+181/24,pult=A['kab']+(CON-70)/24,start=A['kab']+(NYOM-40)/24,z1=A['zz'],z2=A['zz']+72/24,z3=A['zz']+116/24,k9=A['g8']+128/24)
