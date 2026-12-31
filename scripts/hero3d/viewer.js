// Živé 3D hodinky na úvodnej stránke. Zostavenie: scripts/hero3d/build.sh → public/hero/3d/viewer.v2.js
import * as THREE from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';import path from './path.json';import {strap,restL,LEN,SB} from './strap.js';import dial from './assets/dial_patina.webp';import mCol from './assets/m_col.webp';import mN from './assets/m_n.webp';import mMr from './assets/m_mr.webp';import kH from './assets/k_h.webp';import sH from './assets/s_h.webp';
// el = celá plocha plátna, kotva = štvorec, do ktorého sa hodinky zmestia a vystredia
export function mount(el,{kotva=el,base='/hero/3d/',onReady=()=>{},onError=()=>{}}={}){
let koniec=false;const malo=matchMedia('(max-width:767px)').matches;
const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=THREE.NeutralToneMapping;r.toneMappingExposure=1.05;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;el.append(r.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(20,1,1,80);
const V=(k,d)=>d,D=Math.PI/180;
// štúdio: svietia softboxy (z nich sú odlesky na oceli a skle), okolie má jas podľa témy stránky
const studio=(okolie,boky)=>{const s=new THREE.Scene(),pl=(w,h,x,y,z,c,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(...c).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m);};
 s.add(new THREE.Mesh(new THREE.SphereGeometry(20,32,16),new THREE.MeshBasicMaterial({color:new THREE.Color(1,1,1).multiplyScalar(okolie),side:THREE.BackSide})));
 pl(9,7,-7,8,5,[1,.985,.96],5);pl(2.2,12,10,1,3,[.94,.97,1],5);pl(5,9,-10,-1.5,.6,[1,1,1],1.7*boky);pl(1.2,10,-9,-1,4.5,[1,1,1],3*boky);pl(5,8,10,-3,-.5,[.95,.97,1],1.1*boky);pl(11,3.5,0,-10,1.2,[1,.97,.93],1.5);pl(12,3,1,10,-.5,[1,1,1],1.6*boky);pl(8,3,0,7,-8,[1,1,1],3*boky);
 const p=new THREE.PMREMGenerator(r),t=p.fromScene(s,.01,.1,50).texture;p.dispose();return t;};
const STU={tma:studio(.03,1),svetlo:studio(.14,.6)},tmava=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches;};
scene.environment=tmava()?STU.tma:STU.svetlo;scene.environmentIntensity=V('e',1.0);
const sun=new THREE.DirectionalLight(0xfff8f0,V('s',1.1));sun.position.set(-7.2,4.6,8.2);sun.castShadow=true;sun.shadow.mapSize.set(malo?2048:4096,malo?2048:4096);Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:25});sun.shadow.bias=-.0004;sun.shadow.normalBias=.008;sun.shadow.radius=4;scene.add(sun);
// ---------- škrabance: vlasové ryhy, pár hlbších a drobné otlaky (výšková + drsnostná mapa)
let sd=7;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
function scratches(n,deep,dents,bg,dir){const Z=2048,a=document.createElement('canvas');a.width=a.height=Z;const g=a.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,Z,Z);g.lineCap='round';
 const line=(L,w,al,c)=>{const x=rn()*Z,y=rn()*Z,q=dir&&rn()<.55?(rn()-.5)*.5:rn()*6.283,b=(rn()-.5)*.35,k=Math.cos(q),s=Math.sin(q);for(const ox of[-Z,0,Z])for(const oy of[-Z,0,Z]){if(x+ox<-L||x+ox>Z+L||y+oy<-L||y+oy>Z+L)continue;const gr=g.createLinearGradient(x+ox,y+oy,x+ox+k*L,y+oy+s*L);gr.addColorStop(0,`rgba(${c},0)`);gr.addColorStop(.3,`rgba(${c},${al})`);gr.addColorStop(1,`rgba(${c},0)`);g.strokeStyle=gr;g.lineWidth=w;g.beginPath();g.moveTo(x+ox,y+oy);g.quadraticCurveTo(x+ox+k*L*.5-s*L*b,y+oy+s*L*.5+k*L*b,x+ox+k*L,y+oy+s*L);g.stroke();}};
 const c=bg==='#000'?'255,255,255':'0,0,0';for(let i=0;i<n;i++)line(60+rn()**2*420,1.1+rn()*.7,.10+rn()*.32,c);for(let i=0;i<deep;i++)line(50+rn()*320,2+rn()*2.2,.55+rn()*.4,c);
 for(let i=0;i<dents;i++){const x=rn()*Z,y=rn()*Z,R=3+rn()*9,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(${c},.5)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R);}
 const x=new THREE.CanvasTexture(a);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.anisotropy=16;return x;}
const SK=V('skrabance',1),ryhy=scratches(1250,20,34,'#fff',true),SM=2.2;   // jedna dlaždica = 2,2 jednotky (asi 24 mm)
const kov={bumpMap:ryhy,bumpScale:1.0*SK};
const boxuv=(g,off=0,arr)=>{const p=g.attributes.position,n=g.attributes.normal,a=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)+(arr?arr.getX(i)*1.37:off),z=p.getZ(i),X=Math.abs(n.getX(i)),Y=Math.abs(n.getY(i)),Z=Math.abs(n.getZ(i));const [u,v]=Z>=X&&Z>=Y?[x,y]:X>=Y?[z+.7,y+.3]:[x+.4,z+.9];a[i*2]=u/SM;a[i*2+1]=v/SM;}g.setAttribute('uv',new THREE.BufferAttribute(a,2));};
const S=(color,roughness,metalness=1,o={})=>new THREE.MeshPhysicalMaterial({color:new THREE.Color(...color),roughness,metalness,side:THREE.DoubleSide,vertexColors:true,...o});
const M={steel_bead:S([.60,.60,.595],.36,1,kov),steel_rice:S([.70,.70,.695],.38,1,kov),steel_brushed:S([.60,.60,.595],.30,1,kov),steel_bezel:S([.62,.62,.615],.24,1,kov),steel_polished:S([.68,.68,.675],.12,1,kov),skara:S([.02,.019,.018],.85,0),steel_core:S([.12,.12,.12],.6),steel_recess:S([.05,.05,.05],.6),hand_slot:S([.10,.08,.06],.6,0),ink:S([.05,.045,.04],.6,0,{vertexColors:false}),kruzok:S([.66,.645,.61],.16,1),date_wheel:S([.88,.86,.80],.7,0),date_wall:S([.3,.27,.22],.7,.2,{vertexColors:false})};
// ---------- pozdĺžne brúsenie vonkajších článkov: jemné súvislé ryhy po dĺžke ťahu + škrabance navrchu
{const Z=2048,c=document.createElement('canvas');c.width=c.height=Z;const g=c.getContext('2d');g.fillStyle='#b4b4b4';g.fillRect(0,0,Z,Z);
 for(let i=0;i<21000;i++){const x=rn()*Z,y=rn()*Z,L=120+rn()*700,w=.9+rn()**4*2.2,a=.10+rn()*.24;g.fillStyle=`rgba(${rn()<.55?'40,40,40':'255,255,255'},${a})`;g.fillRect(x,y,w,L);if(y+L>Z)g.fillRect(x,y-Z,w,L);}
 const k=document.createElement('canvas');k.width=k.height=Z;const q=k.getContext('2d');q.drawImage(c,0,0);if(SK){q.globalCompositeOperation='multiply';q.globalAlpha=.7;q.drawImage(ryhy.image,0,0);}
 const T=[k,c].map(e=>{const x=new THREE.CanvasTexture(e);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.anisotropy=16;return x;});
 M.brus=S([.64,.64,.63],1,.85,{emissive:0x33322f,emissiveIntensity:1.3,map:T[1],bumpMap:T[0],bumpScale:V('brus',2),roughnessMap:T[1],envMap:scene.environment,envMapIntensity:V('bi',1.15),anisotropy:.3,anisotropyRotation:Math.PI/2});}
const tx=(d,srgb)=>{const x=new THREE.Texture();x.flipY=false;x.anisotropy=16;if(srgb)x.colorSpace=THREE.SRGBColorSpace;createImageBitmap(new Blob([d])).then(b=>{x.image=b;x.needsUpdate=true;});return x;};
{const mr=tx(mMr);M.medaila=S([1,1,1],1,1,{map:tx(mCol,true),roughnessMap:mr,metalnessMap:mr,normalMap:tx(mN),normalScale:new THREE.Vector2(V('relief',1),-V('relief',1)),vertexColors:false});M.korunka_logo=S([.68,.68,.675],.16,1,{bumpMap:tx(kH),bumpScale:V('reliefk',3)});M.spona_logo=S([.60,.60,.595],.34,1,{bumpMap:tx(sH),bumpScale:V('reliefs',4)});}
// ---------- svetlo pre fazety: veľké okno vľavo hore, tmavá miestnosť vpravo dole; každá plôška zrkadlí inú časť
const okno=(()=>{const s=new THREE.Scene(),G=(c,k)=>new THREE.MeshBasicMaterial({color:new THREE.Color(...c).multiplyScalar(k),side:THREE.DoubleSide}),pl=(w,h,x,y,z,c,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),G(c,k));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m);};
 s.add(new THREE.Mesh(new THREE.SphereGeometry(20,32,16),G([.30,.27,.24],V('zt',.5))));pl(15,13,-6.5,6,4.5,[1,.98,.95],V('zo',2.3));pl(6,7,-8,-6,4,[.95,.96,1],1.25);pl(9,8,6,-6,4,[.30,.24,.19],.5);pl(5,7,8,5,4,[1,.93,.82],1.5);
 const p=new THREE.PMREMGenerator(r),t=p.fromScene(s,.015,.1,50).texture;return t;})();
// ---------- patina indexov: zmatnené zlato, hnedé zájdenie, škvrnky a jamky (farba, drsnosť, výška); dlaždica = 1 jednotka
{const Z=1024,mk=bg=>{const c=document.createElement('canvas');c.width=c.height=Z;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,Z,Z);return[c,g];},[c,g]=mk('#f4ece2'),[c2,q]=mk('#0f0'),[c3,b]=mk('#fff'),
 dot=(G,x,y,R,col,al)=>{for(const X of[x-Z,x,x+Z])for(const Y of[y-Z,y,y+Z]){if(X<-R||X>Z+R||Y<-R||Y>Z+R)continue;const h=G.createRadialGradient(X,Y,0,X,Y,R);h.addColorStop(0,`rgba(${col},${al})`);h.addColorStop(.55,`rgba(${col},${al*.7})`);h.addColorStop(1,`rgba(${col},0)`);G.fillStyle=h;G.fillRect(X-R,Y-R,2*R,2*R);}};
 q.globalCompositeOperation=g.globalCompositeOperation='source-over';q.fillStyle='rgb(0,40,0)';q.fillRect(0,0,Z,Z);const P=V('patina',1);
 for(let i=0;i<150;i++){const x=rn()*Z,y=rn()*Z,R=30+rn()*85,a=(.02+rn()*.07)*P;dot(g,x,y,R,rn()<.7?'120,78,42':'92,84,58',a);dot(q,x,y,R,'0,215,0',a*2.2);}
 for(let i=0;i<520;i++){const x=rn()*Z,y=rn()*Z,R=2+rn()**4*8,a=(.15+rn()*.36)*P;dot(g,x,y,R,'48,30,18',a);dot(q,x,y,R*1.2,'0,235,0',a);dot(b,x,y,R*.9,'0,0,0',a*.55);}
 for(let i=0;i<170;i++){const x=rn()*Z,y=rn()*Z,L=20+rn()*70,k=rn()*6.283;for(const [G,s] of[[q,`rgba(0,190,0,${.35*P})`],[b,`rgba(0,0,0,${.35*P})`]]){G.strokeStyle=s;G.lineWidth=1+rn();G.beginPath();G.moveTo(x,y);G.lineTo(x+Math.cos(k)*L,y+Math.sin(k)*L);G.stroke();}}
 const T=[c,c2,c3].map((k,i)=>{const x=new THREE.CanvasTexture(k);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.anisotropy=16;if(!i)x.colorSpace=THREE.SRGBColorSpace;return x;});M.zlato=S([1,.80,.50],1,1,{envMap:okno,envMapIntensity:V("zi",1),map:T[0],roughnessMap:T[1],bumpMap:T[2],bumpScale:.35});}
// indexy, ručičky, logo aj rámik dátumu: každý diel má iný výrez patiny a odtieň; pri päte a v ryhách zostal nános
function patina(m,sila=1){const g=m.geometry=m.geometry.clone(),p=g.attributes.position,c=g.attributes.color,N=g.attributes.normal,u=new Float32Array(p.count*2),n=new Float32Array(p.count*3),a=rn(),b=rn(),t=1-rn()*.10*sila,w=1-rn()*.10*sila,P=V('patina',1)*sila;g.computeBoundingBox();const z0=g.boundingBox.min.z,zh=Math.max(.004,Math.min(.013,(g.boundingBox.max.z-z0)*.35));
 for(let i=0;i<p.count;i++){const z=p.getZ(i)-z0,e=Math.min(1,Math.max(0,z/zh)),rd=(N.getX(i)*p.getX(i)+N.getY(i)*p.getY(i))/(Math.hypot(p.getX(i),p.getY(i))||1),sk=sila===1?1-.30*Math.min(1,Math.max(0,(rd-.30)/.25)):1,k=(1-P*.55*(1-e*e*(3-2*e)))*t*sk;u[i*2]=p.getX(i)+z*1.3+a;u[i*2+1]=p.getY(i)+z*.9+b;n[i*3]=c.getX(i)*k;n[i*3+1]=c.getY(i)*k*(1-(1-w)*.4);n[i*3+2]=c.getZ(i)*k*w;}
 g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setAttribute('color',new THREE.BufferAttribute(n,3));m.material=M.zlato;}
// odrazy na plexi: okno a svetlá miestnosti sa zrkadlia na vonkajšej aj vnútornej ploche (dvojitý odraz), pri šikmom pohľade
// odraz podľa Fresnela zosilnie a prekryje ciferník; hrubý okraj zbiera svetlo a láme ho do tenkých prstencov
const odrazy=new THREE.ShaderMaterial({uniforms:{okolie:{value:1}},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
 vertexShader:`varying vec3 vN,vP,vL;varying vec2 vS;void main(){vL=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vS=normalize(mat3(modelMatrix)*vec3(normalize(position.xy+1e-5),0.)).xy;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform float okolie;varying vec3 vN,vP,vL;varying vec2 vS;
 float ram(vec2 p,vec2 h,float m){vec2 d=smoothstep(h+m,h-m,abs(p));return d.x*d.y;}
 vec3 svet(vec3 R,float m){
  vec3 c=okolie*(mix(vec3(.24,.23,.21),vec3(.72,.73,.76),smoothstep(-.6,.9,R.y))+vec3(.62,.62,.61)*smoothstep(.35,-.7,R.z));   // miestnosť; za hodinkami je pozadie stránky
 
  vec3 C=normalize(vec3(-.50,.84,.20)),U=normalize(cross(vec3(0,0,1),C)),W=cross(C,U);float k=dot(R,C);
  if(k>.05){vec2 p=vec2(dot(R,U),dot(R,W))/k;float o=ram(p,vec2(.50,.62),m)*(1.-.75*ram(p-vec2(.02,0),vec2(.022,2.),m*.5))*(1.-.75*ram(p-vec2(0,.12),vec2(2.,.022),m*.5));c+=vec3(2.1,2.14,2.22)*o*(.75+.45*p.y);}
  C=normalize(vec3(-.80,.10,.60));U=normalize(cross(vec3(0,1,0),C));W=cross(C,U);k=dot(R,C);if(k>.05){vec2 p=vec2(dot(R,U),dot(R,W))/k;c+=vec3(2.0,1.96,1.86)*ram(p,vec2(.26,.75),m*1.4);}
  C=normalize(vec3(.88,-.05,.46));U=normalize(cross(vec3(0,1,0),C));W=cross(C,U);k=dot(R,C);if(k>.05){vec2 p=vec2(dot(R,U),dot(R,W))/k;c+=vec3(1.6,1.68,1.8)*ram(p,vec2(.16,.9),m);}
  return c;}
 void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);float c=clamp(dot(N,V),0.,1.),r=length(vL.xy);if(!gl_FrontFacing)discard;
  float F=.040+.96*pow(1.-c,2.6);vec3 M=normalize(N-vec3(vS,0.)*.035*r);   // vnútorná plocha je o hrúbku plexi inak zakrivená
  vec3 L=svet(reflect(-V,N),.05)*F+svet(reflect(-V,M),.11)*F*(1.-F)*.8;float a=clamp(F*1.75,0.,.88);
  // okraj: mliečny pás, svetlo sústredené na strane odvrátenej od okna, dve lomové linky
  float b=smoothstep(1.30,1.50,r),s=.5+.5*dot(normalize(vS+1e-4),normalize(vec2(.55,-.83))),t=1.-c;
  float l1=exp(-pow((r-1.425)/.007,2.)),l2=exp(-pow((r-1.478)/.010,2.)),d1=exp(-pow((r-1.452)/.012,2.));
  L+=vec3(1.,.985,.95)*(b*(.02+.07*s*s+.08*t)+l1*(.05+.26*s*s*s)+l2*(.07+.22*(1.-s)));a=max(a,b*(.12+.25*t))+d1*.28;
  gl_FragColor=vec4(L*.88,clamp(a,0.,.92));   // plátno sa mieša v sRGB, malý prírastok svetla je tam približne lineárny
 }`});
const cv=document.createElement('canvas');cv.width=256;cv.height=220;const dx=cv.getContext('2d'),dt=new THREE.CanvasTexture(cv);dt.colorSpace=THREE.SRGBColorSpace;dt.anisotropy=8;let day;
function date(d){if(d===day)return;day=d;dx.fillStyle='#eeeade';dx.fillRect(0,0,256,220);dx.fillStyle='#1d1916';dx.font='400 138px Helvetica,Arial,sans-serif';dx.textAlign='center';dx.fillText(d,128,140);dt.needsUpdate=true;}
const uv=(g,f)=>{const p=g.attributes.position,a=new Float32Array(p.count*2);for(let i=0;i<p.count;i++)[a[i*2],a[i*2+1]]=f(p.getX(i),p.getY(i));g.setAttribute('uv',new THREE.BufferAttribute(a,2));};
let H,Mi,Se;const plav=new THREE.Group(),watch=new THREE.Group();plav.position.y=1.15;plav.add(watch);scene.add(plav);   // plav = jemné vznášanie celých hodiniek

const draco=new DRACOLoader().setDecoderPath(base+'draco/');new GLTFLoader().setDRACOLoader(draco).load(base+'model.v1.glb',async o=>{draco.dispose();if(koniec)return;o=o.scene;const w=o.getObjectByName('Conquest');o.updateMatrixWorld(true);const inv=w.matrixWorld.clone().invert(),root=new THREE.Group();root.add(o);inv.decompose(root.position,root.quaternion,root.scale);watch.add(root);root.position.z+=.6;
 const im=new THREE.Texture(await createImageBitmap(new Blob([dial]),{imageOrientation:'flipY'}));im.flipY=false;im.colorSpace=THREE.SRGBColorSpace;im.anisotropy=16;im.needsUpdate=true;
 o.traverse(m=>{if(!m.isMesh)return;const k=m.material.name.replace(/\.?\d+$/,'');m.castShadow=m.receiveShadow=true;if(!m.geometry.attributes.color)m.geometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(m.geometry.attributes.position.count*3).fill(1),3));
  if(k==='dial'){uv(m.geometry,(x,y)=>[(x/1.48+1)/2,(y/1.48+1)/2]);m.material=S([.70,.715,.76],.42,.22,{map:im,vertexColors:false});}
  else if(k==='date_wheel'){m.geometry.computeBoundingBox();const b=m.geometry.boundingBox,cx=(b.min.x+b.max.x)/2,cy=(b.min.y+b.max.y)/2;uv(m.geometry,(x,y)=>[(x-cx)/.334+.5,(y-cy)/.287+.5]);m.material=S([1,1,1],.7,0,{map:dt,vertexColors:false});}
  else if(m.name==='bezel'){boxuv(m.geometry);m.material=M.luneta||(M.luneta=(()=>{const x=M.steel_polished.clone();x.roughness=.13;x.bumpScale*=.22;return x;})());}
  else if(k==='rose_gold')patina(m,/^index/.test(m.name)?1:.8);
  else{m.material=/^(bracelet_outer|endlink_-?1_-?1$)/.test(m.name)?M.brus:M[k]||M.steel_brushed;if(k.startsWith('steel')&&!m.geometry.attributes._s)boxuv(m.geometry);}});
 // plexi: zvislý bok nad lunetou, zaoblené rameno a kupola; lom svetla (akryl 1.49), odraz vnútornej steny a vlásočnice
 const VV=(r,z)=>new THREE.Vector2(r,z),dome=(R0,z0,z1,n)=>{const q=.62,o=[];for(let i=n;i>=0;i--){const a=q*i/n;o.push(VV(Math.max(1e-4,R0*Math.sin(a)/Math.sin(q)),z0+(z1-z0)*(Math.cos(a)-Math.cos(q))/(1-Math.cos(q))));}return o;},
  lat=p=>{const g=new THREE.LatheGeometry(p,180);g.rotateX(Math.PI/2);const q=g.attributes.position,u=new Float32Array(q.count*2);for(let i=0;i<q.count;i++){u[i*2]=q.getX(i)/3.1;u[i*2+1]=q.getY(i)/3.1;}g.setAttribute('uv',new THREE.BufferAttribute(u,2));return g;},
  oblk=(cx,cz,r,n)=>[...Array(n+1)].map((_,i)=>{const a=i/n*1.33;return VV(cx+r*Math.cos(a),cz+r*Math.sin(a));}),
  von=[VV(1.545,.10),VV(1.545,.19),...oblk(1.493,.198,.052,12),...dome(1.488,.254,V('pz',.45),40)],vnu=[VV(1.500,.09),VV(1.500,.150),VV(1.497,.166),VV(1.488,.182),VV(1.472,.193),VV(1.44,.206)],
  // hrúbka, ktorou lúč naozaj prejde: kupola je tenká škrupina (~.05), rameno a bok sa pozerajú pozdĺž steny
  hr=(()=>{const c=document.createElement('canvas');c.width=c.height=1024;const q=c.getContext('2d'),G=q.createRadialGradient(512,512,0,512,512,512),k=r=>r/3.1*2;for(const[r,v]of[[0,.20],[1.36,.21],[1.44,.27],[1.485,.45],[1.515,.8],[1.545,1]])G.addColorStop(k(r),`rgb(0,${v*255|0},0)`);q.fillStyle=G;q.fillRect(0,0,1024,1024);const x=new THREE.CanvasTexture(c);x.offset.set(.5,.5);return x;})(),
  cr=new THREE.Mesh(lat(von),new THREE.MeshPhysicalMaterial({color:0xfffdf6,roughness:0,metalness:0,transmission:1,ior:1.49,thickness:V('ph',.24),thicknessMap:hr,attenuationColor:new THREE.Color(.93,.85,.62),attenuationDistance:V('pa',3.5),specularIntensity:1,envMap:scene.environment,envMapIntensity:V('po',.12)})),
  od=new THREE.Mesh(lat(vnu),new THREE.MeshPhysicalMaterial({color:0,roughness:.05,metalness:0,transparent:true,opacity:V('pv',.4),blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,envMap:scene.environment,envMapIntensity:.8})),
  rs=new THREE.Mesh(cr.geometry,new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:1,roughness:.32,transparent:true,opacity:.42*SK,alphaMap:scratches(520,26,14,'#000',false),depthWrite:false}));
 const zav=new THREE.Mesh(cr.geometry,odrazy);zav.scale.setScalar(1.0003);zav.renderOrder=4;cr.add(zav);
 rs.scale.setScalar(1.0006);od.renderOrder=2;rs.renderOrder=3;cr.add(od,rs);cr.name='plexi';root.children[0].getObjectByName('Conquest').add(cr);
 tah(o,root);koza(o);rezy([tahGrp,...kon],'tah');rezy([ST.grp],'koza');H=o.getObjectByName('hour_hand');Mi=o.getObjectByName('minute_hand');Se=o.getObjectByName('second_hand');tema();
  // kožu treba raz vykresliť vopred, inak by sa prvé prepnutie zaseklo na kompilácii a nahrávaní textúr
  use('koza');ST.grp.visible=true;skin1();r.render(scene,cam);use('tah');vidno();onReady();},undefined,onError);
// ---------- fyzika oceľového ťahu: dokonale tuhé články na čapoch (rovina Y-Z), dorazy v kĺboch, suché trenie, spona = jeden tuhý diel
const Len=path.L,CL=path.L1,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),cla=(v,a,b)=>v<a?a:v>b?b:v;
const rest=s=>{const f=cla(s/Len,0,1)*400,i=Math.min(399,f|0),k=f-i,a=path.p[i],b=path.p[i+1];return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];};
let sn=[],cl;{const p1=path.PI[0]/2,p2=path.PI[1]/2,b=[];sn.push(path.S0[0]-p1*1.5);for(let s=path.S0[0]-p1/2;s<CL-.70;s+=p1)sn.push(s);cl=sn.length-1;const e=Len-path.S0[1]+p2/2;b.push(e+p2);for(let s=e;s>CL+.70;s-=p2)b.push(s);sn.push(...b.reverse());}
let N=sn.length-1;const F64=()=>new Float64Array(N+1);let px=F64(),pz=F64(),ox=F64(),oz=F64(),w=F64().fill(1),l=F64(),tp=F64(),lf=F64(),sx0=F64(),sz0=F64(),el_=null;
for(let i=0;i<N;i++)l[i]=sn[i+1]-sn[i];
for(let i=1;i<N;i++)[px[i],pz[i]]=rest(sn[i]);
for(const [i,j,k] of [[0,1,1],[N,N-1,-1]]){const a=rest(sn[j]),b=rest(sn[j]+k*.12),d=Math.hypot(b[0]-a[0],b[1]-a[1]),L=l[k>0?0:N-1];px[i]=a[0]-(b[0]-a[0])/d*L;pz[i]=a[1]-(b[1]-a[1])/d*L;}
w[0]=w[1]=w[N]=w[N-1]=0;w[cl]=w[cl+1]=.4;ox.set(px);oz.set(pz);
// ---------- dve reťaze: oceľový ťah (tuhé články) a kožený remienok (pružný pás s vnútorným tlmením, otočný na stĺpikoch)
const CH={tah:{sn,cl,N,px,pz,ox,oz,w,l,tp,lf,sx0,sz0,el_:null,br:V('tlm',7)}};let mode='tah',BR=CH.tah.br;
{const s=[-.25];const n1=Math.round((SB-.06)/.25);for(let i=0;i<=n1;i++)s.push((SB-.06)*i/n1);const c=s.length-1,b=SB+.69,n2=Math.round((LEN-b)/.25);for(let i=0;i<=n2;i++)s.push(b+(LEN-b)*i/n2);s.push(LEN+.25);
 const n=s.length-1,f=()=>new Float64Array(n+1),K={sn:s,cl:c,N:n,w:f().fill(1),br:V('tlmk',9)};for(const k of['px','pz','ox','oz','l','tp','lf','sx0','sz0'])K[k]=f();for(let i=0;i<n;i++)K.l[i]=s[i+1]-s[i];
 for(let i=0;i<=n;i++){const [y,z]=restL(s[i]);K.px[i]=y;K.pz[i]=z;}K.w[0]=K.w[1]=K.w[n]=K.w[n-1]=0;K.w[c]=K.w[c+1]=.5;
 const e=K.el_={t:f(),c:f(),d:f()},C0=V('koza',.30);for(let i=1;i<n;i++){const a=Math.atan2(K.pz[i]-K.pz[i-1],K.px[i]-K.px[i-1]),b=Math.atan2(K.pz[i+1]-K.pz[i],K.px[i+1]-K.px[i]);e.t[i]=wrap(b-a);const hrub=Math.min(s[i],LEN-s[i])<2?.45:1;e.c[i]=C0*hrub*(s[i]>SB-2.95&&s[i]<SB+.2?.35:1);e.d[i]=.34;}
 e.c[1]=e.c[n-1]=C0*60;e.d[1]=e.d[n-1]=.42;K.ox.set(K.px);K.oz.set(K.pz);CH.koza=K;}
const use=m=>{mode=m;({sn,cl,N,px,pz,ox,oz,w,l,tp,lf,sx0,sz0,el_}=CH[m]);BR=CH[m].br;};
const ang=(a,b)=>Math.atan2(pz[b]-pz[a],px[b]-px[a]);
const LO=-V('ohyb',31)*D,HI=V('dozadu',4)*D,MU=V('trenie',.006),G=V('g',260),INR=V('zotrvacnost',.35);
function bend(i){const dax=px[i]-px[i-1],daz=pz[i]-pz[i-1],dbx=px[i+1]-px[i],dbz=pz[i+1]-pz[i],la=dax*dax+daz*daz,lb=dbx*dbx+dbz*dbz,t=wrap(Math.atan2(dbz,dbx)-Math.atan2(daz,dax));
 const ax=-daz/la,az=dax/la,bx=-dbz/lb,bz=dbx/lb,cx=ax+bx,cz=az+bz,W=w[i-1]*(ax*ax+az*az)+w[i+1]*(bx*bx+bz*bz)+w[i]*(cx*cx+cz*cz);if(!W)return;
 if(el_){const T=el_.t[i],al=el_.c[i];let k=(T-t-al*lf[i])/(W+al);lf[i]+=k;const n=t+k*W,d=el_.d[i];if(n<T-d)k+=(T-d-n)/W;else if(n>T+d)k+=(T+d-n)/W;app(i,k,ax,az,bx,bz,cx,cz);return;}
 let k=(tp[i]-t)/W;const s=cla(lf[i]+k,-MU,MU);k=s-lf[i];lf[i]=s;const n=t+k*W;if(n<LO)k+=(LO-n)/W;else if(n>HI)k+=(HI-n)/W;app(i,k,ax,az,bx,bz,cx,cz);}
function app(i,k,ax,az,bx,bz,cx,cz){
 px[i+1]+=bx*k*w[i+1];pz[i+1]+=bz*k*w[i+1];px[i-1]+=ax*k*w[i-1];pz[i-1]+=az*k*w[i-1];px[i]-=cx*k*w[i];pz[i]-=cz*k*w[i];}
function link(i,j,L){const dx=px[j]-px[i],dz=pz[j]-pz[i],d=Math.hypot(dx,dz)||1e-9,W=w[i]+w[j];if(!W)return;const k=(d-L)/d/W;px[i]+=dx*k*w[i];pz[i]+=dz*k*w[i];px[j]-=dx*k*w[j];pz[j]-=dz*k*w[j];}
const qi=new THREE.Quaternion(),q0=new THREE.Quaternion(),v3=new THREE.Vector3(),gv=new THREE.Vector3();
function hit(){for(let i=el_?4:3;i<N-(el_?3:2);i++){const a=Math.abs(px[i]);if(a<2.05){const lim=a<1.45?-1.05:-1.05+(a-1.45);if(pz[i]>lim)pz[i]=lim;}}
 for(let i=2;i<N-1;i++)for(let j=i+4;j<N-1;j++){const dx=px[j]-px[i],dz=pz[j]-pz[i];if(dx*dx+dz*dz<.109)link(i,j,.33);}}
function step(h){gv.set(0,-G,0).applyQuaternion(qi.copy(watch.quaternion).invert());const f=Math.exp(-BR*h);sx0.set(px);sz0.set(pz);
 for(let i=1;i<N;i++){tp[i]=wrap(ang(i,i+1)-ang(i-1,i));lf[i]=0;}
 for(let i=0;i<=N;i++){if(!w[i])continue;const vx=(px[i]-ox[i])*f,vz=(pz[i]-oz[i])*f;ox[i]=px[i];oz[i]=pz[i];px[i]+=vx+gv.y*h*h;pz[i]+=vz+gv.z*h*h;}
 for(let it=0;it<30;it++){if(it&1)for(let i=N-1;i>0;i--)bend(i);else for(let i=1;i<N;i++)bend(i);if(it%5===0)hit();for(let i=1;i<N-1;i++)link(i,i+1,l[i]);for(let i=N-2;i>0;i--)link(i,i+1,l[i]);}
 for(let it=0;it<8;it++){for(let i=1;i<N-1;i++)link(i,i+1,l[i]);for(let i=N-2;i>0;i--)link(i,i+1,l[i]);}
 let m=0;for(let i=0;i<=N;i++)m=Math.max(m,Math.abs(px[i]-sx0[i])+Math.abs(pz[i]-sz0[i]));if(m<2.5e-4){px.set(sx0);pz.set(sz0);ox.set(px);oz.set(pz);}}   // suché trenie: ťah úplne zastane
// zotrvačnosť pri otočení hodiniek rukou
const idq=new THREE.Quaternion(),qz=new THREE.Quaternion();
function inertia(){const dq=qi.copy(watch.quaternion).invert().multiply(q0);if(Math.abs(dq.w)<.9999999){if(dq.w<0)dq.set(-dq.x,-dq.y,-dq.z,-dq.w);const e=idq.identity().slerp(dq,INR);for(let i=0;i<=N;i++){if(!w[i])continue;const vx=px[i]-ox[i],vz=pz[i]-oz[i];v3.set(0,px[i],pz[i]+.6).applyQuaternion(e);const mx=v3.y-px[i],mz=v3.z-.6-pz[i],m=Math.min(1,.12/(Math.hypot(mx,mz)||1));px[i]+=mx*m;pz[i]+=mz*m;ox[i]=px[i]-vx;oz[i]=pz[i]-vz;}}q0.copy(watch.quaternion);}
const parts=[],cores=[],seg=s=>{let i=1;while(i<N-2&&s>=sn[i+1])i++;return i;};
// ---------- dve polovice: po rozopnutí visí každá len na svojich nôžkach; [0] od 12 po sponu vrátane, [1] od 6 po voľný koniec
const F6=()=>new Float64Array(400),POL=[0,1].map(()=>({y:F6(),z:F6(),q:F6(),n:F6(),c:F6()}));let u=0,cas=0,lag=0,lagv=0,wx=0;
const VLNA={A:.52,k:.95,w:1.2,sag:.6},   // oceľ aj koža sa vlnia rovnako
 pokoj=matchMedia('(prefers-reduced-motion:reduce)').matches;
// počas výmeny remienka sa sklon oboch pri nôžkach prelína, takže nový nadväzuje presne na starý
const sklon=(h,q)=>{if(!vym)return 0;const n=mode===vym.novy,K=CH[n?vym.stary:vym.novy],i=h?K.N-1:0,f=cla(vym.f,0,1),s=f*f*(3-2*f);return wrap(Math.atan2(K.pz[i+1]-K.pz[i],K.px[i+1]-K.px[i])-q)*(n?1-s:s);};
function polovice(){const W=VLNA,sm=x=>x*x*(3-2*x);
 for(const h of[0,1]){const H=POL[h],a=h?(mode==='tah'?cl:1):1,b=h?N-2:cl,st=h?b:a,en=h?a:b,d=h?-1:1,sg=h?-1:1,lug=h?N-1:1;let c=ang(st,st+1),o=0;const q0=h?ang(N-1,N):ang(0,1),base=q0+Math.round((c-q0)/6.283185)*6.283185+sklon(h,q0);
  H.a=a;H.b=b;for(let i=st;i!==en+d;i+=d){c+=wrap(ang(i,i+1)-c);const r=Math.abs((sn[i]+sn[i+1])/2-sn[lug]),e=sm(Math.min(1,r/3.6)),f=W.k*r-W.w*cas+h*2.1;
   let w=-W.sag*r/7+(pokoj?0:W.A*e*(Math.sin(f)+.32*Math.sin(f*.53-cas*.41+1.3+h)));o=sg*w+lag*e;
   H.q[i]=u?c+(base+o-c)*u:c;}
  if(!u){H.y.set(px);H.z.set(pz);}else if(!h){H.y[1]=px[1];H.z[1]=pz[1];for(let i=1;i<=b;i++){H.y[i+1]=H.y[i]+l[i]*Math.cos(H.q[i]);H.z[i+1]=H.z[i]+l[i]*Math.sin(H.q[i]);}}
  else{H.y[N-1]=px[N-1];H.z[N-1]=pz[N-1];for(let i=b;i>=a;i--){H.y[i]=H.y[i+1]-l[i]*Math.cos(H.q[i]);H.z[i]=H.z[i+1]-l[i]*Math.sin(H.q[i]);}}
  if(mode==='koza')for(let i=a;i<=b+1;i++){const s=i===a?H.q[a]:i===b+1?H.q[b]:(H.q[i-1]+H.q[i])/2;H.n[i]=i===cl||i===cl+1?(h?H.q[cl]+(s-H.q[cl])*u:H.q[cl]):s;}}}
const pol=s=>s>CL+.3?1:0;   // ktorej polovici ťahu patrí miesto s (spona je na polovici od 12)
const rigid=(i,off,o,h)=>{const H=POL[h],a=H.q[i];o.y=(H.y[i]+H.y[i+1])/2+Math.cos(a)*off;o.z=(H.z[i]+H.z[i+1])/2+Math.sin(a)*off;o.a=a;return o;};
const at=(s,o)=>{const i=seg(s),k=(s-sn[i])/l[i];rigid(i,s-(sn[i]+sn[i+1])/2,o,pol(s));if(i!==cl){const c=cla(k,0,1),j=c<.5?i-1:i+1;if(j>0&&j<N-1&&j!==cl)o.a+=wrap(POL[j>cl?1:0].q[j]-o.a)*Math.abs(c-.5);}return o;};
const pose0=(s,o)=>{const a=rest(s-.06),b=rest(s+.06),c=rest(s);o.y=c[0];o.z=c[1];o.a=Math.atan2(b[1]-a[1],b[0]-a[0]);return o;};
// druhá časť skladacej spony na konci od 6: koncový článok, kĺb a oblúková lišta so západkou. Zapnutá je schovaná v spone.
const zapnute=[],rozopnute=[];
function zaver(){let g=new THREE.Group();const lista=g,ocel=M.steel_bead.clone(),lesk=M.steel_polished.clone();ocel.vertexColors=lesk.vertexColors=false;lesk.roughness=.2;lesk.bumpScale*=.4;
 const add=(e,m)=>{boxuv(e);const q=new THREE.Mesh(e,m);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;g.add(q);},Y0=.40,Y1=-.98,zl=y=>.30-.075*((y-(Y0+Y1)/2)/((Y0-Y1)/2))**2;
 // hranol so zaoblenými hranami; os y pozdĺž ťahu, voliteľne prehnutý do oblúka lišty
 const hranol=(x,w,y0,y1,z,t,r,obluk,m)=>{const a=w/2-.012,b=t/2-.012,c=Math.min(r,a,b),f=new THREE.Shape();f.moveTo(-a+c,-b);f.lineTo(a-c,-b);f.quadraticCurveTo(a,-b,a,-b+c);f.lineTo(a,b-c);f.quadraticCurveTo(a,b,a-c,b);f.lineTo(-a+c,b);f.quadraticCurveTo(-a,b,-a,b-c);f.lineTo(-a,-b+c);f.quadraticCurveTo(-a,-b,-a+c,-b);
  const e=new THREE.ExtrudeGeometry(f,{depth:y0-y1-.024,steps:obluk?28:1,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:3,curveSegments:8});e.rotateX(Math.PI/2);e.translate(x,y0-.012,z);if(obluk){const p=e.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+zl(p.getY(i)));e.computeVertexNormals();}add(e,m);};
 const valec=(r,w,x,y,z,m)=>{const e=new THREE.CylinderGeometry(r,r,w,32);e.rotateZ(Math.PI/2);e.translate(x,y,z);add(e,m);};
 hranol(0,1.58,.60,.31,0,.39,.09,false,ocel);                                   // koncový článok
 for(const q of[-1,1])hranol(q*.47,.26,.44,.30,.20,.10,.04,false,ocel);           // uši kĺbu
 valec(.058,1.24,0,.37,.245,lesk);for(const q of[-1,1])valec(.038,.05,q*.63,.37,.245,ocel);
 for(const q of[-1,1])hranol(q*.40,.30,Y0,Y1,0,.055,.02,true,lesk);              // dve ramená lišty
 hranol(0,.80,.34,.16,0,.055,.02,true,lesk);hranol(0,.80,-.44,-.60,0,.055,.02,true,lesk);hranol(0,1.10,-.80,Y1,0,.055,.02,true,lesk);
 valec(.058,1.22,0,Y1,.23,lesk);                                                 // západka
 g=new THREE.Group();hranol(0,1.56,.735,.53,0,.35,.09,false,ocel);                 // pod sponou uzatvára články hornej polovice
 return[g,lista];}
function tah(o,root){const F={},grp=new THREE.Group();const list=[];o.traverse(m=>{if(m.isMesh&&m.geometry.attributes._s)list.push(m);});root.updateMatrixWorld(true);const inv=root.children[0].getObjectByName('Conquest').matrixWorld.clone().invert();
 for(const m of list){const g=m.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld)),P=g.attributes.position,Q=g.attributes.normal,S=g.attributes._s,ix=g.index.array;m.visible=false;m.castShadow=false;
  const loc=new Float32Array(P.count*3),ln=new Float32Array(P.count*3);for(let v=0;v<P.count;v++){pose0(S.getX(v),F);const c=Math.cos(F.a),s=Math.sin(F.a),y=P.getY(v)-F.y,z=P.getZ(v)-F.z;loc.set([P.getX(v),y*c+z*s,z*c-y*s],v*3);ln.set([Q.getX(v),Q.getY(v)*c+Q.getZ(v)*s,Q.getZ(v)*c-Q.getY(v)*s],v*3);}
  if(m.name.includes('core')){const I=[];for(let t=0;t<ix.length;t+=3){const h=[0,1,2].map(e=>S.getX(ix[t+e])-CL);if(h.every(e=>e<.1)||h.every(e=>e>.62))I.push(ix[t],ix[t+1],ix[t+2]);}g.setIndex(I);   // jadro sa pri spone delí
   const e=new THREE.Mesh(g,m.material);e.receiveShadow=e.castShadow=true;e.frustumCulled=false;grp.add(e);cores.push({g,loc,ln,S});continue;}
  const by=new Map();for(let t=0;t<ix.length;t+=3){const k=S.getX(ix[t]).toFixed(2);if(!by.has(k))by.set(k,[]);by.get(k).push(ix[t],ix[t+1],ix[t+2]);}
  const pa=new THREE.BufferAttribute(loc,3),na=new THREE.BufferAttribute(ln,3);{const b=new THREE.BufferGeometry();b.setAttribute('position',pa);b.setAttribute('normal',na);if(m.material!==M.spona_logo){boxuv(b,0,S);g.setAttribute('uv',b.attributes.uv);}}const ca=g.attributes.color;
  for(const [k,I] of by){const e=new THREE.BufferGeometry();e.setAttribute('position',pa);e.setAttribute('normal',na);e.setAttribute('color',ca);e.setAttribute('uv',g.attributes.uv);e.setIndex(I);const q=new THREE.Mesh(e,m.material);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;grp.add(q);const h=m.name.includes('clasp')?0:pol(+k);if(h&&+k<CL+.42){zapnute.push(q);}parts.push({q,h,i:seg(+k),d:+k-(sn[seg(+k)]+sn[seg(+k)+1])/2});}}
 zaver().forEach((e,h)=>{grp.add(e);rozopnute.push(e);parts.push({q:e,h,i:cl,d:CL-(sn[cl]+sn[cl+1])/2});});
 tahGrp=grp;o.getObjectByName('Conquest').add(grp);}
// plynulá poloha a sklon remienka v dĺžke s (Hermitova krivka cez uzly)
const smooth=(s,o,h)=>{const H=POL[h],i=cla(seg(s),H.a,H.b),L=l[i],k=(s-sn[i])/L,y=H.y,z=H.z,n=H.n;if(k<0||k>1){const j=k<0?i:i+1,d=s-sn[j];o.a=n[j];o.y=y[j]+Math.cos(o.a)*d;o.z=z[j]+Math.sin(o.a)*d;return o;}
 const k2=k*k,k3=k2*k,a=2*k3-3*k2+1,b=(k3-2*k2+k)*L,c=3*k2-2*k3,d=(k3-k2)*L;o.y=a*y[i]+b*Math.cos(n[i])+c*y[i+1]+d*Math.cos(n[i+1]);o.z=a*z[i]+b*Math.sin(n[i])+c*z[i+1]+d*Math.sin(n[i+1]);o.a=n[i]+(n[i+1]-n[i])*k;return o;};
let ST,tahGrp;const kon=[];function koza(o){const c=o.getObjectByName('Conquest');ST=strap(M,smooth,malo);ST.grp.visible=false;c.add(ST.grp);o.traverse(m=>{if(m.isMesh&&m.name.startsWith('endlink'))kon.push(m);});}
// ---------- plynulá výmena remienka: nový sa odkrýva od puzdra ku koncom, starý pred ním mizne; oba sa zatiaľ hýbu
// celo = vzdialenosť rozhrania od stredu hodiniek; smer: 1 nový (viditeľný pred rozhraním), -1 starý (za ním), 0 bez výmeny
const stred={value:new THREE.Vector3()},celo={value:0},SMER={tah:{value:0},koza:{value:0}},C0=1.1,C1=11;
const rez=(m,f)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,{stred,celo,smer:SMER[f]});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSvet;').replace('#include <project_vertex>','#include <project_vertex>\nvSvet=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSvet;uniform vec3 stred;uniform float celo,smer;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(smer!=0.&&smer*(distance(vSvet,stred)+1.5*(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))-.5)-celo)>0.)discard;');};m.customProgramCacheKey=()=>'rez';return m;};
function rezy(korene,f){const tien=rez(new THREE.MeshDepthMaterial(),f),kopie=new Map();for(const k of korene)k.traverse(m=>{if(!m.isMesh)return;if(!kopie.has(m.material))kopie.set(m.material,rez(m.material.clone(),f));m.material=kopie.get(m.material);m.customDepthMaterial=tien;});}
let look='tah',vym=null;const vidno=()=>{const v=f=>vym?f===vym.novy||f===vym.stary:f===mode;ST.grp.visible=v('koza');tahGrp.visible=v('tah');kon.forEach(q=>q.visible=v('tah'));for(const f in SMER)SMER[f].value=vym?(f===vym.novy?1:-1):0;};
function vyber(m){if(!ST||m===look)return;look=m;if(vym)return;vym={novy:m,stary:mode,f:0,v:0};celo.value=C0;
 if(u<1){use(m);ox.set(px);oz.set(pz);for(let i=0;i<360;i++)step(HS);use(vym.stary);}vidno();}
function vymena(dt){const c=look===vym.novy?1:-1;vym.v+=(c*.65-vym.v)*(1-Math.exp(-dt*7));vym.f+=vym.v*dt;celo.value=C0+(C1-C0)*vym.f;watch.getWorldPosition(stred.value);
 if(c>0?vym.f>=1:vym.f<=0){use(look);vym=null;vidno();}}
const kazdy=f=>{if(!vym){f();return;}for(const m of[vym.novy,vym.stary]){use(m);f();}};
const F={};const skin=()=>kazdy(skin1);function skin1(){polovice();if(mode==='koza'){ST.skin(u);return;}for(const q of rozopnute)q.visible=u>0;for(const q of zapnute)q.visible=!u;for(const p of parts){rigid(p.i,p.d,F,p.h);p.q.position.set(0,F.y,F.z);p.q.rotation.x=F.a;}
 for(const c of cores){const P=c.g.attributes.position,Q=c.g.attributes.normal;for(let v=0;v<P.count;v++){at(c.S.getX(v),F);const C=Math.cos(F.a),S=Math.sin(F.a),t=c.loc[v*3+1],n=c.loc[v*3+2],a=c.ln[v*3+1],b=c.ln[v*3+2];P.setXYZ(v,c.loc[v*3],F.y+t*C-n*S,F.z+t*S+n*C);Q.setXYZ(v,c.ln[v*3],a*C-b*S,a*S+b*C);}P.needsUpdate=Q.needsUpdate=true;}}
// ---------- otáčanie hodiniek rukou
// východzí uhol: pohľad zboku na korunku, dvanástka naklonená doprava; v ňom sa hodinky aj rozopnú
const home=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,-92*D,-18*D,'ZXY'));watch.quaternion.copy(home);q0.copy(home);const Z0=malo?1.1:.9,Z1=Z0,Y0=1.75,Y1=malo?1.5:1.1,X0=0,X1=0;const X=new THREE.Vector3(1,0,0),Yy=new THREE.Vector3(0,1,0),tq=new THREE.Quaternion();
let toc=0,ruka=0,vx=0,vy=0,zoom=Z0,back=false,start=0;const pt=new Map();let pinch=0;const turn=(a,b)=>watch.quaternion.premultiply(tq.setFromAxisAngle(Yy,a)).premultiply(tq.setFromAxisAngle(X,b)).normalize();
el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);vx=vy=0;back=false;pinch=0;el.style.cursor='grabbing';});
el.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;if(pt.size>1){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)size(zoom*pinch/d);pinch=d;return;}const k=.0065;vx+=dx*k;vy+=dy*k;});
const up=e=>{pt.delete(e.pointerId);pinch=0;if(!pt.size)el.style.cursor='';};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
el.addEventListener('dblclick',()=>{back=blok=true;});
el.addEventListener('keydown',e=>{const k={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];if(k){vx+=k[0];vy+=k[1];back=false;blok=true;e.preventDefault();}});
// priblíženie na čas: kurzor nad hodinkami ich natočí ciferníkom dopredu a priblíži; ťahanie rukou ho zruší, kým kurzor neodíde
const CELO=new THREE.Quaternion().setFromEuler(new THREE.Euler(-5*D,-7*D,0)),ZC=.5;let kur=null,blok=false,nad=false,pr=0,prv=0,pw=1,ph=1,kh=1;
const kamera=()=>31*(zoom+(ZC-zoom)*pr);
el.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;if(pt.size)blok=true;const a=el.getBoundingClientRect();kur=[e.clientX-a.left,e.clientY-a.top];});
el.addEventListener('pointerleave',()=>{kur=null;});
function priblizenie(dt,n){let v=false;if(kur){watch.getWorldPosition(v3).project(cam);v=Math.hypot((v3.x+1)/2*pw-kur[0],(1-v3.y)/2*ph-kur[1])<2.25/(cam.position.z*Math.tan(10*D))*kh/2;}
 if(!v&&!pt.size)blok=false;nad=v&&!blok&&u===1;if(nad)ruka=n;
 if(pokoj){pr=+nad;prv=0;}else{const o=6.5;prv+=((nad-pr)*o*o-2*o*prv)*dt;pr=cla(pr+prv*dt,0,1);}
 if(nad)watch.quaternion.slerp(CELO,pokoj?1:1-Math.exp(-dt*8*pr));cam.position.z=kamera();}
// záber je počítaný pre kotvu; plátno z neho ukazuje širší výrez, takže sa ťah pri otáčaní neoreže
function size(z){zoom=Math.max(.35,Math.min(1.8,z));const w=el.clientWidth,h=el.clientHeight,a=el.getBoundingClientRect(),b=kotva.getBoundingClientRect();if(!w||!b.width)return;r.setSize(w,h);cam.aspect=b.width/b.height;pw=w;ph=h;kh=b.height;cam.position.set(0,0,kamera());cam.setViewOffset(b.width,b.height,a.left-b.left,a.top-b.top,w,h);}
// prepnutie svetlej a tmavej témy: vymenia sa odlesky
function tema(){odrazy.uniforms.okolie.value=tmava()?.6:1;const n=tmava()?STU.tma:STU.svetlo,o=scene.environment;if(n===o)return;scene.environment=n;scene.traverse(m=>{if(m.isMesh&&m.material.envMap===o)m.material.envMap=n;});M.brus.envMap=n;}
const mo=new MutationObserver(tema),mq=matchMedia('(prefers-color-scheme:dark)');mo.observe(document.documentElement,{attributeFilter:['data-theme']});mq.addEventListener('change',tema);
const qp=home.clone();let last=0,acc=0;const HS=1/240;for(let i=0;i<720;i++)step(HS);
let raf=0;function frame(n){raf=requestAnimationFrame(frame);const dt=Math.min(.05,(n-last)/1000||0);last=n;
 const e=1-Math.exp(-dt*(pt.size?22:5));turn(vx*e,vy*e);vx-=vx*e;vy-=vy*e;if(back){watch.quaternion.slerp(home,1-Math.exp(-dt*5));ruka=n;if(watch.quaternion.angleTo(home)<.01)back=false;}
 priblizenie(dt,n);
 // samočinné vodorovné otáčanie: celá otáčka za 24 s, po rozopnutí; ruka alebo kurzor ho zastaví a potom sa plynulo rozbehne
 if(pt.size||Math.abs(vx)+Math.abs(vy)>.002)ruka=n;const ciel=!pokoj&&u===1&&n-ruka>900?Math.PI*2/24:0;toc+=(ciel-toc)*(1-Math.exp(-dt*(ciel?1.2:9)));if(toc>1e-4)turn(toc*dt,0);
 if(H&&!start)start=n+(pokoj?0:1100);
 if(start&&n>start&&u<1){const p=u;u=pokoj?1:Math.min(1,(n-start)/2600);u=u<1?u*u*(3-2*u):1;size(zoom+(Z1-Z0)*(u-p));}   // rozopnutie
 if(u<1){acc+=dt;const k=Math.floor(acc/HS);acc-=k*HS;qz.copy(q0);kazdy(()=>{q0.copy(qz);inertia();for(let i=0;i<k;i++)step(HS);});}else q0.copy(watch.quaternion);
 // zotrvačnosť rozopnutých koncov: pri otáčaní zaostávajú a dopružia
 if(dt){qi.copy(qp).invert().multiply(watch.quaternion);wx=cla(2*qi.x*Math.sign(qi.w||1)/dt,-6,6);qp.copy(watch.quaternion);lagv+=(-26*lag-4.2*lagv)*dt;lag=cla(lag+(lagv-wx*.8)*dt,-1.1,1.1);}
 cas+=dt;plav.position.x=X0*(1-u)+X1*u;if(!pokoj){{const k=u*(1-.8*pr);plav.rotation.set(.045*k*Math.sin(cas*.52),.06*k*Math.sin(cas*.37+1),.03*k*Math.sin(cas*.44+2));}plav.position.y=Y0*(1-u)+(Y1+.12*Math.sin(cas*.6))*u;}else plav.position.y=Y0*(1-u)+Y1*u;plav.position.y*=1-pr;
 if(H){if(vym)vymena(dt);skin();const t=new Date(),s=Math.floor((t.getSeconds()+t.getMilliseconds()/1000)*5)/5,m=t.getMinutes()+s/60,h=t.getHours()%12+m/60;Se.rotation.z=-s*6*D;Mi.rotation.z=-m*6*D;H.rotation.z=-h*30*D;date(t.getDate());}
 r.render(scene,cam);}
const ro=new ResizeObserver(()=>size(zoom));ro.observe(el);ro.observe(kotva);
// kreslí sa len vtedy, keď sú hodinky na obrazovke
const io=new IntersectionObserver(([e])=>{cancelAnimationFrame(raf);if(e.isIntersecting&&!koniec){last=performance.now();raf=requestAnimationFrame(frame);}});io.observe(el);
return{vyber,watch,snimka:()=>{r.render(scene,cam);return r.domElement.toDataURL('image/png');},
 destroy(){koniec=true;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();mo.disconnect();mq.removeEventListener('change',tema);scene.traverse(m=>{if(m.isMesh){m.geometry.dispose();for(const v of Object.values(m.material))if(v?.isTexture)v.dispose();m.material.dispose();}});r.dispose();r.forceContextLoss();r.domElement.remove();}};
}
