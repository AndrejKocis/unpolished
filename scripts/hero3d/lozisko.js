// Rez ložiskom tretieho kolesa pre stránku Servis: mostík, kameň, čap, doska a nástroje. 1 mm = 300 dielikov, os kolesa je zvislá, +y je vonkajšia strana mostíka.
// Kameň sa do mostíka lisuje z vnútornej strany, rovnou plochou ku kolesu a olejovou jamkou von. Vôľa je kvôli viditeľnosti mierne zväčšená.
import {us} from './poruchy.js';
const PI=Math.PI,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k,cla=(v,a,b)=>v<a?a:v>b?b:v;
// vnútorná plocha horného a spodného kameňa, rameno hriadeľa, polomer čapu a otvoru, vonkajší polomer kameňa
const HK=130,SK=-170,RAM=110,RC=24,RO=27,RK=192,VOLA=HK-RAM;
export function lozisko({THREE,K,mat,lampa,oblec}){
 const V2=(x,y)=>new THREE.Vector2(x,y),G=()=>new THREE.Group(),{kopa,rot}=K.kit,grp=G();grp.rotation.x=38*PI/180;grp.visible=false;
 const M=(c,rough,o={})=>new THREE.MeshPhysicalMaterial({color:new THREE.Color(...c),roughness:rough,metalness:1,side:THREE.DoubleSide,envMap:lampa,...o}),
  m={most:M([.74,.73,.70],.46,{envMapIntensity:2.3}),rez:M([.80,.60,.30],.42),doska:M([.70,.67,.60],.5,{envMapIntensity:2.3}),zlato:mat.zlato,ocel:M([.60,.61,.63],.16),cap:M([.66,.67,.69],.10),kalena:M([.44,.45,.48],.42,{envMapIntensity:2}),nastroj:M([.42,.43,.46],.38,{envMapIntensity:1.5}),vystr:M([.60,.61,.63],.34,{envMapIntensity:2.4}),pilnik:M([.66,.67,.69],.3,{envMapIntensity:2.4}),diera:M([.045,.04,.04],.8,{metalness:0}),rezO:M([.50,.51,.53],.4),mosadz:M([.80,.60,.30],.28),modra:M([.05,.09,.26],.2),kamen:M([.20,.06,.05],.95,{metalness:0}),
   rubin:M([.40,.008,.075],.05,{metalness:0,clearcoat:1,clearcoatRoughness:.03,emissive:0x3a0414,emissiveIntensity:.3}),rubinR:M([.42,.012,.07],.2,{metalness:0,clearcoat:.8,emissive:0x3a0412,emissiveIntensity:.3}),
   olej:M([.92,.60,.16],.03,{metalness:0,clearcoat:1,emissive:0x5a3404,emissiveIntensity:.5}),hrdza:M([.16,.10,.06],.9,{metalness:0})};
 const ploche=(c,o=1)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,side:THREE.DoubleSide,toneMapped:false});
 // plášť rotačného telesa: ostré hrany profilu ostanú ostré, oblé sú hladké. tvar: dodatočná deformácia bodu
 const plast=(g,p,a0=0,a1=TAU,n=72,tvar)=>{const s=p.length-1,N=[],P=[],Q=[],ix=[];for(let i=0;i<s;i++){const dx=p[i+1][0]-p[i][0],dy=p[i+1][1]-p[i][1],l=Math.hypot(dx,dy)||1;N.push([dy/l,-dx/l]);}
  for(let i=0;i<s;i++){const k=j=>{const a=N[i],b=N[j];if(!b||a[0]*b[0]+a[1]*b[1]<.75)return a;const l=Math.hypot(a[0]+b[0],a[1]+b[1]);return[(a[0]+b[0])/l,(a[1]+b[1])/l];},na=k(i-1),nb=k(i+1),z=P.length/3;
   for(let j=0;j<=n;j++){const u=a0+(a1-a0)*j/n,S=Math.sin(u),C=Math.cos(u);for(const[q,t]of[[p[i],na],[p[i+1],nb]]){const v=[q[0]*S,q[1],q[0]*C];if(tvar)tvar(v);P.push(...v);Q.push(t[0]*S,t[1],t[0]*C);}if(j<n){const b=z+j*2;ix.push(b,b+2,b+1,b+1,b+2,b+3);}}}
  const f=(k,a)=>{const o=g.attributes[k];if(o&&o.array.length===a.length){o.array.set(a);o.needsUpdate=true;}else g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),3));};f('position',P);f('normal',Q);if(!g.index||g.index.count!==ix.length)g.setIndex(ix);return g;};
 const sit=(g,mt,rodic)=>{const o=new THREE.Mesh(g,mt);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;rodic.add(o);return o;},cele=(p,mt,r,n)=>sit(plast(new THREE.BufferGeometry(),p,0,TAU,n),mt,r);
 // polovica telesa za rovinou rezu (z < 0) a dve plochy rezu; profil je uzavretý mnohouholník
 const pol=(p,mt,mr,r,tvar)=>{sit(plast(new THREE.BufferGeometry(),[...p,p[0]],PI/2,PI*1.5,64,tvar),mt,r);for(const s of[1,-1]){const g=new THREE.ShapeGeometry(new THREE.Shape(p.map(([x,y])=>{const v=[x*s,y,0];if(tvar)tvar(v);return V2(v[0],v[1]);})));sit(g,mr,r);}};
 // diel s vlastnou priehľadnosťou
 const diely=[],hotovo=(g,o=2)=>{const ms=[...new Set(oblec(g,{value:1},o))].map(x=>[x,x.opacity]),d={g,ms,ukaz(v){g.visible=v>.01;for(const[x,z]of ms){x.opacity=z*v;x.depthWrite=v>.6;}}};diely.push(d);return d;};
 // preblikávanie dielu, o ktorý ide
 const blik=(d,o,cas)=>{for(const[x]of d.ms){const z=x.userData.ziar??=[x.emissive.clone(),x.emissiveIntensity],k=o*(.5-.5*Math.cos(cas*4.2));x.emissive.copy(z[0]).lerp(RUZ,k);x.emissiveIntensity=mix(z[1],.75,k);}},RUZ=new THREE.Color(0xe0457f);
 // ---------- horný mostík a doska so spodným kameňom. Mostík je z mosadze s povrchovou úpravou, preto je v reze žltý.
 const jamkaR=[...Array(9)].map((_,i)=>{const t=i/8;return[mix(RO,150,t),45+45*Math.pow(t,1.7)];}),KAMEN=[[RO,0],...jamkaR,[RK-10,90],[RK,82],[RK,6],[RK-5,0]];
 const povrch=r=>{for(let i=1;i<9;i++)if(r<=jamkaR[i][0])return mix(jamkaR[i-1][1],jamkaR[i][1],(r-jamkaR[i-1][0])/(jamkaR[i][0]-jamkaR[i-1][0]));return 90;};
 const most=G(),telo=G();most.add(telo);grp.add(most);pol([[RK,0],[RK,90],[RK+4,96],[250,172],[258,180],[412,180],[420,172],[420,0]],m.most,m.rez,telo);sit(plast(new THREE.BufferGeometry(),[[RK+5,97],[250.5,171],[258,180.6]],PI/2,PI*1.5,64),m.zlato,telo);
 const Dmost=hotovo(telo),stena=G();most.add(stena);sit(plast(new THREE.BufferGeometry(),[[RK-.8,2],[RK-.8,88]],PI/2,PI*1.5,64),m.hrdza,stena);const Dstena=hotovo(stena,3);
 const spod=G();grp.add(spod);pol([[RK,-180],[420,-180],[420,0],[RK,0]],m.doska,m.rez,spod);pol(KAMEN.map(([r,y])=>[r,-y]),m.rubin,m.rubinR,spod);spod.position.y=SK;const Dspod=hotovo(spod);
 // ---------- kamene: prasknutý, vydretý do oválu a nový
 const kam=tvar=>{const g=G(),t=G();most.add(g);g.add(t);pol(KAMEN,m.rubin,m.rubinR,t,tvar);return{g,t,...hotovo(t)};};
 const OV=15,prask=kam(),vydr=kam(v=>{const r=Math.hypot(v[0],v[2]);if(v[0]>0&&r<60)v[0]+=OV*(v[0]/r)**2*(1-us(28,60,r));}),novy=kam();
 // trhlina: lomená stužka po povrchu kameňa od otvoru k okraju
 const stuzka=(b,w,mt,r,o)=>{const P=[],ix=[];b.forEach((q,i)=>{const a=b[Math.max(0,i-1)],c=b[Math.min(b.length-1,i+1)],dx=c[0]-a[0],dz=c[2]-a[2],l=Math.hypot(dx,dz)||1,s=(typeof w==='function'?w(i/(b.length-1)):w)/2;P.push(q[0]-dz/l*s,q[1],q[2]+dx/l*s,q[0]+dz/l*s,q[1],q[2]-dx/l*s);if(i<b.length-1){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2);}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setIndex(ix);const e=new THREE.Mesh(g,mt);e.renderOrder=o;e.frustumCulled=false;r.add(e);return e;};
 const sum=i=>Math.sin(i*12.9898)*43758.5453%1,lom=(u,r0,r1,vys,n=16,k=1)=>[...Array(n+1)].map((_,i)=>{const r=mix(r0,r1,i/n),a=u+(k*(7*sum(i+u*9)+9*Math.sin(i*.8+u)))/Math.max(r,46);return[r*Math.sin(a),vys(r),r*Math.cos(a)];});
 const ciern=ploche(0x1a020b),lesk=ploche(0xffc9d8,.75),zatek=ploche(0xe0a038,.8),TRH=[[3.42,RO,RK],[3.95,88,RK],[2.35,RO,140]];let tok;
 for(const[u,a,b]of TRH){const h=lom(u,a,b,r=>povrch(r)+1.2);stuzka(h,t=>4.6*(1-.55*t),ciern,prask.g,4);stuzka(h.map(([x,y,z])=>[x+2.6,y+.3,z+1.5]),1.5,lesk,prask.g,4);stuzka(lom(u,a,b,()=>-1.2),t=>4.6*(1-.55*t),ciern,prask.g,4);if(u===3.42)tok=stuzka(lom(u,a,b,r=>povrch(r)+.7),t=>19*(1-.5*t),zatek,prask.g,3);}
 {// trhlina v ploche rezu a vyštiepený okraj otvoru
  const b=[[88,0],[93,14],[86,27],[95,41],[90,55],[96,66]].map(([x,y])=>V2(x,y)),p=[];b.forEach(v=>p.push(V2(v.x-1.7,v.y)));b.slice().reverse().forEach(v=>p.push(V2(v.x+1.7,v.y)));const o=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(p)),ciern);o.position.z=1;o.renderOrder=4;prask.g.add(o);
  const c=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([V2(RO-1,45),V2(RO+22,48),V2(RO+15,38),V2(RO+10,33),V2(RO+4,24),V2(RO-1,22)])),ciern);c.position.z=1;c.renderOrder=4;prask.g.add(c);}
 // ---------- olej v jamke: hladina sa pri čape dvíha
 const olej=G(),olG=new THREE.BufferGeometry(),olR=[1,-1].map(()=>new THREE.BufferGeometry());most.add(olej);sit(olG,m.olej,olej);olR.forEach(g=>sit(g,m.olej,olej));const Dolej=hotovo(olej,3);for(const[x,z]of Dolej.ms){x.userData.z=z;}let olN=-1;const olejF=new THREE.Color(.92,.60,.16),olejS=new THREE.Color(.10,.055,.03);
 const hladina=q=>{if(Math.abs(q-olN)<.002)return;olN=q;const R=mix(RO+3,128,q),y=povrch(R),p=[[RC+.5,8]];for(let i=0;i<=8;i++){const r=mix(RO,R,i/8);p.push([r-.1,povrch(r)+.6]);}for(let i=8;i>=0;i--){const t=i/8;p.push([mix(RC+.5,R,t),y+1.2-14*q*Math.sin(t*PI)*.5+16*q*(1-t)**3]);}
  plast(olG,[...p,p[0]],PI/2,PI*1.5,48);olR.forEach((g,i)=>{const s=i?-1:1,h=new THREE.ShapeGeometry(new THREE.Shape(p.map(([x,y])=>V2(x*s,y))));g.copy(h);h.dispose();});};
 // ---------- hriadeľ tretieho kolesa s pastorkom; horný čap má premenlivý tvar
 const hr=G(),nak=G(),tocka=G(),OSN=SK-45;grp.add(hr);hr.add(nak);nak.add(tocka);nak.position.y=OSN;tocka.position.y=-OSN;
 const dolu=G(),hore=G(),capG=G(),kolo=G();tocka.add(dolu,hore,capG,kolo);
 cele([[.01,-264],[16,-263],[22,-258],[RC,-250],[RC,SK+4],[RC+4,SK],[40,SK],[45,SK+6],[45,18],[74,18],[74,62],[68,66],[45,66]],m.ocel,dolu,64);{const k=kopa();K.kit.koleso(k,'ocel',150,10,48,-128,-22,0);const g=k.hotovo(G());g.rotation.x=-PI/2;dolu.add(g);}const Ddolu=hotovo(dolu);
 cele([[45,66],[45,RAM-6],[40,RAM],[RC,RAM]],m.ocel,hore,64);const Dhore=hotovo(hore,5);
 const capGeo=new THREE.BufferGeometry();sit(capGeo,m.cap,capG);const Dcap=hotovo(capG,3);let capN='';
 // dr: hĺbka vydretia 0…1,6, le: o koľko ho leštenie zarovnalo, sk: skrátenie čapu pri vŕtaní nového
 const tvarCapu=(dr,le,sk)=>{const k=dr.toFixed(3)+le.toFixed(3)+sk.toFixed(3);if(k===capN)return;capN=k;const p=[],L=mix(104,.5,sk),n=78;for(let i=0;i<=n;i++){const y=i/n*L,t=us(10,24,y)*(1-us(56,72,y)),ry=.72+.13*Math.sin(y*.95)+.07*Math.sin(y*2.3+1),zl=RC-9.5*dr*t*ry,hl=RC-9.5*Math.min(1,dr)*.34*le,o=y>96?Math.sqrt(Math.max(0,1-((y-96)/8)**2)):1;p.push([Math.max(.01,Math.min(mix(zl,Math.min(zl+9.5*dr*le,hl),le),RC)*(.55+.45*o)),RAM+y]);}p.push([.01,RAM+L+.3]);plast(capGeo,p,0,TAU,64);};
 const rovina=new THREE.Plane(),nv=new THREE.Vector3(),bod=new THREE.Vector3();
 {const s=new THREE.Shape();s.absarc(0,0,172,0,TAU);const e=(t,z)=>{const g=new THREE.ExtrudeGeometry(t,{depth:38,bevelEnabled:false,curveSegments:48});g.rotateX(-PI/2);g.translate(0,22,0);const o=sit(g,z,kolo);return o;};for(let i=0;i<=5;i++){let t=s;if(i){const a=i/5*TAU,c=Math.cos(a),d=Math.sin(a),f=(x,y)=>V2(x*c-y*d,x*d+y*c);t=new THREE.Shape([f(150,-44),f(430,-34),f(430,34),f(150,44)]);}e(t,m.mosadz);}}
 const Dkolo=hotovo(kolo);for(const[x]of Dkolo.ms){x.clippingPlanes=[rovina];x.clipShadows=true;x.side=THREE.FrontSide;}const vnut=new THREE.MeshBasicMaterial({color:new THREE.Color(.50,.34,.13),side:THREE.BackSide,clippingPlanes:[rovina],transparent:true});for(const o of[...kolo.children]){const q=new THREE.Mesh(o.geometry,vnut);q.renderOrder=2;q.frustumCulled=false;kolo.add(q);}
 // ---------- lis na kamene: razník o niečo užší než kameň, podložka s o niečo širším otvorom, päťhranný výstružník
 const razG=G(),razV=G();grp.add(razG);razG.add(razV);cele([[.01,0],[RK-12,0],[RK-7,5],[RK-7,60],[RK-20,72],[96,84],[96,620]],m.ocel,razV,72);const Draz=hotovo(razV);
 const kovG=G();grp.add(kovG);pol([[RK+10,-150],[RK+10,-4],[RK+14,0],[372,0],[380,-8],[380,-150]],m.nastroj,m.rezO,kovG);const Dkov=hotovo(kovG);
 const vysG=G(),vysT=G();grp.add(vysG);vysG.add(vysT);{const a=new THREE.CylinderGeometry(RK+6,RK-52,330,5,1).toNonIndexed();a.computeVertexNormals();a.translate(0,165,0);sit(a,m.vystr,vysT);cele([[RK+6,330],[RK-40,340],[70,350],[70,600]],m.mosadz,vysT,48);}const Dvys=hotovo(vysT);
 // ---------- čapovačka (Jacot): čap leží v polkruhovej drážke a leští sa plochou oceľou. Nástroje sú v súradniciach obrazovky, čap je zväčšený trikrát.
 const ZV=3,STC=RAM+52,jac=G(),lest=G();grp.add(jac,lest);{const R=RC*ZV+1.5,s=new THREE.Shape();s.moveTo(-190,-250);s.lineTo(190,-250);s.lineTo(190,-16);s.lineTo(178,-4);s.lineTo(R,-4);s.absarc(0,0,R,-.05,-PI+.05,true);s.lineTo(-178,-4);s.lineTo(-190,-16);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:330,bevelEnabled:true,bevelSize:4,bevelOffset:-4,bevelThickness:4,bevelSegments:2,curveSegments:40});g.rotateY(PI/2);g.translate(-148,0,0);sit(g,m.kalena,jac);}const Djac=hotovo(jac);
 {const g=new THREE.BoxGeometry(250,26,760);g.translate(-8,13,-320);sit(g,m.pilnik,lest);const h=new THREE.BoxGeometry(150,60,300);h.translate(-8,20,-840);sit(h,mat.tmavy??m.nastroj,lest);}const Dlest=hotovo(lest,4);
 // vrták, brúsny kotúč a oceľ na nový čap
 const vrt=G(),vrT=G(),drot=G(),kot=G(),koT=G();grp.add(vrt,drot,kot);vrt.add(vrT);kot.add(koT);cele([[.01,0],[RC*ZV-8,34],[RC*ZV-8,70],[RC*ZV-20,90],[RC*ZV-20,420],[120,450],[120,900]],m.ocel,vrT,40);for(const s of[0,PI]){const g=new THREE.BoxGeometry(6,330,20);g.translate(0,235,RC*ZV-16);g.rotateY(s);sit(g,m.nastroj,vrT);}vrt.rotation.z=-PI/2;const Dvrt=hotovo(vrT,4);
 cele([[.01,0],[RC*ZV-3,0],[RC*ZV-3,596],[RC*ZV-14,606],[.01,607]],m.modra,drot,56);drot.rotation.z=-PI/2;const Ddrot=hotovo(drot,4);cele([[.01,0],[230,0],[236,6],[236,54],[230,60],[60,60],[60,500]],m.kamen,koT,80);kot.rotation.z=-PI/2;const Dkot=hotovo(koT,4);
 const dieraG=G();grp.add(dieraG);cele([[.01,-318],[RC*ZV-9.5,-318],[RC*ZV-9.5,0]],m.diera,dieraG,40);dieraG.rotation.z=-PI/2;const Ddiera=hotovo(dieraG,3);
 // ---------- olejnička s kvapkou a značky: pôvodný obrys čapu a výšková vôľa
 const ihla=G(),ihT=G();grp.add(ihla);ihla.add(ihT);cele([[.01,0],[9,6],[13,22],[7,50],[11,220],[30,330],[30,900]],m.ocel,ihT,32);ihT.rotation.set(-.35,0,-.5);const Dihla=hotovo(ihT,6),kvap=sit(new THREE.SphereGeometry(20,32,24),m.olej.clone(),ihla);kvap.material.transparent=true;kvap.renderOrder=7;kvap.scale.y=1.25;
 const znacka=(w,h,c,r)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),ploche(c,0));o.material.depthTest=o.material.depthWrite=false;o.renderOrder=12;r.add(o);return o;},obrys=[1,-1].map(s=>{const o=znacka(1.3,104,0xd9a441,hr);o.position.set(s*RC,RAM+50,0);return o;}),pas=znacka(1,1,0xe0457f,grp),linky=[0,1].map(()=>znacka(330,2.6,0xd9a441,grp));
 let uhol=0;const jemne=x=>us(0,1,x);
 function nastav(H,dej,cas,dt){const v=us(0,.8,H.lab);grp.visible=v>.01;if(!grp.visible)return;
  const e=jemne(H.lab);grp.scale.setScalar(mix(.22,.80,e));const gz=mix(120,520,e);grp.position.set(0,-.364*gz,gz);
  const z=jemne(H.zos),pz=jemne(H.pz),stary=dej==='cap'?vydr:prask,vym=1-us(0,.35,H.zos),hm=1-us(0,.3,H.pz),K0=v*hm,posun=-175*z;
  // mostík sa obráti vnútornou stranou nahor a ľahne si na podložku
  const str=HK+90;most.rotation.z=PI*z;most.position.set(0,mix(HK,2*str-HK,z)+120*Math.sin(PI*z)+posun,0);
  Dmost.ukaz(K0);Dstena.ukaz(K0*(H.tl>.3?1-H.vy:0));const vn=v*vym;Dspod.ukaz(vn*hm);spod.position.y=SK-120*(1-vym);
  // starý kameň ide von cez vonkajšiu stranu, nový príde z vnútornej; H.kh: posun nového kameňa (− hlbšie ku kolesu)
  const sv=H.tl<1?K0*(1-us(.9,1,H.tl)):0;for(const k of[prask,vydr]){const o=k===stary?sv:0;k.g.visible=o>.01;k.ukaz(o);k.g.position.y=330*H.tl*H.tl;}for(const[x,o]of[[ciern,1],[lesk,.75]])x.opacity=o*sv;zatek.opacity=.8*sv*us(0,.1,H.pr);tok.visible=H.pr>.01;tok.geometry.setDrawRange(0,Math.round(16*H.pr)*6);
  const nk=H.nk,na=K0*us(0,.18,nk),ny=-300*(1-us(0,.45,nk))-90*(1-us(.5,1,nk));novy.ukaz(na);novy.g.visible=na>.01;novy.g.position.y=(nk<1?ny:0)+16*H.kh;
  // razník sleduje kameň, ktorý práve tlačí
  const rs=us(0,.3,H.ra),py=H.tl<1&&nk<=0?330*H.tl*H.tl:ny,vr=mix(HK,2*str-HK,1)+posun;Draz.ukaz(v*rs*z);razG.position.y=vr-(H.tl<1&&nk<=0?Math.min(py,112):nk>.45?py:-330)+300*(1-jemne(H.ra));
  Dkov.ukaz(v*us(.45,1,H.zos)*hm);kovG.position.y=mix(HK+180,2*str-HK-180,1)+posun-160*(1-us(.3,1,H.zos));
  Dvys.ukaz(v*us(0,.2,H.vs)*z);vysG.position.y=vr+260-430*jemne(H.vy)*us(0,.2,H.vs)+120*(1-H.vs);vysT.rotation.y=-H.vy*3.2*TAU;
  // olej patrí do jamky, špinavý je tmavý
  const ol=H.ol*(1-.96*(dej==='kamen'&&nk<.5?H.pr:0));Dolej.ukaz(K0*us(.0,.12,ol)*(1-us(0,.2,H.zos)));if(ol>.01)hladina(ol);for(const[x,q]of Dolej.ms){x.color.lerpColors(olejF,olejS,H.sp);x.opacity=q*mix(.62,.92,H.sp)*K0*us(0,.12,ol)*(1-us(0,.2,H.zos));x.emissiveIntensity=.5*(1-H.sp);x.depthWrite=false;}olej.position.y=nk>=1?16*H.kh:0;
  // hriadeľ: vôľa je miesto medzi ramenom a kameňom, vo vydretom otvore sa nakláňa; pri leštení leží vodorovne a točí sa sem a tam
  const vola=Math.max(0,VOLA+16*H.kh),dvih=vola*(.5-.5*Math.cos(cas*2.4))*H.hyb,nakl=nk<.5&&dej==='cap'?.036*Math.min(1,H.op+.2)*(1-us(0,.3,H.zos))*(1-pz)*(1+.22*Math.sin(cas*2.1)*H.tc):H.kh>0?.012*H.kh*Math.sin(cas*1.7)*H.hyb:0;
  hr.scale.setScalar(mix(1,ZV,pz));hr.rotation.z=-PI/2*pz;hr.position.set(-STC*ZV*pz,(dvih-90*(1-vym))*(1-pz),0);nak.rotation.z=-nakl;
  const tah=Math.sin(cas*3.1);uhol-=dt*.55*H.tc*(vola>1?1:0)*(1-pz);tocka.rotation.y=uhol-1.5*tah*H.br*H.ja-cas*6*H.ot2;
  const hv=v*Math.max(vym,us(.05,.4,H.pz));Ddolu.ukaz(hv);Dkolo.ukaz(hv*(1-us(0,.5,H.pz)));vnut.opacity=hv*(1-us(0,.5,H.pz));
  // nový čap: 1 zbrúsenie, 2 vŕtanie, 3 vrták von, 4 nasunutie ocele, 5 skrátenie a doleštenie
  const ri=H.ri,k1=us(0,1,ri),k2=us(1,2,ri),k3=us(2,3,ri),k4=us(3,4,ri),k5=us(4,5,ri),rtg=us(.9,1.3,ri)*(1-us(4,4.5,ri));
  Dhore.ukaz(hv*(1-.72*rtg));for(const[x]of Dhore.ms)x.depthWrite=rtg<.01;tvarCapu(ri>4?0:H.op,ri>4?0:H.le,ri>4?0:k1);Dcap.ukaz(hv*(ri>4?k5:ri>1?0:1));for(const[x]of Dcap.ms){const d=ri>4?0:Math.min(1,H.op)*(1-H.le);x.roughness=mix(.07,.46,d);x.color.setRGB(mix(.68,.44,d),mix(.69,.39,d),mix(.71,.35,d));}
  const cx=(RAM-STC)*ZV;dieraG.position.set(cx,0,0);Ddiera.ukaz(hv*us(1.05,1.3,ri)*(1-us(4,4.3,ri)));dieraG.scale.y=Math.max(.01,k2);
  Dvrt.ukaz(v*pz*us(1.03,1.15,ri)*(1-us(2.6,3,ri)));vrt.position.x=cx+mix(330,0,us(.95,1.25,ri))-318*us(1.2,2,ri)+700*k3;vrT.rotation.y=-cas*9*(ri<2.3?1:0);
  Ddrot.ukaz(v*pz*us(2.9,3.15,ri)*(1-us(4.8,5,ri)));drot.position.x=cx-322+760*(1-k4);drot.scale.set(1,mix(1,.99,k5),1);
  Dkot.ukaz(v*pz*us(0,.1,ri)*(1-us(.9,1.05,ri)));kot.position.x=cx+mix(104*ZV+60,2,k1)+220*us(.9,1.05,ri);koT.rotation.y=cas*7;
  const ja=jemne(H.ja);Djac.ukaz(v*pz*us(0,.4,H.ja));jac.position.y=-220*(1-ja)-3;Dlest.ukaz(v*pz*us(.3,1,H.ja)*us(0,.3,H.ls));lest.position.set(6*Math.sin(cas*1.1),RC*ZV-9.5*ZV*.34*H.le*Math.min(1,H.op)+150*(1-jemne(H.ls)),-10+70*tah*H.br);
  obrys.forEach((o,i)=>{o.visible=H.ob>.01;o.material.opacity=H.ob*v*(i?1:1-us(0,.3,H.ja));});
  Dihla.ukaz(v*us(0,.3,H.iv));ihla.visible=H.iv>.01;ihla.position.set(30,HK+62+150*(1-jemne(H.iv)),16);kvap.visible=ol<.35&&H.iv>.05;kvap.material.opacity=.8*us(0,.4,H.iv);kvap.scale.setScalar(Math.max(.05,1-ol*2.6));
  const a=RAM,b=HK+(nk>=1?16*H.kh:0);linky[0].position.set(205,a,0);linky[1].position.set(205,b,0);pas.scale.set(330,Math.max(.1,b-a),1);pas.position.set(205,(a+b)/2,0);for(const o of linky)o.visible=H.mv>.01,o.material.opacity=H.mv*v;pas.visible=H.mv>.01;pas.material.opacity=.55*H.mv*v;
  for(const d of[prask,vydr])blik(d,H.mu,cas);
  grp.updateMatrixWorld(true);nv.set(0,0,-1).transformDirection(grp.matrixWorld);rovina.setFromNormalAndCoplanarPoint(nv,bod.setFromMatrixPosition(grp.matrixWorld));}
 // ---------- to isté poškodenie na kameni v strojčeku
 const vSt=(()=>{const g=G();g.position.set(-68,37,0);K.mosty.mk.add(g);const c=ploche(0x12020a),l=ploche(0xffb9cc,.7),q=14.4/RK,t=G(),d=G();g.add(t,d);for(const[u,a,b]of TRH){const h=lom(u,a+14,b,r=>22.7-1.9*(1-us(30,150,r)));const f=h.map(([x,y,z])=>[x*q,y,z*q]),pr=(b,w,m,dz)=>{const e=stuzka(b.map(([x,y,z])=>[x,0,z]),w,m,t,1);const P=e.geometry.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),j=i>>1;P.setXYZ(i,x,-z,b[j][1]+dz);}};pr(f,w=>.62*(1-.5*w),c,0);pr(f.map(([x,y,z])=>[x+.34,y,z+.16]),.2,l,.05);}
  const r=new THREE.Mesh(new THREE.RingGeometry(3,8.2,48),new THREE.MeshBasicMaterial({color:0x140a06,transparent:true,opacity:.72,toneMapped:false}));r.position.z=22.5;d.add(r);return{t,d};})();
 return{grp,nastav,kit:{M,m,sit,cele,pol,plast,hotovo,ploche,blik},poskodenie(H,dej){vSt.t.visible=dej==='kamen'&&H.nk<.5;vSt.d.visible=dej==='cap'&&H.nk<.5;}};
}
