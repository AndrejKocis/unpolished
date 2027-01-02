// Strojček Longines 19ASD pod skrutkovacím deklom: rozloženie mostíkov, kolies, kameňov a rotora podľa fotiek otvorených kalibrov 19AS.
// Sťahuje sa až po zobrazení hodiniek. Miery sú v dielikoch: základná doska má polomer 293 (skutočných 12,65 mm), pohľad je zozadu, korunka hore,
// z rastie smerom k deklu. rozklad=true (stránka Servis, servis.js): mostíky sú samostatné diely, aby sa dal strojček celý rozobrať, a tieňovanie si robí volajúci.
// Číslo strojčeka tu zámerne nie je, lebo ho bez fotky vlastného kusu nepoznáme.
const R=293,PI=Math.PI,TAU=PI*2;
// jednočiarové písmo pre rytie: [šírka, cesta]; výška písmena je 1
const PISMO={L:[.5,'M0 0V1H.5'],O:[.9,'M0 .5A.45 .5 0 1 0 .9 .5A.45 .5 0 1 0 0 .5'],N:[.72,'M0 1V0L.72 1V0'],G:[.9,'M.81 .2A.45 .5 0 1 0 .9 .55H.54'],I:[.02,'M0 0V1'],E:[.5,'M.5 0H0V1H.5M0 .48H.44'],
 S:[.55,'M.5 .17C.42 -.05 .02 -.07 .02 .25C.02 .53 .54 .44 .54 .74C.54 1.07 .07 1.07 0 .8'],A:[.8,'M0 1L.4 0L.8 1M.14 .66H.66'],U:[.66,'M0 0V.65A.33 .35 0 0 0 .66 .65V0'],T:[.6,'M0 0H.6M.3 0V1'],M:[.9,'M0 1L.1 0L.45 .78L.8 0L.9 1'],
 C:[.78,'M.77 .17A.45 .5 0 1 0 .77 .83'],J:[.35,'M.35 0V.75A.175 .25 0 0 1 0 .75'],W:[1,'M0 0L.25 1L.5 .1L.75 1L1 0'],D:[.65,'M0 0V1H.2A.45 .5 0 0 0 .2 0Z'],1:[.2,'M0 .2L.2 0V1'],9:[.5,'M.5 .3A.25 .29 0 1 0 0 .3A.25 .29 0 1 0 .5 .3C.5 .7 .35 .95 .1 1'],' ':[.35,'']};
// tvar hrany rotora: o koľko presahuje za stred v danej vzdialenosti od osi
const HRANA=[[0,28],[20,25.5],[39,18],[65,2],[95,-9],[127,-15],[170,-20],[211,-20.5],[245,-13],[293,-3]];

export async function kaliber({THREE,r,M,boxuv,svetlo,mensie=false,pokoj=false,snimok,rozklad=false}){
 const grp=new THREE.Group(),Z=mensie?1024:2048,V2=(x,y)=>new THREE.Vector2(x,y);let sd=11;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
 // ---------- textúry: farba a výška rytín; súradnice sú priamo dieliky strojčeka
 const platno=bg=>{const c=document.createElement('canvas');c.width=c.height=Z;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,Z,Z);g.setTransform(Z/2/R,0,0,Z/2/R,Z/2,Z/2);g.lineCap=g.lineJoin='round';return g;},
  tex=(g,srgb)=>{const t=new THREE.CanvasTexture(g.canvas);t.anisotropy=16;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;},
  // rytina: pozlátená drážka s tmavšou hranou; v mape výšky je vyhĺbená
  ryt=(C,B,f,w)=>{for(const[g,c,k]of[[C,'#3a2610',1.5],[C,'#b27d33',1.05],[B,'#3a3a3a',1.3],[B,'#000',.8]]){g.save();g.strokeStyle=c;f(g,w*k);g.restore();}},
  znak=(g,z,h,w)=>{g.scale(h,h);g.lineWidth=w/h;g.stroke(new Path2D(PISMO[z][1]));},
  // rovný text od bodu (x,y), sklon a v stupňoch, písaný na dĺžku L
  rovno=(C,B,t,x,y,a,h,L,w)=>ryt(C,B,(g,w)=>{const s=[...t].reduce((q,z)=>q+PISMO[z][0]*h,0),m=(L-s)/(t.length-1);let p=0;g.translate(x,-y);g.rotate(-a*PI/180);for(const z of t){g.save();g.translate(p,-h);znak(g,z,h,w);g.restore();p+=PISMO[z][0]*h+m;}},w),
  obluk=(C,B,t,r,span,h,w)=>ryt(C,B,(g,w)=>{const s=[...t].reduce((q,z)=>q+PISMO[z][0]*h,0),m=(span*(r+h/2)-s)/(t.length-1);let p=-span*(r+h/2)/2;for(const z of t){const b=PISMO[z][0]*h;g.save();g.rotate((p+b/2)/(r+h/2));g.translate(-b/2,-r-h);znak(g,z,h,w);g.restore();p+=b+m;}},w),
  ryhy=(C,B,n)=>{for(let i=0;i<n;i++){const x=(rn()-.5)*2*R,y=(rn()-.5)*2*R,a=rn()*TAU,l=10+rn()**3*120,w=.18+rn()*.3;for(const[g,c]of[[C,`rgba(${rn()<.5?'255,255,255':'60,56,50'},${.1+rn()*.25})`],[B,`rgba(0,0,0,${.15+rn()*.3})`]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a+.15)*l*.5,y+Math.sin(a+.15)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}}},
  // jemné nerovnomerné stmavnutie starého niklu, olejové stopy
  patina=(g,n)=>{for(let i=0;i<n;i++){const x=(rn()-.5)*2*R,y=(rn()-.5)*2*R,q=20+rn()*80,h=g.createRadialGradient(x,y,0,x,y,q);h.addColorStop(0,`rgba(${rn()<.7?'128,104,70':'96,100,96'},${.03+rn()*.06})`);h.addColorStop(1,'rgba(120,100,70,0)');g.fillStyle=h;g.fillRect(x-q,y-q,2*q,2*q);}};
 // pevné mostíky: jemne pozdĺžne brúsený nikel s pozlátenými nápismi a značkami regulácie
 const C=platno('#f0ede6'),B=platno('#fff');patina(C,60);
 for(let i=0;i<(mensie?5000:11000);i++){if(i%600===599)await snimok();const x=(rn()-.5)*2*R,y=(rn()-.5)*2*R,l=12+rn()*60,a=.10+(rn()-.5)*.04;for(const[g,c]of[[C,rn()<.5?'rgba(255,255,255,.10)':'rgba(70,66,60,.09)'],[B,'rgba(0,0,0,.14)']]){g.strokeStyle=c;g.lineWidth=.35;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y-Math.sin(a)*l);g.stroke();}}
 // okolie dosky je matné, pieskované
 for(const[g,c]of[[C,'#e2dfd6'],[B,'#fff']]){g.strokeStyle=c;g.lineWidth=64;g.beginPath();g.arc(0,0,262,0,TAU);g.stroke();}
 for(let i=0;i<(mensie?14000:34000);i++){if(i%2500===2499)await snimok();const a=rn()*TAU,r=231+rn()*62;for(const[g,c]of[[C,rn()<.5?'rgba(255,255,255,.12)':'rgba(70,64,54,.14)'],[B,'rgba(0,0,0,.22)']]){g.fillStyle=c;g.fillRect(Math.cos(a)*r,Math.sin(a)*r,.9,.9);}}
 ryhy(C,B,70);
 rovno(C,B,'LONGINES',-187,9,73,16,106,2);rovno(C,B,'19 JEWELS SWISS',-166,-10,73,10.5,124,1.5);rovno(C,B,'19 ASD',-117,45,70,11.5,47,1.5);
 // značky regulácie na kohútiku a razba kalibru na okraji dosky (bez pozlátenia)
 ryt(C,B,(g,w)=>{g.lineWidth=w;g.beginPath();for(const[a,b,c,d]of[[50,-111,45,-124],[62,-120,84,-117],[70,-134,82,-135],[60,-160,71,-168],[45,-167,62,-181],[26,-158.6,38.6,-161.4],[31,-166.3,33.7,-153.7]]){g.moveTo(a,-b);g.lineTo(c,-d);}g.stroke();},2.9);
 {const t='19 ASD',h=14;for(const[g,c,w]of[[C,'rgba(70,66,58,.55)',2],[C,'rgba(255,255,255,.5)',.7],[B,'#555',2]]){let p=0;g.save();g.strokeStyle=c;g.translate(44,272);g.rotate(-16*PI/180);for(const z of t){g.save();g.translate(p,-h);znak(g,z,h,w);g.restore();p+=PISMO[z][0]*h+3;}g.restore();}}
 await snimok();
 // rotor: kruhovo brúsený stred a závažie, rytý nápis
 const rC=platno('#f1eee8'),rB=platno('#fff');patina(rC,50);
 for(let i=0;i<(mensie?3500:8000);i++){if(i%600===599)await snimok();const r=rn()**.6*R,a=rn()*TAU,d=.05+rn()*.35;for(const[g,c]of[[rC,rn()<.5?'rgba(255,255,255,.07)':'rgba(74,70,62,.06)'],[rB,'rgba(0,0,0,.05)']]){g.strokeStyle=c;g.lineWidth=.35;g.beginPath();g.arc(0,0,r,a,a+d);g.stroke();}}
 ryhy(rC,rB,120);obluk(rC,rB,'LONGINES',136,2.34,33,2.9);obluk(rC,rB,'AUTOMATIC',87,2.30,18.5,2.1);
 await snimok();
 // ---------- materiály
 // smer brúsenia rotora: dotyčnica ku kruhu, takže sa odlesk rozbieha do lúčov ako na skutočnom kove
 const smer=(()=>{const n=512,d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=Math.atan2(y-n/2+.5,x-n/2+.5)+PI/2,i=(y*n+x)*4;d[i]=127.5+127.5*Math.cos(a);d[i+1]=127.5+127.5*Math.sin(a);d[i+2]=255;d[i+3]=255;}const t=new THREE.DataTexture(d,n,n);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t;})();
 const ocel=M.steel_polished.clone();ocel.vertexColors=false;ocel.bumpScale*=.35;ocel.roughness=.16;ocel.envMap=svetlo;
 const K=(color,roughness,o={})=>new THREE.MeshPhysicalMaterial({color:new THREE.Color(...color),roughness,metalness:1,side:THREE.DoubleSide,envMap:svetlo,...o}),
  mat={nikel:K([.84,.845,.84],.34,{map:tex(C,true),bumpMap:tex(B),bumpScale:.8,anisotropy:.45,anisotropyRotation:.1}),rotor:K([.86,.865,.86],.30,{map:tex(rC,true),bumpMap:tex(rB),bumpScale:1.2,anisotropy:.85,anisotropyMap:smer}),
   hrana:K([.74,.73,.71],.14),pas:K([.80,.79,.77],.07),ocel,tmavy:K([.06,.055,.05],.5),dno:K([.42,.40,.37],.45),
   mosadz:K([.88,.63,.29],.3),svetla:K([.86,.69,.37],.28),zlato:K([.93,.68,.34],.2),med:K([.60,.36,.27],.34),
   rubin:K([.25,.008,.13],.05,{metalness:0,clearcoat:1,clearcoatRoughness:.02,emissive:0x3a0424,emissiveIntensity:.5}),vlas:K([.66,.71,.80],.13,{envMapIntensity:1.5}),satin:K([.70,.71,.71],.33),plech:K([.86,.87,.88],.5),
   kryci:K([.80,.36,.50],.04,{metalness:0,clearcoat:1,clearcoatRoughness:.02,transparent:true,opacity:.42,depthWrite:false})};
 // ---------- geometria: diely s rovnakým materiálom sa spoja do jedného telesa
 const kopa=()=>{const d=new Map();return{pridaj(g,m,x=0,y=0,z=0,a=0){if(a)g.rotateZ(a);g.translate(x,y,z);if(g.index)g=g.toNonIndexed();if(!d.has(m))d.set(m,[]);d.get(m).push(g);},
   hotovo(kam){for(const[m,L]of d){const g=new THREE.BufferGeometry();for(const[k,n]of[['position',3],['normal',3]]){const a=new Float32Array(L.reduce((s,q)=>s+q.attributes[k].array.length,0));let o=0;for(const q of L){a.set(q.attributes[k].array,o);o+=q.attributes[k].array.length;}g.setAttribute(k,new THREE.BufferAttribute(a,n));}
     const p=g.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[i*2]=(p.getX(i)/R+1)/2;u[i*2+1]=(p.getY(i)/R+1)/2;}g.setAttribute('uv',new THREE.BufferAttribute(u,2));
     const q=new THREE.Mesh(g,mat[m]);q.castShadow=q.receiveShadow=true;kam.add(q);}return kam;}};},
  kruh=(r,a0=0,a1=360,x=0,y=0,n=Math.max(2,Math.ceil(Math.abs(a1-a0)/6)))=>[...Array(n+1)].map((_,i)=>{const a=(a0+(a1-a0)*i/n)*PI/180;return[x+r*Math.cos(a),y+r*Math.sin(a)];}),
  // mnohouholník so zaoblenými rohmi; tretie číslo bodu určuje vlastný polomer, pri veľkom r vznikne plynulá krivka
  cesta=(p,r,S=THREE.Shape)=>{const s=new S(),n=p.length,b=(i,j)=>{const a=p[i],c=p[j],d=Math.hypot(c[0]-a[0],c[1]-a[1]),k=Math.min(.5,(a[2]??r)/d);return[a[0]+(c[0]-a[0])*k,a[1]+(c[1]-a[1])*k];};for(let i=0;i<n;i++){const u=b(i,(i+n-1)%n),v=b(i,(i+1)%n);if(!i)s.moveTo(...u);else if(Math.hypot(s.currentPoint.x-u[0],s.currentPoint.y-u[1])>.01)s.lineTo(...u);s.quadraticCurveTo(p[i][0],p[i][1],...v);}s.closePath();return s;},
  // doska s leštenou skosenou hranou: horná plocha má jeden materiál, boky druhý
  doska=(k,p,z0,z1,m='nikel',{r=8,diery=[],b=2,boky='hrana'}={})=>{const s=cesta(p,r);for(const[d,q=8]of diery)s.holes.push(cesta(d,q,THREE.Path));const g=new THREE.ExtrudeGeometry(s,{depth:z1-z0-b,bevelEnabled:b>0,bevelSize:b,bevelOffset:-b,bevelThickness:b,bevelSegments:2,curveSegments:6});g.translate(0,0,z0);const P=g.attributes.position,N=g.attributes.normal,t={};
   for(const a of g.groups){const e=new THREE.BufferGeometry();for(const n of['position','normal'])e.setAttribute(n,new THREE.BufferAttribute(g.attributes[n].array.slice(a.start*3,(a.start+a.count)*3),3));k.pridaj(e,a.materialIndex?boky:m);}},
  rot=(k,p,m,x,y,z=0,n=40)=>{const g=new THREE.LatheGeometry(p.map(e=>V2(...e)),n);g.rotateX(PI/2);k.pridaj(g,m,x,y,z);},   // rotačný diel, profil [polomer, výška]
  jama=(x,y,r)=>[kruh(r,0,354,x,y),0],   // kruhový otvor v doske
  skrutka=(k,x,y,r,z,a=rn()*PI,m='ocel')=>{rot(k,[[r+1.9,z],[r+1.9,z-8],[.01,z-8]],'tmavy',x,y);rot(k,[[r,z-8],[r,z-1.1],[r-.4,z-.4],[r-1.1,z]],m,x,y);rot(k,[[r-1.1,z],[r*.5,z+.06],[.01,z+.08]],m,x,y);k.pridaj(new THREE.BoxGeometry(r*1.96,r*.2,.8),'tmavy',x,y,z-.1,a);},
  cap=(k,x,y,r,z,m='ocel')=>rot(k,[[r,z-10],[r,z-1.2],[r-1.2,z],[.01,z+.3]],m,x,y),
  // kameň v objímke: plochý leštený lem, strmý kužeľ a hlboko zapustený rubín s olejovou jamkou a čapom
  kamen=(k,x,y,r,z,objimka='zlato',h=6,cp=.2)=>{const q=r-5.2;rot(k,[[r,z-1],[r,z+.2],[r-.5,z+.5],[r-1.9,z+.5],[r-2.6,z],[q+.6,z-h+.5],[q,z-h]],objimka,x,y,0,56);rot(k,[[q,z-h],[q*.66,z-h+.3],[q*.58,z-h-.2],[q*.34,z-h-1.9],[.01,z-h-2]],'rubin',x,y,0,48);rot(k,[[q*cp*1.25,z-h-2],[q*cp*1.25,z-h-.2],[q*cp,z-h+.3],[.01,z-h+.4]],'ocel',x,y,0,20);},
  // pružina z okrúhleho drôtu cez dané body
  drot=(k,b,z,w=1,m='ocel')=>k.pridaj(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(b.map(p=>new THREE.Vector3(...p,p[2]??z))),b.length*10,w,7),m),
  // mosadzný excenter: kotúč s jedným zárezom a oceľovým čapom
  excenter=(k,x,y,r,z,a)=>{rot(k,[[r,z-8],[r,z-.9],[r-.8,z],[5.4,z]],'svetla',x,y);rot(k,[[5.4,z-.4],[4.8,z-.4]],'tmavy',x,y);rot(k,[[4.8,z-2],[4.8,z+.7],[4,z+1.3],[.01,z+1.5]],'ocel',x,y,0,24);k.pridaj(new THREE.BoxGeometry(r-5,2,.8),'tmavy',x+(r+5)/2*Math.cos(a),y+(r+5)/2*Math.sin(a),z-.2,a);},
  koleso=(k,m,r,zuby,vys,z0,z1,ramena,naboj=7)=>{const p=[];for(let i=0;i<zuby;i++)for(const[q,d]of[[0,0],[.22,0],[.36,1],[.64,1],[.78,0]]){const a=(i+q)/zuby*TAU,e=r-vys+vys*d;p.push(V2(e*Math.cos(a),e*Math.sin(a)));}const s=new THREE.Shape(p),ri=r-vys-5;
   if(ramena)for(let i=0;i<ramena;i++){const h=new THREE.Path(),a0=(i+.0)/ramena*TAU,a1=(i+1)/ramena*TAU,w=2.4;h.absarc(0,0,ri,a0+w/ri,a1-w/ri,false);h.absarc(0,0,naboj,a1-w/naboj,a0+w/naboj,true);h.closePath();s.holes.push(h);}
   const g=new THREE.ExtrudeGeometry(s,{depth:z1-z0,bevelEnabled:false,curveSegments:10});k.pridaj(g,m,0,0,z0);},
  otoc=(k,x,y)=>{const g=k.hotovo(new THREE.Group());g.position.set(x,y,0);grp.add(g);return g;};
 // ---------- pevné diely
 const SLOT=-35;   // smer štrbiny objímky
 const P=kopa(),BX=-15,BY=-125,KOL=[-53.2,14,55];   // KOL: stred medzi kolíkmi regulácie od osi zotrvačky a jeho vzdialenosť
 // pri rozklade: MK most kolies, NM most samonaťahu, KM mostík kotvy; ich skrutky sa dajú vytočiť (VS)
 const MK=rozklad?kopa():P,NM=rozklad?kopa():P,KM=rozklad?kopa():P,DM=rozklad?'doska':'nikel',VS=[];if(rozklad)mat.doska=mat.nikel.clone();
 const volna=(vr,x,y,r,z,a,d=26)=>{const k=kopa();rot(k,[[.01,z-d],[r*.42,z-d+1],[r*.42,z-5],[r,z-5],[r,z-1.1],[r-.4,z-.4],[r-1.1,z],[.01,z+.08]],'ocel',0,0);k.pridaj(new THREE.BoxGeometry(r*1.96,r*.2,.8),'tmavy',0,0,z-.1,a);const g=k.hotovo(new THREE.Group());g.position.set(x,y,0);VS.push({vr,g,x,y});},
  skr2=(k,vr,x,y,r,z,a=rn()*PI)=>{if(!rozklad)return skrutka(k,x,y,r,z,a);rot(k,[[r+1.9,z],[r+1.9,z-7],[r*.5,z-7],[r*.5,z-11.5],[.01,z-11.5]],'tmavy',x,y);volna(vr,x,y,r,z,a);};
 rot(P,[[228,-9],[228,-1],[230,0],[290,0],[293,-3],[293,-26]],DM,0,0,0,180);if(!rozklad)rot(P,[[228.5,-8],[.01,-8]],'dno',0,0,0,90);
 // upínacie miesta strojčeka na okraji dosky a hriadeľ korunky
 for(const s of[-1,1]){doska(P,[[s*231,-19],[s*291,-19],[s*291,19],[s*231,19]],-.6,.3,'tmavy',{r:16,b:0,boky:'tmavy'});doska(P,[[s*233,-16.5],[s*291,-16.5],[s*291,16.5],[s*233,16.5]],0,2.2,DM,{r:15,b:.8,diery:[jama(s*258,0,14.8)]});skrutka(P,s*258,0,13,2.4);}
 rot(P,[[9,-14],[9,0]],'tmavy',0,0);
 // most kolies vľavo
 doska(MK,[...kruh(226,204,115),[-97,165],[-94,135],[-84,106],[-66,80],[-46,60],[-36,44],[-36,33],[-50,13],[-78,-8],[-95,-26],[-103,-50],[-110,-78],[-130,-92],[-165,-98]],rozklad?18.5:8,30,'nikel',{r:60,diery:[jama(-68,37,19.5),jama(-125,0,18.5),jama(-137,-67,16.5),jama(-201,-28,15.8),jama(-120,135,15.8)]});
 kamen(MK,-68,37,20,30,'zlato',8);kamen(MK,-125,0,19,30,'zlato',7);kamen(MK,-137,-67,17,30,'zlato',9);skr2(MK,'mk',-201,-28,14,30.2,1.45);skr2(MK,'mk',-120,135,14,30.2,.62);
 await snimok();
 // most samonaťahu, spodná časť: okno pre páku a kosák, v ktorom vidno jemne ozubené koleso
 const OKNO=[[-6,64,2],[-22,90],[-30,125],[-24,146],[-4,152],[26,146],[33,116,2],[40,106],[50,98],[64,90,2],[74,99],[85,108],[97,111],[110,107],[123,96],[135,76],[139,52],[134,34],[121,12],[104,-6],[85,-17],[70,-24,2],[52,-10],[50,20],[40,36],[20,56]];
 if(!rozklad)doska(P,[...kruh(226,112.5,-27),[155,-117],[120,-115],[90,-109],...kruh(99,10,98,BX,BY),[-30,0],[-28,40],[-43,66],[-63,84],[-81,108],[-91,136],[-94,165],[-91,195]],6,17.5,'nikel',{b:0,diery:[[OKNO,60],[[...kruh(55.5,95,-22,91,141),[118,118],[100,150],[72,172]],2],jama(-66,178,14.8),jama(-55,203,13.5),jama(-62,125,7),jama(183,-85,14.8)]});
 doska(NM,[...kruh(226,112.5,-27),[155,-117],[120,-115],[90,-109],[60,-96],[22,-76],[6,-58],[-22,-40],[-30,0],[-28,40],[-43,66],[-63,84],[-81,108],[-91,136],[-94,165],[-91,195]],rozklad?20:17.5,30,'nikel',{diery:[[OKNO,60],[[...kruh(55.5,95,-22,91,141),[118,118],[100,150],[72,172]],2],jama(-66,178,14.8),jama(-55,203,13.5),jama(-62,125,7),jama(183,-85,14.8)]});
 // horná časť mostíka: jeden kus s okrúhlou jamkou okolo osi rotora, drážkou ložiska a jazykom nad kameňom
 doska(NM,[[14,193,2],[50,190],[85,180],[112,161],[128,138],[142,100],[157,65],[157,28],[154,8,2],[166,-5,2],[190,-5,2],[187,-32],[179,-60,2],[150,-53,2],[134,-57],[122,-72],[126,-92],[140,-101],[160,-106,2],[152,-115,2],[120,-113],[90,-107],[60,-94],[22,-74],...kruh(61,-75,-225),[-50,62],[-64,80],[-70,97,2],[-24,99,2],[-24,86],[-9,62,2],[2,53,2],...kruh(46,88,297),[75.5,-93.2,2],...kruh(22.5,-133.7,46.3,91,-77),[68,-24,2],[85,-15],[105,-4],[121,14],[133,36],[137,52],[133,75],[122,95],[110,106],[97,110],[85,107],[74,98],[64,87,2],[48,96],[36,106],[33,116],[31,142,2],[16,158],[14,168,2]],30.3,42,'nikel',{r:60,b:1.6,diery:[jama(91,141,18)]});
 kamen(NM,91,141,18.5,42,'hrana',5,.42);
 await snimok();
 // dno jamky s tromi nitmi, puzdro osi a prúžok ložiska priskrutkovaný v drážke
 rot(NM,[[49,25],[49,30.1],[16.5,30.1]],'nikel',0,0,0,90);rot(NM,[[16.5,29.6],[15.4,29.6]],'tmavy',0,0);rot(NM,[[15.4,29],[15.4,31.2],[14.6,31.9],[9,31.9],[8,31]],'satin',0,0);rot(NM,[[8,31.2],[8,24],[.01,24]],'tmavy',0,0);
 for(const a of[82,207,325]){const x=27*Math.cos(a*PI/180),y=27*Math.sin(a*PI/180);rot(NM,[[8.8,30.2],[8.4,30.2]],'tmavy',x,y);rot(NM,[[8.4,29],[8.4,31.4],[7.6,32],[.01,32.1]],'satin',x,y);}
 // poistka rotora: pliešok v drážke, vidlicou na konci drží zárez na osi rotora. Pod ním je v drážke schodík so závitom, na ktorom leží.
 doska(NM,[[60,-27],[38,-51],...kruh(17,-133,47,85,-73)],30.1,32.3,'nikel',{r:1.5,b:.3,diery:[jama(69,-60,5.6)]});rot(NM,[[5.8,30.2],[.01,30.2]],'tmavy',69,-60);
 const KP=kopa(),KQ=kopa(),uv=(u,v)=>[u*.755+v*.656,v*.755-u*.656];   // uv: smer od osi rotora ku skrutke a kolmo naň
 doska(KP,[[60,-27],uv(-1,17),uv(2.5,8),...kruh(4.2,55,-55).map(([x,y])=>uv(x,y)),uv(3,-7),uv(1,-13),[38,-51],...kruh(17,-133,47,85,-73)],32.4,35.6,'plech',{r:1.5,b:.8,boky:'ocel',diery:[jama(69,-60,13)]});
 rot(KP,[[13.2,35],[13.2,33.4],[6,33.4],[6,32.5]],'tmavy',69,-60);
 rot(KQ,[[.01,18],[4.6,18.6],...[...Array(13)].map((_,i)=>[i%2?5.4:4.7,19+i]),[5,32.5],[5,33.5],[11.3,33.5],[11.3,34.8],[10.9,35.5],[10.2,35.9],[5,35.96],[.01,35.98]],'ocel',0,0);KQ.pridaj(new THREE.BoxGeometry(22.2,2.3,.8),'tmavy',0,0,35.8,2.55);
 const poistka=KP.hotovo(new THREE.Group()),skrP=KQ.hotovo(new THREE.Group());skrP.position.set(69,-60,0);poistka.userData.druh=skrP.userData.druh='poistka';grp.add(poistka,skrP);
 // pravý okraj: stĺpiky, skrutky a otvory so závitom
 rot(NM,[[24,30.15],[.01,30.15]],'dno',147,-77);rot(NM,[[14,30],[14,37],[13,38],[11.6,38],[11.2,36.5]],'satin',147,-77);cap(NM,147,-77,10.6,40);skr2(NM,'nm',183,-85,13,30.2,.85);
 rot(NM,[[14,30],[13.6,30.4],[12.4,30.2],[11.8,27]],'svetla',-55,203);rot(NM,[[11.9,28],[11.5,18],[.01,18]],'tmavy',-55,203);rot(NM,[[7.2,30.1],[6.3,29.2],[6.1,18],[.01,18]],'tmavy',-62,125);skr2(NM,'nm',-66,178,13,30,2.2);rot(NM,[[11,30.15],[9,30.15]],'tmavy',55,208);cap(NM,55,208,9,33.5);
 // stĺpik s pružinou, ktorá tlačí páku k rotoru
 rot(NM,[[19,30.15],[.01,30.15]],'dno',-5,172);rot(NM,[[13.5,30],[13.5,36.5],[12.5,37.5],[10.4,37.5],[10,36]],'satin',-5,172);cap(NM,-5,172,9.4,39.5);drot(NM,[[12,177],[8,186],[-6,188],[-20,181],[-21,168],[-12,157],[6,154],[20,146],[25,128],[23,108],[20.5,93]],38.6,1.1);
 // západka jemného kolesa: oceľový jazýček, veľká skrutka, drôtená pružina a mosadzný excenter
 doska(NM,[[134,170],[141,177],[160,158],[182,128],[184,112],[178,86],[170,88],[160,102],[148,112],[150,135]],30.2,34,'satin',{r:5,b:.8});skrutka(NM,166,117,19,39.5,1.5);
 rot(NM,[[22,30.15],[.01,30.15]],'dno',177,18);excenter(NM,177,18,15,38,PI);drot(NM,[[170,98],[177,70],[187,40],[193,26],[192,10],[183,2]],35.5,1);
 await snimok();
 // kohútik (most zotrvačky): dá sa odskrutkovať a zdvihnúť aj s regulačnou pákou a tlmičom
 const KO=kopa(),KS=kopa();
 // kohútik a regulačná páka s ručičkou v tvare listu
 doska(KO,[[22,-98],[50,-104],[100,-118],[150,-122],...kruh(226,-33,-70),[45,-189],[10,-165],...kruh(36,-85,-322,BX,BY)],23,30,'nikel',{r:5,diery:[[kruh(28.5,0,354,BX,BY),0],jama(100,-160,14.8),jama(88,-185,8.2),jama(150,-140,8.2)]});
 // päta kohútika sedí na doske, rameno nad vláskom je tenšie; zospodu je okolo čapu dno s ložiskovým kameňom
 doska(KO,[[82,-114],[100,-118],[150,-122],...kruh(226,-33,-70)],20,23.2,'nikel',{r:3,diery:[jama(100,-160,14.8),jama(88,-185,8.2),jama(150,-140,8.2)]});
 if(rozklad)doska(KO,[[112,-122],[150,-124],...kruh(224,-35,-58),[98,-186],[104,-150]],0,20.2,'nikel',{r:4,b:0,diery:[jama(150,-140,6)]});
 rot(KO,[[28.7,23.6],[9,23.6],[8,24.4],[8,27]],'nikel',BX,BY,0,56);rot(KO,[[8,27.2],[4.6,27.6],[3.6,28.4]],'rubin',BX,BY,0,32);
 skrutka(KS,0,0,13,30.2,.12);for(const[x,y]of[[88,-185],[150,-140]]){rot(KO,[[8.2,29],[.01,29]],'tmavy',x,y);cap(KO,x,y,6.6,31);}
 doska(KO,[...kruh(37,-32,-174,BX,BY),[-58,-120],[-70,-119],[-75,-112],[-69,-105],[-56,-103],...kruh(37,-216,-338,BX,BY),[24,-133],[35,-136],[50,-138.5],[66,-143],[80,-151],[64,-151.5],[46,-149.5],[33,-146]],30.4,33.4,'ocel',{r:2.5,b:.9,diery:[[kruh(30,0,354,BX,BY),0]],boky:'ocel'});KO.pridaj(new THREE.BoxGeometry(7.4,.7,.4),'tmavy',BX-33.5*Math.cos(65*PI/180),BY+33.5*Math.sin(65*PI/180),33.35,115*PI/180);
 // dva kolíky na chvoste páky, medzi nimi prechádza koncový závit vlásku; navrchu vidno ich roznitované konce
 for(const e of[-1.3,1.3])rot(KO,[[.01,16.8],[.5,16.9],[.72,17.4],[.72,33.4],[1.2,33.5],[1,34.1],[.01,34.3]],'mosadz',BX+KOL[0]*(1+e/KOL[2]),BY+KOL[1]*(1+e/KOL[2]),0,14);
 // držiak vlásku s trojuholníkovou značkou a stĺpikom
 doska(KO,[[-39,-153],[-12,-160],...kruh(18,-5,-165,-27,-175)],30.3,33.6,'nikel',{r:3,b:.9});doska(KO,[[-29,-167],[-35,-178],[-22,-180]],33.4,33.75,'ocel',{r:.4,b:0,boky:'tmavy'});
 // tlmič Incabloc: oceľový blok s dvoma drážkami, pozlátená vsadka, ložiskový a krycí kameň a strmienková pružina so závesom a dvoma hrotmi
 const IA=185*PI/180,ic=(x,y)=>[BX-x*Math.cos(IA)+y*Math.sin(IA),BY-x*Math.sin(IA)-y*Math.cos(IA)];
 rot(KO,[[28,28],[28,36.6],[27.2,37.4],[22.4,37.4],[21.4,36.4],[18.4,31],[.01,31]],'satin',BX,BY,0,72);
 for(const[x,w]of[[-24.5,11.5],[24.5,11.5]])KO.pridaj(new THREE.BoxGeometry(6.6,w,1.4),'tmavy',...ic(x,0),36.9,IA);
 rot(KO,[[18,31.5],[17.2,35.2],[16.2,35.9],[14.6,35.9],[13,34.6]],'zlato',BX,BY,0,56);
 rot(KO,[[13,32],[8.6,32.4],[7.6,31.9],[4.4,31.2],[2.2,30.6]],'rubin',BX,BY,0,48);
 rot(KO,[[13.2,34.5],[12.8,35.5],[11.4,36],[6,36.3],[.01,36.4]],'kryci',BX,BY,0,48);
 {// obrys pružiny zmeraný z fotky: štyri rohy, dva oblúky dovnútra, široký záves vľavo a dva hroty vpravo
  const H=[[-27,5],[-20.4,5.4],[-17.6,11.8],[-12.2,17.6],[-9.8,18.8],[-7.6,18],[-4.4,15.4],[0,14.4],[4.4,15.6],[6.8,18.2],[8.6,19],[10.4,17.6],[14.2,12.6],[17,8],[20,7.2],[27,7],[27,4.6],[18.6,4.5],[15.6,5.2],[13.2,9.2],[9.4,13.9],[8,14.6],[5.2,12.8],[0,11.4],[-5.2,12.6],[-8.6,15],[-10.2,14.2],[-14.6,9.8],[-16.8,4.4],[-17.4,0]],L=[...H,...H.slice(0,-1).reverse().map(([x,y])=>[x,-y])];
  doska(KO,L.map(p=>ic(...p)),36.9,38.5,'zlato',{r:.9,b:.35,boky:'zlato'});}
 await snimok();
 const kohut=KO.hotovo(new THREE.Group()),spodok=[mat.nikel,mat.ocel].map(m=>kohut.children.find(c=>c.material===m));{// rytina je len navrchu: spodné plochy berú z textúry malý hladký kúsok
  for(const{geometry:q}of spodok){const N=q.attributes.normal,u=q.attributes.uv,p=q.attributes.position;for(let i=0;i<u.count;i++)if(N.getZ(i)<-.3||p.getZ(i)<29)u.setXY(i,((125+(p.getX(i)-125)*.05)/R+1)/2,((-138+(p.getY(i)+138)*.05)/R+1)/2);}}
 const skr=KS.hotovo(new THREE.Group());skr.position.set(100,-160,0);grp.add(kohut,skr);
 // časť dosky pod mostíkom kolies s výrezom pre zotrvačku
 if(!rozklad)doska(P,[...kruh(227,207,247),[-96,-190],[-112,-160],[-125,-148],[-165,-136],[-190,-118]],-8,-1,'nikel',{r:6,b:1});
 // spodný tlmič zotrvačky v doske, vidno ho, keď je zotrvačka vybratá
 rot(P,[[20,-7.9],[19,-7],[15,-7],[14,-8]],'satin',BX,BY,0,56);rot(P,[[14,-7.9],[13,-7.2],[11,-7.4],[10.4,-8]],'zlato',BX,BY,0,48);rot(P,[[10.4,-7.9],[6,-7.5],[2.4,-7.9],[2,-8]],'rubin',BX,BY,0,40);
 // mostík kotvy pod zotrvačkou
 // kotva 19AS je priama: krokové koleso, čap kotvy a zotrvačka ležia na jednej spojnici (fotky dielov a základne 19AS/19ASD). vid: bod na spojnici v sústave kotvy, a smerom k zotrvačke
 const FX=-80.25,FY=-93.98,VX=BX-FX,VY=BY-FY,vid=(a,l,...r)=>{const d=Math.hypot(VX,VY),c=VX/d,s=VY/d;return[a*c-l*s,a*s+l*c,...r];},fk=(a,l,...r)=>{const[x,y]=vid(a,l);return[FX+x,FY+y,...r];},oba=b=>[...b.map(([a,l,...r])=>[a,l,...r]),...b.slice().reverse().map(([a,l,...r])=>[a,-l,...r])];
 // mostík kotvy má dve ramená, páka kotvy vychádza medzi nimi
 doska(KM,oba([[-10.5,5,7],[-3,11.5,7],[9,17,6],[24,36,8],[42,49,8],[57,44,8],[53,31,8],[38,20,8],[22,11,6],[14,4,3]]).map(p=>fk(...p)),-3.5,1,'nikel',{r:6,b:.8,diery:[[kruh(10.5,0,354,FX,FY),0]]});kamen(KM,FX,FY,11,1,'zlato',2);for(const e of[1,-1]){skr2(KM,'km',...fk(30,26.5*e),7.5,2);cap(KM,...fk(48,40*e),4.6,3);}
 await snimok();const zaklad=rozklad?new THREE.Group():grp;P.hotovo(zaklad);if(rozklad)grp.add(zaklad);await snimok();
 const mosty=rozklad&&Object.fromEntries([['mk',MK],['nm',NM],['km',KM]].map(([n,k])=>{const g=k.hotovo(new THREE.Group());grp.add(g);for(const v of VS)if(v.vr===n)g.add(v.g);return[n,g];}));
 // ---------- pohyblivé diely
 const kol=(x,y,...a)=>{const k=kopa();koleso(k,...a);return otoc(k,x,y);};
 await snimok();
 const TH=Math.atan2(45-117,97+7),   // spojnica strieborného a medeného kolesa: prvé má na nej zub, druhé medzeru
  stred=kol(0,0,'mosadz',66,80,5,2.5,5.5,5),tretie=kol(-68,37,'mosadz',62,75,5,14,17,5),stvrte=rozklad?kol(-125,0,'mosadz',61.5,70,5,7,9.5,5):kol(-125,0,'mosadz',44,64,4,2,5,5),krokove=(()=>{const k=kopa(),R=54.4,b=[],d=[];for(let i=0;i<15;i++)for(const[a,r]of[[6,.77],[2.3,.93],[0,1],[4.4,1.037],[6.6,.95],[13.5,.78]])b.push([R*r*Math.cos((i*24+a)*PI/180),R*r*Math.sin((i*24+a)*PI/180)]);
   for(let i=0;i<4;i++)d.push([[...kruh(R*.68,i*90+8,i*90+82),...kruh(R*.2,i*90+66,i*90+24)],0]);doska(k,b,-6.4,-4.8,'ocel',{r:0,b:.2,boky:'ocel',diery:d});return otoc(k,-137,-67);})(),
  strieb=(()=>{const k=kopa();koleso(k,'satin',59,28,7.5,8,12.5,0);rot(k,[[41,12.6],[40,12.6]],'tmavy',0,0);for(const s of[-1,1])skrutka(k,s*21,2*s,10.5,13,.5+s*.6);rot(k,[[6,12],[6,40.6],[5,41.6],[.01,41.8]],'ocel',0,0,0,24);return otoc(k,-7,117);})(),
  medene=(()=>{const k=kopa();koleso(k,'med',75,36,7.5,8,12.5,0);skrutka(k,0,0,21,17,1.9);return otoc(k,97,45);})(),jemne=kol(91,141,'med',51.5,96,2.6,20,25,0);
 // kotva s dvoma rubínovými paletami, vidlicou a poistným hrotom pod ňou, do ktorej vchádza impulzný kameň zotrvačky. Smer vidlice je spojnica čapov kotvy a zotrvačky.
 // KR: vzdialenosť kameňa od osi, LIFT: polovica uhla zdvihu (50° pre 19AS), PSI: smer od zotrvačky ku kotve
 const KR=15.2,LIFT=25*PI/180,PSI=Math.atan2(-VY,-VX),
  urobKotvu=()=>{const k=kopa();doska(k,oba([[-5.5,2,2],[-4,10],[-5.5,20],[-5.2,28.2,.5],[-9.4,35.6,.5],[-1.6,40.4,.8],[3,32.6,1],[2,21],[4,11],[9,4],[16,2.3],[46.5,2.1],[51.5,5.3],[56.3,5.4],[59.8,8.3,.5],[61.2,6.9,.3],[57.9,2.35,.5],[53.5,2.35,.4]]).map(p=>vid(...p)),-6.6,-4.6,'ocel',{r:2.5,b:.3,boky:'ocel'});
   for(const e of[1,-1]){const[x,y]=vid(-15.7+8.2*.866,e*(27.2+4.1));k.pridaj(new THREE.BoxGeometry(16.4,4.6,2.6),'rubin',x,y,-5.6,Math.atan2(VY,VX)+e*PI/6);}
   {const[x,y]=vid(57.5,0);k.pridaj(new THREE.BoxGeometry(14,1.7,1),'ocel',x,y,-7.1,Math.atan2(VY,VX));}
   rot(k,[[.01,-8.4],[2,-8.4],[2.6,-7.8],[2.6,-3.4],[2,-2.8],[.01,-2.8]],'ocel',0,0,0,24);return k.hotovo(new THREE.Group());},
  // natočenie kotvy pri uhle kameňa u od spojnice: počas zdvihu ju kameň vedie, mimo neho stojí opretá
  vidlica=u=>{const a=PSI+Math.max(-LIFT,Math.min(LIFT,u));return Math.atan2(VY+KR*Math.sin(a),VX+KR*Math.cos(a))-Math.atan2(VY,VX);},
  kotva=urobKotvu();kotva.position.set(FX,FY,0);grp.add(kotva);
 // kyvná páka samonaťahu: otáča sa okolo hriadeľa strieborného kolesa, vačka rotora tlačí na oceľovú kladku a pružina ju vracia
 await snimok();
 const PX=-7,PY=117,paka=(()=>{const k=kopa();
  doska(k,[...kruh(24,30,205,PX,PY),[-17,86],[3,64],[24,51],[44,30],[70,24],[90,28],...kruh(18,-50,80,102,50),[80,64],[58,76],[42,88],[24,104]],31,37,'mosadz',{r:4,b:.7,boky:'mosadz'});
  rot(k,[[20.5,36.8],[20.5,39],[19.7,39.7],[11.5,39.7],[10.4,38.4],[9.6,37.2],[6.4,37.2]],'med',PX,PY,0,56);cap(k,17,89,4.4,41.5);
  doska(k,[[24,62],[28,78],[50,77],[66,83],[79,88],[92,91],[97,96],[99,86],[94,81],[79,79],[66,73],[52,66],[40,56]],37.2,41,'satin',{r:2,b:.8});skrutka(k,35,66,17.5,46.2,.72);
  excenter(k,102,50,15,42,1.05);drot(k,[[50,58,40],[75,63.5],[98,68.6],[113,64],[121,51],[116,38]],40.4,.9);
  rot(k,[[32,36],[32,45],[31,46],[21.5,46],[20.5,45],[20,40]],'satin',60,17,0,72);skrutka(k,60,17,17.6,46.2,2.55);
  const g=k.hotovo(new THREE.Group());for(const c of g.children)c.geometry.translate(-PX,-PY,0);g.position.set(PX,PY,0);grp.add(g);return g;})();
 // zostava zotrvačky podľa fotiek stojaceho stroja 19AS: pozlátený veniec s 18 skrutkami, dve ramená rozšírené k vencu, hriadeľ s kotúčikom
 // a rubínovým palcom, vlások s objímkou a stĺpikom. Súmerné diely sa kreslia raz; ramená a skrutky sa pri rýchlom kmite rozmažú, pri pomalom sú ostré.
 const srdce=new THREE.Group(),kyv=new THREE.Group();srdce.position.set(BX,BY,0);srdce.add(kyv);grp.add(srdce);
 {const k=kopa();rot(k,[[80,7.6],[80,15.4],[80.7,16],[85.5,16],[86.2,15.4],[86.2,7.6],[85.5,7],[80.7,7],[80,7.6]],'zlato',0,0,0,mensie?96:160);
  rot(k,[[.01,-9.6],[.8,-9.3],[.9,-7.2],[2.6,-5],[3.4,-4.6],[3.4,1],[6.6,1],[6.6,6],[12,6.4],[12,13.4],[11.2,14.2],[6.4,14.4],[6.4,16.8],[5,17],[5,24],[4.2,25],[3.2,25.2],[3.2,27.4],[1,29.6],[.9,32.4],[.01,32.8]],'ocel',0,0,0,48);
  rot(k,[[3.4,1.2],[17.4,1.2],[18.2,1.8],[18.2,3.8],[17.4,4.6],[6,4.6]],'satin',0,0,0,56);rot(k,[[3.4,-3.6],[9,-3.6],[9.6,-3],[9.6,-1.2],[9,-.6],[3.4,-.6]],'satin',0,0,0,40);
  k.hotovo(kyv);}
 // ramená a skrutky: uhly skrutiek sú od osi ramien, obe polovice sú rovnaké
 const nesum=(()=>{const k=kopa();for(const q of[0,PI]){const g=[[8,-5],[30,-4.2],[56,-5.6],[72,-10],[80.6,-15],[80.6,15],[72,10],[56,5.6],[30,4.2],[8,5]].map(([x,y])=>[x*Math.cos(q)-y*Math.sin(q),x*Math.sin(q)+y*Math.cos(q)]);doska(k,g,9,13,'zlato',{r:14,b:.5,boky:'zlato'});
   for(const u of[20,46.5,60,87,101,115,129,143,158]){const a=u*PI/180+q,v=(p,m,n=22)=>{const g=new THREE.LatheGeometry(p.map(e=>V2(...e)),n);g.rotateZ(-PI/2);k.pridaj(g,m,0,0,11.5,a);};v([[2,76.6],[2.1,80.4]],'zlato',12);v([[.01,76],[2,76.8]],'zlato',12);v([[2.4,86],[2.4,87],[4.1,87],[4.1,94.4],[3.5,95],[.01,95]],'zlato');const b=new THREE.BoxGeometry(.5,7,1);b.translate(95,0,0);k.pridaj(b,'zlato',0,0,11.5,a);}}
  return k.hotovo(new THREE.Group()).children[0];})();kyv.add(nesum);
 // impulzný kameň: rubín s prierezom písmena D, plochou stranou von; objímka vlásku (collet) je samostatná, dá sa na hriadeli pootočiť
 const objimka=new THREE.Group(),kamenG=new THREE.Group();kyv.add(kamenG);srdce.add(objimka);
 {const k=kopa(),t=new THREE.Shape(kruh(2.1,48,312,0,0,26).map(e=>V2(...e))),e=new THREE.ExtrudeGeometry(t,{depth:7.6,bevelEnabled:true,bevelSize:.15,bevelOffset:-.15,bevelThickness:.15,bevelSegments:1});e.rotateZ(PSI);k.pridaj(e,'rubin',KR*Math.cos(PSI),KR*Math.sin(PSI),-6);k.hotovo(kamenG);}
 {const k=kopa(),a=SLOT*PI/180,d=.62/11.3*180/PI,t=new THREE.Shape([...kruh(11.3,d,360-d),...kruh(5,354,6)].map(e=>V2(...e))),e=new THREE.ExtrudeGeometry(t,{depth:4.6,bevelEnabled:true,bevelSize:.35,bevelOffset:-.35,bevelThickness:.35,bevelSegments:2});e.rotateZ(a);k.pridaj(e,'mosadz',0,0,17.7);k.pridaj(new THREE.BoxGeometry(6.2,1.5,3),'tmavy',8.1*Math.cos(a),8.1*Math.sin(a),19,a);k.hotovo(objimka);}
 // detail pre servisnú ukážku: kotva pri vybratej zotrvačke, výseč uhla zdvihu, stredová čiara a hodinársky nástroj na objímku. Mimo ukážky sú skryté.
 const ukaz=new THREE.Group(),vidG=urobKotvu(),cary=new THREE.Group(),nastroj=new THREE.Group();ukaz.add(vidG,cary);srdce.add(ukaz);objimka.add(nastroj);vidG.position.set(-VX,-VY,0);ukaz.visible=nastroj.visible=false;
 const farby=[];for(const g of[vidG])g.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.transparent=true;}});
 const plocha2=(t,c,z)=>{const m=new THREE.Mesh(new THREE.ShapeGeometry(t,40),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0,depthWrite:false,depthTest:false,side:THREE.DoubleSide,toneMapped:false}));m.position.z=z;cary.add(m);farby.push(m);return m;},
  vysec=(r0,r1,a0,a1)=>{const s=new THREE.Shape();s.absarc(0,0,r1,a0,a1,false);s.absarc(0,0,r0,a1,a0,true);s.closePath();return s;},luc=(a,r0,r1,w)=>new THREE.Shape([[r0,-w],[r1,-w],[r1,w],[r0,w]].map(([x,y])=>V2(x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)))),
  zdvih=plocha2(vysec(19.5,33,PSI-LIFT,PSI+LIFT),0xd9a441,-8),okraj=[-1,1].map(e=>plocha2(luc(PSI+e*LIFT,5,35,.16),0xd9a441,-8.1)),
  // os: čiarkovaná spojnica stredu zotrvačky a čapu kotvy s krúžkami na oboch čapoch; klin: odchýlka medzi osou a kameňom
  DK=Math.hypot(VX,VY),kruzok=(r,w,x,y)=>{const s=new THREE.Shape();s.absarc(x,y,r+w,0,TAU,false);const h=new THREE.Path();h.absarc(x,y,r,0,TAU,true);s.holes.push(h);return s;},
  klin=plocha2(vysec(8,DK-7,PSI,PSI+.1),0xe0457f,-2.2),os=plocha2([...Array.from({length:13},(_,i)=>luc(PSI,-14+i*7.9,-14+i*7.9+(i%2?1.6:6),.38)),kruzok(7.2,.6,0,0),kruzok(4.6,.7,DK*Math.cos(PSI),DK*Math.sin(PSI))],0xd9a441,-2),lucK=plocha2(luc(PSI,1,DK+9,.5),0xe0457f,-1.9);
 let klinU=NaN;const natocKlin=u=>{if(Math.abs(u-klinU)<1e-4)return;klinU=u;klin.geometry.dispose();klin.geometry=new THREE.ShapeGeometry(vysec(8,DK-7,PSI+Math.min(0,u),PSI+Math.max(1e-3,u)),24);};
 {const k=kopa(),a=SLOT*PI/180;const e=new THREE.BoxGeometry(5.2,.9,3.4);e.translate(0,0,1.7);k.pridaj(e,'ocel');rot(k,[[.01,3],[1.1,3],[1.7,7],[1.7,34],[3.6,40],[3.6,42]],'ocel',0,0,0,24);rot(k,[[3.6,42],[5.4,43],[5.4,58],[4.8,59],[4.8,61],[5.4,62],[5.4,140],[.01,142]],'mosadz',0,0,0,32);k.hotovo(nastroj);nastroj.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.transparent=true;}});nastroj.rotation.set(0,0,a);}
 const NR=7,ramena=new THREE.InstancedMesh(nesum.geometry,mat.zlato.clone(),NR);ramena.material.transparent=true;ramena.material.opacity=.3;ramena.material.depthWrite=false;ramena.frustumCulled=false;srdce.add(ramena);
 // vlások: tenký leštený pásik (výška 2,2, hrúbka 0,44) navinutý 13-krát, hrany sú mierne zaoblené, takže sa po ňom odlesk rozbieha do lúčov; posledný závit sa vytočí von cez kolíky regulácie k stĺpiku
 const STP=[-22,-65],SU=Math.atan2(STP[1],STP[0])+TAU,SR=Math.hypot(...STP),ZV=13,SN=ZV*(mensie?64:120),sg=new THREE.BufferGeometry(),sp=new Float32Array((SN+1)*24),sn=new Float32Array((SN+1)*24);
 {const ix=[];for(let i=0;i<SN;i++)for(let q=0;q<4;q++){const a=i*8+q*2;ix.push(a,a+1,a+9,a,a+9,a+8);}for(let i=0;i<=SN;i++)for(const[q,e]of[[2,1],[3,1],[6,-1],[7,-1]])sn[(i*8+q)*3+2]=e*.84;
  sg.setAttribute('position',new THREE.BufferAttribute(sp,3));sg.setAttribute('normal',new THREE.BufferAttribute(sn,3));sg.setIndex(ix);}
 const vlas=new THREE.Mesh(sg,mat.vlas);vlas.position.z=20;vlas.frustumCulled=false;vlas.castShadow=vlas.receiveShadow=true;srdce.add(vlas);
 // f = uhol zotrvačky: vnútorný koniec sa točí s ňou, vlások pracuje len po kolíky regulácie. Dĺžka pásika sa nemení, preto sa závity pri uvoľnení rozostúpia a pri navinutí stiahnu.
 // Podľa fotky stroja 19AS: posledný závit sa od navinutia odkloní, prejde presne medzi kolíkmi a pokojným oblúkom pokračuje k stĺpiku. Za kolíkmi sa už nehýbe.
 // Plochý vlások nedýcha súmerne, závity sa vydúvajú na opačnú stranu od stĺpika (posun ox, oy). Rozkmit priemeru je oproti skutočnosti zväčšený asi dvakrát, aby ho bolo vidno.
 const TK=ZV*TAU-(SU-Math.atan2(KOL[1],KOL[0])),hl=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 // ohyb = {X,Y,d}: trvalé pokrivenie vlásku (posun každého bodu, d = miera); závity sa pri ňom môžu dotknúť, no neprejdú cez seba
 let ohyb=null;const QX=new Float64Array(SN+1),QY=new Float64Array(SN+1),ZS=SN/ZV;
 const pruzina=f=>{const A=ZV*TAU,a0=SU-A;const krive=ohyb&&ohyb.d>1e-4;for(let i=0;i<=SN;i++){const t=i/SN*A,k=Math.min(1,t/TK),d=k*(1-hl(1-(TK-t)/3.6)),r=t<TK?10.9+31.5*k+(KOL[2]-42.4)*hl(1-(TK-t)/3)+f/A*84*d:KOL[2]+(SR-KOL[2])*hl((t-TK)/(A-TK)),a=a0+t+f*(1-k),c=Math.cos(a),s=Math.sin(a),e=-f/A*40*d/SR;let ox=STP[0]*e,oy=STP[1]*e;
   QX[i]=c*r+ox;QY[i]=s*r+oy;if(krive){const u=f*(1-k),C=Math.cos(u),S=Math.sin(u),X=ohyb.X[i]*ohyb.d,Y=ohyb.Y[i]*ohyb.d;ox+=X*C-Y*S;oy+=X*S+Y*C;QX[i]=c*r+ox;QY[i]=s*r+oy;}
   const x1=c*(r+.22)+ox,y1=s*(r+.22)+oy,x0=c*(r-.22)+ox,y0=s*(r-.22)+oy,o=i*24;sp.set([x1,y1,-1.1,x1,y1,1.1,x1,y1,1.1,x0,y0,1.1,x0,y0,1.1,x0,y0,-1.1,x0,y0,-1.1,x1,y1,-1.1],o);sn[o+6]=sn[o+21]=c*.54;sn[o+7]=sn[o+22]=s*.54;sn[o+9]=sn[o+18]=-c*.54;sn[o+10]=sn[o+19]=-s*.54;sn[o]=sn[o+3]=c;sn[o+1]=sn[o+4]=s;sn[o+12]=sn[o+15]=-c;sn[o+13]=sn[o+16]=-s;}
  if(krive)for(let i=SN-ZS;i>=0;i--){const R1=Math.hypot(QX[i+ZS],QY[i+ZS])-.75,R0=Math.hypot(QX[i],QY[i]);if(R0>R1&&R0>12){const q=R1/R0,dx=QX[i]*(q-1),dy=QY[i]*(q-1);QX[i]+=dx;QY[i]+=dy;for(let j=0;j<8;j++){sp[i*24+j*3]+=dx;sp[i*24+j*3+1]+=dy;}}}
  sg.attributes.position.needsUpdate=sg.attributes.normal.needsUpdate=true;};
 {const k=kopa();rot(k,[[.01,16.6],[3.4,16.6],[4,17.2],[4,30.6],[3.4,31.2],[.01,31.2]],'ocel',...STP,0,24);const e=new THREE.CylinderGeometry(.9,1.1,11,12);k.pridaj(e,'mosadz',STP[0],STP[1],20,SU);k.hotovo(srdce);}
 await snimok();
 // ---------- rotor: kov na polovicu kruhu, stred je tenký, závažie na okraji siaha až k doske
 const rotor=new THREE.Group();grp.add(rotor);{const k=kopa(),
  hr=t=>{let i=0;while(i<HRANA.length-2&&t>HRANA[i+1][0])i++;const at=j=>HRANA[Math.max(0,Math.min(HRANA.length-1,j))],[x1,y1]=at(i),[x2,y2]=at(i+1),q=Math.min(1,(t-x1)/(x2-x1)),d1=i?(y2-at(i-1)[1])/(x2-at(i-1)[0]):0,d2=(at(i+2)[1]-y1)/(at(i+2)[0]-x1||1),L=x2-x1,q2=q*q,q3=q2*q;return(2*q3-3*q2+1)*y1+(q3-2*q2+q)*L*d1+(3*q2-2*q3)*y2+(q3-q2)*L*d2;},
  A=r=>{if(r<=28)return PI;let f=0;for(let i=0;i<12;i++)f=f*.4+.6*hr(Math.sqrt(Math.max(0,r*r-f*f)));return PI/2+Math.asin(Math.max(-1,Math.min(1,f/r)));},
  plocha=(f,nu,nv,m)=>{const p=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){p.push(...f(i/nu,j/nv));if(i<nu&&j<nv){const q=i*(nv+1)+j;ix.push(q,q+1,q+nv+2,q,q+nv+2,q+nv+1);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
   {const P=g.attributes.position,N=g.attributes.normal;let s=0;for(let i=0;i<N.count;i++)s+=N.getZ(i);if(s<-1e-3)for(let i=0;i<N.array.length;i++)N.array[i]*=-1;}k.pridaj(g,m);},
  bod=(r,a,z)=>[-r*Math.sin(a),r*Math.cos(a),z],pr=[[28,55],[195,55],[197,54],[230,61],[231,59],[232.5,59],[234,62],[290,62],[293,59]],vrch=r=>{for(let i=1;i<pr.length;i++)if(r<=pr[i][0]){const[a,b]=pr[i-1],[c,d]=pr[i];return b+(d-b)*Math.max(0,(r-a)/(c-a));}return 59;},spod=r=>r<231?50:5,sk=1.5;
  plocha((u,v)=>bod(.01+u*28.4,v*TAU,55),2,48,'rotor');
  for(let i=1;i<pr.length;i++){const[a,z0]=pr[i-1],[b,z1]=pr[i];plocha((u,v)=>{const r=a+(b-a)*u,w=A(r)-sk/r;return bod(r,(v*2-1)*w,z0+(z1-z0)*u);},i===1?60:b-a>20?10:2,120,i===3?'pas':i===1||i===7?'rotor':'hrana');}
  plocha((u,v)=>bod(293,(v*2-1)*A(293),59+(5-59)*u),1,120,'hrana');
  for(const s of[-1,1])for(const[a,b]of[[28,230.9],[231.1,293]]){plocha((u,v)=>{const r=a+(b-a)*u;return bod(r,s*(A(r)-sk/r*(1-v)),vrch(r)-sk*v);},70,1,'hrana');plocha((u,v)=>{const r=a+(b-a)*u,t=vrch(r)-sk;return bod(r,s*A(r),t+(spod(r)-t)*v);},70,1,'hrana');}
  for(const s of[-1,1])plocha((u,v)=>bod(231,s*A(231)*(1-2*u),50-45*v),90,1,'hrana');
  // ložisko a tri nity závažia
  rot(k,[[17.5,55.2],[17,57],[10.5,57],[9.5,55.4]],'med',0,0);rot(k,[[9.6,55.3],[8,55.3]],'tmavy',0,0);rot(k,[[7.5,52],[7.5,58],[6.3,59.2],[.01,59.4]],'ocel',0,0);
  for(const a of[1.35,.01,-1.33])skrutka(k,-262*Math.sin(a),262*Math.cos(a),11,62.6);
  rot(k,[[6,40],[29.5,40],[30.4,41],[30.4,49.8]],'ocel',0,3.6);   // vačka: výstredná o 0,15 mm, dotýka sa kladky na páke
  // os rotora so zárezom, do ktorého zapadá vidlica poistky
  rot(k,[[5.4,50],[5.4,35.9],[3.9,35.9],[3.9,32.1],[5.4,32.1],[5.4,26],[.01,25.5]],'ocel',0,0,0,28);
  k.hotovo(rotor);}
 // ---------- zatienenie: z výšky všetkých dielov sa raz vypočíta, koľko svetla sa dostane do ktorej škáry; rotor má vlastnú mapu, ktorá sa otáča s ním
 const AZ=mensie?1024:1792,ciel=o=>new THREE.WebGLRenderTarget(AZ,AZ,o),hm=ciel({type:THREE.HalfFloatType}),hm2=ciel({type:THREE.HalfFloatType}),hr2=ciel({type:THREE.HalfFloatType}),ao=ciel({generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,anisotropy:8}),aoR=ciel({generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),ao2=ciel({generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),U={uAo:{value:ao.texture},uA2:{value:ao2.texture},uRz:{value:1},uVol:{value:0},uSt:{value:1},uRo:{value:aoR.texture},uFi:{value:0},uInv:{value:new THREE.Matrix4()},uBl:{value:0},uDe:{value:1},uPo:{value:0}};
 if(!rozklad){const sc=new THREE.Scene(),ca=new THREE.OrthographicCamera(-R,R,R,-R,1,400);ca.position.z=200;sc.add(grp);sc.overrideMaterial=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'varying float h;void main(){vec4 w=modelMatrix*vec4(position,1.);h=w.z;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(h,0.,0.,1.);}'});
  const stare=r.getRenderTarget(),farba=r.getClearColor(new THREE.Color()),al=r.getClearAlpha(),tiene=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;r.setClearColor(0,1);
  const kresli=(t,S,c)=>{r.setRenderTarget(t);r.clear();r.render(S,c);};rotor.visible=ramena.visible=false;kresli(hm,sc,ca);for(const e of[srdce,kohut,skr,poistka,skrP])e.visible=false;kresli(hm2,sc,ca);for(const e of[srdce,kohut,skr,poistka,skrP])e.visible=true;
  const sk=new Map();grp.children.forEach(e=>{sk.set(e,e.visible);e.visible=e===rotor;});kresli(hr2,sc,ca);sk.forEach((v,e)=>{e.visible=v;});rotor.visible=ramena.visible=true;
  const q=new THREE.Scene(),fm=new THREE.ShaderMaterial({uniforms:{t:{value:null},ro:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`uniform sampler2D t;uniform float ro;varying vec2 u;void main(){float h0=ro>.5?24.:texture2D(t,u).r,s=0.;for(int i=0;i<32;i++){float a=float(i)*.19635+.05,m=0.;vec2 d=vec2(cos(a),sin(a));for(int j=0;j<18;j++){float l=1.1*pow(1.27,float(j)),h=texture2D(t,u+d*l/586.).r;if(ro>.5)h=h>1.?50.:0.;m=max(m,(h-h0)/l);}s+=1.-m/sqrt(1.+m*m);}
    s/=32.;if(ro>.5)s*=texture2D(t,u).r>1.?.35:1.;gl_FragColor=vec4(vec3(s),1.);}`}),fq=new THREE.Mesh(new THREE.PlaneGeometry(2,2),fm);fq.frustumCulled=false;q.add(fq);
  fm.uniforms.t.value=hm.texture;kresli(ao,q,ca);fm.uniforms.t.value=hm2.texture;kresli(ao2,q,ca);hm2.dispose();fm.uniforms.t.value=hr2.texture;fm.uniforms.ro.value=1;kresli(aoR,q,ca);
  r.setRenderTarget(stare);r.setClearColor(farba,al);r.shadowMap.autoUpdate=tiene;sc.remove(grp);hm.dispose();hr2.dispose();fm.dispose();sc.overrideMaterial.dispose();}
 // doplnok materiálu: lampa je blízko, takže každé miesto plochy zrkadlí inú jej časť, a škáry sú tmavé. druh: pevne | volne | rotor | puzdro
 function osvetli(m,druh){const p=m.onBeforeCompile,kl=m.customProgramCacheKey();m.onBeforeCompile=s=>{p.call(m,s);Object.assign(s.uniforms,U);
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uInv;varying vec3 vK;').replace('#include <project_vertex>','#include <project_vertex>\nvK=(uInv*modelMatrix*vec4(transformed,1.)).xyz;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uAo,uRo,uA2;uniform float uFi,uBl,uRz,uVol,uSt,uDe,uPo;varying vec3 vK;').replace('#include <envmap_physical_pars_fragment>',THREE.ShaderChunk.envmap_physical_pars_fragment.replaceAll('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );','reflectVec = normalize(inverseTransformDirection( reflectVec, viewMatrix )+(vSvet-stred)*uBl);'));
   // uPo: poistka rotora je nadvihnutá, takže na ňu škáry pod ňou už netienia
   // uVol: kohútik a zotrvačka sú vybraté, uRz: rotor je na mieste, uSt: stlmenie zvyšku strojčeka pri detaile vlásku
   const sv='reflectedLight.indirectSpecular*=o;reflectedLight.indirectDiffuse*=o;reflectedLight.directSpecular*=o;reflectedLight.directDiffuse*=o;';
   s.fragmentShader=s.fragmentShader.replace('#include <aomap_fragment>',druh!=='rotor'&&druh!=='puzdro'?`{vec2 a=vK.xy/586.,b=vec2(cos(uFi)*a.x+sin(uFi)*a.y,cos(uFi)*a.y-sin(uFi)*a.x);float o=${druh==='pevne'?'mix(texture2D(uAo,a+.5).r,texture2D(uA2,a+.5).r,uVol)':'texture2D(uAo,a+.5).r'}*mix(1.,texture2D(uRo,b+.5).r,uRz*step(vK.z,49.));o=mix(.03,1.,o*o*(1.6-.6*o));${druh==='pevne'?'o*=uSt;':druh==='poistka'?'o=mix(o,1.1,uPo)*uSt;':'o=mix(o,1.45,uVol)*uDe;'}${sv}}`:`{float o=uSt;${sv}}`);};
  m.customProgramCacheKey=()=>kl+druh;m.needsUpdate=true;}
 // ---------- chod: 18 000 polkmitov za hodinu, teda 5 tiknutí za sekundu; prevody vychádzajú zo sekundového kolesa
 const KMIT=2.5,ROZKMIT=(pokoj?0:270)*PI/180,Mx=new THREE.Matrix4(),q=new THREE.Quaternion(),q0=new THREE.Quaternion(),dq=new THREE.Quaternion(),g=new THREE.Vector3();let fi=0,w=0,nat=0,pk=0,prvy=true,faza=null,tiky=0,tempo=1,vybrata=false,mimo=0,drz=0,SILA=1,stoji=false,vin=0;   // SILA: podiel rozkmitu, stoji: kolesá sa netočia, vin: natočenie naťahovacieho kolesa; drz: rotor je pridržaný v polohe, v ktorej odkrýva poistku

 // beat error 9,0 ms: pri rozkmite 270° a 2,5 Hz prejde zotrvačka stredom rýchlosťou 270·2π·2,5 = 4241°/s, takže kameň stojí o 38° vedľa spojnice.
 // odch = o koľko je kameň mimo, sila = podiel rozkmitu, napnut = natočenie vlásku, kým koleso drží nástroj
 const ODCH=pokoj?0:.009*ROZKMIT*TAU*KMIT;let odch=ODCH,silaK=1,napnut=0,uhK=0;
 pruzina(0);
 // t = čas v sekundách, dt = krok; rotor je kyvadlo: ťahá ho tiaž a pri otáčaní hodiniek sa snaží ostať na mieste
 function chod(t,dt){if(faza===null){faza=t*KMIT;tiky=Math.floor(t*5);}const pred=Math.floor(faza*2);faza+=dt*KMIT*tempo;const krok=Math.floor(faza*2)-pred;if(!vybrata&&!stoji)tiky+=krok;
  const tik=tiky/5*TAU/60,uh=f=>ROZKMIT*SILA*silaK*Math.sin(f*TAU)+napnut,uz=uh(faza);uhK=uz+odch;/* pohľad zozadu: stredové (1 ot./h) a štvrté (1 ot./min) koleso idú proti smeru ručičiek, tretie a krokové (15 zubov, zub za dve tiknutia) v ich smere */stred.rotation.z=tik/60;tretie.rotation.z=-tik/7.5;stvrte.rotation.z=tik;krokove.rotation.z=-tiky*TAU/30;if(!vybrata)kotva.rotation.z=vidlica(ROZKMIT?uhK:LIFT);vidG.rotation.z=vidlica(uhK);
  const ostra=pokoj||tempo<.4;kyv.rotation.z=uhK;objimka.rotation.z=uz;nesum.visible=ostra;ramena.visible=!ostra;if(!ostra){for(let i=0;i<NR;i++)ramena.setMatrixAt(i,Mx.makeRotationZ(uh(faza-i*dt*KMIT*tempo/NR)+odch));ramena.instanceMatrix.needsUpdate=true;}if(ROZKMIT)pruzina(uz);
  grp.getWorldQuaternion(q);g.set(0,-1,0).applyQuaternion(dq.copy(q).invert());const ciel=Math.atan2(g.y,g.x)-PI/2,sila=Math.hypot(g.x,g.y),od=Math.atan2(Math.sin(ciel-fi),Math.cos(ciel-fi));
  if(prvy||pokoj){fi=ciel+(pokoj?0:2);w=0;prvy=false;}else if(dt){dq.copy(q0).invert().multiply(q);const d=-2*dq.z*Math.sign(dq.w||1);w+=(13*(1-mimo)*(1-drz)*sila*Math.sin(od)+16*drz*Math.sin(.855-fi)-(.32+2*mimo+6*drz)*w)*dt;const k=w*dt+d;fi+=k;}
  q0.copy(q);rotor.rotation.z=fi;U.uFi.value=fi;U.uInv.value.copy(grp.matrixWorld).invert();// kladka je na vačke: výkyv páky sleduje jej výstrednosť v smere ku kladke; pri pohybe dopredu sa jemné koleso posunie o zub
  const p=3.6*Math.cos(fi+PI/2-.276)/115;if(dt)nat+=Math.max(0,p-pk)*16;pk=p;paka.rotation.z=p;jemne.rotation.z=-nat*TAU/96;strieb.rotation.z=TH-PI/28+nat*.004-vin*36/28;medene.rotation.z=TH+PI-nat*.004*28/36+vin;}
 // ---------- rozobratie: s = 0 zložené … 1 zotrvačka je pred kamerou. Poradie ako pri servise: skrutka poistky, poistka, rotor, skrutka kohútika a potom kohútik spolu so zotrvačkou, ktorá na ňom visí na vlásku.
 // kam = miesto a natočenie detailu vo svete, bok = miesto odloženého rotora vo svete, rychlost = spomalenie kmitu zotrvačky
 const us=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*x*(x*(6*x-15)+10);},v1=new THREE.Vector3(),v2=new THREE.Vector3(),qc=new THREE.Quaternion();
 // p = 0 poistka rotora je na mieste … 1 je odložená aj so skrutkou; až potom ide rotor
 const mP=new THREE.Vector3(64,-55,34),osP=new THREE.Vector3(-.656,-.755,0);
 function rozober(s,p,kam,bok,rychlost=1){grp.updateWorldMatrix(true,false);// postup ako pri servise: rotor preč, vykrútiť skrutku mostíka, odložiť ju a až potom zdvihnúť mostík aj so zotrvačkou
  const a=us(0,.07,s),b=us(.03,.24,s),c=Math.max(0,Math.min(1,(s-.29)/.21)),c2=us(.49,.58,s),h=us(.58,.65,s),i=us(.62,.73,s),j=us(.69,1,s);mimo=a;
  {drz=us(0,.12,p);U.uPo.value=us(.5,.68,p);const c=Math.max(0,Math.min(1,(p-.12)/.34)),z=us(.44,.60,p),n=us(.60,.70,p),t=us(.66,.84,p),d=us(.80,1,p);
   v2.copy(bok.skrutkaP);grp.worldToLocal(v2);skrP.position.set(69,-60,30*c).lerp(v2,z);skrP.rotation.z=c*4*TAU;
   // pliešok sa vysunie zo zárezu, vonkajší koniec sa nadvihne a popod rotor sa vytiahne von
   poistka.quaternion.setFromAxisAngle(osP,.19*n);const o=5*us(.54,.62,p)+62*t;v1.copy(mP).setZ(0).applyQuaternion(poistka.quaternion);v1.x+=.755*o;v1.y-=.656*o;v1.z+=34+.19*62*t+70*us(.72,.92,p);
   v2.copy(bok.poistka);grp.worldToLocal(v2);poistka.position.lerpVectors(v1,v2,d).sub(v2.copy(mP).applyQuaternion(poistka.quaternion));}
  v1.set(0,0,95*a);v2.copy(bok.rotor);grp.worldToLocal(v2);rotor.position.lerpVectors(v1,v2,b);rotor.rotation.x=-.5*b;rotor.rotation.y=.55*b;
  // skrutka sa odloží k okraju puzdra
  v2.copy(bok.skrutka);grp.worldToLocal(v2);skr.position.set(100,-160,46*c).lerp(v2,c2);skr.rotation.z=c*4*TAU;
  // zotrvačka najprv vykĺzne spod previsu mosta smerom k okraju a až potom sa zdvihne
  v1.set(BX-4*h,BY-32*h,5*h+70*i);v2.copy(kam.p);grp.worldToLocal(v2);srdce.position.lerpVectors(v1,v2,j);grp.getWorldQuaternion(qc).invert().multiply(kam.q);srdce.quaternion.set(0,0,0,1).slerp(qc,j);const zv=1+(kam.zv-1)*j;srdce.scale.setScalar(zv);kohut.scale.setScalar(zv);srdce.position.sub(v1.copy(kam.stred).multiplyScalar(zv*j).applyQuaternion(srdce.quaternion));kohut.quaternion.copy(srdce.quaternion);kohut.position.set(-BX*zv,-BY*zv,0).applyQuaternion(srdce.quaternion).add(srdce.position);
  vybrata=h>.02;tempo=rychlost;U.uRz.value=1-a;U.uVol.value=us(.57,.65,s);U.uSt.value=1-.3*us(.69,1,s);}
 // ---------- servisná ukážka. kv: vidno kotvu, zd: výseč uhla zdvihu, be: čiary odchýlky, zh: pohľad zhora (kohútik odíde nabok a kameň s kotvou presvitajú), na: nástroj,
 // stoj: zotrvačka stojí, toc: pootočenie objímky, pust: podiel opravy, ktorý už koleso po povolení dobehlo (1 = kameň je na osi)
 function servis({kv=0,zd=0,be=0,zh=0,na=0,stoj=0,toc=0,pust=0,tl=0}={}){U.uDe.value=1-tl;
  // kohútik sa nadvihne a odíde nabok v smere svojho ramena, na konci sa rovnakou cestou vráti
  kohut.visible=zh<.99;v1.set(330*zh,-70*zh,60*Math.min(1,zh*4)).multiplyScalar(srdce.scale.x).applyQuaternion(srdce.quaternion);kohut.position.add(v1);
  // objímka sa točí, koleso stojí: vlások sa napne presne o to, o čo sa odchýlka zmenší; po pustení sa všetko vráti do pokoja aj s kameňom
  odch=ODCH*(1-toc);silaK=1-stoj;napnut=ODCH*(toc-pust);
  ukaz.visible=kv>.01;const x=zh>.5;
  const cast=(g,o)=>g.traverse(m=>{if(m.isMesh){m.material.opacity=o;m.material.depthTest=!x;m.renderOrder=x?6:4;}});
  if(kv>.01){cast(vidG,kv*(x?.3+.45*zh:1-.5*zh));const dotyk=Math.abs(uhK)<LIFT?1:0;zdvih.material.opacity=zd*(.16+.5*dotyk);for(const m of okraj)m.material.opacity=zd*.9;os.material.opacity=Math.min(1,be*3);os.scale.setScalar(Math.max(.01,us(0,.6,be)));lucK.scale.setScalar(Math.max(.01,us(.35,1,be)));lucK.material.opacity=be*.95;klin.material.opacity=be*stoj*stoj*.34;if(be*stoj>.01)natocKlin(uhK);lucK.rotation.z=uhK;for(const m of farby)m.renderOrder=7;}
  kamenG.traverse(m=>{if(m.isMesh){m.material.depthTest=!x;m.renderOrder=x?8:3;m.material.opacity=x?.9:1;}});
  nastroj.visible=na>.01;if(na>.01){const a=SLOT*PI/180,d=70*(1-na),n=.95;nastroj.rotation.set(0,n,0);nastroj.rotation.order='ZYX';nastroj.rotation.z=a;nastroj.position.set((8.2+d*Math.sin(n))*Math.cos(a),(8.2+d*Math.sin(n))*Math.sin(a),20.6+d*Math.cos(n));nastroj.traverse(m=>{if(m.isMesh){m.material.opacity=Math.min(1,na*1.6);m.renderOrder=9;}});}
 }
 const nastav=o=>{if('sila'in o)SILA=o.sila;if('stoji'in o)stoji=o.stoji;if('vin'in o)vin=o.vin;if('tempo'in o)tempo=o.tempo;if('vybrata'in o)vybrata=o.vybrata;if('drz'in o)drz=o.drz;if('mimo'in o)mimo=o.mimo;if('ohyb'in o)ohyb=o.ohyb;};
 // vzdialenosť kameňa od spojnice v radiánoch: podľa nej viewer spomalí čas pri prechode vidlicou
 const odStredu=()=>Math.abs(uhK);
 if(rozklad)return{grp,zaklad,mosty,skrutky:VS,rotor,poistka,skrP,kohut,skr,srdce,kotva,paka,kolesa:{stred,tretie,stvrte,krokove,strieb,medene,jemne},chod,servis,nastav,odStredu,pusti:()=>{prvy=true;servis();},mat,os:[BX,BY],spodok,
  vlasok:{SN,ZV,TK,QX,QY,pruzina},kit:{kopa,doska,rot,kamen,skrutka,drot,koleso,kruh,jama,cap,cesta,volna}};
 grp.scale.setScalar(1.24/R);grp.quaternion.setFromRotationMatrix(Mx.makeBasis(new THREE.Vector3(0,1,0),new THREE.Vector3(1,0,0),new THREE.Vector3(0,0,-1)));grp.position.z=-.36;
 // ---------- vnútro puzdra a dekla: osadenie pre tesnenie a závit (rovina hodiniek, nie strojčeka)
 const sus=(p,m)=>{const e=new THREE.LatheGeometry(p.map(e=>V2(...e)),160);e.rotateX(PI/2);boxuv(e);const o=new THREE.Mesh(e,m);o.castShadow=o.receiveShadow=true;return o;},zavit=(r,z0,z1,n,h)=>[...Array(n*2+1)].map((_,i)=>[r-(i%2?h:0),z0+(z1-z0)*i/(n*2)]),
  mk=M.steel_bezel.clone(),mz=M.steel_polished.clone();mk.vertexColors=mz.vertexColors=false;mz.roughness=.3;
 const puzdro=new THREE.Group(),veko=new THREE.Group();
 puzdro.add(sus([[1.53,-.612],[1.505,-.612],[1.492,-.600]],mk),sus([[1.492,-.600],...zavit(1.488,-.592,-.512,5,.016),[1.488,-.505]],mz),sus([[1.488,-.505],[1.40,-.505],[1.395,-.498],[1.395,-.478],[1.30,-.478],[1.292,-.472],[1.262,-.45]],mk),sus([[1.262,-.45],[1.262,-.30],[1.1,-.30]],mk));
 veko.add(sus([[1.46,-.64],...zavit(1.474,-.63,-.53,6,.016),[1.462,-.522],[1.36,-.522],[1.345,-.535],[1.33,-.70],[1.20,-.765],[.01,-.775]],mk));
 return{grp,puzdro,veko,spodok,chod,osvetli,rozober,servis,os:[-VX,-VY],odStredu,volne:[kohut,skr,srdce,poistka,skrP],srdce:[srdce,kohut],rotor,blizko:U.uBl,mierPoistka:v=>grp.localToWorld(v.set(50,-43,34)),mierSkrutka:v=>grp.localToWorld(v.set(50,-145,30)),pusti:()=>{prvy=true;servis();}};
}
