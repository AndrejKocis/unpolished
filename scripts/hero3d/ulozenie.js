// Rez uložením rotora pre stránku Servis: mostík samonaťahu, puzdro, os rotora so zárezom, poistka a nástroje.
// Rozmery osi, zárezu a poistky sú z kaliber.js (1 dielik strojčeka = 13 tu), +y je strana rotora. Opotrebenie je kvôli viditeľnosti zväčšené.
import {us} from './poruchy.js';
const PI=Math.PI,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k;
const RO=70,RP=200,DI=73,H0=-95,H1=100;   // polomer osi, puzdra a otvoru, spodok a vrch puzdra
export function ulozenie({THREE,mat,kit}){
 const{M,m,sit,cele,pol,plast,hotovo,ploche,blik}=kit,V2=(x,y)=>new THREE.Vector2(x,y),G=()=>new THREE.Group(),grp=G(),v=G();grp.rotation.x=38*PI/180;grp.visible=false;grp.add(v);v.position.y=-95;
 const bronz=M([.78,.50,.26],.34),bronzR=M([.72,.44,.20],.42),tuk=M([.86,.74,.42],.25,{metalness:0,clearcoat:.6}),tma=M([.07,.05,.04],.9,{metalness:0});
 // mostík je z poniklovanej mosadze, v reze je žltý; puzdro má tenký golier, ktorým dosadne
 const most=G();v.add(most);pol([[RP,H0],[RP,H1-8],[RP+10,H1],[520,H1],[520,H0]],m.most,m.rez,most);const Dmost=hotovo(most);
 const puzdro=(di,tvar)=>{const g=G(),t=G(),n=12;v.add(g);g.add(t);pol([...Array(n+1)].map((_,i)=>[di+(i===0||i===n?5:0),mix(H0,H1,i/n)]).concat([[RP-6,H1],[RP,H1-6],[RP,H0+6],[RP-6,H0]]),bronz,bronzR,t,tvar);return{g,...hotovo(t,3)};};
 // vydretý otvor: os sa nakláňala za ťažkou stranou rotora, hore sa vydrel vpravo, dole vľavo
 const stare=puzdro(DI,p=>{const r=Math.hypot(p[0],p[2]);if(r>110)return;const a=us(0,H1,p[1]),b=us(0,-H0,-p[1]);if(p[0]>0)p[0]+=24*a*(p[0]/r)**2;else p[0]-=20*b*(p[0]/r)**2;}),uzke=puzdro(62),nove=puzdro(DI);
 // starý tuk s oceľovým prachom na stene otvoru
 const spina=G();v.add(spina);for(const[y0,y1,r]of[[40,97,70],[-90,-40,69]])sit(plast(new THREE.BufferGeometry(),[[r-2,y0],[r+22,y0+4],[r+20,y1-4],[r-2,y1]],PI/2,PI*1.5,40),tma,spina);for(let i=0;i<26;i++){const a=PI/2+PI*((i*.618)%1),r=90+((i*37)%70),q=new THREE.SphereGeometry(3+i%4,8,6);q.translate(r*Math.sin(a),H1+2,r*Math.cos(a));sit(q,tma,spina);}const Dspina=hotovo(spina,4);
 const maz=G();v.add(maz);sit(plast(new THREE.BufferGeometry(),[[RO+.5,H0+10],[DI+1,H0+10],[DI+1,H1-2],[DI+13,H1+5],[RO+.5,H1+9]],PI/2,PI*1.5,48),tuk,maz);const Dmaz=hotovo(maz,4);
 // ---------- rotor: os so zárezom, vačka a tenký stred; ťažká strana je vpravo
 const os=G(),nak=G(),toc=G();v.add(os);os.add(nak);nak.add(toc);nak.position.y=-10;toc.position.y=10;
 const oG=new THREE.BufferGeometry();sit(oG,m.cap,toc);const Dos=hotovo(toc,4);let oN=NaN;
 const tvarOsi=d=>{if(Math.abs(d-oN)<.002)return;oN=d;const p=[[.01,-152],[58,-152]];for(let i=0;i<=70;i++){const y=mix(-142,100,i/70),t=us(44,56,y)*(1-us(90,98,y))+us(-112,-100,y)*(1-us(-58,-46,y));p.push([mix(RO-1.2,RO,Math.min(1,d*3))-12*d*t*(.78+.22*Math.sin(y*1.1)),y]);}p.push([RO-4,104],[51,104],[51,154],[RO-4,154],[RO,158],[RO,404]);plast(oG,p,0,TAU,72);};tvarOsi(1);
 const hlava=G();nak.add(hlava);hlava.position.y=10;pol([[RO-2,208],[380,208],[388,216],[388,334],[RO-2,334]],m.ocel,m.rezO,hlava);
 {const s=new THREE.Shape();s.moveTo(-365,0);s.lineTo(900,0);s.lineTo(900,360);s.lineTo(0,365);s.absarc(0,0,365,PI/2,PI,false);const g=new THREE.ExtrudeGeometry(s,{depth:64,bevelEnabled:false,curveSegments:48});g.rotateX(-PI/2);g.translate(0,338,0);sit(g,m.vystr,hlava);}cele([[130,402],[130,420],[118,430],[.01,432]],bronz,hlava,64);const Dhlava=hotovo(hlava,3);
 // ---------- poistka: vidlica zapadá do zárezu osi a bráni rotoru vypadnúť
 const poi=G();v.add(poi);{const s=new THREE.Shape();s.moveTo(-520,0);s.lineTo(-56,0);s.absarc(0,0,56,PI,PI/2,true);s.lineTo(104,56);s.lineTo(104,140);s.lineTo(-90,190);s.lineTo(-520,190);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:36,bevelEnabled:true,bevelSize:3,bevelOffset:-3,bevelThickness:3,bevelSegments:2,curveSegments:32});g.rotateX(-PI/2);g.translate(0,111,0);sit(g,m.ocel,poi);}const Dpoi=hotovo(poi,4);
 // ---------- nástroje: podložka s otvorom, razník, päťhranný výstružník, leštiaca oceľ a ihla s tukom
 const kov=G();v.add(kov);pol([[RP+12,-250],[RP+12,-99],[RP+16,-95.5],[440,-95.5],[448,-103],[448,-250]],m.nastroj,m.rezO,kov);const Dkov=hotovo(kov);
 const raz=G(),razT=G();v.add(raz);raz.add(razT);cele([[.01,0],[RP-14,0],[RP-9,5],[RP-9,66],[RP-22,78],[100,90],[100,620]],m.ocel,razT,72);const Draz=hotovo(razT,4);
 const vys=G(),vysT=G();v.add(vys);vys.add(vysT);{const g=new THREE.CylinderGeometry(DI+12,26,520,5,1).toNonIndexed();g.computeVertexNormals();g.translate(0,260,0);sit(g,m.vystr,vysT);cele([[DI+10,520],[60,532],[60,800]],m.mosadz,vysT,40);}const Dvys=hotovo(vysT,4);
 const les=G();v.add(les);{const g=new THREE.BoxGeometry(26,64,560);g.translate(13,0,150);sit(g,m.pilnik,les);}const Dles=hotovo(les,5);
 const ihl=G(),ihT=G();v.add(ihl);ihl.add(ihT);cele([[.01,0],[9,6],[13,22],[7,50],[11,220],[30,330],[30,900]],m.ocel,ihT,32);ihT.rotation.set(-.35,0,-.5);const Dihl=hotovo(ihT,6),hru=sit(new THREE.SphereGeometry(21,32,24),tuk.clone(),ihl);hru.material.transparent=true;hru.renderOrder=7;
 // značka vôle: pás medzi osou a stenou otvoru
 const zn=(w,h,c,o)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),ploche(c,0));q.material.depthTest=q.material.depthWrite=false;q.renderOrder=12;o.add(q);return q;},pas=[0,1].map(()=>zn(1,1,0xe0457f,v)),lin=[0,1,2,3].map(()=>zn(2.4,1,0xd9a441,v));
 let uhol=0;const j=x=>us(0,1,x);
 function nastav(H,dej,cas,dt){const w=us(0,.8,H.ulo);grp.visible=w>.01;if(!grp.visible)return;const e=j(H.ulo),gz=mix(120,520,e);grp.scale.setScalar(mix(.18,.74,e));grp.position.set(0,-.364*gz,gz);
  const b=w*(1-H.uX);Dmost.ukaz(b);most.visible=b>.01;
  const st=b*(1-us(.9,1,H.uT)),nv=b*us(0,.16,H.uN),hot=H.uW>.86;stare.ukaz(st);stare.g.visible=st>.01;stare.g.position.y=-330*H.uT*H.uT;
  const ny=300*(1-us(0,.45,H.uN))+196*(1-us(.5,1,H.uN));for(const[d,o]of[[uzke,hot?0:nv],[nove,hot?nv:0]]){d.ukaz(o);d.g.visible=o>.01;d.g.position.y=ny;}
  blik(stare,H.mu,cas);
  Dspina.ukaz(st*(1-us(0,.2,H.uT))*(1-H.uA)*(1-us(0,.3,H.uK)));Dmaz.ukaz(b*us(0,.15,H.uG));maz.scale.y=Math.max(.05,H.uG);maz.position.y=(1-H.uG)*H1;
  // os sa vo vydretom otvore nakloní za ťažkou stranou rotora, v novom má len malú vôľu
  const star=H.uT<.5?1:0,kyv=H.uH?Math.sin(cas*2.2)*H.uH:0,na=(1-H.uX)*(1-us(0,.25,H.uA))*(star?.12*(.72+.28*(H.uH?kyv:1)+(H.uH?-.55*(1-Math.cos(cas*2.2))*.5*H.uH:0)):.007*kyv);
  nak.rotation.z=-na;os.position.set(star*7*(na/.12),330*H.uA*(1-H.uX)+mix(0,-35,H.uX),0);os.scale.setScalar(1);
  const ho=w*Math.max(1-us(.55,1,H.uA),H.uX);tvarOsi(H.uo);Dos.ukaz(ho);Dhlava.ukaz(ho);for(const[x]of Dos.ms){x.roughness=mix(.07,.42,H.uo);x.color.setRGB(mix(.68,.50,H.uo),mix(.69,.47,H.uo),mix(.71,.44,H.uo));}
  uhol+=dt*(H.uL*5.5+(1-H.uX)*(1-H.uA)*.9*(H.uK>.5?.6:1));toc.rotation.y=uhol;
  Dpoi.ukaz(b*(1-us(.7,1,H.uP)));poi.position.set(-360*j(H.uP),40*Math.sin(PI*j(H.uP)),0);
  Dkov.ukaz(b*us(.2,1,H.uK));kov.position.y=-170*(1-j(H.uK));
  Draz.ukaz(b*us(0,.3,H.uR));raz.position.y=(H.uN>0?H1+ny:H1-330*H.uT*H.uT)+320*(1-j(H.uR));if(H.uT>.01&&H.uN<=0)raz.position.y=Math.max(raz.position.y,H0+20);if(H.uN>0&&H.uN<.45)raz.position.y=Math.max(raz.position.y,H1+ny);
  Dvys.ukaz(b*us(0,.25,H.uV));vys.position.y=mix(40,-395,Math.min(1,H.uW*1.08))+260*(1-j(H.uV));vysT.rotation.y=-H.uW*3.4*TAU;
  Dles.ukaz(w*H.uX*us(0,.3,H.uL));les.position.set(RO-5*H.uo+320*(1-j(H.uL)),-35+mix(68,-78,.5+.5*Math.sin(cas*1.1)),70*Math.sin(cas*3.1));
  Dihl.ukaz(b*us(0,.3,H.uI));ihl.visible=H.uI>.01;ihl.position.set(DI+6,H1+12+190*(1-j(H.uI)),-6);hru.visible=H.uI>.05&&H.uG<.9;hru.scale.setScalar(Math.max(.05,1-H.uG));hru.material.opacity=us(0,.4,H.uI);
  // vôľa pri hornom a dolnom okraji
  const V=[[86,1],[-80,-1]];V.forEach(([y,s],i)=>{const x0=s*(RO-12*H.uo*.9)+os.position.x+(y+10)*na,x1=s*(DI+(star?i?18:22:0)),o=H.uM*w,z=s>0;const q=pas[i];q.visible=o>.01;q.position.set((x0+x1)/2,y,2);q.scale.set(Math.max(.1,Math.abs(x1-x0)),46,1);q.material.opacity=.75*o;[x0,x1].forEach((x,k)=>{const l=lin[i*2+k];l.visible=o>.01;l.position.set(x,y,3);l.scale.y=62;l.material.opacity=o;});});}
 return{grp,nastav};
}
