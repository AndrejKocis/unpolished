// kožený remienok: geometria sa počíta z reťaze (stanice po dĺžke), pracka a pútka sú tuhé diely
import * as THREE from 'three';
export const SB=6.75,TAIL=2.95,BAR=[1.89,-.41];
const A0=.72,R=BAR[0]/Math.sin(A0),TH=2*Math.PI-2*A0;export const LEN=R*TH;           // pokojový tvar = oblúk okolo zápästia
export const restL=s=>{const q=A0+s/R;return[BAR[0]+R*(Math.sin(q)-Math.sin(A0)),BAR[1]+R*(Math.cos(q)-Math.cos(A0))];};
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const hw=(s,L)=>{const d=L?LEN-s:s;let w=.835-.115*sm(0,5.5,d)+.010*Math.sin(s*2.9+1)*Math.sin(s*1.3)*sm(.3,1,d);if(L){const e=s-(SB-TAIL);if(e<.62)w*=Math.sqrt(Math.max(0,1-((.62-e)/.62)**2.3));}return w;};
const ht=(s,L)=>{const d=L?LEN-s:s;let t=.165-.062*sm(.2,3.6,d);if(d<0)t=Math.sqrt(Math.max(0,.165**2-d*d));return t;};     // polovičná hrúbka
const off=(s,L)=>L?.225*(1-sm(SB+.02,SB+.5,s)):0;
// počíta sa po dávkach: pauza() pustí ku slovu snímku, keď sa minie čas dávky
export async function strap(M,xform,malo,pauza){
 const grp=new THREE.Group(),rib=[],rig=[];let sd=11;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
 // ----- zrno kože: dlaždica s bunkami (Worley) v dvoch mierkach → farba, normála, drsnosť
 const Z=512,h=new Float32Array(Z*Z);for(const [n,a] of[[46,1],[19,.55]]){const P=[];for(let i=0;i<n*n;i++)P.push([rn(),rn()]);const c=Z/n;for(let y=0;y<Z;y++){await pauza();for(let x=0;x<Z;x++){const gx=x/c|0,gy=y/c|0;let p=9,q=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const X=(gx+i+n)%n,Y=(gy+j+n)%n,o=P[Y*n+X],d=Math.hypot(gx+i+o[0]-x/c,(gy+j+o[1]-y/c));if(d<p){q=p;p=d;}else if(d<q)q=d;}h[y*Z+x]+=a*Math.min(1,(q-p)*2.4);}}}
 const cnv=()=>{const c=document.createElement('canvas');c.width=c.height=Z;return c;},ca=cnv(),na=cnv(),ra=cnv(),px=[ca,na,ra].map(c=>c.getContext('2d').createImageData(Z,Z)),bl=[];for(let i=0;i<40;i++)bl.push([rn()*Z,rn()*Z,30+rn()*70,rn()-.5]);
 for(let y=0;y<Z;y++){await pauza();for(let x=0;x<Z;x++){const i=y*Z+x,v=h[i]/1.55,gx=h[y*Z+(x+1)%Z]-h[y*Z+(x+Z-1)%Z],gy=h[((y+1)%Z)*Z+x]-h[((y+Z-1)%Z)*Z+x],nz=1/Math.hypot(gx*1.1,gy*1.1,1);let m=0;for(const b of bl){let dx=Math.abs(x-b[0]),dy=Math.abs(y-b[1]);dx=Math.min(dx,Z-dx);dy=Math.min(dy,Z-dy);m+=b[3]*Math.exp(-(dx*dx+dy*dy)/(b[2]*b[2]));}
  const k=(.78+.22*v)*(1+.13*m)*(1+(rn()-.5)*.05);px[0].data.set([255*Math.min(1,k),255*Math.min(1,k*.985),255*Math.min(1,k*.96),255],i*4);px[1].data.set([128-gx*1.1*nz*127,128+gy*1.1*nz*127,nz*127+128,255],i*4);const r=255*(.80-.26*v+.10*m);px[2].data.set([255,r,0,255],i*4);}}
 const T=[ca,na,ra].map((c,i)=>{c.getContext('2d').putImageData(px[i],0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=16;if(!i)t.colorSpace=THREE.SRGBColorSpace;return t;});
 const L=(c,r,ns,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,metalness:0,map:T[0],normalMap:T[1],normalScale:new THREE.Vector2(ns,ns),roughnessMap:T[2],vertexColors:true,side:THREE.DoubleSide,...o});
 // ----- obnosená hladká koža: jedna veľká mapa na celý remienok (vľavo kratší, vpravo dlhší diel) → farba, normála, drsnosť
 const S0=[-.2,SB-TAIL-.1],DL=10.4,SW=1.72,nos=await(async()=>{const CW=malo?384:512,H=CW*6,W=CW*2,q=CW/SW,mkc=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return[c,c.getContext('2d',{willReadFrequently:true})];},[c,g]=mkc(),[hc,b]=mkc();
  {const t=g.createPattern(ca,'repeat');t.setTransform(new DOMMatrix().scale(1.15*q/Z));g.fillStyle=t;g.fillRect(0,0,W,H);g.globalCompositeOperation='multiply';g.fillStyle='#87492a';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';}b.fillStyle='#808080';b.fillRect(0,0,W,H);
  const yy=(k,v)=>(v-S0[k])*q,xx=x=>(x+SW/2)*q,flak=(G,x,y,R,rx,col,al)=>{G.save();G.translate(x,y);G.scale(rx,1);const f=G.createRadialGradient(0,0,0,0,0,R);f.addColorStop(0,`rgba(${col},${al})`);f.addColorStop(.6,`rgba(${col},${al*.55})`);f.addColorStop(1,`rgba(${col},0)`);G.fillStyle=f;G.fillRect(-R,-R,2*R,2*R);G.restore();};
  for(const k of[0,1]){const L1=k?LEN:SB,A=k?SB-TAIL:0,len=L1-A;for(const G of[g,b]){G.save();G.beginPath();G.rect(k*CW,0,CW,H);G.clip();G.translate(k*CW,0);}
   // nerovnomerné vyblednutie a tmavé mastné miesta od ruky
   for(let i=0;i<70;i++){await pauza();const l=rn()<.5;flak(g,rn()*CW,yy(k,A+rn()*len),(.25+rn()*.75)*q,.5+rn()*.6,l?'168,104,62':'44,20,10',l?.06+rn()*.16:.05+rn()*.13);}
   // ošúchané okraje: svetlejšia koža tam, kde sa najviac trie
   for(let i=0;i<260;i++){await pauza();const v=A+rn()*len,z=rn()<.5?-1:1,w=hw(v,!!k),h=(.05+rn()*.12)*q;flak(g,xx(z*(w-.01-rn()*.04)),yy(k,v),h*2.4,.30,'190,126,80',.10+rn()*.20);}
   // priečne záhyby: husto pri nôžkach a tam, kde sa remienok ohýba cez pracku
   // vráska je lomená, k obom koncom sa stráca a miestami sa vetví; hlavne tvar, málo farby
   const zahyb=(v,sila,vet)=>{const w=hw(v,!!k),l=(.16+rn()**1.5*.75)*w*(vet?.5:1),x0=vet?vet[0]:(rn()<.4?(rn()<.5?-1:1)*(w-l*.5):(rn()-.5)*2*(w-l*.4)),n=22,sk=(rn()-.5)*(vet?1.1:.30),f1=rn()*6,f2=rn()*6;let px,py;g.lineCap=b.lineCap='round';
    for(let i=0;i<=n;i++){const u=i/n,x=xx(x0+(u-.5)*l),y=yy(k,v+(u-.5)*l*sk+.022*Math.sin(u*7+f1)+.010*Math.sin(u*19+f2)),z=Math.sin(u*Math.PI)**.7*sila;if(i&&Math.abs((x/q)-SW/2)<w){const c=(G,wd,col,o)=>{G.lineWidth=wd*q;G.strokeStyle=col;G.beginPath();G.moveTo(px,py+o*q);G.lineTo(x,y+o*q);G.stroke();};
      c(g,.026,`rgba(186,122,76,${.10*z})`,-.014);c(g,.004+.009*z,`rgba(38,17,8,${.42*z})`,0);c(b,.045,`rgba(255,255,255,${.10*z})`,-.026);c(b,.045,`rgba(255,255,255,${.10*z})`,.026);c(b,.010+.014*z,`rgba(0,0,0,${.55*z})`,0);if(!vet&&rn()<.045)zahyb(v+(u-.5)*l*sk,sila*.7,[x0+(u-.5)*l]);}px=x;py=y;}};
   for(let i=0;i<85;i++){await pauza();zahyb(k?LEN-.2-rn()**1.4*2.8:.2+rn()**1.4*2.8,.3+rn()*.6);}
   if(k){for(const d of[SB-.95,SB-.4,SB+.15,SB+.70,SB+1.25])for(let i=0;i<(d===SB+.70?34:11);i++){await pauza();zahyb(d+(rn()-.5)*.42,d===SB+.70?.6+rn()*.4:.3+rn()*.4);}}else for(let i=0;i<45;i++){await pauza();zahyb(SB-.35-rn()*2.2,.3+rn()*.5);}
   for(let i=0;i<60;i++){await pauza();zahyb(A+rn()*len,.15+rn()*.3);}
   // odtlačok pracky a pútok
   if(k)for(const [v,o] of[[SB+.60,1],[SB+.05,.45],[SB-.72,.5],[SB-1.78,.35]]){const y=yy(1,v),h=.10*q,f=(G,col,al)=>{const u=G.createLinearGradient(0,y-h,0,y+h);u.addColorStop(0,`rgba(${col},0)`);u.addColorStop(.5,`rgba(${col},${al*o})`);u.addColorStop(1,`rgba(${col},0)`);G.fillStyle=u;G.fillRect(0,y-h,CW,2*h);};f(g,'34,15,7',.40);f(b,'0,0,0',.45);}
   // stmavnuté okolie dierok
   if(k)for(const d of[SB-2.05,SB-1.5,SB-.95,SB-.4,SB+.15,SB+.70,SB+1.25]){const m=d===SB+.70;flak(g,xx(0),yy(1,d),(m?.30:.15)*q,.75,'26,11,5',m?.6:.4);flak(b,xx(0),yy(1,d),(m?.22:.12)*q,.8,'0,0,0',m?.6:.35);}
   // škrabance a drobné odreniny až na svetlú kožu
   for(let i=0;i<95;i++){await pauza();const x=rn()*CW,y=yy(k,A+rn()*len),l=(.04+rn()**2*.55)*q,t=rn()*6.283,al=.12+rn()*.34;for(const [G,col,a2] of[[g,'196,136,90',al],[b,'0,0,0',al*.8]]){G.lineWidth=(.004+rn()*.007)*q;G.strokeStyle=`rgba(${col},${a2})`;G.beginPath();G.moveTo(x,y);G.quadraticCurveTo(x+Math.cos(t+.2)*l*.5,y+Math.sin(t+.2)*l*.5,x+Math.cos(t)*l,y+Math.sin(t)*l);G.stroke();}}
   for(let i=0;i<34;i++){await pauza();const z=rn()<.6,v=A+rn()*len,w=hw(v,!!k),x=xx(z?(rn()<.5?-1:1)*(w-rn()*.10):(rn()-.5)*2*w);for(let j=0;j<7;j++)flak(g,x+(rn()-.5)*.09*q,yy(k,v)+(rn()-.5)*.14*q,(.010+rn()*.026)*q,.6+rn()*.8,'186,128,84',.25+rn()*.4);}
   for(const G of[g,b])G.restore();}
  // normála zo zrna a záhybov, drsnosť: ohladené vypukliny sa lesknú, záhyby a odreniny sú suché
  const nc=mkc(),rc=mkc(),I=g.getImageData(0,0,W,H).data,D=b.getImageData(0,0,W,H).data,N=nc[1].createImageData(W,H),O=rc[1].createImageData(W,H),e=new Float32Array(W*H),kz=Z/(1.15*q);
  for(let y=0;y<H;y++){await pauza();const ty=((y*kz)|0)%Z*Z;for(let x=0;x<W;x++){const i=y*W+x;e[i]=h[ty+((x*kz)|0)%Z]*.62+(D[i*4]-128)/128*1.5;}}
  for(let y=0;y<H;y++){await pauza();for(let x=0;x<W;x++){const i=y*W+x,gx=e[x<W-1?i+1:i]-e[x?i-1:i],gy=e[y<H-1?i+W:i]-e[y?i-W:i],nz=1/Math.hypot(gx,gy,1),j=i*4;N.data[j]=128-gx*nz*127;N.data[j+1]=128-gy*nz*127;N.data[j+2]=128+nz*127;N.data[j+3]=255;
   const sv=(I[j]+I[j+1])/510,r=.74-.20*Math.min(1,e[i])+.30*Math.max(0,-e[i])+.25*Math.max(0,sv-.75);O.data[j+1]=255*Math.max(.3,Math.min(1,r));O.data[j+3]=255;}}
  nc[1].putImageData(N,0,0);rc[1].putImageData(O,0,0);return[c,nc[0],rc[0]].map((k,i)=>{const t=new THREE.CanvasTexture(k);t.flipY=false;t.channel=1;t.anisotropy=16;if(!i)t.colorSpace=THREE.SRGBColorSpace;return t;});})();
 const top=L(0xffffff,.95,.85,{map:nos[0],normalMap:nos[1],roughnessMap:nos[2],sheen:.25,sheenRoughness:.5,sheenColor:new THREE.Color(0x6b3a20),clearcoat:.05,clearcoatRoughness:.6}),putko=L(0x5c3019,.86,.55,{sheen:.2,sheenRoughness:.5,sheenColor:new THREE.Color(0x6b3a20)}),lin=L(0x9c7450,1.2,.12),edge=new THREE.MeshPhysicalMaterial({color:0x3a2012,roughness:.72,side:THREE.DoubleSide,vertexColors:true}),hole=new THREE.MeshStandardMaterial({color:0x0d0704,roughness:1}),steel=M.steel_polished.clone();steel.vertexColors=false;steel.bumpMap=null;
 // ----- rub (podšívka): krátke vlákna česané jedným smerom + mapy uhladeného a zdvihnutého vlasu
 const B=await(async()=>{const w=new Float32Array(Z*Z),f=new Float32Array(Z*Z);for(let i=0;i<Z*Z;i++)w[i]=rn()-.5;
  const nz2=(n)=>{const g=[];for(let i=0;i<n*n;i++)g.push(rn()-.5);return(x,y)=>{const X=x/Z*n,Y=y/Z*n,i=X|0,j=Y|0,u=X-i,v=Y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),q=(p,s)=>g[((j+s)%n)*n+(p+i)%n];return(q(0,0)*(1-a)+q(1,0)*a)*(1-b)+(q(0,1)*(1-a)+q(1,1)*a)*b;};},n1=nz2(3),n2=nz2(8),n3=nz2(60);
  for(let y=0;y<Z;y++){await pauza();for(let x=0;x<Z;x++){const q=1.35+n1(x,y)*1.8,c=Math.cos(q),s=Math.sin(q);let v=0;for(let k=-2;k<3;k++)v+=w[((y+Math.round(s*k)+Z)%Z)*Z+(x+Math.round(c*k)+Z)%Z]*(1-Math.abs(k)/3);f[y*Z+x]=v/1.1;}}
  const a=cnv(),b=cnv(),A=a.getContext('2d').createImageData(Z,Z),N=b.getContext('2d').createImageData(Z,Z);
  for(let y=0;y<Z;y++){await pauza();for(let x=0;x<Z;x++){const i=y*Z+x,gx=f[y*Z+(x+1)%Z]-f[y*Z+(x+Z-1)%Z],gy=f[((y+1)%Z)*Z+x]-f[((y+Z-1)%Z)*Z+x],nz=1/Math.hypot(gx,gy,1),k=.80*(1+.17*f[i]+.30*n1(x,y)+.20*n2(x,y)+.09*n3(x,y));A.data.set([255*Math.min(1,k),255*Math.min(1,k),255*Math.min(1,k),255],i*4);N.data.set([128-gx*nz*127,128+gy*nz*127,128+nz*127,255],i*4);}}
  return[[a,A],[b,N]].map(([c,d],i)=>{c.getContext('2d').putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1.05,1.05);t.anisotropy=16;if(!i)t.colorSpace=THREE.SRGBColorSpace;return t;});})();
 lin.map=B[0];lin.normalMap=B[1];lin.roughnessMap=null;lin.roughness=.95;lin.normalScale.set(.18,.18);
 // prierez: vypodložený vrch, maľovaný okraj, podšívka
 const NX=26,topY=(u,s,L)=>{const t=ht(s,L),w=Math.max(.02,hw(s,L)),a=Math.abs(u)*w,d=w-a,pad=.052*(1-.75*sm(1.2,4.2,L?LEN-s:s))*sm(.10,.42,d);return t-.030*(1-sm(0,.05,d))+pad*(t>.05?1:t/.05);};
 const mk=(L,list,prof,mat,uvs)=>{const nS=list.length,nP=prof(list[0]).length,V=nS*nP,loc=new Float32Array(V*3),ln=new Float32Array(V*3),uv=new Float32Array(V*2),uv1=new Float32Array(V*2),col=new Float32Array(V*3),ix=[];
  list.forEach((s,i)=>{const P=prof(s),o=off(s,L);P.forEach((p,j)=>{const v=i*nP+j;loc.set([p[0],0,p[1]+o],v*3);uv.set([p[0]/uvs,s/uvs],v*2);uv1.set([((p[0]/SW+.5)+(L?1:0))/2,(s-S0[L?1:0])/DL*(DL*(1/(6*SW)))],v*2);let c=p[2]*(1-.10*Math.sin(s*7.1+p[0]*3)*Math.sin(s*2.3)*.6);if(mat===edge)c*=1+1.5*Math.max(0,Math.sin(s*5.3+Math.sin(s*13.7)*1.7)*Math.sin(s*2.1+1)-.15);   // zodratá farba na hrane
   col.set([c,c,c],v*3);if(i<nS-1&&j<nP-1){const a=v,b=v+1,c=v+nP,d=c+1;ix.push(a,b,c,b,d,c);}});});
  // normály z miestneho tvaru (rozvinutý remienok), potom sa len otáčajú s reťazou
  const g=new THREE.BufferGeometry(),fl=new Float32Array(V*3);for(let v=0;v<V;v++)fl.set([loc[v*3],list[v/nP|0],loc[v*3+2]],v*3);g.setAttribute('position',new THREE.BufferAttribute(fl,3));g.setIndex(ix);g.computeVertexNormals();ln.set(g.attributes.normal.array);
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('uv1',new THREE.BufferAttribute(uv1,2));g.setAttribute('color',new THREE.BufferAttribute(col,3));const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;grp.add(m);rib.push({g,loc,ln,list,nP,h:L?1:0});};
 const lin_=(a,b,st)=>{const n=Math.max(1,Math.ceil((b-a)/st)),o=[];for(let i=0;i<=n;i++)o.push(a+(b-a)*i/n);return o;},capS=[-.164,-.158,-.145,-.125,-.095,-.05];
 const shortS=[...capS,...lin_(0,SB-.06,.085)],longS=[...[0,.003,.012,.03,.06,.1,.15,.21,.29,.38,.5].map(v=>SB-TAIL+v),...lin_(SB-TAIL+.62,LEN,.085),...capS.map(v=>LEN-v).reverse()];
 for(const [Lg,S] of[[false,shortS],[true,longS]]){
  await pauza();mk(Lg,S,s=>[...Array(NX+1)].map((_,j)=>{const q=-1+2*j/NX,u=Math.sign(q)*(1-(1-Math.abs(q))**1.35),w=hw(s,Lg);return[u*w,topY(u,s,Lg),.58+.42*sm(0,.20,w*(1-Math.abs(u)))];}),top,1.15);
  await pauza();mk(Lg,S,s=>[1,.5,0,-.5,-1].map(u=>[u*Math.max(0,hw(s,Lg)-.012),-ht(s,Lg),1]),lin,2.6);
  for(const q of[-1,1]){await pauza();mk(Lg,S,s=>[0,.25,.5,.75,1].map(k=>{const a=ht(s,Lg),y0=topY(1,s,Lg),w=hw(s,Lg);return[q*(w-.012*k*k+.016*Math.sin(k*Math.PI)*Math.min(1,w*4)),y0+(-a-y0)*k,1];}),edge,1);}}
 const at=(h,s,...o)=>{const g=new THREE.Group();g.add(...o);o.forEach(m=>{m.traverse(q=>{q.castShadow=q.receiveShadow=true;q.frustumCulled=false;});});grp.add(g);rig.push({g,s,h});return g;};
 const mesh=(g,m)=>new THREE.Mesh(g,m);
 // dierky
 await pauza();for(const s of[SB-2.05,SB-1.5,SB-.95,SB-.4,SB+.15,SB+.70,SB+1.25]){const c=mesh(new THREE.CircleGeometry(.052,24),hole),q=mesh(new THREE.TorusGeometry(.054,.010,8,28),edge.clone());q.material.vertexColors=false;const naj=s===SB+.70;c.scale.y=q.scale.y=naj?1.95:1.3;if(naj)c.scale.x=q.scale.x=1.12;const n=off(s,true)+topY(0,s,true);c.position.z=n+.003;q.position.z=n;at(1,s,c,q);}
 // pracka: rám, tŕň, stĺpik
 const v=(x,y,z)=>new THREE.Vector3(x,y,z),cu=p=>new THREE.CatmullRomCurve3(p,false,'centripetal');
 const fr=mesh(new THREE.TubeGeometry(cu([v(-.80,-.05,0),v(-.81,.10,.03),v(-.82,.34,.12),v(-.79,.52,.185),v(-.70,.605,.205),v(-.52,.63,.21),v(0,.635,.21),v(.52,.63,.21),v(.70,.605,.205),v(.79,.52,.185),v(.82,.34,.12),v(.81,.10,.03),v(.80,-.05,0)]),160,.058,16),steel);
 const pin=mesh(new THREE.TubeGeometry(cu([v(0,0,.045),v(0,.10,.13),v(0,.19,.30),v(0,.30,.345),v(0,.48,.325),v(0,.64,.300),v(0,.70,.285)]),70,.040,14),steel),tip=mesh(new THREE.SphereGeometry(.040,16,12),steel);tip.position.set(0,.70,.285);
 const cyl=(r,l)=>{const c=mesh(new THREE.CylinderGeometry(r,r,l,20),steel);c.rotation.z=Math.PI/2;return c;},ear=[-1,1].map(q=>{const e=mesh(new THREE.SphereGeometry(.075,20,14),steel);e.position.set(q*.80,-.05,0);return e;});
 at(0,SB,fr,pin,tip,cyl(.05,1.56),...ear);
 // pútka: oválne slučky zo zaobleného remienka, ktoré obopínajú obe vrstvy
 for(const [s,wd] of[[SB-.72,.31],[SB-1.78,.31]]){const sq=(v,p)=>Math.sign(v)*Math.abs(v)**p,w=Math.max(hw(s,false),hw(s,true))+.10,a=-ht(s,false)-.05,b=off(s,true)+topY(0,s,true)+.055,m0=(a+b)/2,hh=(b-a)/2,NT=120,NP=20,pos=[],u=[],cl=[],ix=[],bod=t=>[w*sq(Math.cos(t),.72),m0+hh*sq(Math.sin(t),.80)];
  let dl=0,pr=bod(0);for(let i=0;i<=NT;i++){const t=i/NT*2*Math.PI,o=bod(t),p=bod(t-.02),n=bod(t+.02),dx=n[0]-p[0],dz=n[1]-p[1],d=Math.hypot(dx,dz)||1,nx=dz/d,nz=-dx/d;dl+=Math.hypot(o[0]-pr[0],o[1]-pr[1]);pr=o;
   for(let j=0;j<=NP;j++){const f=j/NP*2*Math.PI,y=wd/2*sq(Math.cos(f),.75)*(1-.07*Math.cos(2*t)),k=.040*sq(Math.sin(f),.85)+.012*Math.max(0,Math.sin(f));pos.push(o[0]+nx*k,y,o[1]+nz*k);u.push(dl/1.15,y/1.15);const q=(.78+.34*Math.abs(Math.cos(f))**3)*(1+.16*Math.sin(t*3+s)*Math.sin(t*7+1));cl.push(q,q,q);if(i<NT&&j<NP){const v=i*(NP+1)+j,x=v+NP+1;ix.push(v,x,v+1,v+1,x,x+1);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.setIndex(ix);g.computeVertexNormals();
  const k=mesh(g,putko);at(0,s,k);}
 // stĺpiky medzi nôžkami
 for(const q of[1,-1]){const c=cyl(.052,1.76);c.position.set(0,q*BAR[0],BAR[1]);c.castShadow=true;grp.add(c);}
 const F={};
 const skin=()=>{   // voľný koniec leží v osi remienka
  for(const r of rib){const P=r.g.attributes.position.array,Q=r.g.attributes.normal.array;for(let i=0;i<r.list.length;i++){xform(r.list[i],F,r.h);const w=off(r.list[i],r.h),C=Math.cos(F.a),S=Math.sin(F.a);for(let j=0;j<r.nP;j++){const v=(i*r.nP+j)*3,n=r.loc[v+2]-w,a=r.ln[v+1],b=r.ln[v+2];P[v]=r.loc[v];P[v+1]=F.y-n*S;P[v+2]=F.z+n*C;Q[v]=r.ln[v];Q[v+1]=a*C-b*S;Q[v+2]=a*S+b*C;}}r.g.attributes.position.needsUpdate=r.g.attributes.normal.needsUpdate=true;}
  for(const r of rig){xform(r.s,F,r.h);const w=off(r.s,r.h);r.g.position.set(0,F.y+w*Math.sin(F.a),F.z-w*Math.cos(F.a));r.g.rotation.x=F.a;}};
 return{grp,skin};}
