// kožený remienok: geometria sa počíta z reťaze (stanice po dĺžke), pracka a pútka sú tuhé diely
import * as THREE from 'three';
export const SB=6.75,TAIL=2.95,BAR=[1.89,-.41];
const A0=.72,R=BAR[0]/Math.sin(A0),TH=2*Math.PI-2*A0;export const LEN=R*TH;           // pokojový tvar = oblúk okolo zápästia
export const restL=s=>{const q=A0+s/R;return[BAR[0]+R*(Math.sin(q)-Math.sin(A0)),BAR[1]+R*(Math.cos(q)-Math.cos(A0))];};
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const hw=(s,L)=>{const d=L?LEN-s:s;let w=.835-.115*sm(0,5.5,d);if(L){const e=s-(SB-TAIL);if(e<.62)w*=Math.sqrt(Math.max(0,1-((.62-e)/.62)**2.3));}return w;};
const ht=(s,L)=>{const d=L?LEN-s:s;let t=.165-.062*sm(.2,3.6,d);if(d<0)t=Math.sqrt(Math.max(0,.165**2-d*d));return t;};     // polovičná hrúbka
const off=(s,L)=>L?.225*(1-sm(SB+.02,SB+.5,s)):0;
export function strap(M,xform){
 const grp=new THREE.Group(),rib=[],rig=[];let sd=11;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
 // ----- zrno kože: dlaždica s bunkami (Worley) v dvoch mierkach → farba, normála, drsnosť
 const Z=512,h=new Float32Array(Z*Z);for(const [n,a] of[[46,1],[19,.55]]){const P=[];for(let i=0;i<n*n;i++)P.push([rn(),rn()]);const c=Z/n;for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){const gx=x/c|0,gy=y/c|0;let p=9,q=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const X=(gx+i+n)%n,Y=(gy+j+n)%n,o=P[Y*n+X],d=Math.hypot(gx+i+o[0]-x/c,(gy+j+o[1]-y/c));if(d<p){q=p;p=d;}else if(d<q)q=d;}h[y*Z+x]+=a*Math.min(1,(q-p)*2.4);}}
 const cnv=()=>{const c=document.createElement('canvas');c.width=c.height=Z;return c;},ca=cnv(),na=cnv(),ra=cnv(),px=[ca,na,ra].map(c=>c.getContext('2d').createImageData(Z,Z)),bl=[];for(let i=0;i<40;i++)bl.push([rn()*Z,rn()*Z,30+rn()*70,rn()-.5]);
 for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){const i=y*Z+x,v=h[i]/1.55,gx=h[y*Z+(x+1)%Z]-h[y*Z+(x+Z-1)%Z],gy=h[((y+1)%Z)*Z+x]-h[((y+Z-1)%Z)*Z+x],nz=1/Math.hypot(gx*1.1,gy*1.1,1);let m=0;for(const b of bl){let dx=Math.abs(x-b[0]),dy=Math.abs(y-b[1]);dx=Math.min(dx,Z-dx);dy=Math.min(dy,Z-dy);m+=b[3]*Math.exp(-(dx*dx+dy*dy)/(b[2]*b[2]));}
  const k=(.78+.22*v)*(1+.13*m)*(1+(rn()-.5)*.05);px[0].data.set([255*Math.min(1,k),255*Math.min(1,k*.985),255*Math.min(1,k*.96),255],i*4);px[1].data.set([128-gx*1.1*nz*127,128+gy*1.1*nz*127,nz*127+128,255],i*4);const r=255*(.80-.26*v+.10*m);px[2].data.set([255,r,0,255],i*4);}
 const T=[ca,na,ra].map((c,i)=>{c.getContext('2d').putImageData(px[i],0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=16;if(!i)t.colorSpace=THREE.SRGBColorSpace;return t;});
 const L=(c,r,ns,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,metalness:0,map:T[0],normalMap:T[1],normalScale:new THREE.Vector2(ns,ns),roughnessMap:T[2],vertexColors:true,side:THREE.DoubleSide,...o});
 const top=L(0x5f2e17,.80,.50,{sheen:.25,sheenRoughness:.5,sheenColor:new THREE.Color(0x6b3a20),clearcoat:.10,clearcoatRoughness:.5}),lin=L(0x9c7450,1.2,.12),edge=new THREE.MeshPhysicalMaterial({color:0x2c170d,roughness:.48,side:THREE.DoubleSide,vertexColors:true}),hole=new THREE.MeshStandardMaterial({color:0x0d0704,roughness:1}),steel=M.steel_polished.clone();steel.vertexColors=false;steel.bumpMap=null;
 // ----- brúsená koža: krátke vlákna česané jedným smerom + mapy uhladeného a zdvihnutého vlasu
 const B=(()=>{const w=new Float32Array(Z*Z),f=new Float32Array(Z*Z);for(let i=0;i<Z*Z;i++)w[i]=rn()-.5;
  const nz2=(n)=>{const g=[];for(let i=0;i<n*n;i++)g.push(rn()-.5);return(x,y)=>{const X=x/Z*n,Y=y/Z*n,i=X|0,j=Y|0,u=X-i,v=Y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),q=(p,s)=>g[((j+s)%n)*n+(p+i)%n];return(q(0,0)*(1-a)+q(1,0)*a)*(1-b)+(q(0,1)*(1-a)+q(1,1)*a)*b;};},n1=nz2(3),n2=nz2(8),n3=nz2(60);
  for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){const q=1.35+n1(x,y)*1.8,c=Math.cos(q),s=Math.sin(q);let v=0;for(let k=-2;k<3;k++)v+=w[((y+Math.round(s*k)+Z)%Z)*Z+(x+Math.round(c*k)+Z)%Z]*(1-Math.abs(k)/3);f[y*Z+x]=v/1.1;}
  const a=cnv(),b=cnv(),A=a.getContext('2d').createImageData(Z,Z),N=b.getContext('2d').createImageData(Z,Z);
  for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){const i=y*Z+x,gx=f[y*Z+(x+1)%Z]-f[y*Z+(x+Z-1)%Z],gy=f[((y+1)%Z)*Z+x]-f[((y+Z-1)%Z)*Z+x],nz=1/Math.hypot(gx,gy,1),k=.80*(1+.17*f[i]+.30*n1(x,y)+.20*n2(x,y)+.09*n3(x,y));A.data.set([255*Math.min(1,k),255*Math.min(1,k),255*Math.min(1,k),255],i*4);N.data.set([128-gx*nz*127,128+gy*nz*127,128+nz*127,255],i*4);}
  return[[a,A],[b,N]].map(([c,d],i)=>{c.getContext('2d').putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1.05,1.05);t.anisotropy=16;if(!i)t.colorSpace=THREE.SRGBColorSpace;return t;});})();
 lin.map=B[0];lin.normalMap=B[1];lin.roughnessMap=null;lin.roughness=.95;lin.normalScale.set(.18,.18);
 const sue=(vc,q=1)=>{const m=new THREE.MeshPhysicalMaterial({color:0x8a6445,roughness:1,metalness:0,map:B[0],normalMap:B[1],normalScale:new THREE.Vector2(.34,.34),sheen:.9,sheenRoughness:.62,sheenColor:new THREE.Color(0x9c7a5c),specularIntensity:.12,envMapIntensity:.9,vertexColors:vc,side:THREE.DoubleSide});m.color.multiplyScalar(q);return m;};
 const edgeB=new THREE.MeshPhysicalMaterial({color:0x5b3f2a,roughness:.95,specularIntensity:.2,side:THREE.DoubleSide,vertexColors:true}),topB=sue(true),swap=[];
 // prierez: vypodložený vrch, maľovaný okraj, podšívka
 const NX=26,topY=(u,s,L)=>{const t=ht(s,L),w=Math.max(.02,hw(s,L)),a=Math.abs(u)*w,d=w-a,pad=.052*(1-.75*sm(1.2,4.2,L?LEN-s:s))*sm(.10,.42,d);return t-.030*(1-sm(0,.05,d))+pad*(t>.05?1:t/.05);};
 const mk=(L,list,prof,mat,uvs)=>{const nS=list.length,nP=prof(list[0]).length,V=nS*nP,loc=new Float32Array(V*3),ln=new Float32Array(V*3),uv=new Float32Array(V*2),col=new Float32Array(V*3),ix=[];
  list.forEach((s,i)=>{const P=prof(s),o=off(s,L);P.forEach((p,j)=>{const v=i*nP+j;loc.set([p[0],0,p[1]+o],v*3);uv.set([p[0]/uvs,s/uvs],v*2);const c=p[2]*(1-.10*Math.sin(s*7.1+p[0]*3)*Math.sin(s*2.3)*.6);col.set([c,c,c],v*3);if(i<nS-1&&j<nP-1){const a=v,b=v+1,c=v+nP,d=c+1;ix.push(a,b,c,b,d,c);}});});
  // normály z miestneho tvaru (rozvinutý remienok), potom sa len otáčajú s reťazou
  const g=new THREE.BufferGeometry(),fl=new Float32Array(V*3);for(let v=0;v<V;v++)fl.set([loc[v*3],list[v/nP|0],loc[v*3+2]],v*3);g.setAttribute('position',new THREE.BufferAttribute(fl,3));g.setIndex(ix);g.computeVertexNormals();ln.set(g.attributes.normal.array);
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(col,3));const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;grp.add(m);if(mat===top)swap.push([m,top,topB]);if(mat===edge)swap.push([m,edge,edgeB]);rib.push({g,loc,ln,list,nP});};
 const lin_=(a,b,st)=>{const n=Math.max(1,Math.ceil((b-a)/st)),o=[];for(let i=0;i<=n;i++)o.push(a+(b-a)*i/n);return o;},capS=[-.164,-.158,-.145,-.125,-.095,-.05];
 const shortS=[...capS,...lin_(0,SB-.06,.085)],longS=[...[0,.003,.012,.03,.06,.1,.15,.21,.29,.38,.5].map(v=>SB-TAIL+v),...lin_(SB-TAIL+.62,LEN,.085),...capS.map(v=>LEN-v).reverse()];
 for(const [Lg,S] of[[false,shortS],[true,longS]]){
  mk(Lg,S,s=>[...Array(NX+1)].map((_,j)=>{const q=-1+2*j/NX,u=Math.sign(q)*(1-(1-Math.abs(q))**1.35),w=hw(s,Lg);return[u*w,topY(u,s,Lg),.58+.42*sm(0,.20,w*(1-Math.abs(u)))];}),top,1.15);
  mk(Lg,S,s=>[1,.5,0,-.5,-1].map(u=>[u*Math.max(0,hw(s,Lg)-.012),-ht(s,Lg),1]),lin,2.6);
  for(const q of[-1,1])mk(Lg,S,s=>[0,.25,.5,.75,1].map(k=>{const a=ht(s,Lg),y0=topY(1,s,Lg),w=hw(s,Lg);return[q*(w-.012*k*k+.016*Math.sin(k*Math.PI)*Math.min(1,w*4)),y0+(-a-y0)*k,1];}),edge,1);}
 const at=(s,...o)=>{const g=new THREE.Group();g.add(...o);o.forEach(m=>{m.traverse(q=>{q.castShadow=q.receiveShadow=true;q.frustumCulled=false;});});grp.add(g);rig.push({g,s});return g;};
 const mesh=(g,m)=>new THREE.Mesh(g,m);
 // dierky
 for(const s of[SB-2.05,SB-1.5,SB-.95,SB-.4,SB+.15,SB+.70,SB+1.25]){const c=mesh(new THREE.CircleGeometry(.052,24),hole),q=mesh(new THREE.TorusGeometry(.054,.010,8,28),edge.clone());q.material.vertexColors=false;c.scale.y=q.scale.y=1.25;const n=off(s,true)+topY(0,s,true);c.position.z=n+.003;q.position.z=n;at(s,c,q);}
 // pracka: rám, tŕň, stĺpik
 const v=(x,y,z)=>new THREE.Vector3(x,y,z),cu=p=>new THREE.CatmullRomCurve3(p,false,'centripetal');
 const fr=mesh(new THREE.TubeGeometry(cu([v(-.80,-.05,0),v(-.81,.10,.03),v(-.82,.34,.12),v(-.79,.52,.185),v(-.70,.605,.205),v(-.52,.63,.21),v(0,.635,.21),v(.52,.63,.21),v(.70,.605,.205),v(.79,.52,.185),v(.82,.34,.12),v(.81,.10,.03),v(.80,-.05,0)]),160,.058,16),steel);
 const pin=mesh(new THREE.TubeGeometry(cu([v(0,0,.045),v(0,.10,.13),v(0,.19,.30),v(0,.30,.345),v(0,.48,.325),v(0,.64,.300),v(0,.70,.285)]),70,.040,14),steel),tip=mesh(new THREE.SphereGeometry(.040,16,12),steel);tip.position.set(0,.70,.285);
 const cyl=(r,l)=>{const c=mesh(new THREE.CylinderGeometry(r,r,l,20),steel);c.rotation.z=Math.PI/2;return c;},ear=[-1,1].map(q=>{const e=mesh(new THREE.SphereGeometry(.075,20,14),steel);e.position.set(q*.80,-.05,0);return e;});
 at(SB,fr,pin,tip,cyl(.05,1.56),...ear);
 // pútka obopínajú obe vrstvy
 const rr=(p,w,a,b,r)=>{p.moveTo(-w+r,a);p.lineTo(w-r,a);p.quadraticCurveTo(w,a,w,a+r);p.lineTo(w,b-r);p.quadraticCurveTo(w,b,w-r,b);p.lineTo(-w+r,b);p.quadraticCurveTo(-w,b,-w,b-r);p.lineTo(-w,a+r);p.quadraticCurveTo(-w,a,-w+r,a);return p;};
 for(const [s,wd] of[[SB-.72,.30],[SB-1.78,.30]]){const w=Math.max(hw(s,false),hw(s,true))+.028,a=-ht(s,false)-.012,b=off(s,true)+topY(0,s,true)+.014,sh=rr(new THREE.Shape(),w+.045,a-.045,b+.045,.09);sh.holes.push(rr(new THREE.Path(),w,a,b,.06));const g=new THREE.ExtrudeGeometry(sh,{depth:wd,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:3,curveSegments:10});g.translate(0,0,-wd/2);g.rotateX(Math.PI/2);
  const P=g.attributes.position,u=new Float32Array(P.count*2);for(let i=0;i<P.count;i++){u[i*2]=(P.getX(i)+P.getZ(i))/1.15;u[i*2+1]=P.getY(i)/1.15;}g.setAttribute('uv',new THREE.BufferAttribute(u,2));const m=top.clone();m.vertexColors=false;m.color.multiplyScalar(.88);const k=mesh(g,m);swap.push([k,m,sue(false,.92)]);at(s,k);}
 // stĺpiky medzi nôžkami
 for(const q of[1,-1]){const c=cyl(.052,1.76);c.position.set(0,q*BAR[0],BAR[1]);c.castShadow=true;grp.add(c);}
 const F={};
 const skin=()=>{for(const r of rib){const P=r.g.attributes.position.array,Q=r.g.attributes.normal.array;for(let i=0;i<r.list.length;i++){xform(r.list[i],F);const C=Math.cos(F.a),S=Math.sin(F.a);for(let j=0;j<r.nP;j++){const v=(i*r.nP+j)*3,n=r.loc[v+2],a=r.ln[v+1],b=r.ln[v+2];P[v]=r.loc[v];P[v+1]=F.y-n*S;P[v+2]=F.z+n*C;Q[v]=r.ln[v];Q[v+1]=a*C-b*S;Q[v+2]=a*S+b*C;}}r.g.attributes.position.needsUpdate=r.g.attributes.normal.needsUpdate=true;}
  for(const r of rig){xform(r.s,F);r.g.position.set(0,F.y,F.z);r.g.rotation.x=F.a;}};
 return{grp,skin,povrch:b=>swap.forEach(q=>q[0].material=q[b?2:1])};}
