// Preskočená kotva (overbanking) na stránke Servis: zväčšený krok s kotvou, dvojitým kotúčikom zotrvačky a krokovým kolesom.
// Tvar kotvy je podľa fotiek dielu 710 pre 19A/19AS/19ASD: priama, symetrická, krátka vidlica s pazúrikmi a oceľovým hrotom medzi nimi; lôžko v doske nemá kolíky.
// Súradnice sú dieliky strojčeka (kaliber.js): zotrvačka je v počiatku, čap kotvy v [-D, 0], pohľad je zo strany mostíkov. Kotva aj koleso sú spočítané,
// aby zub vždy ležal na palete a hrot sa dotkol kotúčika skôr, než by sa kotva odomkla. Vôľa hrotu je kvôli viditeľnosti zväčšená.
import {us} from './poruchy.js';
const PI=Math.PI,TAU=PI*2,DG=PI/180,mix=(a,b,k)=>a+(b-a)*k;
// KR: kameň od osi, RK: polomer kameňa, RS: poistný kotúčik, RT: tanier kameňa, LIFT: polovica uhla zdvihu, RE: krokové koleso po hroty zubov, VOL: vôľa hrotu
export const D=72.25,KR=15.2,RKA=2.1,RS=9.6,RT=18.2,LIFT=25*DG,RE=54.4,VOL=.9,UA=78*DG;
const AR=RE*Math.tan(PI/6),SW=PI,VB=5.5,ZAM=1.4;   // rameno palety, smer od čapu kotvy ku krokovému kolesu, šírka palety, hĺbka zamknutia
export const FM=Math.atan2(KR*Math.sin(LIFT),D-KR*Math.cos(LIFT));
// hrot siaha po dĺžku G: na doraze má od kotúčika práve vôľu VOL; ZAS: o koľko je uvoľnený hrot zasunutý
const hrotOd=(g,f)=>Math.hypot(D-g*Math.cos(f),g*Math.sin(f)),G0=(()=>{let a=40,b=70;for(let i=0;i<60;i++){const g=(a+b)/2;hrotOd(g,FM)>RS+VOL?a=g:b=g;}return a;})();
export const G=G0,ZAS=RS-(D-G0)+.45;
// o koľko sa dá zamknutá kotva pootočiť, kým sa hrot oprie o kotúčik
export const DOT=(()=>{let a=0,b=FM;for(let i=0;i<60;i++){const d=(a+b)/2;hrotOd(G,FM-d)>RS?a=d:b=d;}return a;})();
const PARO=[[53.5,2.35],[57.9,2.35],[61.2,6.9],[59.8,8.3],[56.3,5.4],[51.5,5.3],[46.5,2.3]];   // jedna strana vidlice, druhá je zrkadlová
const usek=(p,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y)));return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y);};
const kamen=u=>[-KR*Math.cos(u),KR*Math.sin(u)],naKotve=([x,y],f)=>{const X=x+D,c=Math.cos(f),s=Math.sin(f);return[X*c+y*s,y*c-X*s];};
// vzdialenosť povrchu kameňa od rohov vidlice
export const medzera=(u,f)=>{const p=naKotve(kamen(u),f);let m=1e9;for(const s of[1,-1])for(let i=1;i<PARO.length;i++)m=Math.min(m,usek(p,[PARO[i-1][0],s*PARO[i-1][1]],[PARO[i][0],s*PARO[i][1]]));return m-RKA;};
// preskočená kotva: uhol, pri ktorom sa vracajúci kameň oprie o vidlicu zvonku
export const STOP=(()=>{let u=UA;while(u>0&&medzera(u,-FM)>.02)u-=.0005;return u;})();
// koľko z 12° kroku už koleso prešlo, keď sa kotva pootočila o x: zamknuté, impulz na palete, impulz na zube, pád na druhú paletu
const KROK=[[0,0],[2.5,0],[7.7,6],[10.9,10.5],[11.5,12],[99,12]].map(([a,b])=>[a*DG,b*DG]),krok=x=>{for(let i=1;i<KROK.length;i++)if(x<=KROK[i][0]){const[a,b]=KROK[i-1],[c,d]=KROK[i];return b+(d-b)*(x-a)/(c-a);}return 12*DG;};
// stav z veličín deja: u kameň, f kotva, k natočenie kolesa. ef fáza kmitu, ea zvyšok rozkmitu po preskočení, en zatlačenie na kotvu, ep preskočenie
export function poloha(H){const pr=H.ep>.001,ef=pr?2.25:H.ef,q=2*ef,j=Math.floor(q+.5+1e-9),s=j%2?1:-1;
 let u=UA*Math.sin(TAU*ef),f;
 if(pr){u=STOP+(UA-STOP)*Math.abs(Math.cos(TAU*(H.ef-2.25)))*H.ea;f=mix(FM,-FM,H.ep);}
 else if(Math.abs(u)<LIFT)f=Math.atan2(KR*Math.sin(u),D-KR*Math.cos(u));
 else f=Math.sign(u)*(FM-DOT*H.en);
 return{u,f,k:(j-1)*12*DG+krok(FM-s*f)};}
export function vidlica({THREE,mat,kit}){
 const{M,m,sit,cele,hotovo,ploche,blik}=kit,Gr=()=>new THREE.Group(),grp=Gr(),v=Gr();grp.visible=false;grp.add(v);
 const tvar=b=>{const s=new THREE.Shape();b.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s;},
  // obrys so zaoblenými rohmi, polomer najviac q a polovica kratšej strany
  obly=(b,q)=>{const s=new THREE.Shape(),n=b.length;b.forEach((p,i)=>{const k=o=>{const d=Math.hypot(o[0]-p[0],o[1]-p[1]),t=Math.min(.5,(Math.hypot(...p)>45?q*.3:q)/d);return[p[0]+(o[0]-p[0])*t,p[1]+(o[1]-p[1])*t];},a=k(b[(i+n-1)%n]),c=k(b[(i+1)%n]);i?s.lineTo(...a):s.moveTo(...a);s.quadraticCurveTo(...p,...c);});s.closePath();return s;},
  dos=(s,z0,z1,mt,r,b=.25)=>{const g=new THREE.ExtrudeGeometry(s,{depth:z1-z0-2*b,bevelEnabled:true,bevelSize:b,bevelOffset:-b,bevelThickness:b,bevelSegments:2,curveSegments:48});g.translate(0,0,z0+b);return sit(g,mt,r);},
  valec=(p,mt,r,n=64)=>{const o=cele(p,mt,r,n);o.geometry.rotateX(PI/2);return o;},kruh=r=>{const s=new THREE.Shape();s.absarc(0,0,r,0,TAU);return s;};
 const hrot=M([.66,.65,.63],.34,{envMapIntensity:2.1}),ocel=M([.60,.61,.64],.36,{envMapIntensity:2.3}),modra=M([.40,.42,.47],.34,{envMapIntensity:2}),podk=M([.50,.48,.44],.5,{envMapIntensity:1.7}),tanier=M([.72,.74,.78],.12,{envMapIntensity:.8});tanier.opacity=.20;tanier.transparent=true;
 const P=[-D,0],W=[P[0]+RE*1.1547*Math.cos(SW),RE*1.1547*Math.sin(SW)];
 // ---------- doska s ložiskami a stenami lôžka, o ktoré sa kotva opiera
 const zak=Gr();v.add(zak);{const a=new THREE.Shape();a.moveTo(0,-25);a.absarc(0,0,25,-PI/2,PI/2,false);a.lineTo(W[0],25);a.absarc(W[0],0,25,PI/2,PI*1.5,false);dos(a,-15,-11,podk,zak,.5);}
 for(const x of[-D,0,W[0]]){for(const o of[valec([[6.6,-11.2],[6.4,-10.5],[5,-10.6]],mat.zlato,zak),valec([[5,-10.7],[4.6,-10.4],[1.3,-10.9],[1.2,-11.1]],m.rubin,zak)])o.position.x=x;}
 // steny vyfrézovaného lôžka: páka sa o ne oprie na konci každého výkyvu
 {const c=Math.cos(FM),q=Math.sin(FM),b=x=>[-D+x*c-2.32*q,x*q+2.32*c];for(const e of[1,-1]){const[x0,y0]=b(21),[x1,y1]=b(44),p=[[x0,y0*e],[x1,y1*e],[x1,24.2*e],[x0+4,24.2*e]];dos(tvar(e>0?p:p.reverse()),-11.3,-1.6,podk,zak,.35);}}
 const Dzak=hotovo(zak,2);
 // ---------- krokové koleso: 15 zubov, hrot zuba ide po kružnici RE v smere hodinových ručičiek
 const kol=Gr(),kolT=Gr();v.add(kol);kol.add(kolT);kol.position.set(...W,2.2);{const b=[];for(let i=0;i<15;i++)for(const[a,r]of[[6,.77],[2.3,.93],[0,1],[4.4,1+2/RE],[6.6,.95],[13.5,.78]]){const q=(i*24+a)*DG;b.push([RE*r*Math.cos(q),RE*r*Math.sin(q)]);}const s=tvar(b);
  for(let i=0;i<4;i++){const a=i*PI/2+.16,e=(i+1)*PI/2-.16,h=new THREE.Path();h.absarc(0,0,RE*.68,a,e,false);h.absarc(0,0,RE*.2,e-.2,a+.2,true);h.closePath();s.holes.push(h);}dos(s,-7.6,-4.2,modra,kolT);valec([[7,-4.4],[7,2],[3,2.6],[2.4,2.6],[2.4,8],[.01,8.4]],m.ocel,kolT);}const Dkol=hotovo(kol,2);
 // ---------- kotva: ramená s paletami, páka s vidlicou a poistný hrot
 const kot=Gr();v.add(kot);kot.position.set(...P,0);{const pol=[...PARO,[16,2.3],[10.5,3.2],[6.6,6.2],[4.4,10.5],[2.9,16],[2.2,22],[2.3,28],[3,32.6],[-1.6,40.4],[-9.4,35.6],[-5.2,28.2],[-5.5,20],[-4.4,10],[-5.6,4.5],[-6.2,0]];dos(obly([...pol,...pol.slice(0,-1).reverse().map(([x,y])=>[x,-y])],3),-4.4,-2.2,ocel,kot);valec([[.01,-10.6],[1.1,-10.5],[1.2,-8.6],[2.8,-8.2],[2.8,1.2],[1.2,1.6],[1.1,3.8],[.01,4]],m.cap,kot,40);}
 const palety=[1,-1].map(e=>{const al=SW+e*PI/3,C=[AR*Math.cos(al),AR*Math.sin(al)],w=[W[0]+D-C[0],W[1]-C[1]],l=Math.hypot(...w),r=w.map(x=>x/l),t=[-r[1],r[0]],  // r: k osi kolesa, t: smer pohybu zuba
   vnik=Math.sign(-Math.sin(al)*r[0]+Math.cos(al)*r[1]),h0=ZAM-AR*Math.tan(FM),b=(a,c)=>[C[0]+t[0]*a+r[0]*c,C[1]+t[1]*a+r[1]*c];
  // t má smerovať v smere hodinových ručičiek okolo W: kolmica na r otočená tak, aby moment bol záporný
  const mo=(-r[0])*t[1]-(-r[1])*t[0];if(mo>0){t[0]*=-1;t[1]*=-1;}
  const L=h0,V=16.4;dos(tvar([b(0,L),b(VB,L+2.9),b(VB+V*.1,L-V),b(V*.1,L-V)]),-4.9,-1.7,m.rubin,kot,.2);
  return{vnik,uh:Math.atan2(C[1]-w[1]-C[1],C[0]-(W[0]+D))};});
 const Dkot=hotovo(kot,3);
 // hrot je pod vidlicou, na strane dosky, vo výške poistného kotúčika
 const ZH=-7.6,drz=Gr();kot.add(drz);{dos(tvar([[47.4,-2],[52.4,-2],[52.4,2],[47.4,2]]),-9.2,-4.2,ocel,drz);}const Ddrz=hotovo(drz,4);
 const hr=Gr();kot.add(hr);{const o=cele([[.01,0],[.4,.1],[.7,.45],[1,3],[1,17.6],[.8,17.9],[.01,17.9]],hrot,hr,40);o.geometry.rotateZ(PI/2);}const Dhr=hotovo(hr,4);
 // ---------- zotrvačka: hriadeľ, poistný kotúčik s výrezom, impulzný kameň a priehľadný tanier, v ktorom kameň drží
 const ZVY=6.2,ZS=RS+2.1,roz=Gr();v.add(roz);{const s=new THREE.Shape(),a=Math.acos((RS*RS+ZS*ZS-ZVY*ZVY)/(2*RS*ZS)),b=Math.acos((ZVY*ZVY+ZS*ZS-RS*RS)/(2*ZVY*ZS));s.absarc(0,0,RS,PI+a,PI-a+TAU,false);s.absarc(-ZS,0,ZVY,b,-b,true);s.closePath();dos(s,-9.1,-6.1,ocel,roz,.2);
  valec([[.01,-10.8],[1.1,-10.6],[1.2,-8.2],[3.4,-7.4],[3.4,8.4],[2.2,9],[.01,9]],m.ocel,roz,48);}const Droz=hotovo(roz,4);
 const kam=Gr();roz.add(kam);{const s=new THREE.Shape();s.absarc(0,0,RKA,PI-.9,-PI+.9+0,true);s.closePath();const g=dos(s,-5.9,4,m.rubin,kam,.2);g.position.set(-KR,0,0);}const Dkam=hotovo(kam,4);
 const tan=Gr();roz.add(tan);dos((()=>{const s=kruh(RT),h=new THREE.Path();h.absarc(0,0,3.5,0,TAU,true);s.holes.push(h);return s;})(),1.2,3.8,tanier,tan,.3);tan.children[0].castShadow=false;const Dtan=hotovo(tan,6);
 const obr=new THREE.Mesh(new THREE.RingGeometry(RT-.22,RT+.1,128),ploche(0x8a8a88,.9));obr.position.z=3.9;obr.renderOrder=7;roz.add(obr);
 // ---------- tlačidlo na hrot, značky
 const nas=Gr(),nasT=Gr();kot.add(nas);nas.add(nasT);cele([[.01,0],[.9,0],[1,.6],[1,12],[2.2,20],[2.2,26],[3.4,28],[3.4,90]],m.nastroj,nasT,40);nasT.rotation.set(0,0,0);nasT.rotation.z=PI/2;nas.rotation.y=-.62;const Dnas=hotovo(nas,5);
 const zn=(g,c,r)=>{const o=new THREE.Mesh(g,ploche(c,0));o.material.depthTest=o.material.depthWrite=false;o.renderOrder=12;r.add(o);return o;},bod=zn(new THREE.RingGeometry(1.5,1.85,64),0xe0457f,v),vlna=zn(new THREE.RingGeometry(1.5,1.7,64),0xe0457f,v),vola=zn(new THREE.PlaneGeometry(1,1),0xe0457f,v),ciara=zn(new THREE.PlaneGeometry(.24,7),0xd9a441,kot);ciara.position.set(G,0,ZH);
 // paleta, ktorá drží koleso pri kotve na kladnej strane, určuje východiskové natočenie kolesa
 const UH0=palety.find(p=>p.vnik>0).uh;
 return{grp,nastav(H,cas){const w=us(0,.8,H.esc);grp.visible=w>.01;if(!grp.visible)return;
  const e=us(0,1,H.esc),gz=mix(120,520,e),z=H.ez,sk=mix(3.6,15.5,z)*mix(.3,1,e);grp.rotation.x=-10*DG;grp.scale.setScalar(sk);v.position.set(mix(68,10.5,1-(1-z)**4),mix(2,-1,z),0);grp.position.set(0,-.364*gz,gz);if(H.nar>.001)grp.position.x+=26*H.nar*Math.sin(cas*46);
  const{u,f,k}=poloha(H),r=w*H.er;kot.rotation.set(PI*us(0,1,H.eo),0,f);kot.position.z=9*Math.sin(PI*us(0,1,H.eo));roz.rotation.z=-u;kolT.rotation.z=UH0-k;
  Dzak.ukaz(r);Dkol.ukaz(r);Droz.ukaz(r);Dkam.ukaz(r);Dtan.ukaz(r);obr.material.opacity=.8*r;obr.visible=r>.01;Dkot.ukaz(w);Ddrz.ukaz(w);Dhr.ukaz(w);
  const g=G-ZAS*H.eh;hr.position.set(g,0,ZH);blik(Dhr,H.mu,cas);
  Dnas.ukaz(w*us(0,.3,H.et));nas.position.set(g-17.9-16*(1-H.et),0,ZH-12*(1-H.et));
  ciara.visible=H.es>.01;ciara.material.opacity=H.es*w;
  // dotyk: hrot na kotúčiku, po preskočení kameň na vidlici
  const pr=H.ep>.5,hx=-D+g*Math.cos(f),hy=g*Math.sin(f),hl=Math.hypot(hx,hy),K=kamen(u),K2=[-D+60.6*Math.cos(f)-7.5*Math.sin(f),60.6*Math.sin(f)+7.5*Math.cos(f)],kl=Math.hypot(K2[0]-K[0],K2[1]-K[1])||1,
   dx=pr?K[0]+(K2[0]-K[0])/kl*RKA:hx,dy=pr?K[1]+(K2[1]-K[1])/kl*RKA:hy,do_=H.ed*w*(pr?1-us(.01,.16,u-STOP):us(.8,1,H.en)),vl=(cas*.9)%1;
  for(const o of[bod,vlna]){o.visible=do_>.01;o.position.set(dx,dy,pr?-3.3:ZH);}bod.material.opacity=do_;vlna.material.opacity=do_*(1-vl)*.8;vlna.scale.setScalar(1+1.6*vl);
  const m0=hl-RS;vola.visible=H.eg>.01&&m0>.02;if(vola.visible){const a=Math.atan2(hy,hx);vola.position.set((RS+m0/2)*Math.cos(a),(RS+m0/2)*Math.sin(a),ZH);vola.rotation.z=a;vola.scale.set(m0,2.6,1);vola.material.opacity=.85*H.eg*w;}
 }};
}
