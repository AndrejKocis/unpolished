// Stránka Servis: strojček Longines 19AS/19ASD, na ktorom sa prehrá oprava najčastejších porúch. Zostavenie: build.sh → public/hero/3d/servis.v8.js
// Vrchné vrstvy sú tie isté ako na úvodnej stránke (kaliber.js), spodné (most barela, barel s pružinou, stredové koleso, doska s vybraniami) sú tu.
// Ich rozloženie je odčítané z fotiek rozobratých kalibrov 19AS. Dielik = 12,65 mm / 293.
import * as THREE from 'three';import {kaliber} from './kaliber.js';import {DEJE,hodnoty,amplituda,us} from './poruchy.js';import {lozisko} from './lozisko.js';import {ulozenie} from './ulozenie.js';import {magnet} from './magnet.js';import {vidlica} from './vidlica.js';
const PI=Math.PI,TAU=PI*2,D=PI/180,R=293,S0=1.24/R,cla=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k;
// bod z fotky mostu barela (stred hodiniek je na 553, 495, mierka 1,83 bodu na dielik, korunka vľavo hore) v súradniciach strojčeka
const F=(...b)=>b.map(([x,y,q])=>{const a=(x-553)/1.83,c=(495-y)/1.83,p=[a*.6494+c*.7604,c*.6494-a*.7604];if(q!==undefined)p.push(q);return p;});
// miesto odložených dielov okolo dosky: [x, y, mierka] v rovine stola; štyri stredné polia patria doske
const MIESTO={rot:[-470,540,.5],poi:[-660,610,1],nm:[-165,520,.66],mk:[170,520,.72],koh:[505,505,.95],km:[520,210,1.15],str:[515,-95,1.1],bb:[485,-475,.68],bar:[140,-510,1],cen:[-130,-510,1.2],rat:[-400,-470,.95],cw:[-560,-560,.95],tr:[-510,200,1.25],st:[-520,-50,1.2],kr:[-520,-255,1.35]};
// z akej vrstvy je ktorý diel; zatienenie škár sa počíta zvlášť pre každý stav rozobratia
const STAVY=[[],['nm'],['nm','koh'],['nm','koh','km'],['nm','koh','km','mk','str'],['nm','koh','km','mk','str','tr','st','kr'],['nm','koh','km','mk','str','tr','st','kr','rat','cw','bb'],['nm','koh','km','mk','str','tr','st','kr','rat','cw','bb','cen','bar'],['koh']];

export async function mount(el,{onReady=()=>{},onError=()=>{},onKrok=()=>{},onKoniec=()=>{},onStav=()=>{},onPriebeh=()=>{}}={}){
let koniec=false,raf=0;const pokoj=matchMedia('(prefers-reduced-motion:reduce)').matches,malo=matchMedia('(max-width:767px)').matches;
const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=THREE.NeutralToneMapping;r.toneMappingExposure=1.05;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.localClippingEnabled=true;el.append(r.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(20,1,.5,80),snimok=()=>new Promise(f=>setTimeout(f,0));
// mäkká lampa nad hodinárskym stolom, rovnaká ako pri strojčeku na úvodnej stránke
const lampa=(()=>{const s=new THREE.Scene(),G=(c,k)=>new THREE.MeshBasicMaterial({color:new THREE.Color(...c).multiplyScalar(k),side:THREE.DoubleSide}),pl=(w,h,x,y,z,c,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),G(c,k));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m);};
 s.add(new THREE.Mesh(new THREE.SphereGeometry(20,32,16),G([.085,.08,.078],1)));pl(6.5,5.5,-3.1,3.6,9,[1,.99,.97],2.5);pl(1.6,9,5.2,.5,8.5,[.95,.97,1],2.2);pl(7,2.2,-.5,-5.2,8.5,[1,.94,.86],.8);pl(5,8,-9,1,2,[1,1,1],2.2);pl(12,4,0,10,0,[1,1,1],2.2);pl(3,8,9,0,1,[1,1,1],1.2);pl(14,4,0,-10,1.5,[1,.97,.92],.9);
 const p=new THREE.PMREMGenerator(r),t=p.fromScene(s,.02,.1,50).texture;p.dispose();return t;})();
scene.environment=lampa;
const sun=new THREE.DirectionalLight(0xfff8f0,1.1);sun.position.set(-5.2,5.6,9.2);sun.castShadow=true;sun.shadow.mapSize.set(malo?2048:4096,malo?2048:4096);Object.assign(sun.shadow.camera,{left:-3.6,right:3.6,top:3.6,bottom:-3.6,near:2,far:22});sun.shadow.bias=-.0004;sun.shadow.normalBias=.008;sun.shadow.radius=4;scene.add(sun);
const S=(c,rough)=>new THREE.MeshPhysicalMaterial({color:new THREE.Color(...c),roughness:rough,metalness:1,side:THREE.DoubleSide});
// stol: rovina stola, otáča sa rukou; strojček na nej leží korunkou doprava
const stol=new THREE.Group(),doma=new THREE.Group();stol.scale.setScalar(S0);doma.rotation.z=-PI/2;stol.add(doma);scene.add(stol);
const K=await kaliber({THREE,r,M:{steel_polished:S([.68,.68,.675],.12),steel_bezel:S([.62,.62,.615],.24)},boxuv:()=>{},svetlo:lampa,mensie:malo,pokoj:false,snimok,rozklad:true});
if(koniec)return;doma.add(K.grp);const{kopa,doska,rot,kamen,koleso,kruh,jama,drot,volna}=K.kit,mat=K.mat,[BX,BY]=K.os,G=()=>new THREE.Group();
Object.assign(mat,{tusova:S([.11,.115,.13],.24),modra:S([.035,.05,.12],.2),pruz:S([.88,.88,.87],.28),prstaraa:S([.52,.46,.38],.40),pinz:S([.62,.63,.64],.3)});for(const m of['tusova','modra','pruz','prstaraa','pinz'])mat[m].envMap=lampa;
// ---------- perličkovanie dosky: krúžky po oblúkoch, každý sa leskne v dvoch protiľahlých výsekoch
{const Z=malo?1024:2048,c=document.createElement('canvas');c.width=c.height=Z;const g=c.getContext('2d');g.fillStyle='#d9d4c9';g.fillRect(0,0,Z,Z);g.setTransform(Z/2/R,0,0,Z/2/R,Z/2,Z/2);let sd=5;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
 const bod=(x,y,q,a)=>{const h=g.createConicGradient(a,x,y);for(let i=0;i<=8;i++)h.addColorStop(i/8,i%4===0?'#f5f1e7':i%4===2?'#a9a294':'#d3cdc0');g.fillStyle=h;g.beginPath();g.arc(x,y,q,0,TAU);g.fill();g.lineWidth=.25;for(let k=2;k<q;k+=1.3){g.strokeStyle=`rgba(${rn()<.5?'255,255,255':'70,62,50'},.13)`;g.beginPath();g.arc(x,y,k,0,TAU);g.stroke();}};
 for(let i=0;i<60;i++){for(let j=-14;j<=14;j++)bod(-240+i*16-200,-(j*17),11,.6+rn()*.1);if(i%12===11)await snimok();}
 for(const q of[284,266,248,232]){const n=Math.round(q*TAU/17);for(let i=0;i<n;i++){const a=i/n*TAU;bod(q*Math.cos(a),q*Math.sin(a),12,a+.5);}}
 // stará doska: nerovnomerné zažltnutie
 for(let i=0;i<70;i++){const x=(rn()-.5)*2*R,y=(rn()-.5)*2*R,q=20+rn()*70,h=g.createRadialGradient(x,y,0,x,y,q);h.addColorStop(0,`rgba(128,104,70,${.03+rn()*.06})`);h.addColorStop(1,'rgba(128,104,70,0)');g.fillStyle=h;g.fillRect(x-q,y-q,2*q,2*q);}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;const d=mat.doska;d.map=t;d.bumpMap=null;d.anisotropy=0;d.roughness=.36;d.needsUpdate=true;}
if(koniec)return;
// ---------- doska: vybranie pre kolesá a zotrvačku, otvor pre barel, rubínové ložiská
const diel={},rubinek=(k,x,y,q,z)=>{rot(k,[[q,z-.8],[q,z],[q*.52,z+.1],[q*.42,z-.5],[q*.3,z-1.6],[.01,z-1.8]],'rubin',x,y,0,36);rot(k,[[q+1.3,z-.9],[q+1.1,z+.25],[q,z+.1]],'satin',x,y,0,36);};
{const k=kopa(),DNO=-8.2,BAR=[...kruh(101,212.5,557.3,97,45),...kruh(15,87.5,322)],
  VYB=[...F([385,500],[340,540],[310,580],[297,630],[295,680],[303,725],[320,760],[350,790],[385,812],[392,840],[420,870],[460,885],[500,888],[560,878],[610,858]),...kruh(101,222,408,BX,BY),...F([640,545],[590,545],[520,545],[440,512])];
 doska(k,kruh(228.4,0,354),DNO,0,'doska',{r:30,b:0,boky:'hrana',diery:[[VYB,6],[BAR,0]]});doska(k,kruh(228.4,0,354),-36,DNO,'doska',{r:30,b:0,boky:'dno',diery:[[BAR,0]]});rot(k,[[228,-36],[.01,-36]],'dno',0,0,0,90);
 // plytšia časť pod tretím a štvrtým kolesom
 doska(k,F([387,503],[342,543],[313,582],[299,680],[323,758],[380,806],[384,665],[412,642],[598,633],[612,556],[540,548],[440,515]),DNO,-4.4,'doska',{r:8,b:.5});
 for(const[x,y,q,z]of[[-68,37,11,-4.2],[-125,0,11.5,-8],[-137,-67,11,-8],[-80.25,-93.98,10,-8]])rubinek(k,x,y,q,z);rot(k,[[24,-8.1],[23.4,-6.6],[.01,-6.6]],'doska',BX,BY,0,56);rubinek(k,97,45,15,-35.6);rubinek(k,0,0,9,-35);
 // závity, otvory pre kolíky a dotiahnuté skrutky, ktoré sú vidno až po zložení mostíkov
 for(const[x,y,q]of[[-201,-28,8],[-120,135,8],[183,-85,8],[-66,178,8],[-178,-75,10],[-150,-48,5],[-92,170,7],[150,-140,7],[88,-185,7],[100,-160,6.5],[165,128,8],[-20,210,6]]){rot(k,[[q+1.4,.15],[q,-.7],[q,-12],[.01,-12]],'tmavy',x,y,0,28);rot(k,[[q+1.5,.05],[q+1.3,.35],[q,-.5]],'hrana',x,y,0,28);}
 k.hotovo(K.zaklad);
 // päty mostov: z boku je vidno, že sedia na doske
 const m=kopa();doska(m,[...kruh(224,202,118),[-112,148],[-150,110],[-172,70],[-192,10],[-190,-30],[-196,-74]],0,18.6,'nikel',{r:6,b:0,diery:[jama(-201,-28,6)]});m.hotovo(K.mosty.mk);
 const n=kopa();for(const[x,y]of[[-66,178],[183,-85],[165,128],[-20,205]])rot(n,[[13,20],[13,13.6],[.01,13.6]],'nikel',x,y,0,32);n.hotovo(K.mosty.nm);}
// ---------- čapy a pastorky: bez nich by kolesá nesedeli v ložiskách
{const P=(g,f)=>{const k=kopa();f(k);k.hotovo(g);},{stred,tretie,stvrte,krokove}=K.kolesa,cap=(k,q,z0,z1)=>rot(k,[[.01,z0-3],[1.3,z0-3],[1.5,z0],[q,z0+.6],[q,z1-.6],[1.5,z1],[1.3,z1+3],[.01,z1+3.2]],'ocel',0,0,0,24);
 P(stred,k=>{koleso(k,'ocel',14.6,12,4,-7,1.6,0);cap(k,6.5,-32,8);rot(k,[[11,5.5],[11,6.2],[5,6.2]],'svetla',0,0,0,32);});
 P(tretie,k=>{koleso(k,'ocel',12.6,10,3.6,1.6,7,0);cap(k,4.5,-4,21);rot(k,[[12,17],[11.4,17.7],[4,17.7]],'svetla',0,0,0,32);});
 P(stvrte,k=>{koleso(k,'tmavy',7.8,8,2.6,10,20,0);cap(k,3.2,-7,22);rot(k,[[13,9.5],[12.4,10.3],[4,10.3]],'svetla',0,0,0,32);});
 P(krokove,k=>{koleso(k,'tmavy',7.4,7,2.6,2,13,0);cap(k,3,-7,20);});}
// ---------- most barela so západkou; cez stred ide drážka pre mostík stredového kolesa
const bb=G(),zap=G();let skrZ;{const k=kopa(),od=p=>p.map(([x,y,q])=>{const d=Math.hypot(x-BX,y-BY);return d<101?[BX+(x-BX)*101/d,BY+(y-BY)*101/d,q??3]:q===undefined?[x,y]:[x,y,q];}),OBL=F([172,350,3],[190,300],[225,250],[290,190],[350,155],[420,125],[490,110],[560,103],[640,108],[700,125],[760,155],[800,183,3],[806,197,3]);
 doska(k,od([...OBL,...F([850,230],[872,262],[905,290,4],[921,325,4],[900,400],[850,460],[790,505],[740,527],[690,522],[640,518],[612,505,3],[612,455,4],[575,425],[520,425],[490,455],[480,492],[400,502],[330,490],[250,440],[200,400])]),5.9,7.2,'nikel',{r:12,b:0,diery:[jama(97,45,16)]});
 doska(k,od([...OBL,...F([742,222,2],[725,190],[680,160],[620,144],[560,152],[515,180],[498,212,2],[490,182],[455,166],[420,182],[405,215],[410,254,2],[371,250],[315,264],[273,306],[254,367],[266,422],[306,466,2],[300,474,2],[250,440],[200,400])]),0,13.4,'nikel',{r:14,b:1.2,diery:[[kruh(9.5,0,354,...F([385,167])[0]),0],[kruh(9.5,0,354,...F([208,335])[0]),0]]});
 doska(k,od(F([850,298,3],[905,290,4],[921,325,4],[900,400],[850,460],[790,505],[745,527],[748,488],[738,462],[700,452],[640,440,3],[700,412],[748,362],[768,322],[800,306])),0,13.4,'nikel',{r:12,b:1.2,diery:[[kruh(10.5,0,354,...F([797,425])[0]),0]]});
 const[j]=F([455,235]);rubinek(k,...j,11,7.6);rot(k,[[24,7.3],[.01,7.3]],'nikel',...j);
 for(const p of F([330,195],[835,362])){rot(k,[[8.6,13],[8.6,19.4],[7.6,20.4],[.01,20.6]],'satin',...p,0,32);}
 for(const[x,y]of F([228,383],[882,320],[770,372],[205,335]))rot(k,[[6.6,13.6],[6,13],[.01,13]],'tmavy',x,y,0,28);
 // pružina západky: drôt z pätky pod naťahovacím kolesom k západke
 const[p0,p1,p2,p3,p4]=F([553,215],[590,205],[680,226],[748,247],[575,240]);rot(k,[[11,7],[11,7.9],[5,7.9],[5,7]],'satin',...p0,0,32);drot(k,[p4,[p0[0]+4,p0[1]-10],p1,p2,p3],7.7,.5);
 k.hotovo(bb);
 const z=kopa(),[zs]=F([797,258]);doska(z,F([742,262,1],[762,234],[797,220],[832,238],[838,262],[852,292,3],[818,306],[775,300],[752,282]),7.4,12.2,'tusova',{r:7,b:.7,boky:'tusova'});z.hotovo(zap);for(const c of zap.children)c.geometry.translate(-zs[0],-zs[1],0);zap.position.set(...zs,0);bb.add(zap);
 {const s=kopa();rot(s,[[15,8],[15,13.4],[14,14.2],[.01,14.4]],'modra',0,0,0,40);s.pridaj(new THREE.BoxGeometry(28,2.8,.8),'tmavy',0,0,14.1,.9);const g=s.hotovo(G());g.position.set(...zs,0);bb.add(g);skrZ=g;}
 volna('bb',...F([385,167])[0],9,14,.4);volna('bb',...F([797,425])[0],10,14,1.3);}
// mostík stredového kolesa s ložiskom, prítlačný pásik a pastorok stredovej sekundovky
const str=G();{const k=kopa();rot(k,[[22.5,8],[22.5,11.8],[21.6,12.6],[13,12.6],[11,10.6]],'zlato',0,0,0,56);rubinek(k,0,0,10.5,11.4);
 doska(k,F([512,446,2],[575,440],[612,458],[650,474],[690,470],[728,460],[766,478],[766,506],[740,526],[692,514],[642,512],[604,524],[582,548],[535,554],[512,542],[512,529,2],[556,530],[584,516],[599,495],[586,474],[556,461],[512,463,2]),9.6,12.8,'satin',{r:10,b:.7,diery:[[kruh(6.5,0,354,...F([722,487])[0]),0]]});
 koleso(k,'ocel',9.6,8,3,13.4,17.6,0);rot(k,[[2.2,8],[2.2,18.4],[.01,18.8]],'ocel',0,0,0,20);
 const[a]=F([770,372]),u=Math.atan2(a[1],a[0]),L=Math.hypot(...a),t=(l,w,q)=>[Math.cos(u)*l-Math.sin(u)*w,Math.sin(u)*l+Math.cos(u)*w,q];doska(k,[t(-8,-5),t(-8,5),t(14,6),t(40,4),t(L-14,5),t(L-2,9),t(L+9,7),t(L+9,-7),t(L-2,-9),t(L-14,-5),t(40,-4),t(14,-6)],18.6,19.7,'med',{r:5,b:.25,boky:'med',diery:[jama(...a,5)]});rot(k,[[7,13],[7,18.6]],'satin',...a,0,28);
 k.hotovo(str);volna('str',...a,8,22,.7);volna('str',...F([722,487])[0],8.5,15.4,2.2);}
// ---------- barel: bubon so zubami, viečko, hriadeľ so štvorhranom a hnacia pružina
const bar=G(),bub=G(),vrch=G(),viecko=G(),hriadel=G(),RW=87.2,RA=20.5;bub.add(viecko,hriadel,vrch);bar.add(bub);bar.position.set(97,45,0);
{const k=kopa();{const o=[];for(let i=0;i<84;i++)for(const[q,a]of[[91.6,-.5],[91.6,-.29],[97.6,-.15],[97.6,.15],[91.6,.29]]){const u=(i+a)/84*TAU;o.push([q*Math.cos(u),q*Math.sin(u)]);}doska(k,o,-5,-.6,'satin',{r:0,b:.3,boky:'satin',diery:[[kruh(88,0,357.5,0,0,120),0]]});}rot(k,[[91.4,-4.8],[91.4,-33.4],[90.6,-34.2],[88.4,-34.2],[88.4,-31.6],[87.9,-31.4],[87.9,-3]],'satin',0,0,0,140);k.hotovo(bub);const t=kopa();rot(t,[[90,-.55],[89,0],[19,0],[18,-.6],[14,-.8],[14,-3.2]],'satin',0,0,0,140);rot(t,[[87.9,-3],[14,-3]],'satin',0,0,0,140);t.hotovo(vrch);
 const v=kopa(),okr=kruh(88.2,8,352,0,0,80);doska(v,[...okr,[81,-9,1],[81,9,1]],-34,-31.8,'satin',{r:0,b:.5,diery:[jama(0,0,12.5)]});rot(v,[[18,-34.1],[17,-34.6],[12.5,-34.6],[12.5,-31.8]],'satin',0,0,0,48);v.hotovo(viecko);
 const h=kopa();rot(h,[[.01,-39],[7.5,-39],[8,-38.4],[8,-35],[12,-34.6],[12,-30.8],[RA-.9,-30.6],[RA-.9,-3.6],[13.4,-3.4],[13.4,3],[9,3.4],[9,5]],'ocel',0,0,0,64);h.pridaj(new THREE.BoxGeometry(13.5,13.5,7.2),'ocel',0,0,8);rot(h,[[4.4,11.75],[.01,11.75]],'tmavy',0,0,0,24);h.pridaj(new THREE.BoxGeometry(2.6,4,7),'ocel',RA-.4,0,-17);h.hotovo(hriadel);}
// pásik pružiny: daný počet bodov po dĺžke, výška 1,30 mm
const pasik=(n,m,sir,hr)=>{const g=new THREE.BufferGeometry(),p=new Float32Array((n+1)*24),q=new Float32Array((n+1)*24),ix=[];for(let i=0;i<n;i++)for(let e=0;e<4;e++){const a=i*8+e*2;ix.push(a,a+1,a+9,a,a+9,a+8);}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.setIndex(ix);const o=new THREE.Mesh(g,mat[m].clone());o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.position.z=-17;bub.add(o);
  return{o,nastav(f){for(let i=0;i<=n;i++){const[r0,a]=f(i/n),c=Math.cos(a),s=Math.sin(a),x1=c*(r0+hr),y1=s*(r0+hr),x0=c*(r0-hr),y0=s*(r0-hr),z=sir/2,b=i*24;p.set([x1,y1,-z,x1,y1,z,x1,y1,z,x0,y0,z,x0,y0,z,x0,y0,-z,x0,y0,-z,x1,y1,-z],b);q.set([c,s,0,c,s,0,0,0,1,0,0,1,-c,-s,0,-c,-s,0,0,0,-1,0,0,-1],b);}g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true;}};};
// Tvar pružiny v bareli. Dĺžka 260 mm = 6020 dielikov sa nemení: čo sa navinie na hriadeľ, to ubudne pri stene. w = 0 povolená … 1 natiahnutá.
// Závity majú pri sebe rozostup PI0 (hrúbka 0,08 mm a mazivo). Vonkajší koniec drží na stene, preto sa pri naťahovaní točí vnútorný, teda hriadeľ.
const DL=6020,PI0=2.25,UH=.9;
const zavity=(w,rw=RW)=>{const a=DL*mix(.03,.965,w),Ri=Math.sqrt(RA*RA+a*PI0/PI),Ro=Math.sqrt(Math.max(1,rw*rw-(DL-a)*PI0/PI)),n1=(Ri-RA)/PI0,n2=(rw-Ro)/PI0,nt=.95,N=n1+nt+n2;
 return{N,Ro,f:u=>{const t=u*N,o=t<n1?RA+t*PI0:t<n1+nt?mix(Ri,Ro,us(0,1,(t-n1)/nt)):Ro+(t-n1-nt)*PI0;return[o,UH-(N-t)*TAU];},von:u=>{const t=u*n2;return[Ro+t*PI0,UH-(n2-t)*TAU,n2];}};};
const ULOM=1.25,ZN=zavity(1),N1=ZN.N;   // pružina praská 1,25 závitu od hriadeľa
let natoc=0;
const NB=malo?900:1700,stara=pasik(NB,'prstaraa',27,.8),kus=pasik(90,'prstaraa',27,.8),nova=pasik(NB,'pruz',27,.8),uzdaS=pasik(80,'prstaraa',24,1.3),uzdaN=pasik(80,'pruz',24,1.3);
// ---------- korunka: hriadeľ vedie pod stredom strieborného kolesa, jeho pastorok (14 zubov) ho zospodu poháňa; zdvih: to isté pri pohľade dovnútra barela
const zdvih=G(),korunka=G(),tocka=G();{const k=kopa();rot(k,[[.01,100],[2.4,101],[2.4,122],[6,123],[6,302],[4.6,304],[4.6,350]],'ocel',0,0,0,28);koleso(k,'ocel',17,14,5,163,183,0);koleso(k,'satin',15,18,2.4,138,160,0);
 {const o=[];for(let i=0;i<28;i++)for(const[q,a]of[[51.4,-.5],[51.4,-.2],[54,-.1],[54,.3],[51.4,.4]]){const u=(i+a)/28*TAU;o.push([q*Math.cos(u),q*Math.sin(u)]);}doska(k,o,352,396,'satin',{r:0,b:.8,boky:'satin'});}rot(k,[[51,396],[50.4,399.5],[46,402.5],[26,405.5],[.01,406.5]],'ocel',0,0,0,96);rot(k,[[14,344],[14,348],[46,349],[50.6,352]],'ocel',0,0,0,72);k.hotovo(tocka);korunka.add(tocka);korunka.rotation.x=-PI/2;korunka.position.set(-7,0,-9);zdvih.add(korunka);}
const zapN=zap.clone(true),skrN=skrZ.clone(true);zdvih.add(zapN,skrN);zdvih.visible=false;K.grp.add(zdvih);
// ---------- diely ako samostatné obaly: každý sa vie zdvihnúť a odložiť na svoje miesto
const obal=(n,...o)=>{const g=G();g.name=n;K.grp.add(g);g.add(...o);diel[n]={g,n,sk:K.skrutky.filter(v=>v.vr===n),V:{value:0}};return g;},kl=K.kolesa;
for(const v of K.skrutky){if(v.vr==='bb')bb.add(v.g);if(v.vr==='str')str.add(v.g);}
obal('poi',K.poistka,K.skrP);obal('rot',K.rotor);obal('nm',K.mosty.nm,K.paka,kl.jemne);obal('koh',K.kohut,K.srdce,K.skr);obal('km',K.mosty.km,K.kotva);obal('mk',K.mosty.mk);obal('str',str);obal('tr',kl.tretie);obal('st',kl.stvrte);obal('kr',kl.krokove);obal('rat',kl.medene);obal('cw',kl.strieb);obal('bb',bb);obal('cen',kl.stred);obal('bar',bar);
diel.poi.sk=[{g:K.skrP}];diel.koh.sk=[{g:K.skr}];diel.zaklad={g:K.zaklad,n:'zaklad',sk:[],V:{value:0}};
diel.koh.von=[-4,-32];diel.poi.von=[46,-40];
// ---------- nástroje: dve pinzety na vlások a olejnička
const sNad=m=>{m.transparent=true;return m;},pinzeta=()=>{const k=kopa();for(const e of[-1,1]){const g=[[0,e*.25],[0,e*.95],[26,e*2.4],[70,e*6],[150,e*9],[150,e*6.6],[70,e*4],[26,e*1.1]];doska(k,g,-1.1,1.1,'pinz',{r:1,b:.15,boky:'pinz'});}const g=G(),t=k.hotovo(G());t.rotation.y=-58*D;g.add(t);g.visible=false;K.srdce.add(g);return g;},pinA=pinzeta(),pinB=pinzeta();
const olej=(()=>{const k=kopa();rot(k,[[.01,0],[1.1,1],[1.6,3],[.9,6],[1.3,40],[3.4,58],[3.4,66]],'pinz',0,0,0,20);rot(k,[[3.4,66],[6.5,68],[6.5,150],[5,154],[.01,155]],'modra',0,0,0,28);const t=k.hotovo(G());t.rotation.set(-.5,.42,0);const g=G();g.add(t);g.visible=false;K.grp.add(g);return g;})();
const KAP=[[-68,37,22.6],[-125,0,23.6],[-137,-67,21.6]],kvapky=KAP.map(([x,y,z])=>{const m=new THREE.Mesh(new THREE.SphereGeometry(5.4,28,14,0,TAU,0,PI/2),new THREE.MeshPhysicalMaterial({color:0xe9b64a,roughness:.02,metalness:0,clearcoat:1,transparent:true,opacity:.72,envMap:lampa,envMapIntensity:1.6}));m.rotation.x=PI/2;m.position.set(x,y,z);m.visible=false;K.mosty.mk.add(m);return m;});
// značky nad vláskom: miesto ohybu a sústredné kružnice na kontrolu
const znacka=(r0,w,c)=>{const m=new THREE.Mesh(new THREE.RingGeometry(r0-w/2,r0+w/2,72),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0,depthTest:false,depthWrite:false,toneMapped:false}));m.renderOrder=12;K.srdce.add(m);return m;},znak=znacka(7,.9,0xe0457f),kruznice=[14.5,22,29.5,37].map(q=>znacka(q,.35,0xd9a441));
// ---------- pokrivený vlások: lineárna pružnica. Pásik je votknutý v objímke aj pri kolíkoch regulácie a v jednom mieste má trvalý zlom o uhol 1;
// z troch podmienok na konci (poloha x, y a smer) vyjde moment a sila, ktoré držia konce na mieste, a z nich posun každého bodu.
const VL=(()=>{const{SN,ZV,TK,QX,QY,pruzina}=K.vlasok;pruzina(0);const e=Math.min(SN,Math.round(TK/(ZV*TAU)*SN)),ok=Math.round(8.35/ZV*SN),X=Float64Array.from(QX),Y=Float64Array.from(QY);
 const beh=(m,fx,fy,d)=>{const U=new Float64Array(SN+1),V=new Float64Array(SN+1);let a=0;for(let i=1;i<=e;i++){const dx=X[i]-X[i-1],dy=Y[i]-Y[i-1],l=Math.hypot(dx,dy);a+=(m+fx*Y[i]-fy*X[i])*l+(i===ok?d:0);U[i]=U[i-1]-a*dy;V[i]=V[i-1]+a*dx;}return{U,V,k:[U[e],V[e],a]};};
 const[A,B,C,Z]=[beh(1,0,0,0),beh(0,1,0,0),beh(0,0,1,0),beh(0,0,0,1)],det=(a,b,c)=>a[0]*(b[1]*c[2]-c[1]*b[2])-b[0]*(a[1]*c[2]-c[1]*a[2])+c[0]*(a[1]*b[2]-b[1]*a[2]),o=Z.k.map(v=>-v),dd=det(A.k,B.k,C.k),W=beh(det(o,B.k,C.k)/dd,det(A.k,o,C.k)/dd,det(A.k,B.k,o)/dd,1);
 let mx=0;for(let i=0;i<=e;i++)mx=Math.max(mx,Math.hypot(W.U[i],W.V[i]));for(let i=0;i<=SN;i++){W.U[i]*=10.5/mx;W.V[i]*=10.5/mx;}return{X:W.U,Y:W.V,ok,d:0};})();
K.nastav({ohyb:VL});
const trhlina=znacka(9,1.1,0xe0457f);bub.add(trhlina);
// prasknutie: n = napätie pred prasknutím (pulzujúca žiara a trhlina naprieč pásikom), t = čas po ňom (záblesk, lúče, tlaková vlna a úlomky)
const snap=new THREE.Mesh(new THREE.PlaneGeometry(160,160),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{n:{value:0},t:{value:0},c:{value:0}},vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u;uniform float n,t,c;float h(float i){return fract(sin(i*91.17)*4375.85);}
 float us(vec2 p,vec2 a,vec2 b,float w){vec2 q=b-a;float k=clamp(dot(p-a,q)/dot(q,q),0.,1.);return smoothstep(w,w*.35,length(p-a-q*k));}
 vec4 Q=vec4(0.);void na(vec3 f,float o){Q=vec4(f*o+Q.rgb*(1.-o),o+Q.a*(1.-o));}
 void main(){float d=length(u),a=atan(u.y,u.x);vec3 R=vec3(.88,.27,.50),W=vec3(1.,.985,.95);
  na(R,n*(.62+.18*sin(c*(8.+12.*n)))*exp(-d*d/(10.+22.*n)));na(vec3(1.,.78,.45),n*n*.9*exp(-d*d/3.5));
  // vlasová trhlina naprieč pásikom (v smere polomeru, os x), rastie spolu s napätím
  float L=4.2*clamp(n*1.4-.4,0.,1.),y=(abs(fract(u.x*.9+.2)-.5)-.25)*1.5+.35*sin(u.x*2.3),w=.30*(1.-.75*abs(u.x)/(L+.01));na(vec3(.05,.02,.03),smoothstep(w+.12,w,abs(u.y-y))*step(abs(u.x),L)*step(t,0.)*step(.01,L));
  if(t>0.&&t<1.){float e=1.-pow(1.-t,3.),b=1.-t;
   float q=32.*e;na(R,smoothstep(.9,.2,abs(d-q*1.45))*b*b*.8);na(W,smoothstep(1.5*b+.3,0.,abs(d-q))*b*b);
   float l=pow(abs(sin(a*5.+.7))*.55+abs(sin(a*8.+2.1))*.45,26.);na(W,l*smoothstep(5.+34.*e,2.+8.*e,d)*smoothstep(26.*e-3.,26.*e+5.,d+7.)*b*b);
   na(W,min(1.,1.35*exp(-d*d/(14.+420.*e))*pow(b,5.)));
   // drobné oceľové úlomky: pri otáčaní sa na okamih zalesknú
   for(int i=0;i<11;i++){float k=float(i),g=6.283*(k+.9*h(k))/11.,r=(9.+34.*h(k+7.))*e,m=(.7+1.5*h(k+3.)),g2=g+(h(k+5.)-.5)*16.*t;vec2 x=vec2(cos(g),sin(g))*r,v=vec2(cos(g2),sin(g2))*m;na(mix(vec3(.20,.18,.17),vec3(.97),pow(abs(sin(g2*1.5+k)),6.)),us(u,x-v,x+v,.42)*smoothstep(1.,.6,t)*smoothstep(0.,.05,t));}}
  gl_FragColor=vec4(Q.rgb/max(Q.a,.001),Q.a);}`}));snap.renderOrder=13;snap.visible=false;bub.add(snap);
// ---------- svetlo v škárach: pre každý stav rozobratia sa z výšky dielov vypočíta, koľko svetla sa kam dostane
const N=STAVY.length,AZ=malo?768:1024,ao=new THREE.WebGLArrayRenderTarget(AZ,AZ,N,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
const U={uAo:{value:ao.texture},uK:{value:new THREE.Vector3(0,0,0)},uRz:{value:1},uFi:{value:0},uInv:{value:new THREE.Matrix4()},uBl:{value:.34},uSp:{value:0},stred:{value:new THREE.Vector3()}};
K.chod(0,0);{const hm=new THREE.WebGLRenderTarget(AZ,AZ,{type:THREE.HalfFloatType}),sc=new THREE.Scene(),ca=new THREE.OrthographicCamera(-R,R,R,-R,1,400);ca.position.z=200;sc.add(K.grp);sc.overrideMaterial=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'varying float h;void main(){vec4 w=modelMatrix*vec4(position,1.);h=w.z;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(h,0.,0.,1.);}'});
 const q=new THREE.Scene(),fm=new THREE.ShaderMaterial({uniforms:{t:{value:hm.texture}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D t;varying vec2 u;void main(){float h0=texture2D(t,u).r,s=0.;for(int i=0;i<28;i++){float a=float(i)*.2244+.05,m=0.;vec2 d=vec2(cos(a),sin(a));for(int j=0;j<17;j++){float l=1.3*pow(1.28,float(j));m=max(m,(texture2D(t,u+d*l/586.).r-h0)/l);}s+=1.-m/sqrt(1.+m*m);}gl_FragColor=vec4(vec3(s/28.),1.);}`}),fq=new THREE.Mesh(new THREE.PlaneGeometry(2,2),fm);fq.frustumCulled=false;q.add(fq);
 r.shadowMap.autoUpdate=false;r.setClearColor(0,1);const ram=K.srdce.children.find(m=>m.isInstancedMesh);ram.visible=false;
 for(let i=0;i<N;i++){for(const n in diel)diel[n].g.visible=!(n==='rot'||n==='poi'||STAVY[i].includes(n));r.setRenderTarget(hm);r.clear();r.render(sc,ca);r.setRenderTarget(ao,i);r.clear();r.render(q,ca);await snimok();if(koniec)return;}
 for(const n in diel)diel[n].g.visible=true;ram.visible=true;r.setRenderTarget(null);r.setClearColor(0,0);r.shadowMap.autoUpdate=true;sc.overrideMaterial.dispose();fm.dispose();hm.dispose();doma.add(K.grp);}
// doplnok materiálu: blízka lampa, škáry, tieň rotora a zaschnutý olej s prachom (uSp), ktorý sedí na dieli a pri čistení mizne
const SUM=`float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){return ns(p)*.5+ns(p*2.1+3.7)*.28+ns(p*4.7+9.1)*.15+ns(p*11.+2.3)*.07;}`;
function osvetli(m,V){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{uV:V});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uInv;varying vec3 vK,vSvet,vD;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 sv=modelMatrix*vec4(transformed,1.);vSvet=sv.xyz;vK=(uInv*sv).xyz;vD=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nprecision highp sampler2DArray;uniform sampler2DArray uAo;uniform vec3 uK,stred;uniform float uFi,uBl,uRz,uV,uSp;varying vec3 vK,vSvet,vD;'+SUM+'float spina=0.;')
   .replace('#include <envmap_physical_pars_fragment>',THREE.ShaderChunk.envmap_physical_pars_fragment.replaceAll('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );','reflectVec = normalize(inverseTransformDirection( reflectVec, viewMatrix )+(vSvet-stred)*uBl);'))
   .replace('#include <map_fragment>','#include <map_fragment>\nif(uSp>.001){float n=fb(vD.xy*.016+vD.z*.01),b=fb(vD.xy*.09+5.);spina=uSp*clamp(.30+.55*smoothstep(.34,.74,n),0.,1.);float zrno=uSp*smoothstep(.66,.80,b)*.55;diffuseColor.rgb*=mix(vec3(1.),vec3(.60,.47,.28),spina);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.045,.02),zrno);spina=max(spina*.8,zrno);}')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.52+.25*fb(vD.xy*.3),spina);')
   .replace('#include <aomap_fragment>',`{vec2 a=vK.xy/586.+.5;float o=mix(texture(uAo,vec3(a,uK.x)).r,texture(uAo,vec3(a,uK.y)).r,uK.z);float sk=o;o=mix(.03,1.,o*o*(1.6-.6*o));
    float y=cos(uFi)*vK.y-sin(uFi)*vK.x;o*=mix(1.,.34,smoothstep(-50.,30.,y)*uRz*step(vK.z,49.));o=mix(o,1.12,uV);vec3 ol=mix(vec3(1.),vec3(.52,.36,.17),uSp*(1.-uV)*smoothstep(.95,.45,sk));reflectedLight.indirectSpecular*=ol;reflectedLight.directSpecular*=ol;reflectedLight.indirectSpecular*=o;reflectedLight.indirectDiffuse*=o;reflectedLight.directSpecular*=o;reflectedLight.directDiffuse*=o;}`);};
 m.customProgramCacheKey=()=>'servis';m.needsUpdate=true;}
const oblec=(g,V,o)=>{const mm=new Map();g.traverse(m=>{if(!m.isMesh)return;if(!mm.has(m.material)){const c=sNad(m.material.clone());osvetli(c,V);mm.set(m.material,c);}m.material=mm.get(m.material);m.renderOrder=o;});return[...mm.values()];},matZ=oblec(zdvih,{value:1},2);
const nadZavesom=new Set(['koh','bar','rat','cw']);for(const n in diel){const d=diel[n],mm=new Map();d.g.traverse(m=>{if(!m.isMesh||!m.material.isMeshPhysicalMaterial||kvapky.includes(m))return;if(!mm.has(m.material)){const c=m.material.clone();osvetli(c,d.V);if(nadZavesom.has(n))sNad(c);mm.set(m.material,c);}m.material=mm.get(m.material);if(nadZavesom.has(n))m.renderOrder=m.isInstancedMesh?3:2;});}
olej.traverse(m=>{if(m.isMesh){m.material=sNad(m.material.clone());m.renderOrder=6;}});
const matV=oblec(vrch,diel.bar.V,2),matR=new Set();diel.rat.g.traverse(m=>{if(m.isMesh)matR.add(m.material);});
const LOZ=lozisko({THREE,K,mat,lampa,oblec}),ULO=ulozenie({THREE,mat,kit:LOZ.kit}),VID=vidlica({THREE,mat,kit:LOZ.kit}),MAG=magnet({THREE,K,stol,srdce:K.srdce,lampa});
// stred každého dielu, aby sa odkladal a zväčšoval okolo neho
K.grp.updateMatrixWorld(true);{const b=new THREE.Box3(),c=new THREE.Vector3(),inv=K.grp.matrixWorld.clone().invert(),bb0=new THREE.Box3();
 for(const n in diel){const d=diel[n];b.makeEmpty();d.g.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||!m.geometry.boundingSphere&&!m.geometry.attributes.position.count)return;let o=m,vid=true;while(o&&o!==d.g){vid&&=o.visible;o=o.parent;}if(!vid||m.material.isMeshBasicMaterial)return;m.geometry.computeBoundingBox();b.union(bb0.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld));});b.applyMatrix4(inv);b.getCenter(c);d.c=c.clone();d.z0=b.min.z;}
 diel.rot.c.set(0,0,55);diel.koh.c.set(BX,BY,12);}
stol.add(LOZ.grp,ULO.grp,VID.grp);
// kde to je: krúžok so svetlým lemom a vlnou, ktorá sa od neho šíri; leží nad strojčekom a nič ho nezakryje
const KRU=[['mr',0,0,55,20],['ml',37,68,34,21],['mo',-124,30,10,38]].map(([v,x,y,z,q])=>{const g=G(),o=(a,b,c)=>{const m=new THREE.Mesh(new THREE.RingGeometry(a,b,96),new THREE.MeshBasicMaterial({color:c,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));m.renderOrder=7;g.add(m);return m;},lem=o(q-.9,q+2.3,0xffffff),ruz=o(q,q+1.4,0xe0457f),vlna=o(q,q+1,0xe0457f);g.position.set(x,y,z);g.visible=false;stol.add(g);
 return{nastav(H,cas){const k=H[v];g.visible=k>.01;if(!g.visible)return;const f=cas*.7%1;lem.scale.setScalar(1+1.4*(1-k));ruz.scale.copy(lem.scale);lem.material.opacity=.85*k;ruz.material.opacity=k;vlna.scale.setScalar(1+.75*f);vlna.material.opacity=.8*k*k*(1-f);}};});
// zmagnetovaný vlások: na dvoch miestach sa susedné závity pritiahnu k sebe a ostanú spojené
const LEP=(()=>{const{SN,ZV,QX,QY,pruzina}=K.vlasok;K.nastav({ohyb:null});pruzina(0);const X=new Float64Array(SN+1),Y=new Float64Array(SN+1),OK=[[.9,{3:1.8,4:0,5:-1.8,8:1.8,9:0,10:-1.8}],[3.7,{5:1.8,6:0,7:-1.8}]];
 for(let i=0;i<=SN;i++){const t=i/SN*ZV*TAU,r=Math.hypot(QX[i],QY[i])||1;let d=0;for(const[u,p]of OK){const m=Math.round((t-u)/TAU),e=(t-u-m*TAU)/.72;d+=(p[m]||0)*Math.exp(-(e**4));}X[i]=QX[i]/r*d;Y[i]=QY[i]/r*d;}K.nastav({ohyb:VL});return{X,Y,d:0};})();
// stopy po drhnutí: oblúky na závaží rotora, ktorými sa obtieral o dekel; drevená tyčinka na skúšku vôle
const ryhy=new THREE.Group(),tycka=new THREE.Group();{const c=new THREE.MeshBasicMaterial({color:0x5c5147,transparent:true,opacity:.5,depthWrite:false}),c2=new THREE.MeshBasicMaterial({color:0xfffaf0,transparent:true,opacity:.75,depthWrite:false});for(let i=0;i<22;i++){const q=i*.618%1,r=262+27*((i*.381)%1),a=PI/2+(q-.5)*2.3,l=.08+.5*((i*.271)%1),w=.35+.5*((i*.73)%1);for(const[m,d]of[[c,0],[c2,w]]){const o=new THREE.Mesh(new THREE.RingGeometry(r+d,r+d+w,64,1,a-l/2,l),m);o.position.z=62.35;o.renderOrder=1;ryhy.add(o);}}K.rotor.add(ryhy);ryhy.visible=false;
 const g=new THREE.CylinderGeometry(9,2.2,70,20);g.translate(0,35,0);const h=new THREE.CylinderGeometry(9,9,560,20);h.translate(0,350,0);for(const e of[g,h]){const o=new THREE.Mesh(e,new THREE.MeshStandardMaterial({color:0xc79a62,roughness:.75}));o.castShadow=true;tycka.add(o);}tycka.visible=false;stol.add(tycka);}
// ---------- stôl a kúpeľ: tieň pod dielmi, záves farby stránky, kvapalina s bublinkami a uvoľnená špina
const pod=new THREE.Mesh(new THREE.PlaneGeometry(2600,2600),new THREE.ShadowMaterial({opacity:.22,depthWrite:false}));pod.position.z=-40;pod.receiveShadow=true;stol.add(pod);
const celo=(m,o)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;q.renderOrder=o;q.visible=false;scene.add(q);return q;},pozadie={value:new THREE.Color()},
 zaves=celo(new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{c:pozadie,o:{value:0}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform vec3 c;uniform float o;void main(){gl_FragColor=vec4(c,o);\n#include <colorspace_fragment>\n}'}),1),
 kupel=celo(new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{t:{value:0},o:{value:0},c:{value:new THREE.Color()},p:{value:1}},vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 u;uniform float t,o,p;uniform vec3 c;void main(){vec2 q=vec2(u.x*p,u.y)*5.;float s=0.;for(int i=0;i<4;i++){float f=float(i);q+=vec2(sin(q.y*1.3+t*(.9+f*.2)+f),cos(q.x*1.2-t*(.8+f*.17)+f*2.));s+=1./(1.+36.*pow(abs(sin(q.x*.8+q.y*.6+f)),1.6));}s=pow(s/4.,1.5);
   float h=o*smoothstep(1.,.72,max(abs(u.x),abs(u.y)));gl_FragColor=vec4(mix(c,vec3(1.),s*.75),h*(.26+s*.5));}`}),8);
const castice=(n,frag,vert)=>{const g=new THREE.BufferGeometry(),p=new Float32Array(n*3),a=new Float32Array(n*4);for(let i=0;i<n;i++){p.set([(Math.random()-.5)*1400,(Math.random()-.5)*1400,20],i*3);a.set([Math.random(),Math.random(),Math.random(),Math.random()],i*4);}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('n',new THREE.BufferAttribute(a,4));
 const o=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{t:{value:0},o:{value:0},m:{value:1}},vertexShader:'attribute vec4 n;uniform float t,o,m;varying float a;varying vec4 N;'+vert,fragmentShader:'varying float a;varying vec4 N;void main(){vec2 q=gl_PointCoord*2.-1.;float d=length(q);if(d>1.)discard;'+frag+'}'}));o.frustumCulled=false;o.visible=false;o.renderOrder=9;stol.add(o);return o;},
 bubliny=castice(malo?170:360,'float k=smoothstep(.72,.95,d)*(1.-smoothstep(.95,1.,d)),b=smoothstep(.34,0.,length(q-vec2(-.35,-.4)));gl_FragColor=vec4(vec3(1.),a*(k*.8+b*.9+.07));','void main(){N=n;float f=fract(t*(.28+.35*n.x)+n.y);vec3 p=position+vec3(sin(t*2.+n.z*40.)*9.,cos(t*1.7+n.w*40.)*9.,f*260.);a=o*smoothstep(0.,.12,f)*smoothstep(1.,.85,f);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=m*(5.+15.*n.w*n.w)*(.35+.65*f);}'),
 spina=castice(malo?260:620,'gl_FragColor=vec4(.24,.15,.06,a*(1.-d*d));','void main(){N=n;float f=fract(t*(.16+.2*n.x)+n.y);vec2 s=vec2(sin(n.z*40.+t*1.4),cos(n.w*40.+t*1.2));vec3 p=position+vec3(s*f*70.,f*150.);a=o*.75*smoothstep(0.,.15,f)*(1.-f);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=m*(2.+5.*n.x*n.x)*(1.+f);}');
// ---------- poloha dielov pre daný okamih deja
const v1=new THREE.Vector3(),v2=new THREE.Vector3(),X=new THREE.Vector3(1,0,0),tq=new THREE.Quaternion(),pol=x=>us(.5,.72,x);
function umiestni(H){
 for(const n in diel){if(n==='zaklad')continue;const d=diel[n],x=H[n],ms=d.sk.length>0,xs=ms?us(0,.42,x):0,xb=ms?cla((x-.38)/.62,0,1):x,g=d.g,[mx,my,mk]=MIESTO[n];
  const e1=us(0,.34,xb),e2=us(.24,.90,xb),e3=us(.66,1,xb),k=mix(1,mk,e2),vn=us(0,.2,xb);
  // ciel v rovine stola sa prevedie do súradníc strojčeka, ktorý leží korunkou doprava
  v1.set(mix(d.c.x,-my,e2)+(d.von?d.von[0]*vn*(1-e2):0),mix(d.c.y,mx,e2)+(d.von?d.von[1]*vn*(1-e2):0),mix(d.c.z+(n==='poi'?us(.2,.5,xb)*120:e1*170),-38+(d.c.z-d.z0)*mk,e3));
  let q=0,zv=k;if(n==='rat'||n==='cw'||n==='bar')v1.z+=300*H.nat;
  if(n==='koh'&&H.det>0){v1.lerp(v2.set(0,0,300),H.det);zv=mix(k,H.zv,H.det);}
  if(n==='bar'){if(H.bdet>0){v1.lerp(v2.set(0,0,330),H.bdet);zv=mix(k,1.8,H.bdet);}q=PI*H.ot;}
  g.scale.setScalar(zv);g.quaternion.setFromAxisAngle(X,q);g.position.copy(v1).sub(v2.copy(d.c).multiplyScalar(zv).applyQuaternion(g.quaternion));d.V.value=Math.max(n==='rot'||n==='poi'?1:us(.08,.4,xb),n==='koh'?H.det:0,n==='bar'?Math.max(H.bdet,H.nat):n==='rat'||n==='cw'?H.nat:0);
  // skrutky sa vytočia, odídu s mostom a na stole zapadnú späť do otvorov
  const zs=34*xs*(1-us(.8,1,xb));for(const s of d.sk){s.g.position.z=zs;s.g.rotation.z=xs*5*TAU;}}
 // barel: viečko, hriadeľ a pružiny
 viecko.position.set(-119*us(.25,1,H.vk),-150*us(.25,1,H.vk),-46*us(0,.5,H.vk)*(1-.3*us(.6,1,H.vk)));viecko.rotation.y=-.35*us(.1,.6,H.vk);viecko.visible=H.vk<1||H.bdet>.5;
 const otv=H.vk>0||H.bdet>0||H.nat>0,zl=H.zlom>.5,st=H.p1<1&&otv,volny=UH-(N1+H.pre)*TAU;for(const o of[stara.o,uzdaS.o])o.visible=st;kus.o.visible=st&&zl;nova.o.visible=uzdaN.o.visible=H.p2>0&&otv;
 hriadel.rotation.z=zl||H.p1>=1?volny:UH-zavity(H.w).N*TAU;bub.rotation.z=-.06*Math.sin(H.kop*3*PI)*(1-H.kop);
 if(otv){if(st){const e=us(.08,1,H.p1),g=us(.2,.95,H.p1),Z=zavity(zl?0:H.w),u0=ULOM/N1;
   // prasknutá pružina sa rozvinie k stene (H.uv), po vybratí zovretie steny zmizne a rozvinie sa celá
   const vol=(o,u)=>mix(o,26+118*u,g);stara.nastav(u=>{if(!zl)return Z.f(u);const[o,a]=Z.von(u),q=us(.93,1,1-u),[o1,a1]=ZN.f(u0+(1-u0)*u);return[vol(mix(o1,o-5*q*(1-g),H.uv),u),mix(a1,a,H.uv)+g*1.3*(1-u)];});uzdaS.nastav(u=>{const a=UH-(1-u)*4.9;return[mix(RW-.2,150-16*(1-u),g),a];});
   if(zl)kus.nastav(u=>[RA+.8+u*PI0*ULOM+us(.6,1,u)*5*H.uv,volny+u*TAU*ULOM]);
   for(const o of[stara.o,uzdaS.o]){o.position.set(120*e*e,110*e*e,-17-95*e);o.material.opacity=1-us(.8,1,H.p1);}kus.o.position.set(-60*e*e,50*e*e,-17-110*e);kus.o.material.opacity=1-us(.8,1,H.p1);}
  if(nova.o.visible){const e=1-us(0,.6,H.p2),w0=us(.58,1,H.p2),Z=zavity(H.w,mix(79,RW,w0));nova.nastav(Z.f);uzdaN.nastav(u=>[mix(79.6,RW-.2,w0)+.4,UH-(1-u)*4.9]);nova.o.rotation.z=uzdaN.o.rotation.z=-H.prek;for(const o of[nova.o,uzdaN.o]){o.position.set(0,0,-17-130*e);o.material.opacity=us(0,.2,H.p2);}
   // hriadeľ sa natočí háčikom k oku novej pružiny
   const c=UH-Z.N*TAU-H.prek,d=c-volny;hriadel.rotation.z=volny+mix(d-Math.round(d/TAU)*TAU,d,us(.35,.36,H.p2))*us(0,.35,H.p2);}}
 // pred závesom je len diel, o ktorý práve ide
 for(const[n,v]of[['koh',H.bdet>0||H.nat>0?0:2],['bar',H.det>0?0:2]])if(diel[n].pred!==v){diel[n].pred=v;diel[n].g.traverse(m=>{if(m.isMesh&&m.renderOrder<4&&m.material.isMeshPhysicalMaterial)m.renderOrder=v;});}
 // pohľad dovnútra barela: kolesá, korunka a barel sú zdvihnuté nad vyblednutý strojček, horná stena barela a naťahovacie koleso sú priehľadné
 const nt=us(0,1,H.nat),pr=nt>0;zdvih.visible=H.kor>.01;zdvih.position.z=300*H.nat;korunka.position.y=230*(1-H.kor);tocka.rotation.z=natoc*36/14;zapN.visible=skrN.visible=pr;zapN.rotation.z=.06*Math.abs(Math.sin(natoc*9));for(const m of matZ)m.opacity=us(0,.6,H.kor);
 for(const m of matV){m.opacity=1-nt;m.depthWrite=!pr;}vrch.visible=nt<.99;vrch.traverse(m=>{if(m.isMesh){m.renderOrder=pr?5:diel.bar.pred;m.castShadow=!pr;}});
 for(const m of matR){m.opacity=1-(.76+.14*H.jas)*nt;m.depthWrite=!pr;}diel.rat.g.traverse(m=>{if(m.isMesh){m.renderOrder=pr?6:0;m.castShadow=!pr;}});diel.cw.g.traverse(m=>{if(m.isMesh)m.renderOrder=pr?2:0;});
 trhlina.visible=H.trh>.01;if(trhlina.visible){const o=RA+ULOM*PI0,a=UH-(N1-ULOM)*TAU;trhlina.position.set(o*Math.cos(a),o*Math.sin(a),2);trhlina.material.opacity=H.trh;trhlina.scale.setScalar(1+1.3*(1-H.trh));}
 snap.visible=pr&&(H.nap>.01||H.pra>0&&H.pra<1);if(snap.visible){const o=RA+ULOM*PI0,a=UH-(N1-ULOM)*TAU,x=snap.material.uniforms;snap.position.set(o*Math.cos(a),o*Math.sin(a),3);snap.rotation.z=a;x.n.value=H.nap;x.t.value=H.pra;x.c.value=cas;}
 zap.rotation.z=.16*H.zap;
 // nástroje pri vlásku
 const i=VL.ok,zx=K.vlasok.QX[i],zy=K.vlasok.QY[i],j=i+Math.round(K.vlasok.SN/K.vlasok.ZV*.14),vz=1-H.pin;pinA.visible=pinB.visible=H.pin>.01;
 if(pinA.visible){const op=Math.min(1,H.pin*1.8);pinA.position.set(zx,zy,21+80*vz);pinA.rotation.z=Math.atan2(zy,zx)+.5+(H.kriv-.5)*.16;pinB.position.set(K.vlasok.QX[j],K.vlasok.QY[j],21+80*vz);pinB.rotation.z=Math.atan2(K.vlasok.QY[j],K.vlasok.QX[j])+.9;for(const p of[pinA,pinB])p.traverse(m=>{if(m.isMesh){m.material.opacity=op;m.renderOrder=9;}});}
 znak.visible=H.znac>.01;znak.position.set(zx,zy,22);znak.material.opacity=H.znac;znak.scale.setScalar(1+1.2*(1-H.znac));kruznice.forEach((m,n)=>{m.visible=H.kon>.01;m.position.z=22.4;m.material.opacity=.9*us(n*.18,n*.18+.46,H.kon);});
 olej.visible=H.olv>.01;if(olej.visible){const a=Math.min(2,Math.floor(H.oli)),b=Math.min(2,a+1),q=us(0,1,H.oli-a);v1.set(...KAP[a]).lerp(v2.set(...KAP[b]),q);v1.z+=34*Math.sin(PI*q)+120*(1-H.olv);olej.position.copy(v1);olej.traverse(m=>{if(m.isMesh)m.material.opacity=Math.min(1,H.olv*1.6);});}
 kvapky.forEach((m,n)=>{const q=us(n-.02,n+.14,H.kv)*(1-.9*us(2.9,4,H.kv));m.visible=q>.02;m.scale.set(.35+.65*q,.35+.65*q,.5*q);});
 // škáry: medzi dvoma susednými stavmi rozobratia
 const vrstvy=['nm','koh','km','mk','tr','bb','bar'].map(n=>pol(H[n]));if(vrstvy[0]<.001&&vrstvy[1]>0)U.uK.value.set(0,8,Math.max(vrstvy[1],H.det));else{const q=vrstvy.reduce((a,b)=>a+b,0),a=Math.min(6,Math.floor(q));U.uK.value.set(a,a+1,q-a);}
 U.uRz.value=1-pol(H.rot);U.uSp.value=H.spi;
 LOZ.poskodenie(H,dej);doma.visible=H.lab<.995&&H.ulo<.995&&H.esc<.995;doma.position.z=460*H.zd;ryhy.visible=dej==='rotor';
 const zo=Math.max(H.det,H.bdet,H.lab,H.ulo,H.esc);zaves.visible=zo>.01||nt>.01;zaves.material.uniforms.o.value=Math.max(us(.1,.9,zo),.86*nt);pod.material.opacity=.22*(1-Math.max(zo,nt));
 const bt=H.bat;kupel.visible=bubliny.visible=bt>.01;spina.visible=bt>.01&&H.odp>.01;kupel.material.uniforms.o.value=bt;kupel.material.uniforms.c.value.setRGB(mix(.80,.62,H.cist),mix(.58,.80,H.cist),mix(.24,.90,H.cist));bubliny.material.uniforms.o.value=bt;spina.material.uniforms.o.value=bt*H.odp;}
// ---------- čas a ovládanie
let dej=null,T=0,ciel=null,hra=false,krokNr=-1,cas=0,pos=performance.now(),ruka=-1e9,uy=0,ux=0,vy=0,vx=0,w=1,h=1,H=hodnoty(null,0),prechod=null;
const dlzka=()=>dej?DEJE[dej].reduce((s,k)=>s+k.d,0):0,zaciatok=i=>DEJE[dej].slice(0,i).reduce((s,k)=>s+k.d,0);
const pt=new Map();el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);el.style.cursor='grabbing';});
el.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;vy+=(e.clientX-p[0])*.006;if(e.pointerType!=='touch')vx+=(e.clientY-p[1])*.006;p[0]=e.clientX;p[1]=e.clientY;ruka=performance.now();});
const pusti=e=>{pt.delete(e.pointerId);if(!pt.size)el.style.cursor='';};el.addEventListener('pointerup',pusti);el.addEventListener('pointercancel',pusti);
el.addEventListener('keydown',e=>{const k={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];if(k){vy+=k[0];vx+=k[1];ruka=performance.now();e.preventDefault();}});
function size(){const a=el.clientWidth,b=el.clientHeight;if(!a||!b)return;w=a;h=b;r.setSize(a,b);cam.aspect=a/b;cam.updateProjectionMatrix();const m=b/900*r.getPixelRatio();bubliny.material.uniforms.m.value=spina.material.uniforms.m.value=m*1.4;kupel.material.uniforms.p.value=a/b;if(!hra&&raf)obraz(performance.now());}
function tema(){pozadie.value.setStyle(getComputedStyle(document.documentElement).getPropertyValue('--white').trim()||'#fff');const tm=pozadie.value.r<.2;pod.material.color.set(0);scene.environmentIntensity=1;r.toneMappingExposure=tm?1.0:1.08;}
const mo=new MutationObserver(tema),mq=matchMedia('(prefers-color-scheme:dark)');mo.observe(document.documentElement,{attributeFilter:['data-theme']});mq.addEventListener('change',tema);
let sig=0,stare=0;
function obraz(n){const dt=Math.min(.05,(n-pos)/1000||0);pos=n;cas+=dt;
 if(dej){if(ciel!==null){const d=ciel-T,k=Math.sign(d)*Math.min(Math.abs(d),dt*Math.max(6,Math.abs(d)*4.5));T+=k;if(Math.abs(ciel-T)<1e-3){T=ciel;ciel=null;}}else if(hra){T+=dt;if(T>=dlzka()){T=dlzka();hra=false;onKoniec();}}
  let i=0,s=0;const t=ciel??T;while(i<DEJE[dej].length-1&&t>=s+DEJE[dej][i].d-1e-6){s+=DEJE[dej][i].d;i++;}if(i!==krokNr)onKrok(krokNr=i);onPriebeh(i,cla((t-s)/DEJE[dej][i].d,0,1));}
 H=hodnoty(dej,T);if(prechod){prechod.t+=dt/.9;const q=us(0,1,prechod.t);for(const k in H)H[k]=mix(prechod.z[k],H[k],q);if(prechod.t>=1)prechod=null;}
 // rozkmit: pri zložených hodinkách ho dáva pružina, zotrvačku v ruke len rozhýbeme
 // naťahovacie koleso sa točí spolu s hriadeľom pružiny, pri pohľade zozadu v smere hodinových ručičiek
 natoc=H.vin-(dej==='pruzina'?((H.p1<1&&H.zlom<.5?zavity(H.w).N:N1)+H.pre)*TAU:0);
 const vHod=H.koh<.05&&H.det<.01,amp=vHod&&H.km<.05&&H.mk<.05&&H.zap<.99?amplituda(H)*(1+H.kol*Math.sin(cas*1.3)*Math.sin(cas*.47)):0;sig=amp;
 const roz=vHod?amp/270:H.sila;K.nastav({sila:roz,stoji:!vHod||amp<8,vin:natoc,tempo:pokoj?0:vHod?1:H.tem,vybrata:!vHod,drz:Math.max(H.drz,H.poi>0&&H.rot<.5?us(0,.15,H.poi):0),mimo:us(.2,.6,H.rot)});
 VL.d=H.kriv;LEP.d=H.lip;K.nastav({ohyb:dej==='magnet'?LEP:VL});K.chod(Date.now()/1000%3600,dt);
 {// rotor s vydretým uložením visí ťažkou stranou nadol; pri skúške sa dá prstom alebo tyčinkou rozkolísať
  const fi=K.rotor.rotation.z,hojd=pokoj?-1:Math.cos(cas*3.4),t=.013*H.vol*(1-H.vo2)*(1+.35*Math.sin(cas*5.1)*H.kyv)+H.vo2*.030*(.15-.85*hojd*.9);K.rotor.rotation.x=-t*Math.cos(fi);K.rotor.rotation.y=-t*Math.sin(fi);
  tycka.visible=H.pal>.01;if(tycka.visible){const n=284*Math.sin(t);tycka.position.set(40,-284,66-n*1+260*(1-H.pal));tycka.rotation.set(1.02,0,-.35);}}if(H.vl){const{stred,tretie,stvrte,krokove}=kl;stred.rotation.z+=H.vl/60;tretie.rotation.z-=H.vl/7.5;stvrte.rotation.z+=H.vl;krokove.rotation.z-=H.vl*10;}   // voľný prevod bez kotvy
 U.uFi.value=K.rotor.rotation.z;umiestni(H);
 K.kohut.position.set(0,0,0);K.servis({kv:H.kvi,be:H.lin,zh:H.zh,na:H.na,stoj:H.stoj,toc:H.beo<.5?1:H.toc,pust:H.beo<.5?1:H.pust});K.skr.position.x=100+K.kohut.position.x;K.skr.position.y=-160+K.kohut.position.y;K.skr.position.z+=K.kohut.position.z;K.skr.visible=K.kohut.visible;
 // pohľad: ruka ho pootočí, po chvíli pokoja sa vráti
 const e=1-Math.exp(-dt*18);uy+=vy*e;ux+=vx*e;vy-=vy*e;vx-=vx*e;if(n-ruka>2600&&!pt.size){const z=1-Math.exp(-dt*1.6);uy-=uy*z;ux-=ux*z;}uy=cla(uy,-1.15,1.15);ux=cla(ux,-.9,.9);
 const zo=Math.max(H.det,H.bdet,H.nat,H.lab,H.ulo,H.esc),sw=pokoj?0:1-.6*zo;stol.rotation.set((-20+H.sk)*D+ux+.02*sw*Math.sin(cas*.5),uy+.035*sw*Math.sin(cas*.37),0);
 if(H.kyv>.01&&!pokoj)stol.rotation.z=.42*H.kyv*Math.sin(cas*1.7)*(.75+.25*Math.sin(cas*.9));
 if(H.nar>.001&&!pokoj)stol.rotation.z+=.05*H.nar*Math.sin(cas*41);
 if(H.bat>.01&&!pokoj)stol.rotation.z=.10*H.bat*Math.sin(cas*1.9)+.006*H.bat*Math.sin(cas*41);
 const as=w/h,sir=H.s*(as<1?1:1),vys=sir*S0/Math.min(1,as);cam.position.set(0,0,vys/(2*Math.tan(10*D)));v1.set(H.cx,H.cy,0).multiplyScalar(S0).applyEuler(stol.rotation);stol.position.set(-v1.x,-v1.y,0);cam.updateMatrixWorld();
 stol.updateMatrixWorld(true);LOZ.nastav(H,dej,pokoj?1.3:cas,pokoj?0:dt);ULO.nastav(H,dej,pokoj?1.3:cas,pokoj?0:dt);VID.nastav(H,pokoj?.37:cas);MAG.nastav(H,pokoj?.3:cas);for(const q of KRU)q.nastav(H,pokoj?0:cas);K.grp.getWorldPosition(U.stred.value);U.uInv.value.copy(K.grp.matrixWorld).invert();U.uBl.value=.34*Math.min(1,760/H.s);if(zo>.5)U.stred.value.z=.9;
 for(const o of[kupel,bubliny,spina])o.material.uniforms.t.value=cas;
 onStav({amp:sig>=8?sig:0,signal:sig>=60,rate:H.rate,be:H.be,res:H.h*(1-H.zlom),sum:H.sum});r.render(scene,cam);}
const frame=n=>{raf=requestAnimationFrame(frame);obraz(n);};
tema();size();umiestni(H);await r.compileAsync(scene,cam);if(koniec)return;
const ro=new ResizeObserver(size);ro.observe(el);
const io=new IntersectionObserver(([e])=>{cancelAnimationFrame(raf);raf=0;if(e.isIntersecting&&!koniec){pos=performance.now();raf=requestAnimationFrame(frame);}},{rootMargin:'80px'});io.observe(el);
obraz(performance.now());onReady();
return{
 // spustí dej od začiatku; z rozrobeného stavu sa diely najprv plynulo presunú
 hraj(n,i=0){prechod={z:H,t:0};if(n!==dej)dej=n;T=pokoj?zaciatok(i)+DEJE[n][i].d-.01:zaciatok(i);ciel=null;krokNr=-1;hra=!pokoj;},
 krok(i){if(!dej)return;if(pokoj){T=zaciatok(i)+DEJE[dej][i].d-.01;return;}ciel=zaciatok(i)+.01;prechod=null;hra=true;},
 pauza(p){hra=!p&&!pokoj&&!!dej;if(p)ciel=null;},kal:()=>({K,diel,stol,cam,scene,get H(){return H;},nastavT(n,t){dej=n;T=t;hra=false;ciel=prechod=null;obraz(performance.now());}}),snimka:()=>{r.render(scene,cam);return r.domElement.toDataURL('image/png');},
 destroy(){koniec=true;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();mo.disconnect();mq.removeEventListener('change',tema);scene.traverse(m=>{if(m.geometry){m.geometry.dispose();for(const q of[].concat(m.material)){for(const v of Object.values(q))if(v?.isTexture)v.dispose();q.dispose();}}});ao.dispose();r.dispose();r.forceContextLoss();r.domElement.remove();}};
}
