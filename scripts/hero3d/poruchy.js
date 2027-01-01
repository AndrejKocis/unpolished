// Deje na stránke Servis: z času sa vypočíta stav všetkých dielov, takže sa dá ľubovoľne preskakovať dopredu aj dozadu.
// Poradie krokov musí sedieť s textami v lib/i18n/dictionaries.ts (service.repairs).
export const us=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*x*(x*(6*x-15)+10);};
// Rovnomerné točenie s mäkkým rozbehom a dobehom. Kolesá sa smú za snímku pohnúť najviac o štvrtinu zuba, inak oko vidí opačný smer.
export const rovno=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));const r=.15,v=1/(1-r);return x<r?v*x*x/2/r:x>1-r?1-v*(1-x)*(1-x)/2/r:v*(x-r/2);};
// Rozkmit v stupňoch: druhá mocnina rozkmitu je úmerná momentu pružiny a účinnosti prevodu (eta, klesá so starým olejom).
// Moment počas chodu zvoľna klesá a na konci rezervy padne; h = zostávajúce hodiny chodu, plná rezerva 19AS je 39 h. dob: doznievanie po prasknutí pružiny.
export const PLNA=39,amplituda=({h,eta,dob})=>h<=0?0:300*Math.sqrt((.60+.40*h/PLNA)*(1-Math.exp(-h/1.6))*eta)*dob;
// poi … bar: 0 na mieste, 1 odložené. s: šírka záberu, cx, cy: jeho stred, sk: sklon navyše
const ZAKLAD={poi:0,rot:0,nm:0,koh:0,km:0,mk:0,str:0,tr:0,st:0,kr:0,rat:0,cw:0,bb:0,cen:0,bar:0,
 s:700,cx:0,cy:0,sk:0,h:PLNA,eta:1,dob:1,rate:6,be:.3,sum:0,spi:0,zap:0,vin:0,drz:0,
 bat:0,cist:0,odp:0,olv:0,oli:0,kv:0,
 det:0,zv:2.5,zh:0,sila:1,tem:1,kriv:0,pin:0,znac:0,kon:0,beo:0,kvi:0,lin:0,stoj:0,na:0,toc:0,pust:0,
 bdet:0,ot:0,vk:0,nat:0,kor:0,pre:0,uv:0,kop:0,trh:0,nap:0,pra:0,jas:0,zlom:0,p1:0,p2:0,w:1,prek:0};
// zmeny: [veličina, cieľ, od, do (sekundy od začiatku kroku), priebeh]; rad: diely po sebe s odstupom
const rad=(d,na,od,krok,dl)=>d.map((n,i)=>[n,na,od+i*krok,od+i*krok+dl]),zaber=(s,cx,cy,a,b)=>[['s',s,a,b],['cx',cx,a,b],['cy',cy,a,b]],STOL=1420;
const DOLE=['rat','cw','bb','cen','bar'],KOLESA=['mk','str','tr','st','kr'],SPAT=['bar','cen','bb','cw','rat','kr','st','tr','str','mk'];
const VYBER=[['poi',1,0,2.6],['rot',1,2,4.6],...zaber(1000,0,120,.4,3),['koh',.62,4,6.6],['det',1,6,8],...zaber(680,0,103,6,8),['drz',0,4,5],['zh',1,7.4,9.2],['tem',.14,6.4,8]];
const VRAT=[['sk',0,0,2.4],['zh',0,0,1.4],['det',0,1,3],['koh',0,2.4,4.6],...zaber(1000,0,120,1,3),['tem',1,1,3],['rot',0,4,6.2],['poi',0,5.2,7.4],...zaber(700,0,0,5.4,7.6)];
const ZACIATOK={
 cistenie:{spi:1,eta:.44,rate:72,be:.9},
 pruzina:{eta:.88,rate:8,be:.4,w:.64,h:25},
 vlasok:{kriv:1,eta:.62,rate:210,be:1.8,sum:1,drz:1},
 beat:{be:9,beo:1,eta:.94,rate:8,drz:1}};
export const DEJE={
 cistenie:[
  {d:8,k:[...zaber(360,-20,118,1,3.6),...zaber(700,0,0,6,7.8)]},
  {d:9,k:[['poi',1,0,2.6],['rot',1,2,4.8],['nm',1,4.4,8.4],...zaber(STOL,0,0,.5,4.5)]},
  {d:8,k:[...zaber(430,10,-130,0,2),['zap',1,2,2.7],['h',0,2.6,6.4],['vin',8,2.6,6.4,'rovno'],['zap',0,6.6,7.2]]},
  {d:8,k:[...zaber(STOL,0,0,0,2.4),['koh',1,.8,4.4],['km',1,3.8,7.4]]},
  {d:9,k:rad(KOLESA,1,.3,1.35,3)},
  {d:9,k:rad(DOLE,1,.3,1.35,3)},
  {d:10,k:[['bat',1,0,1.6],['odp',1,.8,2],['spi',0,1.6,8.6],['odp',0,7,9.4],['eta',1,8,9]]},
  {d:8,k:[['cist',1,0,1.6],['bat',0,5.2,7.6]]},
  {d:11,k:[...rad(SPAT,0,.2,.82,2.6)]},
  {d:10,k:[...zaber(330,0,150,0,2),['olv',1,1,2.4],['kv',.3,2.4,2.9],['oli',1,3.2,4.2],['kv',1.3,4.4,4.9],['oli',2,5.2,6.2],['kv',2.3,6.4,6.9],['olv',0,7.4,8.6],['kv',4,8.2,9.8]]},
  {d:14,k:[...zaber(STOL,0,0,0,2),['km',0,.6,3.2],['koh',0,2.6,5.4],['nm',0,4.6,7.4],['rot',0,6.6,8.8],['poi',0,8,10.2],...zaber(700,0,0,7,10),['rate',6,8,9],['be',.3,8,9],['h',39,10,13],['vin',0,9.6,13.4,'rovno']]}],
 pruzina:[
  {d:10,k:[['kor',1,.2,2.2],['nat',1,1.6,3.6],...zaber(640,176,70,.4,3.4),['w',.95,3.6,9.7,'rovno'],['h',37.5,3.6,9.7,'rovno']]},
  {d:11,k:[...zaber(300,48,16,0,1.6),['jas',1,.6,2],...zaber(165,60,-4,1.8,3.8),['w',1,1.2,3.8],['h',39,1.2,3.8],['nap',1,2.2,4.1],
   ['zlom',1,4.3,4.301],['nap',0,4.3,4.4],['pra',1,4.3,5.9,'rovno'],['uv',1,4.3,8.2,'dozn'],['kop',1,4.3,5.9],['dob',0,4.3,10.3,'dozn'],...zaber(300,48,16,4.8,6.8),['trh',1,5.4,5.9],['trh',0,8.2,9.4],['jas',0,9.4,10.8]]},
  {d:8,k:[...zaber(640,176,70,0,1.8),['pre',1.1,1.3,5.5,'rovno'],['nat',0,5.6,7.2],['kor',0,6.6,7.9],...zaber(700,0,0,5.8,7.9)]},
  {d:14,k:[...zaber(STOL,0,0,0,4),['poi',1,0,2.2],['rot',1,1.6,4],['nm',1,3,6],['koh',1,5,7.6],['km',1,6.4,8.6],...rad(KOLESA,1,7.2,.5,2.4),...rad(DOLE,1,9.6,.55,2.2)]},
  {d:8,k:[['bdet',1,0,2.4],...zaber(700,126,215,0,2.4),['ot',1,1.4,3.8],['vk',1,4.4,7]]},
  {d:7,k:[['p1',1,1,6.4]]},
  {d:7,k:[['h',0,0,.1],['zlom',0,0,.1],['w',0,0,.1],['p2',1,.4,5.4]]},
  {d:12,k:[['w',1,.8,9],['h',39,.8,9],['prek',.5,9.4,10.1],['prek',1,10.5,11.2]]},
  {d:15,k:[['w',0,0,1.8],['h',0,0,1.8],['vk',0,1.6,3.6],['ot',0,3.2,5],['bdet',0,4.4,6.4],...zaber(STOL,0,0,4.4,6.4),...rad(SPAT,0,5.6,.42,2.1),['km',0,9.4,11.2],['koh',0,10.2,12],['nm',0,11.2,13],['rot',0,12.2,13.9],['poi',0,13,14.6],['dob',1,0,.1],['eta',1,0,.1],['rate',6,0,.1],['be',.3,0,.1],...zaber(700,0,0,12,14.8)]},
  {d:17,k:[...zaber(800,75,0,0,1.6),['kor',1,.2,1.8],['h',39,2,5.4],['w',1,2,5.4],['vin',-6,1.9,5.6,'rovno'],['kor',0,5.8,7.2],...zaber(700,0,0,5.8,7.6),['h',15,8,16]]}],
 vlasok:[
  {d:8,k:[...zaber(330,-125,15,1,3.4),...zaber(700,0,0,6.4,8)]},
  {d:10,k:VYBER},
  {d:7,k:[['sila',0,0,1.6],['tem',.4,0,1],...zaber(300,0,103,1,3),['znac',1,2.6,3.6]]},
  {d:13,k:[['pin',1,0,2],['znac',0,1.4,2.2],['kriv',.55,2.6,4],['kriv',.2,5.4,6.8],['kriv',0,8.4,9.8],['pin',0,10.8,12.4]]},
  {d:9,k:[...zaber(340,0,0,0,2),['sk',20,0,2],['kon',1,0,2.4],['tem',.1,0,1],['sila',1,2.4,4.4],['kon',0,6.6,8.2]]},
  {d:10,k:[...VRAT,['drz',0,7,8],['eta',1,0,.1],['rate',6,0,.1],['be',.3,0,.1],['sum',0,0,.1]]}],
 beat:[
  {d:8,k:[...zaber(520,-60,10,1,3.4),...zaber(700,0,0,6.4,8)]},
  {d:10,k:VYBER},
  {d:8,k:[...zaber(480,0,0,0,2),['sk',20,0,2],['kvi',1,.4,1.8],['stoj',1,1.4,3],['lin',1,2.6,4.6]]},
  {d:12,k:[['na',1,0,1.8],['toc',.89,2.2,4],['pust',.89,4.4,6],['toc',1,7,8],['pust',1,8.2,9.2],['na',0,10,11.4],['be',.1,8,9]]},
  {d:10,k:[['lin',0,0,.8],['kvi',0,.3,1.2],['stoj',0,.8,2.4],...VRAT,['drz',0,7,8],['rate',6,0,.1],['eta',1,0,.1]]}]};
export function hodnoty(dej,T){const H={...ZAKLAD,...(dej&&ZACIATOK[dej])};if(!dej)return H;let s=0;
 for(const{d,k}of DEJE[dej]){if(T<s)break;const t=T-s;for(const[n,na,a,b,p]of k)if(t>a)H[n]+=(na-H[n])*(p==='dozn'?1-Math.exp(-4.2*(t-a)/(b-a))*(t<b?1:0):p==='rovno'?rovno(a,b,t):us(a,b,t));s+=d;}
 return H;}
