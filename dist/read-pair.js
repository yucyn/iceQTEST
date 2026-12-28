// A moving guide to the two players whose spacing matters. Hide during predictions.
export function readPair(l,t){
 if(t<1||t>l.duration-.3)return [];
 return ({'01':t<5?['LD','RD']:['LD','C'],'02':t<5?['LD','LW']:['LW','C']})[l.number]||[];
}
