# Az új gépindítás vágókönyve: (jelenet, első forráskocka, hossz kockában, gyorsítás); ki: fekete
SUH={'szem','roham','oldal','talp','far','spiral','suhan','suhan2','vege'}
L=[('ki',0,36,1),('suhan',0,14,1),('ki',0,26,1),('suhan2',0,12,1),('ki',0,20,1),('head',84,10,1),('ki',0,34,1),
 ('szem',0,30,1),('gear',12,22,2),('joint',15,22,2),('roof',4,25,2),('legs',14,28,2.5),
 ('gear',38,7,2),('szem',15,5,1),('joint',50,6,1.5),('head',58,7,1),('legs',76,6,1.5),('roof',42,5,2),('head',70,6,1),('gear',46,4,2),('szem',24,3,1),('head',80,11,1),
 ('ki',0,15,1),
 ('roham',0,36,1),('oldal',0,40,1),('talp',0,28,1),('far',0,24,1),('suhan',3,8,1),('spiral',0,32,1),('vege',0,24,1),('ki',0,46,1)]
A=[];t=0
for s,a,n,k in L:A.append(t);t+=n
NF=t;T0=[a/24 for a in A]# a jelenetek kezdete mp-ben
def at(name,nth=0):return [T0[i] for i,x in enumerate(L) if x[0]==name][nth]
if __name__=='__main__':
  print(NF,NF/24)
  for x,b in zip(L,T0):print(x[0],round(b,2),end=' | ')
