// Rybka z emblému na dekle Longines Conquest: smalt v medailóne sa rozvlní, rybka sa doň ponorí, vyskočí oblúkom nad hladinu,
// spadne späť a ustáli sa presne na pôvodnom mieste. Sťahuje sa až po zobrazení hodiniek.
// Hlava so žiabrami (assets/ryba.bin) je z tých istých masiek ako reliéf emblému, trup a plutvy sa skladajú tu; zlato, šupiny aj smalt berú priamo z medailónu.
import data from './assets/ryba.bin';import J from './assets/ryba.json';import vC from './assets/voda_col.webp';import vN from './assets/voda_n.webp';import vM from './assets/voda_mr.webp';
const PI=Math.PI,cla=(x,a,b)=>Math.min(b,Math.max(a,x)),mk=x=>{x=cla(x,0,1);return x*x*(3-2*x);};
// časy v sekundách od začiatku
export const DLZKA=8.2,PONOR=[.35,1.5],SKOK=[1.7,3.8],NAVRAT=[4.15,5.7];
export async function ryba({THREE,medailon,veko,tx,mensie=false,snimok}){
 // ---------- sústava emblému: počiatok v strede hladiny, x doprava, y hore (ako sa emblém číta), z von z dekla
 const P=medailon.geometry.attributes.position,T=medailon.geometry.attributes.uv,mM=medailon.material;let a=0,b=0,c=0;
 const M=new THREE.Matrix3(),r3=f=>{let S=[0,0,0,0,0,0,0,0,0],t=[0,0,0];for(let i=0;i<P.count;i++){const v=[P.getX(i),P.getY(i),1],u=f(i);for(let q=0;q<3;q++){t[q]+=v[q]*u;for(let w=0;w<3;w++)S[q*3+w]+=v[q]*v[w];}}return new THREE.Vector3(...t).applyMatrix3(M.set(...S).invert());},
  gu=r3(i=>T.getX(i)),gv=r3(i=>T.getY(i)),mier=1/Math.hypot(gu.x,gu.y)/1024,   // jednotiek na obrazový bod emblému
  ex=new THREE.Vector3(gu.x,gu.y,0).normalize(),ey=new THREE.Vector3(-gv.x,-gv.y,0).normalize(),ez=new THREE.Vector3(0,0,-1);
 {const s=r3(i=>{const r2=P.getX(i)**2+P.getY(i)**2;return 0*r2+P.getZ(i);});c=s.z;let n=0,d=0;for(let i=0;i<P.count;i++){const r2=P.getX(i)**2+P.getY(i)**2;if(r2<.02){a+=P.getZ(i);b++;}if(r2>.3){n+=P.getZ(i);d++;}}a/=b||1;c=b?a:c;b=d?(n/d-c)/.4:0;}
 const grp=new THREE.Group();grp.matrixAutoUpdate=false;grp.matrix.makeBasis(ex,ey,ez).setPosition(0,0,c-.0035);grp.visible=false;
 const RI=361*mier,px=(x,y)=>[(x-512)*mier,(512-y)*mier];
 const U={uT:{value:0},uMi:{value:0},uKl:{value:0},uVl:{value:[0,1,2,3,4].map(()=>new THREE.Vector4(0,0,-99,0))},tC:{value:tx(vC,true)},tN:{value:tx(vN)},tM:{value:tx(vM)}};
 const VLNA=`uniform float uT,uKl;uniform vec4 uVl[5];
 float vlna(vec2 p){float s=uKl*(.0016*sin(p.x*23.+uT*2.6)*sin(p.y*19.-uT*2.1)+.0011*sin((p.x+p.y)*37.-uT*3.7));
  for(int i=0;i<5;i++){vec4 w=uVl[i];float t=uT-w.z;if(t>0.&&t<5.){float d=length(p-w.xy),x=d-.34*t;s+=w.w*exp(-1.15*t)*cos(x*46.)*exp(-x*x*(70./(1.+5.*t)))*min(1.,t*9.);}}
  return s*(1.-smoothstep(${(RI*.86).toFixed(4)},${(RI*.995).toFixed(4)},length(p)));}`;
 // ---------- hladina: ten istý smalt ako medailón, ale tekutý. Obraz emblému sa vo vlnách láme a uMi ho nechá klesnúť do zelene
 const voda=mM.clone();{const po=mM.onBeforeCompile,kl=mM.customProgramCacheKey();voda.onBeforeCompile=s=>{po.call(mM,s);Object.assign(s.uniforms,U);const C=THREE.ShaderChunk;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vQ;varying vec3 vTx,vTy;'+VLNA).replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position.xy;transformed.z+=max(vlna(vQ),-.0024);vTx=normalMatrix*vec3(1.,0.,0.);vTy=normalMatrix*vec3(0.,1.,0.);');
  const mix=(t,uv)=>`mix(texture2D(${t},${uv}+lom),texture2D(${{map:'tC',roughnessMap:'tM',metalnessMap:'tM',normalMap:'tN'}[t]},(${uv}+lom-140./1024.)*(1024./744.)),uMi)`;
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uMi;uniform sampler2D tC,tN,tM;varying vec2 vQ;varying vec3 vTx,vTy;'+VLNA)
   .replace('#include <map_fragment>','vec2 gr=vec2(vlna(vQ+vec2(.003,0.))-vlna(vQ-vec2(.003,0.)),vlna(vQ+vec2(0.,.003))-vlna(vQ-vec2(0.,.003)))/.006;vec2 lom=vec2(gr.x,-gr.y)*-.020;\n'+C.map_fragment.replace('texture2D( map, vMapUv )',mix('map','vMapUv')))
   .replace('#include <roughnessmap_fragment>',C.roughnessmap_fragment.replace('texture2D( roughnessMap, vRoughnessMapUv )',mix('roughnessMap','vRoughnessMapUv')))
   .replace('#include <metalnessmap_fragment>',C.metalnessmap_fragment.replace('texture2D( metalnessMap, vMetalnessMapUv )',mix('metalnessMap','vMetalnessMapUv')))
   .replace('#include <normal_fragment_maps>',C.normal_fragment_maps.replaceAll('texture2D( normalMap, vNormalMapUv )',mix('normalMap','vNormalMapUv'))+'\nnormal=normalize(normal-gr.x*vTx-gr.y*vTy);');};
  voda.customProgramCacheKey=()=>kl+'voda';}
 const uvz=(x,y)=>[.5+x/mier/1024,.5-y/mier/1024];
 {const n=mensie?40:72,m=mensie?72:128,p=[0,0,0],u=[...uvz(0,0)],N=[0,0,1],ix=[];const z=r=>-b*r*r;
  for(let i=1;i<=n;i++)for(let j=0;j<m;j++){const r=RI*1.012*i/n,f=j/m*2*PI,x=r*Math.cos(f),y=r*Math.sin(f);p.push(x,y,z(r));u.push(...uvz(x,y));N.push(0,0,1);const q=1+(i-1)*m+j,w=1+(i-1)*m+(j+1)%m;if(i===1)ix.push(0,q,w);if(i<n)ix.push(q,q+m,w+m,q,w+m,w);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);
  const q=new THREE.Mesh(g,voda);q.receiveShadow=true;q.frustumCulled=false;grp.add(q);}
 await snimok();
 // ---------- rybka v rybej sústave (obrazové body emblému): x k papuli, y k chrbtu, z do boku
 const DX=235,CX=-665,TX=-190,KK=13,VP=[],VU=[],VN=[],VI=[],VW=[],IX=[],kost=x=>{const q=cla((DX-x)/(DX-CX),0,1)*(KK-1),k=Math.min(KK-2,Math.floor(q));return[k,q-k];};
 const diel=(p,uv,ix,pevna=-1)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const o=VP.length/3;VN.push(...g.attributes.normal.array);VP.push(...p);
  for(const[x,y]of uv)VU.push(x/1024,y/1024);for(const i of ix)IX.push(i+o);for(let i=0;i<p.length;i+=3){if(pevna>=0){VI.push(pevna,0,0,0);VW.push(1,0,0,0);}else{const[k,w]=kost(p[i]);VI.push(k,k+1,0,0);VW.push(1-w,w,0,0);}}};
 const krivka=b=>x=>{let i=0;while(i<b.length-2&&x<b[i+1][0])i++;const q=mk((b[i][0]-x)/(b[i][0]-b[i+1][0]));return b[i][1]+(b[i+1][1]-b[i][1])*q;};
 {// hlava: obe strany; obrysové vrcholy splývajú, aby sa hrana tieňovala hladko
  const n=J.v,d=new Int16Array(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength)),p=[],u=[],ix=[],H=i=>d[n*4+i]/256;
  for(const e of[1,-1])for(let i=0;i<n;i++){p.push(d[n*2+i*2]/32,d[n*2+i*2+1]/32,e*H(i));u.push([d[i*2]/32,d[i*2+1]/32]);}
  const sp=i=>H(i)===0?i:i+n;for(let t=0;t<J.t;t++){const q=[0,1,2].map(e=>d[n*5+t*3+e]);ix.push(q[0],q[2],q[1],...q.map(sp));}
  // os y je oproti obrázku zrkadlená, poradie vrcholov sa riadi skutočnou plochou
  let S=0;for(let t=0;t<ix.length;t+=6){const[a,b,c]=[ix[t],ix[t+1],ix[t+2]].map(i=>[p[i*3],p[i*3+1]]);S+=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);}if(S<0)for(let t=0;t<ix.length;t+=3)[ix[t+1],ix[t+2]]=[ix[t+2],ix[t+1]];diel(p,u,ix);}
 // trup: plné brucho, k chvostu úzky koreň; šupiny sú z tela rybky v embléme a smerom k chvostu sa zmenšujú
 const vys=krivka([[0,70],[-45,100],[-135,119],[-250,106],[-370,66],[-470,37],[-545,30]]),hru=krivka([[0,34],[-45,46],[-140,62],[-260,55],[-380,32],[-480,13],[-545,2]]),stred=x=>-5*Math.sin(PI*cla(-x/470,0,1));
 {const nx=mensie?44:80,nf=mensie?28:48,p=[],u=[],ix=[];let sz=10.6;const uz=(q,o)=>{const k=Math.min(J.uzly.length-2,Math.floor(q)),w=q-k,A=J.uzly[k],B=J.uzly[k+1],f=i=>A[i]+(B[i]-A[i])*w;return[f(0)+f(3)*o,f(1)-f(2)*o];};
  for(let i=0;i<=nx;i++){const x=-545*i/nx,H=vys(x),T=hru(x),so=(56-20*i/nx)*.86;for(let j=0;j<nf;j++){const f=j/nf*2*PI,y=Math.sin(f),c=Math.cos(f);p.push(x,stred(x)+H*y,T*Math.sign(c)*Math.abs(c)**.9);u.push(uz(sz,y*so-3));const a=i*nf+j,b=i*nf+(j+1)%nf;if(i<nx)ix.push(a,a+nf,b+nf,a,b+nf,b);}sz-=545/nx/(H/so)/62.7;}
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),P3=(v,i)=>v.fromArray(p,i*3),s0=nx/2*nf*6|0;P3(a,ix[s0]);P3(b,ix[s0+1]).sub(a);P3(c,ix[s0+2]).sub(a);if(b.cross(c).dot(new THREE.Vector3(0,a.y,a.z))<0)for(let t=0;t<ix.length;t+=3)[ix[t+1],ix[t+2]]=[ix[t+2],ix[t+1]];diel(p,u,ix);}
 // plutva: lúče od koreňa (w=0) po okraj (w=1), medzi lúčmi tenšia blana
 const plutva=(tvar,luce,th,farba,pevna)=>{const nv=luce*(mensie?4:8),nw=mensie?6:12,p=[],u=[],ix=[];for(const e of[1,-1])for(let i=0;i<=nv;i++)for(let j=0;j<=nw;j++){const v=i/nv,w=j/nw,[x,y,z=0]=tvar(v,w),t=(th*(1-.9*w)+1.1*Math.sin(PI*w)**.5*(1+Math.cos(v*luce*2*PI)))*Math.min(1,.25+6*Math.min(v,1-v));p.push(x,y,z+e*t);u.push([farba[0]+farba[2]*v,farba[1]+farba[3]*w]);}
  const m=(nv+1)*(nw+1),[a,b,c]=[tvar(.45,.5),tvar(.55,.5),tvar(.5,.6)],k=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0;for(const e of[0,1])for(let i=0;i<nv;i++)for(let j=0;j<nw;j++){const q=e*m+i*(nw+1)+j,r=q+nw+1;if(k!==!!e)ix.push(q,r,r+1,q,r+1,q+1);else ix.push(q,r+1,r,q,q+1,r+1);}diel(p,u,ix,pevna);};
 const SM=[696,497,10,40],ZL=[326,456,22,30],lm=(a,b,w)=>a+(b-a)*w;   // pokojné miesto na smaltovej plutvičke a na zlatom líci emblému
 // chvostová plutva: zvislá, vykrojená do vidlice, laloky dozadu
 plutva((v,w)=>{const q=v*2-1,a=Math.abs(q),x1=-585-95*a**1.25,y1=Math.sign(q)*138*a**.85;return[lm(-500-8*a,x1,w),lm(q*33,y1,w**(1.25-.35*a))];},12,7,SM);
 // chrbtová, tuková, análna
 plutva((v,w)=>{const x=-95-165*v,h=78*(1-.62*v)*mk(v*5+.25)*(1-.12*Math.sin(v*PI));return[x-w*(46+18*v),stred(x)+vys(x)-9+w*(h+9)];},10,5,SM);
 plutva((v,w)=>{const x=-330-78*v,h=58*(1-.6*v)*mk(v*5+.25);return[x-w*(44+8*v),stred(x)-vys(x)+8-w*(h+8)];},7,4,SM);
 for(const e of[1,-1])plutva((v,w)=>{const x=-215-34*v;return[x-w*(62-12*v),stred(x)-vys(x)*.86-w*(44-16*v),e*(20+w*20)];},5,3.5,SM);
 // prsné plutvy sú zlaté ako v embléme a majú vlastné kosti, aby sa dali roztiahnuť
 for(const e of[0,1])plutva((v,w)=>[-w*(128-52*v)-6*v,(v-.5)*lm(26,64,w**.8)-w*26],6,3.5,ZL,KK+e);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(VP,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(VN,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(VU,2));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(VI,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(VW,4));g.setIndex(IX);
 const telo=mM.clone();{// celá rybka je zlatá: smaltové miesta (trup, plutvy) dostanú farbu a lesk zlatej hlavy, šupiny a lúče ostávajú v reliéfe
  const po=mM.onBeforeCompile,kl=mM.customProgramCacheKey();telo.onBeforeCompile=s=>{po.call(mM,s);s.fragmentShader=s.fragmentShader
   .replace('#include <map_fragment>','#include <map_fragment>\nfloat smalt=smoothstep(-.02,.05,diffuseColor.g*1.06-diffuseColor.r);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.59,.25)*(.55+.45*smoothstep(.02,.16,diffuseColor.g)),smalt);')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.30,smalt);')
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,1.,smalt);');};telo.customProgramCacheKey=()=>kl+'zlata';}telo.normalScale=mM.normalScale.clone().multiplyScalar(.5);telo.envMapIntensity=(mM.envMapIntensity??1)*1.35;telo.clearcoat=.6;telo.clearcoatRoughness=.08;
 const MA=new THREE.Matrix4(),MB=new THREE.Matrix4(),EU=new THREE.Euler(),t=new THREE.Vector3(),h=new THREE.Vector3(),l=new THREE.Vector3(),s=new THREE.Vector3(),uzx=i=>DX-(DX-CX)*i/(KK-1),
  kosti=Array.from({length:KK+2},()=>{const k=new THREE.Bone();k.matrixAutoUpdate=false;return k;}),inv=kosti.map((_,i)=>i<KK?new THREE.Matrix4().makeTranslation(-uzx(i),0,0):new THREE.Matrix4());
 const ry=new THREE.SkinnedMesh(g,telo);ry.add(...kosti);ry.bind(new THREE.Skeleton(kosti,inv),new THREE.Matrix4());ry.castShadow=ry.receiveShadow=true;ry.frustumCulled=false;ry.visible=false;grp.add(ry);
 // ---------- skok: ťažisko letí po parabole, telo sa drží v smere letu ako celok a len mierne sa prehne; zaberá iba zadná polovica s chvostom do strán
 const MR=.72*mier,OT=-.30,F=new THREE.Vector3(-Math.cos(OT),-Math.sin(OT),0),o3=new THREE.Vector3(Math.sin(OT),-Math.cos(OT),0),Z3=new THREE.Vector3(0,0,1),
  TL=SKOK[1]-SKOK[0],TS=(SKOK[0]+SKOK[1])/2,VR=.66,DN=-.70,GR=8*(VR-DN)/TL**2,XS=RI*.60,VX=XS/Math.sqrt(2*VR/GR),uhol=t=>Math.atan2(-GR*(t-TS),VX*1.5);
 // smer chrbtice v mieste x: hlava vedie, chvost dobieha; u = 0 papuľa, 1 koniec chvosta
 function smer(x,tt,o){const u=(DX-x)/(DX-CX),f=uhol(tt+.085*(x-TX)/450),q=(tt-SKOK[0])/TL,A=.34+.5*Math.exp(-(((q-.18)/.14)**2))+.22*Math.exp(-(((q-.80)/.12)**2)),w=14.5*tt,
   y=A*(1.15*u*u*Math.sin(w-2.1*u)-.13*(1-u)*Math.sin(w-.5));return o.copy(F).multiplyScalar(Math.cos(f)*Math.cos(y)).addScaledVector(Z3,Math.sin(f)*Math.cos(y)).addScaledVector(o3,Math.sin(y));}
 const SP=Array.from({length:KK},()=>new THREE.Vector3()),SD=Array.from({length:KK},()=>new THREE.Vector3()),KR=(DX-CX)/(KK-1)*MR;
 function chrbtica(tt){for(let i=0;i<KK;i++)smer(uzx(i),tt,SD[i]);const z=VR-GR*(tt-TS)**2/2,i0=Math.round((DX-TX)/(DX-CX)*(KK-1));SP[i0].copy(F).multiplyScalar(VX*(tt-TS)).addScaledVector(Z3,z);
  for(let i=i0-1;i>=0;i--)SP[i].copy(SP[i+1]).addScaledVector(t.addVectors(SD[i],SD[i+1]).normalize(),KR);for(let i=i0+1;i<KK;i++)SP[i].copy(SP[i-1]).addScaledVector(t.addVectors(SD[i],SD[i-1]).normalize(),-KR);}
 function poza(tt){chrbtica(tt);const ro=.20*Math.sin((tt-TS)*2.2)+.14;
  for(let i=0;i<KK;i++){t.copy(SD[i]);h.copy(Z3).multiplyScalar(Math.cos(uhol(tt))).addScaledVector(F,-Math.sin(uhol(tt))).applyAxisAngle(t,ro);l.crossVectors(t,h).normalize();h.crossVectors(l,t);kosti[i].matrix.makeBasis(t,h,l).scale(s.setScalar(MR)).setPosition(SP[i]);}
  // prsné plutvy: vo vode pri tele, vo vzduchu roztiahnuté a jemne mávajú
  const c=-88,[k]=kost(c),ro2=mk(1-Math.abs(tt-TS)/(TL*.42)),m=.30+.75*ro2+.16*Math.sin(tt*17)*ro2;for(const e of[0,1]){const b=e?-1:1;kosti[KK+e].matrix.copy(kosti[k].matrix).multiply(MB.makeTranslation(c-uzx(k),-42,b*(hru(c)-3))).multiply(MA.makeRotationFromEuler(EU.set(-b*.55*ro2,b*m,.1)));}
  ry.updateMatrixWorld(true);ry.skeleton.update();}
 // kedy a kde pretne hladinu papuľa a koniec chvosta
 const pret=(i,a,b)=>{const hore=(chrbtica(a),SP[i].z>0);for(let n=0;n<26;n++){const m=(a+b)/2;chrbtica(m);(SP[i].z>0)===hore?a=m:b=m;}return[a,SP[i].clone().setZ(0)];},
  [T1,B1]=pret(0,SKOK[0],TS),[T2]=pret(KK-1,SKOK[0],TS),[T3,B2]=pret(0,TS,SKOK[1]),[T4]=pret(KK-1,TS,SKOK[1]);
 // ---------- kvapky a koruna pri výskoku a dopade: z toho istého smaltu ako hladina
 const sk=new THREE.MeshPhysicalMaterial({color:0x0c7a49,roughness:.07,metalness:.15,clearcoat:1,clearcoatRoughness:.03,side:THREE.DoubleSide});
 let sd=5;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;},kv=[],G=1.9;
 const strek=(B,t0,n,sila,dx,da=1)=>{for(let i=0;i<n;i++){const a=rn()*2*PI,v=(.10+rn()*.26)*sila*da;kv.push({x:B.x+Math.cos(a)*.05,y:B.y+Math.sin(a)*.05,t:t0+rn()*.16,vx:Math.cos(a)*v+dx*Math.cos(OT)*.16,vy:Math.sin(a)*v+dx*Math.sin(OT)*.16,vz:(.42+rn()*.62)*sila,r:.0055+rn()**(da>1?1:2)*.013});}};
 const PK=mensie?.6:1;strek(B1,T1,Math.round(46*PK),.95,-1);strek(B1,T2-.05,Math.round(16*PK),.6,-1);strek(B2,T3,Math.round(62*PK),1.1,-.6);strek(B2,T4-.06,Math.round(26*PK),.75,-.3);
 // časť kvapiek preletí až za emblém a stečie po dekle
 strek(B2,T3,Math.round(34*PK),1.15,-.2,2.3);strek(B1,T1+.05,Math.round(16*PK),1,-.3,2.1);
 // povrch dekla: výška nad hladinou podľa vzdialenosti od stredu, zmeraná lúčmi na skutočných dieloch
 const NP=72,RK=1.56,prof=new Float32Array(NP+1);{veko.updateWorldMatrix(true,true);const rc=new THREE.Raycaster(),di=ez.clone().negate().transformDirection(veko.matrixWorld),di2=veko.children.filter(q=>q.isMesh&&q.visible);for(let i=0;i<=NP;i++){const p=ey.clone().multiplyScalar(-(i/NP*RK+.002)).addScaledVector(ez,3);rc.set(veko.localToWorld(p),di);const o=rc.intersectObjects(di2,false)[0];prof[i]=o?3-o.distance+(c-.0035):prof[i-1]-.06;if(i%12===0)await snimok();}}
 const vyska=r=>{const q=r/RK*NP,i=Math.min(NP-1,Math.floor(q));return prof[i]+(prof[i+1]-prof[i])*(q-i);};
 // dopad: kedy a kde kvapka sadne na kov. Väčšie potom stekajú nadol a nechávajú za sebou tenkú stopu, drobné ostanú visieť a uschnú
 for(const k of kv){k.d=0;for(let q=.06;q<2.4;q+=.008){const x=k.x+k.vx*q,y=k.y+k.vy*q,r=Math.hypot(x,y);if(k.vz-G*q<0&&k.vz*q-G*q*q/2<=vyska(Math.min(r,RK))){if(r>RI*1.04&&r<RK*.97){k.d=q;k.r*=1.2;k.lx=x;k.ly=y;k.v=k.r>.0085?.10+(k.r-.0085)*34:0;k.c=.05+rn()*.3;k.f=rn()*6;}break;}}}
 const draha=(k,q)=>{const u=Math.max(0,q-k.c);return k.v*(u-(1-Math.exp(-1.6*u))/1.6)*(1+.10*Math.sin(u*3.1+k.f)/(1+u));},
  bodNa=(k,s,o)=>{const x=k.lx+.012*Math.sin(s*9+k.f)*Math.min(1,s*6),y=k.ly-s,r=Math.hypot(x,y);return o.set(x,y,r<RK?vyska(r):prof[NP]-(r-RK)*3);};
 const tecu=kv.filter(k=>k.d&&k.v),NS=mensie?10:16,stopa=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),sk,tecu.length*NS);stopa.frustumCulled=false;stopa.receiveShadow=true;grp.add(stopa);
 const kvap=new THREE.InstancedMesh(new THREE.SphereGeometry(1,mensie?10:16,mensie?8:12),sk,kv.length);kvap.castShadow=true;kvap.frustumCulled=false;grp.add(kvap);
 const CU=mensie?48:80,CV=7,kg=new THREE.BufferGeometry(),kp=new Float32Array((CU+1)*(CV+1)*3);{const q=[];for(let i=0;i<CU;i++)for(let j=0;j<CV;j++){const a=i*(CV+1)+j;q.push(a,a+CV+1,a+CV+2,a,a+CV+2,a+1);}kg.setAttribute('position',new THREE.BufferAttribute(kp,3));kg.setIndex(q);}
 const kor=new THREE.Mesh(kg,sk);kor.castShadow=true;kor.frustumCulled=false;grp.add(kor);
 const ud=[[B1,T1,.13],[B2,T3,.20]],laloky=i=>.5+.5*Math.sin(i/CU*2*PI*11+1.3*Math.sin(i/CU*2*PI*3));
 function koruna(tt){kor.visible=false;for(const[B,t0,v]of ud){const e=(tt-t0)/.62;if(e<=0||e>=1)continue;kor.visible=true;const H=v*Math.sin(PI*Math.min(1,e*1.02)**.72),R=.05+.085*Math.sqrt(e);
   for(let i=0;i<=CU;i++){const f=i/CU*2*PI,k=.45+.55*laloky(i)**1.6;for(let j=0;j<=CV;j++){const q=j/CV,r=R*(1+.30*q*q);kp.set([B.x+Math.cos(f)*r,B.y+Math.sin(f)*r,H*k*q-.004],(i*(CV+1)+j)*3);}}kg.attributes.position.needsUpdate=true;kg.computeVertexNormals();}}
 // kruhy na hladine: [miesto, čas, výška]
 const S0=px(470,560);[[S0[0],S0[1],.15,.006],[B1.x,B1.y,T1,.013],[B2.x,B2.y,T3,.017],[B2.x,B2.y,T4,.008],[S0[0],S0[1],NAVRAT[0]+.1,.007]].forEach((w,i)=>U.uVl.value[i].set(...w));
 const Q=new THREE.Quaternion(),Zz=new THREE.Vector3(0,0,1),nula=new THREE.Matrix4().makeScale(0,0,0),o9=new THREE.Vector3(),s9=new THREE.Vector3();
 // e = čas scény; mimo 0…DLZKA je skupina skrytá a na dekle je pôvodný medailón bez zmeny
 function chod(e){const on=e>0&&e<DLZKA;grp.visible=on;if(!on)return;U.uT.value=e;U.uKl.value=mk(e/.7)*mk((DLZKA-.15-e)/1.1);U.uMi.value=mk((e-PONOR[0])/(PONOR[1]-PONOR[0]))*(1-mk((e-NAVRAT[0])/(NAVRAT[1]-NAVRAT[0])));
  ry.visible=e>SKOK[0]&&e<SKOK[1];if(ry.visible)poza(e);koruna(e);
  const sch=1-mk((e-DLZKA+1.5)/1.2);   // pred koncom všetko uschne
  // kvapka na kove: sploštená, pri stekaní pretiahnutá v smere pohybu
  const poloz=(m,i,k,s,w,dl,h2)=>{bodNa(k,s,t);bodNa(k,s+.012,l).sub(t).normalize();h.set(1,0,0);h.addScaledVector(l,-h.dot(l)).normalize();MB.makeBasis(h,l,o9.crossVectors(h,l)).scale(s9.set(w,dl,h2)).setPosition(t);m.setMatrixAt(i,w>1e-5?MB:nula);};
  for(let i=0;i<tecu.length;i++){const k=tecu[i],q=e-k.t-k.d,S=q>0?draha(k,q):0;for(let j=0;j<NS;j++){const s=j*.045+.01;if(q<=0||s>S||j*.045>1.6){stopa.setMatrixAt(i*NS+j,nula);continue;}const vek=(S-s)/Math.max(.08,k.v),w=k.r*(.42+.22*Math.sin(j*2.4+k.f))*Math.max(0,1-vek/2.2)*sch;poloz(stopa,i*NS+j,k,s,w,Math.min(.026,w*5),w*.28);}}stopa.instanceMatrix.needsUpdate=true;
  for(let i=0;i<kv.length;i++){const k=kv[i],q=e-k.t,z=k.vz*q-G*q*q/2;
   if(k.d&&q>k.d){const u=q-k.d,S=draha(k,u),pl=mk(u/.12),ry=k.v?Math.min(1,Math.max(0,u-k.c)*1.2):0,w=k.r*(1+.35*pl-.25*ry)*sch*(k.v?1:1-mk((u-.8)/2));poloz(kvap,i,k,S,w,w*(1+.75*ry),w*(1-.45*pl));continue;}
if(q<=0||z<-.02){kvap.setMatrixAt(i,nula);continue;}s.set(k.vx,k.vy,k.vz-G*q);const v=s.length();Q.setFromUnitVectors(Zz,s.normalize());const f=1+v*.9,w=1/Math.sqrt(f);kvap.setMatrixAt(i,MA.compose(t.set(k.x+k.vx*q,k.y+k.vy*q,z),Q,h.set(k.r*w,k.r*w,k.r*f)));}kvap.instanceMatrix.needsUpdate=true;}
 return{grp,chod,ex,ey,ez,textury:[U.tC.value,U.tN.value,U.tM.value],ukaz:()=>{grp.visible=ry.visible=kor.visible=true;}};
}
