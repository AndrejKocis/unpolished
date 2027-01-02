// Zmagnetovaný strojček na stránke Servis: magnet, siločiary, kompas, odmagnetovacia cievka a smer magnetizácie ocele (drobné strelky).
// Všetko je v rovine stola (1 dielik = dielik strojčeka), strelky na vlásku sú v súradniciach zotrvačky.
import {us} from './poruchy.js';
const PI=Math.PI,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k;
export function magnet({THREE,K,stol,srdce,lampa}){
 const V2=(x,y)=>new THREE.Vector2(x,y),G=()=>new THREE.Group(),M=(c,r,o={})=>new THREE.MeshPhysicalMaterial({color:new THREE.Color(...c),roughness:r,metalness:1,envMap:lampa,side:THREE.DoubleSide,...o}),
  nikel=M([.82,.82,.81],.16),med=M([.86,.42,.20],.26),mosadz=M([.80,.62,.32],.26),plast=M([.045,.05,.06],.42,{metalness:0,clearcoat:.4}),biela=M([.90,.88,.82],.6,{metalness:0}),cierna=M([.03,.03,.03],.5,{metalness:0}),cerv=M([.62,.03,.10],.35,{metalness:0,clearcoat:.5}),
  sit=(g,m,r)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;r.add(o);return o;},lat=(p,m,r,a=0,l=TAU)=>{const g=new THREE.LatheGeometry(p.map(e=>V2(...e)),96,a,l);g.rotateX(PI/2);return sit(g,m,r);};
 // ---------- siločiary dipólu r = L·sin²θ ako tenké pásiky, po ktorých bežia čiarky v smere poľa
 const U=()=>({o:{value:0},t:{value:0},s:{value:1}}),vert='varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  frag='varying vec2 u;uniform float o,t,s;void main(){float d=fract(u.x*9.-t*s);float a=smoothstep(0.,.08,d)*(1.-smoothstep(.5,.62,d));vec3 c=mix(vec3(.85,.64,.25),vec3(.88,.27,.50),.5+.5*s);gl_FragColor=vec4(c,o*(.34+.66*a)*smoothstep(0.,.06,u.x)*smoothstep(1.,.94,u.x)*(1.-pow(abs(u.y*2.-1.),4.)));\n#include <colorspace_fragment>\n}';
 const siloc=(u,ciary,rodic)=>{const P=[],W=[],ix=[];for(const{L,w,az,ost}of ciary){const n=56,z=P.length/3,b=[];for(let i=0;i<=n;i++){const t=mix(ost,PI-ost,i/n),r=L*Math.sin(t)**2;b.push([r*Math.cos(t),r*Math.sin(t)]);}
   b.forEach((q,i)=>{const a=b[Math.max(0,i-1)],c=b[Math.min(n,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,nx=-(c[1]-a[1])/l*w/2,ny=(c[0]-a[0])/l*w/2;for(const e of[1,-1]){const x=q[0]+nx*e,y=q[1]+ny*e;P.push(x,y*Math.cos(az),y*Math.sin(az));W.push(i/n,e>0?1:0);}if(i<n){const k=z+i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2);}});}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(W,2));g.setIndex(ix);const o=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,uniforms:u,vertexShader:vert,fragmentShader:frag}));o.renderOrder=7;o.frustumCulled=false;rodic.add(o);return o;};
 // magnet: poniklovaný valček, aký býva v zapínaní kabelky alebo v puzdre telefónu; os smeruje k hodinkám
 const mg=G();stol.add(mg);{const g=new THREE.CylinderGeometry(74,74,46,72);g.rotateZ(PI/2);sit(g,nikel,mg);const c=new THREE.TorusGeometry(74,2.4,10,72);for(const x of[-23,23]){const q=c.clone();q.rotateY(PI/2);q.translate(x,0,0);sit(q,nikel,mg);}}
 const uM=U(),siM=siloc(uM,[260,420,640,920,1300].flatMap(L=>[0,PI].map(az=>({L,w:9,az,ost:.2}))),mg);
 // ---------- kompas
 const ko=G(),ih=G();stol.add(ko);lat([[.01,-38],[92,-38],[98,-32],[98,2],[94,8],[86,8],[84,2],[84,-20]],mosadz,ko);lat([[.01,-20],[85,-20]],biela,ko);for(let i=0;i<36;i++){const d=i%9===0?20:i%3===0?13:7,g=new THREE.BoxGeometry(i%9===0?4:2,d,1);g.translate(0,79-d/2,-19);g.rotateZ(i/36*TAU);sit(g,cierna,ko);}
 {const g=new THREE.ShapeGeometry(new THREE.Shape([V2(0,96),V2(10,80),V2(-10,80)]));g.translate(0,-32,-18.2);sit(g,cerv,ko);}
 const strelka=(m,s)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-9,0,0,0,0,5,0,68*s,0,9,0,0],3));g.setIndex([0,1,2,1,3,2]);const q=g.toNonIndexed();q.computeVertexNormals();return sit(q,m,ih);};strelka(cerv,1);strelka(cierna,-1);lat([[7,3],[7,8],[4,11],[.01,12]],mosadz,ih);ih.position.z=-10;ko.add(ih);
 {const g=new THREE.CircleGeometry(84,72),s=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.10,roughness:.04,envMap:lampa,depthWrite:false}));s.position.z=5;s.renderOrder=3;ko.add(s);}
 // ---------- odmagnetovacia cievka: plastové teleso je vpredu otvorené, aby bolo vidno medené vinutie
 const ci=G();stol.add(ci);const A0=.62,AL=TAU-2*A0;/* výrez smeruje k −y */lat([[120,-48],[330,-48],[352,-56],[360,-74],[360,-196],[120,-196],[120,-48]],plast,ci,A0,AL);lat([[.01,-188],[372,-188],[372,-204],[.01,-204]],plast,ci);lat([[.01,-47],[326,-47],[330,-50],[.01,-50]],plast,ci);
 {const g=new THREE.TorusGeometry(1,1,8,110),n=9,k=6,o=new THREE.InstancedMesh(new THREE.TorusGeometry(230,10.2,10,120),med,n*k);g.dispose();const q=new THREE.Matrix4();let i=0;for(let a=0;a<n;a++)for(let b=0;b<k;b++){const s=(150+a*20.6+(b%2)*6)/230;q.makeScale(s,s,1).setPosition(0,0,-66-b*20);o.setMatrixAt(i++,q);}o.castShadow=o.receiveShadow=true;o.frustumCulled=false;ci.add(o);}
 const uC=U(),siC=G();ci.add(siC);siC.rotation.y=-PI/2;siC.position.z=-120;siloc(uC,[430,640,900].flatMap(L=>[...Array(6)].map((_,i)=>({L,w:10,az:i/6*TAU+.26,ost:.34}))),siC);
 // ---------- smer magnetizácie ocele: strelka ako v kompase, ružová polovica ukazuje na sever
 const igla=(l,w)=>{const g=new THREE.BufferGeometry(),c=[[.88,.27,.50],[.95,.94,.92]],P=[l,0,0,0,w,0,0,-w,0,-l,0,0,0,-w,0,0,w,0],C=[];for(const e of c)for(let i=0;i<3;i++)C.push(...e);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g;},
  sub=(n,l,w,r)=>{const g=G(),o=new THREE.InstancedMesh(igla(l,w),new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}),n),t=new THREE.InstancedMesh(igla(l*1.22,w*1.5).deleteAttribute('color'),new THREE.MeshBasicMaterial({color:0x141210,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide}),n);for(const q of[t,o]){q.frustumCulled=false;g.add(q);}t.renderOrder=10;o.renderOrder=11;r.add(g);return{g,o,t,n};},
  nah=i=>{const x=Math.sin(i*12.9898+4.1)*43758.5453;return x-Math.floor(x);};
 // diely z ocele: naťahovacie kolesá, skrutky, kotva, os rotora, pružiny
 const BODY=[[-215,70],[-170,150],[-95,205],[-10,235],[85,215],[170,160],[222,70],[228,-30],[190,-125],[115,-195],[20,-232],[-75,-215],[-160,-160],[-212,-70],[-130,60],[-70,120],[20,145],[110,95],[145,10],[110,-85],[30,-140],[-60,-120],[-130,-40],[-60,20],[20,55],[60,-20],[-10,-55]],
  A=sub(BODY.length,25,6.8,stol),NV=60,B=sub(NV,2.7,.72,srdce),m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),s4=new THREE.Vector3(1,1,1),p4=new THREE.Vector3(),Z=new THREE.Vector3(0,0,1);
 // doména sa preklopí, len kým je pole silnejšie než jej prah; ako pole slabne, jedna po druhej ostanú náhodne natočené
 const uhol=(i,mag,b,sm)=>{const r=(nah(i)-.5)*TAU*.98,pr=.12+.5*nah(i+91),a=us(pr-.1,pr+.1,b),z=mix(r,0,mag);return mix(z,sm>0?0:PI,a);};
 const kresli=(S,o,f)=>{S.g.visible=o>.01;if(!S.g.visible)return;S.o.material.opacity=o;S.t.material.opacity=.55*o;for(let i=0;i<S.n;i++){const[x,y,z,a]=f(i);m4.compose(p4.set(x,y,z),q4.setFromAxisAngle(Z,a),s4);S.o.setMatrixAt(i,m4);S.t.setMatrixAt(i,m4);}S.o.instanceMatrix.needsUpdate=S.t.instanceMatrix.needsUpdate=true;};
 // krúžky okolo miest, kde sa závity dotýkajú: [uhol, poradie závitu] zhodné s LEP v servis.js
 const KR=[[.9,4],[.9,9],[3.7,6]],kruhy=KR.map(()=>{const q=new THREE.Mesh(new THREE.RingGeometry(4.6,5,56),new THREE.MeshBasicMaterial({color:0xe0457f,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));q.renderOrder=9;srdce.add(q);return q;});
 const KOD=p=>{const d=Math.hypot(p.x,p.y)/390;return Math.min(1.25,1/(d*d*d));};
 return{nastav(H,cas){const pole=H.ac/Math.pow(1+(H.zd*2.3)**2,1.5),sm=Math.tanh(4*Math.sin(cas*5.2));
  mg.visible=H.mg>.01;mg.position.set(mix(1500,392,H.mg),0,-4);uM.o.value=.95*us(.45,.95,H.mg);uM.t.value=cas*.5;
  ci.visible=H.dmg>.01;ci.position.set(0,-1900*(1-us(0,1,H.dmg)),0);uC.o.value=.95*H.ac*Math.abs(Math.sin(cas*5.2));uC.s.value=sm;
  // kompas: bez zmagnetovania ho oceľ len mierne pritiahne, so zmagnetovaným strojčekom sa stočí k nemu a chveje sa v rytme zotrvačky
  ko.visible=H.kp>.01;if(ko.visible){const a=mix(-.35,.62,H.ku),r=mix(1500,mix(402,400,H.ku),us(0,1,H.kp));ko.position.set(r*Math.cos(a),r*Math.sin(a),0);const s=KOD(ko.position),k=Math.atan2(-Math.sin(a),-Math.cos(a)),d=k-PI/2,c=d+(d<-PI?TAU:0);ih.rotation.z=c*Math.min(1,s)*(.9*H.mag+.05)+(.05*H.mag)*Math.sin(cas*TAU*2.5)*s+.035*Math.sin(cas*2.1)*.37;}
  const{QX,QY,SN}=K.vlasok;kresli(A,H.dom,i=>[BODY[i][0],BODY[i][1],72+H.zd*460,PI+uhol(i,H.mag,pole,sm)]);
  kruhy.forEach((q,i)=>{q.visible=H.zn2>.01;if(!q.visible)return;const n=Math.round(SN*(KR[i][1]*TAU+KR[i][0])/(K.vlasok.ZV*TAU));q.position.set(QX[n],QY[n],22.6);q.scale.setScalar(1+1.1*(1-H.zn2));q.material.opacity=H.zn2;});
  kresli(B,H.do2,i=>{const n=Math.round(SN*(.10+.86*Math.sqrt(i/NV)));return[QX[n],QY[n],22.4,PI+uhol(i+300,H.mag,pole,sm)];});
  return pole;}};
}
