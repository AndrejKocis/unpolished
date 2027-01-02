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
 bdet:0,ot:0,vk:0,nat:0,kor:0,pre:0,uv:0,kop:0,trh:0,nap:0,pra:0,jas:0,kol:0,vl:0,
 // rez ložiskom (lozisko.js): zos obrátený mostík na podložke, tl starý kameň von, vs/vy výstružník, nk nový kameň, kh jeho hĺbka, ra razník, hyb pohyb vo vôli, mv značka vôle,
 // pr olej v trhline, sp špina, op vydretie čapu, pz čap zblízka, ob pôvodný obrys, ja čapovačka, ls/br/le leštenie, ri nový čap, iv olejnička
 lab:0,zos:0,tl:0,vs:0,vy:0,nk:0,kh:0,ra:0,hyb:0,mv:0,tc:0,ol:0,pr:0,sp:0,op:0,pz:0,ob:0,ja:0,ls:0,br:0,le:0,ri:0,ot2:0,iv:0,
 // magnet.js: mg magnet, mag zmagnetovanie, lip zlepené závity, kp/ku kompas a jeho cesta, dmg cievka, ac striedavé pole, zd zdvih strojčeka, dom/do2 strelky, zn2 krúžky okolo zlepených závitov
 mg:0,mag:0,lip:0,kp:0,ku:0,dmg:0,ac:0,zd:0,dom:0,do2:0,zn2:0,
 // ulozenie.js: ulo rez, vol vôľa rotora, kyv pohyb hodiniek, vo2 skúška vôle, pal tyčinka, uo vydretie osi, uX os samostatne, uA os vytiahnutá, uP poistka preč, uL leštenie,
 // uK podložka, uR razník, uT staré puzdro von, uN nové dnu, uV/uW výstružník, uI/uG tuk, uH kolísanie, uM značka vôle
 ulo:0,vol:0,kyv:0,vo2:0,pal:0,uo:0,uX:0,uA:0,uP:0,uL:0,uK:0,uR:0,uT:0,uN:0,uV:0,uW:0,uI:0,uG:0,uH:0,uM:0,
 // vidlica.js: esc zväčšený krok, ez priblíženie k hrotu, er vidno aj zotrvačku a krokové koleso, ef fáza kmitu, ea rozkmit po preskočení, en zatlačenie na kotvu, ep preskočenie, eh zasunutý hrot,
 // eo kotva otočená spodkom nahor, et tlačidlo na hrot, ed bod dotyku, eg značka vôle, es kam má hrot siahať, nar náraz
 esc:0,ez:0,er:1,ef:.25,ea:1,en:0,ep:0,eh:0,et:0,ed:0,eg:0,es:0,eo:0,nar:0,
 // kde to je: mo krúžok okolo vidlice kotvy, mr krúžok okolo osi rotora, ml krúžok okolo ložiska tretieho kolesa, mu preblikávanie toho istého dielu v reze
 mr:0,ml:0,mo:0,mu:0,zlom:0,p1:0,p2:0,w:1,prek:0};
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
// Rozobratie až po mostík prevodu: najprv povoliť pružinu, potom zotrvačka, kotva a mostík
const CESTA=[['poi',1,0,2.2],['rot',1,1.6,3.8],['nm',1,3.2,6.2],...zaber(STOL,0,0,.2,3.4),['zap',1,6,6.5],['h',0,6.4,9.6],['vin',7,6.4,9.8,'rovno'],['zap',0,9.8,10.2],['koh',1,9.6,12.4],['km',1,11.8,14.2],['mk',1,13.6,16.2]],
 SPOLU=(t,...x)=>[...x,['km',0,t,t+2],['koh',0,t+1.2,t+3.4],['nm',0,t+2.8,t+5],['rot',0,t+4.2,t+6.2],['poi',0,t+5.4,t+7.2],...zaber(700,0,0,t+3.6,t+6.6),['vin',0,t+6.8,t+10.2,'rovno'],['h',39,t+6.8,t+10.2]],LOZ=[37,68],DET=760;
Object.assign(ZACIATOK,{kamen:{eta:.50,rate:-18,be:.5,sum:1,kol:.05,ol:1,tc:1},cap:{eta:.42,rate:-32,be:.7,sum:.8,kol:.10,ol:.55,sp:1,op:1,tc:1}});
Object.assign(DEJE,{
 kamen:[
  {d:12,k:[['poi',1,.4,2.8],['rot',1,2.2,4.8],...zaber(260,40,62,3.4,6),...zaber(104,...LOZ,6,8.6),['ml',1,4.6,6]]},
  {d:12,k:[['ml',0,0,1],['mu',1,2,2.8],['mu',0,5.4,6.2],['lab',1,0,2.4],...zaber(DET,0,0,.2,2.6),['pr',1,3.6,9.4]]},
  {d:17,k:[['lab',0,0,1.6],...CESTA]},
  {d:13,k:[...zaber(DET,0,0,0,2),['lab',1,.2,2.4],['pr',1,0,.1],['ol',0,0,.1],['zos',1,2.4,5.4],['ra',1,5.6,7.2],['tl',1,7.6,11],['ra',0,11,12.4]]},
  {d:9,k:[['vs',1,.4,1.8],['vy',1,1.8,7,'rovno'],['vs',0,7.2,8.4]]},
  {d:11,k:[['nk',.45,.4,2.8],['ra',1,2.8,4.4],['nk',1,4.6,8.6],['ra',0,9,10.4]]},
  {d:17,k:[['kh',-.875,0,.1],['zos',0,0,3],['mv',1,3.2,4.2],['hyb',1,3,3.6],['kh',1.7,6.4,7.8],['kh',0,11,12.4]]},
  {d:9,k:[['mv',0,0,.8],['hyb',0,0,.8],['iv',1,.6,2.2],['ol',.8,2.6,5],['iv',0,5.2,6.6]]},
  {d:16,k:SPOLU(3.4,['lab',0,0,1.8],...zaber(STOL,0,0,0,2),['mk',0,1.4,4],['eta',1,0,.1],['rate',6,0,.1],['be',.3,0,.1],['sum',0,0,.1],['kol',0,0,.1])}],
 cap:[
  {d:12,k:[['poi',1,.4,2.8],['rot',1,2.2,4.8],...zaber(260,40,62,3.4,6),...zaber(104,...LOZ,6,8.6),['ml',1,4.6,6]]},
  {d:11,k:[['ml',0,0,1],['mu',1,2,2.8],['mu',0,5.4,6.2],['lab',1,0,2.4],...zaber(DET,0,0,.2,2.6)]},
  {d:20,k:[['lab',0,0,1.6],...CESTA,['str',1,15,17.4],['tr',1,16.6,19.2]]},
  {d:10,k:[...zaber(DET,0,0,0,2),['lab',1,.2,2.4],['ol',0,0,.1],['zos',1,0,.1],['tl',1,0,.1],['pz',1,0,.1],['tc',0,0,.1],['ob',1,3.4,4.6]]},
  {d:14,k:[['ja',1,0,2],['ls',1,1.8,3],['br',1,3,3.8],['le',1,3.6,10.4],['br',0,10.4,11.2],['ls',0,11.2,12.4]]},
  {d:19,k:[['ja',0,0,1.4],['op',1.6,.2,1],['le',0,.2,1],['ot2',1,1.4,2],['ri',1,1.8,4.6],['ob',0,2,3],['ri',2,5,8.4],['ri',3,8.6,10],['ot2',0,9.6,10],['ri',4,10.4,13],['ri',5,14,17],['ob',1,17,18]]},
  {d:20,k:[['ob',0,0,.6],['tl',0,.9,1],['pz',0,0,2.2],['op',0,1,1.1],['ri',0,2.4,2.41],['ra',1,2.6,4],['tl',1,4.2,7],['vy',1,6.6,7.4],['nk',.45,7,8.8],['nk',1,9.2,12.4],['ra',0,12.6,13.8],['zos',0,13.6,16.2],['tc',1,16,17],['mv',1,16.4,17.4],['hyb',1,16,17]]},
  {d:15,k:[['mv',0,0,.6],['lab',0,0,1.8],...zaber(STOL,0,0,0,2),['tr',0,1.2,3.4],['str',0,2.6,4.8],['mk',0,4,6.2],...zaber(215,74,36,5,7.2),['vl',5,7.2,14.6,'dobeh']]},
  {d:15,k:SPOLU(1.6,...zaber(STOL,0,0,0,1.6),['ol',.8,0,.1],['sp',0,0,.1],['eta',1,0,.1],['rate',6,0,.1],['be',.3,0,.1],['sum',0,0,.1],['kol',0,0,.1])}]});
Object.assign(ZACIATOK,{rotor:{vol:1,uo:1,h:24}});
Object.assign(DEJE,{
 magnet:[
  {d:12,k:[...zaber(1000,120,0,.2,2.4),['mg',1,1,4],['mag',1,3.4,5.4],['lip',1,3.8,6],['rate',480,3.8,6.4],['eta',.62,3.8,6.4],['sum',.5,3.8,6.4],['dom',1,4.2,5.4],['mg',0,7.6,10.4],['dom',0,10.6,11.8]]},
  {d:13,k:[...zaber(1000,120,0,0,1),['kp',1,.2,3],['ku',1,4.4,9],['kp',0,10.6,12.8]]},
  {d:20,k:[...VYBER,...zaber(270,0,103,9.4,11.6),['zn2',1,11.4,12.6],['zn2',0,15,15.8],['do2',1,15.6,17]]},
  {d:22,k:[['do2',0,0,.6],...VRAT,['drz',0,7,8],['sk',-36,6,8.4],...zaber(1260,0,130,6,8.4),['dmg',1,6.4,9],['dom',1,8.6,9.8],['ac',1,10,11],['mag',0,11,11.2],['zd',1,12.4,18.4],['lip',0,11.4,15.4],['rate',6,11.4,16],['eta',1,11.4,16],['sum',0,11.4,16],['ac',0,18.8,19.4],['dom',0,20.6,21.8]]},
  {d:14,k:[['dmg',0,0,2.2],['zd',0,1,3.6],['sk',0,1,3.6],...zaber(1000,120,0,1,3.6),['ku',0,0,.1],['kp',1,2.6,5],['ku',1,5.8,10],['kp',0,11.4,13.4]]},
  {d:11,k:[['drz',1,0,1.6],...zaber(330,-125,15,.4,2.8),...zaber(700,0,0,7.4,9.6),['drz',0,8,9.6]]}],
 rotor:[
  {d:12,k:[['kyv',1,.4,2],['h',12,2,11,'rovno'],...zaber(560,0,-60,3,5),['kyv',0,8.4,10.4]]},
  {d:14,k:[['sk',-44,0,2.4],...zaber(430,20,-215,0,2.4),['pal',1,1.6,3.2],['vo2',1,3.2,4],['vo2',0,8.2,9],['pal',0,9,10.6],['sk',0,10,12.4],...zaber(190,0,0,10,12.4),['mr',1,11,12.4]]},
  {d:15,k:[['mr',0,0,1],['mu',1,2,2.8],['mu',0,5.4,6.2],['ulo',1,.2,2.6],...zaber(DET,0,0,.2,2.6),['uH',1,5.2,6.4],['uM',1,7.4,8.4]]},
  {d:11,k:[['uM',0,0,.6],['uH',0,0,.8],['ulo',0,.2,2],...zaber(STOL,0,0,.4,3),['poi',1,2.4,5],['rot',1,4.4,7],['nm',1,6.4,10]]},
  {d:14,k:[['uP',1,0,.1],['uX',1,0,.1],...zaber(DET,0,0,0,2),['ulo',1,.2,2.4],['uL',1,2.8,4.4],['uo',0,4.4,10.6],['uL',0,11,12.6]]},
  {d:15,k:[['uA',1,0,.1],['uX',0,0,1.6],['uK',1,.8,2.4],['uR',1,2.4,4],['uT',1,4.4,7.4],['uN',.45,7.6,9.4],['uN',1,9.8,12.6],['uR',0,13,14.4]]},
  {d:13,k:[['uV',1,.2,1.8],['uW',1,1.8,7,'rovno'],['uV',0,7.4,8.8],['uK',0,8.4,9.8],['uA',0,8.8,11.4]]},
  {d:16,k:[['uA',1,0,1.8],['uI',1,1.4,3],['uG',1,3.2,5.6],['uI',0,5.8,7.2],['uA',0,7,9.4],['uP',0,9.6,11.4],['uH',1,11.6,12.4],['uM',1,12,13]]},
  {d:17,k:[['uM',0,0,.5],['uH',0,0,.5],['vol',0,0,.1],['ulo',0,0,1.8],...zaber(STOL,0,0,0,2),['nm',0,1.4,4],['rot',0,3.4,5.8],['poi',0,5,7.4],...zaber(700,0,0,5,8),['kyv',1,7.8,9.4],['h',39,8.4,15,'rovno'],['kyv',0,15,16.8]]}]});
const TLAK=(...t)=>t.flatMap(a=>[['en',1,a,a+.7],['en',0,a+1.1,a+1.9]]);   // zatlačenie na kotvu, po pustení ju krokové koleso pritiahne späť na doraz
Object.assign(ZACIATOK,{kotva:{h:34,drz:1}});
Object.assign(DEJE,{
 kotva:[
  {d:11,k:[['nar',1,2.6,2.61],['nar',0,2.61,4.6,'dozn'],['dob',0,2.61,4.4,'dozn'],...zaber(300,-112,10,4.6,7),['mo',1,6.4,7.8]]},
  {d:15,k:[['mo',0,0,1],['esc',1,0,2.4],...zaber(DET,0,0,.2,2.6),['ef',2.25,2.4,14.4,'rovno']]},
  {d:13,k:[['ef',2.25,0,.1],['ez',1,.2,2.2],['ed',1,2,2.4],...TLAK(2.6,5.4),['ed',0,7.6,8.2],['eg',1,8.4,9.4]]},
  {d:17,k:[['eg',0,0,.6],['eh',1,1,2.8],['mu',1,1,1.6],['mu',0,4.2,4.8],['ez',.3,4,5.8],['nar',1,6.4,6.41],['nar',0,6.41,8.2,'dozn'],['ep',1,6.42,6.8],['ed',1,7,7.4],['ef',5,7.4,13.4,'rovno'],['ea',0,10,14.4]]},
  {d:15,k:[['ed',0,0,.6],['esc',0,0,1.6],...CESTA.slice(0,-1)]},
  {d:14,k:[['ef',2.25,0,.1],['ep',0,0,.1],['ea',1,0,.1],['er',0,0,.1],['eo',1,0,.1],['ez',.85,0,.1],...zaber(DET,0,0,0,2),['esc',1,.2,2.4],['es',1,2.6,3.6],['et',1,3.8,5.6],['eh',0,6,9],['et',0,9.8,11.6],['es',0,12,13]]},
  {d:16,k:[['eo',0,0,1.3],['er',1,1,2],['ez',1,.2,1.8],['ed',1,1.8,2.2],...TLAK(2.2),['ed',0,4.2,4.6],['eg',1,4.6,5.2],['eg',0,6.6,7.2],['ef',2.75,7,10,'rovno'],['ed',1,10,10.4],...TLAK(10.4),['ed',0,12.4,12.8],['eg',1,12.8,13.6]]},
  {d:16,k:SPOLU(2.6,['eg',0,0,.5],['esc',0,0,1.8],...zaber(STOL,0,0,0,2),['dob',1,0,.1],['drz',0,9,10])}]});
// Rozoberanie beží rýchlejšie než zvyšok: krok → do ktorej sekundy pôvodného času sa zrýchli, čo príde potom, sa len posunie skôr.
// Uvoľňovanie pružiny (vin) sa o to isté skráti, nie zrýchli, aby oko nevidelo opačný smer ozubených kolies. Krok trvá aspoň 5,5 s, aby sa dal prečítať text.
const RYCHLO=1.7,CELY=99,ROZOBER={cistenie:{1:CELY,2:CELY,3:CELY,4:CELY,5:CELY},pruzina:{3:CELY},vlasok:{1:6.6},beat:{1:6.6},kamen:{0:4.8,2:CELY},cap:{0:4.8,2:CELY},magnet:{2:6.6},rotor:{3:CELY},kotva:{4:CELY}};
for(const[dej,kroky]of Object.entries(ROZOBER))for(const[i,po]of Object.entries(kroky)){const{d,k}=DEJE[dej][i],m=t=>t<po?t/RYCHLO:t-po+po/RYCHLO;
 DEJE[dej][i]={d:Math.max(5.5,m(d)),k:k.map(([n,na,a,b,...p])=>[n,n==='vin'?na/RYCHLO:na,m(a),m(b),...p])};}
export function hodnoty(dej,T){const H={...ZAKLAD,...(dej&&ZACIATOK[dej])};if(!dej)return H;let s=0;
 for(const{d,k}of DEJE[dej]){if(T<s)break;const t=T-s;for(const[n,na,a,b,p]of k)if(t>a)H[n]+=(na-H[n])*(p==='dozn'?1-Math.exp(-4.2*(t-a)/(b-a))*(t<b?1:0):p==='rovno'?rovno(a,b,t):p==='dobeh'?1-(1-Math.min(1,(t-a)/(b-a)))**2:us(a,b,t));s+=d;}
 return H;}
