// Omega Seamaster Professional 300M, ref. 2551.80. Rozmery odčítané z vlastných fotiek narovnaných do kolmého pohľadu.
// Stred ciferníka = počiatok, +Y = 12, +Z = k divákovi. Tvar sa počíta v prehliadači, sťahujú sa len textúry.
import dialC from '../assets/om_dial.webp';import dialN from '../assets/om_dial_n.webp';import lunC from '../assets/om_luneta.webp';
import lunR from '../assets/om_luneta_r.webp';import vieC from '../assets/om_viecko_c.webp';import vieN from '../assets/om_viecko_n.webp';import spoN from '../assets/om_spona_n.webp';

export async function omega({THREE,SM,M,boxuv,datum,SVET,okolie,max,snimok}){
const D=Math.PI/180,V2=(x,y)=>new THREE.Vector2(x,y),grp=new THREE.Group(),lerp=(a,b,t)=>a+(b-a)*t,cla=(v,a,b)=>v<a?a:v>b?b:v;
const tex=async(d,srgb)=>{const x=new THREE.Texture(await createImageBitmap(new Blob([d]),{imageOrientation:'flipY'}));x.flipY=false;x.anisotropy=max;if(srgb)x.colorSpace=THREE.SRGBColorSpace;x.needsUpdate=true;return x;};
const [tDial,tDialN,tLun,tVie,tVieN,tSpo,tLunR]=await Promise.all([tex(dialC,1),tex(dialN),tex(lunC,1),tex(vieC,1),tex(vieN),tex(spoN),tex(lunR)]);
// ---------- materiály: oceľ zdieľa škrabance s Longines
const O=(c,rough,metal,o)=>new THREE.MeshPhysicalMaterial({color:new THREE.Color(...c),roughness:rough,metalness:metal,side:THREE.DoubleSide,...o}),kl=(m,o)=>{const x=m.clone();x.vertexColors=false;Object.assign(x,o);return x;};
const lesk=kl(M.steel_polished,{roughness:.13}),lun=kl(M.steel_polished,{roughness:.17,bumpScale:M.steel_polished.bumpScale*.35}),rebro=kl(M.steel_polished,{roughness:.19}),
 spod=kl(M.steel_polished,{roughness:.36}),brus=kl(M.brus,{map:null,roughnessMap:null,bumpScale:.55,emissiveIntensity:.14,roughness:.42,metalness:1}),sat=kl(M.brus,{map:null,roughnessMap:null,bumpScale:.35,emissiveIntensity:.1,roughness:.30,metalness:1}),bok=kl(M.brus,{map:null,roughnessMap:null,bumpScale:.6,emissiveIntensity:.12,roughness:.38,metalness:1}),tmav=O([.012,.012,.014],.75,0),jadro=O([.10,.10,.10],.55,1),
 ruc=O([.90,.905,.90],.30,.45),ramik=O([.92,.92,.90],.42,.1),spona=kl(M.brus,{normalMap:tSpo,normalScale:V2(1.1,1.1),bumpScale:.7,emissiveIntensity:.5});
const add=(g,m,o={})=>{const q=new THREE.Mesh(g,m);q.castShadow=o.tien!==false;q.receiveShadow=true;q.frustumCulled=false;(o.do||grp).add(q);return q;};
const os=(t,n)=>{const T=t.map(r=>r[0]);return y=>{let i=0;while(i<T.length-2&&y>T[i+1])i++;const h=T[i+1]-T[i],k=cla((y-T[i])/h,0,1),a=t[i][n],b=t[i+1][n],m=j=>j<=0?0:j>=T.length-1?(t[j][n]-t[j-1][n])/(T[j]-T[j-1]):(t[j+1][n]-t[j-1][n])/(T[j+1]-T[j-1]),k2=k*k,k3=k2*k;return(2*k3-3*k2+1)*a+(k3-2*k2+k)*h*m(i)+(3*k2-2*k3)*b+(k3-k2)*h*m(i+1);};};
// zaoblenie rohov uzavretého mnohouholníka; vráti body a pre každý úsek číslo plôšky (-1 = zaoblenie)
const N3=3,obl=(p,r)=>{const o=[],n=p.length;for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],R=Array.isArray(r)?r[i]:r,la=Math.hypot(a[0]-b[0],a[1]-b[1])||1e-6,lc=Math.hypot(c[0]-b[0],c[1]-b[1])||1e-6,ka=Math.min(R,la*.45)/la,kc=Math.min(R,lc*.45)/lc,A=[b[0]+(a[0]-b[0])*ka,b[1]+(a[1]-b[1])*ka],C=[b[0]+(c[0]-b[0])*kc,b[1]+(c[1]-b[1])*kc];
 for(let j=0;j<=N3;j++){const t=j/N3,u=1-t;o.push([u*u*A[0]+2*u*t*b[0]+t*t*C[0],u*u*A[1]+2*u*t*b[1]+t*t*C[1]]);}}return o;};
const useky=n=>[...Array(n*(N3+1))].map((_,i)=>i%(N3+1)===N3?(i/(N3+1)|0):-1);
// loft: rezy [x,z] v rovinách y; normály vážené plochou, takže plôšky ostanú rovné a hrany sa jemne lesknú
function teleso(rezy,ys,mat){const c=rezy[0].length,p=[],I=new Map(),put=(m,...a)=>{if(!I.has(m))I.set(m,[]);I.get(m).push(...a);};
 rezy.forEach((r,i)=>r.forEach(([x,z])=>p.push(x,ys[i],z)));
 for(let i=0;i<rezy.length-1;i++)for(let q=0;q<c;q++){const w=(q+1)%c,a=i*c+q,b=i*c+w,d=(i+1)*c+w,e=(i+1)*c+q,m=mat(q,i);put(m,a,b,d,a,d,e);}
 for(const i of[0,rezy.length-1]){const b=p.length/3;rezy[i].forEach((_,q)=>p.push(...p.slice((i*c+q)*3,(i*c+q)*3+3)));const t=THREE.ShapeUtils.triangulateShape(rezy[i].map(v=>V2(...v)),[]),s=(i===0)!==smer(rezy[i]);for(const[a,d,e]of t)put(mat(-2,i),...(s?[b+a,b+e,b+d]:[b+a,b+d,b+e]));}
 // objem určí, či sú strany otočené von
 let v=0;for(const ix of I.values())for(let i=0;i<ix.length;i+=3){const[a,b,c]=[ix[i]*3,ix[i+1]*3,ix[i+2]*3];v+=p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1])-p[a+1]*(p[b]*p[c+2]-p[b+2]*p[c])+p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c]);}
 if(v<0)for(const ix of I.values())for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];
 const all=new THREE.BufferGeometry();all.setAttribute('position',new THREE.Float32BufferAttribute(p,3));all.setIndex([].concat(...I.values()));all.computeVertexNormals();
 return[...I].map(([m,ix])=>{const g=new THREE.BufferGeometry();g.setAttribute('position',all.attributes.position);g.setAttribute('normal',all.attributes.normal);g.setIndex(ix);return[m,g];});}
const smer=(r)=>{let a=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];a+=p[0]*q[1]-q[0]*p[1];}return a>0;};   // orientácia rezu → strany trojuholníkov
// časti jedného telesa zdieľajú body, preto sa posúva len raz
const posun=(c,x,y,z)=>(c[0][1].translate(x,y,z),c);
// viac telies naraz: každé pole bodov posuň práve raz
const posunv=(c,y)=>{const h=new Set();for(const [,g]of c){const a=g.attributes.position;if(!h.has(a)){h.add(a);g.translate(0,y,0);}}return c;};
let ofs=0;const daj=(cast,o={})=>cast.map(([m,g])=>{boxuv(g,ofs+=.37);return add(g,m,o);});
const lathe=(p,seg=200)=>{const g=new THREE.LatheGeometry(p.map(q=>V2(...q)),seg);g.rotateX(Math.PI/2);boxuv(g,ofs+=.37);return g;};
const ostre=(p)=>{const o=[];p.forEach((q,i)=>{if(i&&i<p.length-1){const f=(a,b,d)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.min(d,l*.3)/l;return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];};o.push(f(q,p[i-1],.006),f(q,p[i+1],.006));}else o.push(q);});return o;};
for(const m of[brus,sat,bok]){m.color.setRGB(.50,.50,.49);m.envMapIntensity=.92;}
bok.color.setRGB(.62,.62,.61);
// ---------- ciferník, dátum, indexy
const plocha=(g,f)=>{const p=g.attributes.position,a=new Float32Array(p.count*2);for(let i=0;i<p.count;i++)[a[i*2],a[i*2+1]]=f(p.getX(i),p.getY(i),p.getZ(i));g.setAttribute('uv',new THREE.BufferAttribute(a,2));return g;};
{const s=new THREE.Shape();s.absarc(0,0,1.33,0,Math.PI*2);const h=new THREE.Path();h.moveTo(.925,-.093);h.lineTo(.925,.078);h.lineTo(1.178,.078);h.lineTo(1.178,-.093);h.closePath();s.holes.push(h);
 add(plocha(new THREE.ShapeGeometry(s,120),(x,y)=>[x/2.66+.5,y/2.66+.5]),O([1,1,1],.36,.25,{map:tDial,normalMap:tDialN,normalScale:V2(.28,.28),clearcoat:.35,clearcoatRoughness:.3}),{tien:false});
 const d=new THREE.PlaneGeometry(.30,.22);d.translate(1.0515,-.0075,-.032);add(plocha(d,(x,y)=>[(x-1.0515)/.30+.5,(y+.0075)/.22+.5]),O([.86,.88,.88],.7,0,{map:datum}),{tien:false});}
const LUM={1:[165,130,103],2:[165,132,104],4:[186,148,102],5:[168,146,98],7:[184,163,94],8:[198,160,88],10:[197,146,92],11:[198,147,99],12:[156,126,100],6:[164,134,90],9:[200,156,102]},
 lum=h=>new THREE.MeshPhysicalMaterial({color:new THREE.Color().setRGB(...LUM[h].map(v=>v/255),THREE.SRGBColorSpace),roughness:.82,metalness:0,bumpMap:M.steel_polished.bumpMap,bumpScale:.8});
const tvar=(s,h,m,z,b=.006,o)=>{const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:40});g.translate(0,0,z);boxuv(g,ofs+=.37);return add(g,m,o);};
const kruh=(x,y,r)=>{const s=new THREE.Shape();s.absarc(x,y,r,0,Math.PI*2);return s;},obd=(x,y,w,h,r=.008)=>{const s=new THREE.Shape();w/=2;h/=2;s.moveTo(x-w+r,y-h);s.lineTo(x+w-r,y-h);s.quadraticCurveTo(x+w,y-h,x+w,y-h+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x-w+r,y+h);s.quadraticCurveTo(x-w,y+h,x-w,y+h-r);s.lineTo(x-w,y-h+r);s.quadraticCurveTo(x-w,y-h,x-w+r,y-h);return s;};
for(const h of[1,2,4,5,7,8,10,11]){const x=Math.sin(h*30*D)*1.098,y=Math.cos(h*30*D)*1.098,s=kruh(x,y,.091);s.holes.push(kruh(x,y,.077));tvar(s,.012,ramik,.004,.004);tvar(kruh(x,y,.072),.006,lum(h),.004,.006);}
for(const [h,x,y,w,v]of[[12,-.0725,1.019,.117,.326],[12,.0725,1.019,.117,.326],[6,0,-1.028,.120,.340],[9,-1.025,0,.346,.120]]){const s=obd(x,y,w-.008,v-.008);s.holes.push(obd(x,y,w-.040,v-.040,.004));tvar(s,.012,ramik,.004,.004);tvar(obd(x,y,w-.052,v-.052,.004),.005,lum(h),.004,.006);}
// ---------- ručičky: skeletonové, s lumou v hrote
const H=new THREE.Group(),Mi=new THREE.Group(),Se=new THREE.Group();grp.add(H,Mi,Se);const cesta=p=>{const s=new THREE.Shape();p.forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));s.closePath();return s;},zrk=p=>[...p,...p.slice().reverse().filter(q=>q[0]).map(([x,y])=>[-x,y])];
{let s=cesta(zrk([[.026,.05],[.026,.215],[.082,.215],[.082,.578],[0,.642]]));s.holes.push(obd(0,.345,.104,.205,.004),kruh(0,.538,.058));tvar(s,.016,ruc,.040,.006,{do:H});tvar(kruh(0,.538,.060),.010,lum(8),.040,0,{do:H});
 s=cesta(zrk([[.024,.05],[.024,.20],[.052,.20],[.131,.905],[0,1.135]]));s.holes.push(cesta(zrk([[.026,.245],[.094,.872]])),cesta(zrk([[.090,.932],[0,1.082]])));tvar(s,.016,ruc,.078,.006,{do:Mi});tvar(cesta(zrk([[.094,.930],[0,1.086]])),.010,lum(8),.078,0,{do:Mi});
 // drobné drážky po dĺžke ramien ako na fotke
 for(const q of[-1,1]){const a=new THREE.PlaneGeometry(.008,.27);a.translate(q*.067,.36,.0625);add(a,tmav,{do:H,tien:false});}
 s=cesta([[-.010,.03],[-.010,.712],[-.005,1.268],[.005,1.268],[.010,.712],[.010,.03]]);tvar(s,.008,ruc,.116,.003,{do:Se});s=kruh(0,.768,.058);s.holes.push(kruh(0,.768,.036));tvar(s,.008,ruc,.116,.004,{do:Se});
 tvar(cesta([[-.012,-.18],[.012,-.18],[.012,.03],[-.012,.03]]),.008,ruc,.116,.003,{do:Se});tvar(cesta([[-.038,-.52],[.038,-.52],[.038,-.175],[-.038,-.175]]),.010,ruc,.115,.004,{do:Se});
 add(lathe(ostre([[.094,.03],[.094,.062],[.080,.070],[0.0001,.070]]),60),ruc,{do:H});add(lathe(ostre([[.078,.07],[.078,.100],[.066,.108],[.0001,.108]]),60),ruc,{do:Mi});add(lathe(ostre([[.050,.105],[.050,.140],[.040,.148],[.020,.148],[.016,.138],[.0001,.138]]),48),ruc,{do:Se});}
// ---------- vnútorný krúžok, sklo, vložka lunety s perlou
add(lathe(ostre([[1.325,-.03],[1.305,.004],[1.318,.012],[1.368,.150],[1.385,.152]])),kl(M.steel_polished,{roughness:.30,color:new THREE.Color(.20,.22,.26)}),{tien:false});
add(lathe([[1.380,.150],[1.394,.172],[1.400,.168]]),tmav,{tien:false});add(lathe([[1.698,.142],[1.704,.139],[1.716,.146]]),tmav,{tien:false});
{const g=lathe([[1.396,.172],[1.55,.158],[1.702,.142]],180);plocha(g,(x,y)=>[x/3.44+.5,y/3.44+.5]);add(g,O([1,1,1],1,1,{map:tLun,roughnessMap:tLunR,metalnessMap:tLunR,bumpMap:tLunR,bumpScale:.35,envMapIntensity:1.05}),{tien:false});
 const pr=(p,m)=>{const e=lathe(p,48);e.translate(0,1.592,0);add(e,m,{tien:false});};pr([[.092,.150],[.092,.166],[.086,.170],[.080,.166],[.078,.155]],lesk);pr([[.080,.158],[.060,.158]],tmav);pr([[.062,.156],[.058,.170],[.040,.177],[.0001,.180]],new THREE.MeshPhysicalMaterial({color:new THREE.Color().setRGB(.72,.53,.25,THREE.SRGBColorSpace),roughness:.5,clearcoat:1,clearcoatRoughness:.05}));}
// oceľový prstenec s dvanástimi plytkými vybraniami; hroty sú pri hodinových značkách
{const A=960,K=44,p=[],ix=[],za=.150,zb=-.092;for(let i=0;i<=A;i++){const t=i/A*Math.PI*2,f=((i/A*360)%30)/15-1,d=.078-.215*f*f;
  const f0=[[1.712,.140],[1.714,.152],[1.722,.156]];for(let k=0;k<K;k++){const s=k/(K-1);let z=lerp(za+.004,zb,s),r;if(k<f0.length)[r,z]=f0[k];else{const R=1.728+(za-z)*1.55,C=1.850-Math.max(0,.012-(z-zb))*.5,W=1.850-d-(z-zb)*.30;r=Math.min(R,C,W);if(k===K-1)r-=.012;}p.push(Math.cos(t)*r,Math.sin(t)*r,z);}
  if(i<A)for(let k=0;k<K-1;k++){const a=i*K+k,b=a+K;ix.push(a,b,a+1,b,b+1,a+1);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();{const n=g.attributes.normal;for(let k=0;k<K;k++){const a=k,b=A*K+k,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z);n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l);}}
 let q=0;for(let i=0;i<9;i++)q+=g.attributes.normal.getZ(i*K+4);if(q<0){for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];g.setIndex(ix);const n=g.attributes.normal.array;for(let i=0;i<n.length;i++)n[i]=-n[i];}
 boxuv(g);add(g,lun);add(lathe([[1.80,-.092],[1.66,-.096],[1.66,-.115]]),tmav,{tien:false});}
// ---------- puzdro: dva boky s lýrovými nohami; hrebeň sa skrúca od vonkajšej hrany k vnútornej
const T=[ // |y|, xo, xr, zr, zft, zfb
 [0,1.765,1.66,-.108,-.122,-.490],[.35,1.765,1.66,-.108,-.122,-.490],[.75,1.725,1.625,-.108,-.124,-.495],[1.2,1.515,1.42,-.112,-.150,-.520],[1.46,1.395,1.275,-.140,-.198,-.550],[1.67,1.312,1.165,-.205,-.280,-.580],[1.86,1.232,1.080,-.300,-.385,-.612],[2.0,1.165,1.025,-.395,-.485,-.636],[2.09,1.100,.998,-.478,-.560,-.648],[2.135,1.045,.985,-.535,-.606,-.652]];
const [xo,xr,zr,zft,zfb]=[1,2,3,4,5].map(n=>os(T,n));
// chránič korunky: od nohy priamo k hrotu tesne pri korunke, za ním leštené vybranie
const chr=a=>a>.80?0:a>.335?(2.0-xo(.335))*((.80-a)/.465)**1.12:lerp(-.03,2.0-xo(.335),cla((a-.285)/.05,0,1)**1.6);
for(const sx of[-1,1]){const Y=[],R=[],n=84;for(let i=0;i<=n;i++){const t=i/n*2-1,y=Math.sign(t)*2.135*(1-(1-Math.abs(t))**1.35);if(sx<0||Math.abs(y)<.24||Math.abs(y)>.62)Y.push(y);}
 if(sx>0){for(const q of[-1,1])for(let i=0;i<=26;i++)Y.push(q*lerp(.25,.61,i/26));Y.sort((a,b)=>a-b);}
 for(const y of Y){const a=Math.abs(y);let X=xo(a),Xr=xr(a),zt=zft(a),zd=zfb(a),zb=zd-.055;if(sx>0){const b=chr(a);X+=b;Xr+=.42*Math.max(0,b);
   const k=cla((a-.40)/.34,0,1),h=Math.sqrt(1-(1-k)**2),c=lerp(zt,zd,.66);zt=c+(zt-c)*h;zd=c+(zd-c)*Math.sqrt(Math.min(1,h*1.25));}
  const xi=lerp(.90,.955,cla((a-1.1)/.2,0,1)),r=[[xi,zb],[xi,zr(a)-.018],[Xr,zr(a)],[X-.018,zt],[X,zd],[X-.075,zb-(a<1.2?.01:0)]].map(([x,z])=>[sx*x,z]);R.push(obl(r,[.010,.012,.010,.012,.014,.024]));}
 const u=useky(6);daj(teleso(R,Y,(q,i)=>q>=0&&(u[q]===3||(u[q]===1&&Math.abs(Y[i])>.9))?bok:lesk));}
add(lathe(ostre([[1.60,-.112],[1.70,-.112],[1.70,-.46],[1.66,-.50],[1.60,-.52],[1.585,-.56],[1.555,-.575],[1.555,-.62],[1.50,-.72]])),lesk);
// ---------- zadné viečko: leštený prstenec s piatimi zárezmi, vlnky a medailón s morským koníkom
{const zk=r=>-.905+.045*((r-1.17)/.27)**2,N=600,K=22,RZ=.078,pit=[...Array(5)].map((_,i)=>{const a=(180+i*72)*D;return[Math.cos(a)*1.305,Math.sin(a)*1.305];}),j=lathe([[.078,0],[.077,.040],[.066,.052],[.0001,.056]],32);
 for(const [x,y]of pit){const g=j.clone();g.translate(x,y,zk(1.305)+.001);add(g,spod,{tien:false});}
 // prstenec je jemne sústružený dokola; bunky v zárezoch vynechané, okraj dotiahnutý na kružnicu
 const p=[],n=[],uv=[],ix=[],v=[];for(let i=0;i<=N;i++)for(let k=0;k<=K;k++){const a=i/N*Math.PI*2,r=lerp(1.17,1.44,k/K);let x=Math.cos(a)*r,y=Math.sin(a)*r,h=0;for(const [cx,cy]of pit){const d=Math.hypot(x-cx,y-cy);if(d<RZ-.0075)h=1;else if(d<RZ+.0075){x=cx+(x-cx)*RZ/d;y=cy+(y-cy)*RZ/d;}}const R=Math.hypot(x,y),t=(R-1.17)/.27*.30;p.push(x,y,zk(R));n.push(x/R*t,y/R*t,-1);uv.push(R*1.6,a*.35);v.push(h);}
 for(let i=0;i<N;i++)for(let k=0;k<K;k++){const a=i*(K+1)+k,b=a+K+1;for(const t of[[a,a+1,b],[b,a+1,b+1]])if(!t.some(q=>v[q]))ix.push(...t);}
 let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.normalizeNormals();
 const c=document.createElement('canvas');c.width=1024;c.height=4;const q=c.getContext('2d');let sd=7;for(let x=0;x<1024;x++){sd=sd*16807%2147483647;const w=90+sd/2147483647*110|0;q.fillStyle=`rgb(${w},${w},${w})`;q.fillRect(x,0,1,4);}const br=new THREE.CanvasTexture(c);br.wrapS=br.wrapT=THREE.RepeatWrapping;br.anisotropy=max;
 add(g,O([.74,.735,.72],.36,1,{bumpMap:br,bumpScale:.5}));
 add(lathe(ostre([[1.44,-.862],[1.485,-.835],[1.50,-.72],[1.50,-.70]])),lesk);
 g=new THREE.CircleGeometry(1.185,96);g.translate(0,0,-.898);for(let i=0;i<g.attributes.normal.count;i++)g.attributes.normal.setZ(i,-1);plocha(g,(x,y)=>[-x/2.6+.5,y/2.6+.5]);
 add(g,O([.95,.94,.92],.40,1,{map:tVie,normalMap:tVieN,normalScale:V2(1.5,1.5),side:THREE.DoubleSide}));}
// ---------- korunka a héliový ventil
const om=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#a2a2a2';g.fillRect(0,0,512,512);g.fillStyle='#fff';g.translate(256,256);g.scale(.21,-.21);g.translate(-2950,-2285);g.fill(new Path2D('M2785 3010 c-295 -47 -528 -245 -595 -505 -27 -106 -27 -254 0 -361 28 -108 96 -243 175 -341 l65 -83 -59 0 c-55 0 -63 3 -113 43 -87 72 -115 79 -138 37 -8 -14 4 -42 52 -127 33 -59 66 -111 72 -115 6 -4 138 -8 294 -8 l282 0 0 39 c0 37 -4 42 -68 89 -136 102 -219 206 -273 346 -99 258 -61 492 109 669 109 113 230 177 332 177 144 0 357 -153 433 -310 98 -204 88 -426 -30 -665 -47 -94 -104 -167 -175 -222 -49 -39 -58 -51 -58 -78 l0 -32 103 -6 c56 -3 192 -4 302 -3 l200 2 48 113 c51 118 53 145 12 155 -34 9 -46 1 -84 -54 l-34 -50 -79 0 c-43 0 -78 4 -78 8 0 5 34 59 75 120 78 118 96 162 121 307 38 211 -18 445 -140 594 -93 113 -235 201 -391 241 -93 24 -271 34 -360 20z'));const x=new THREE.CanvasTexture(c);x.anisotropy=max;return x;})();
function korunka(r,x0,x1,K,z,uhol,logo){const g0=new THREE.Group();g0.rotation.z=uhol;grp.add(g0);const A=K*12,p=[],ix=[],pr=[[x0,-.02,0],[x0,0,.3],[x0+.012,.004,1],[lerp(x0,x1,.5),.004,1],[x1-.02,.002,1],[x1-.004,-.006,.5],[x1,-.022,0]],c=pr.length;
 for(let i=0;i<=A;i++){const t=i/A*Math.PI*2,f=i%12/12,d=Math.max(0,1-Math.abs(f*2-1)/.62),v=.075*r/.29*Math.sqrt(1-(1-Math.min(1,d*1.6))**2)*.62;for(const [x,dr,k]of pr){const R=r+dr-v*k;p.push(x,Math.cos(t)*R,Math.sin(t)*R);}if(i<A)for(let k=0;k<c-1;k++){const a=i*c+k,b=a+c;ix.push(a,b,a+1,b,b+1,a+1);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();boxuv(g);const m=add(g,kl(rebro,{side:THREE.DoubleSide}),{do:g0});
 const e=new THREE.LatheGeometry(ostre(logo?[[r-.022,0],[r-.034,.012],[r*.82,.015],[r*.795,.022],[r*.795,.036],[r*.785,.052],[r*.75,.070],[r*.68,.085],[r*.56,.096],[r*.35,.103],[.0001,.105]]:[[r-.020,0],[r-.030,.011],[r*.78,.023],[r*.55,.031],[.0001,.036]]).map(q=>V2(...q)),96);plocha(e,(x,y,z)=>[z/(r*1.6)+.5,-x/(r*1.6)+.5]);e.rotateZ(-Math.PI/2);e.translate(x1,0,0);
 add(e,kl(lesk,logo?{map:om,bumpMap:om,bumpScale:9,roughness:.2,side:THREE.DoubleSide}:{bumpMap:null,side:THREE.DoubleSide}),{do:g0});const t=new THREE.CylinderGeometry(r*.72,r*.80,.22,48);t.rotateZ(Math.PI/2);t.translate(x0-.07,0,0);boxuv(t);add(t,lesk,{do:g0});g0.position.z=z;}
korunka(.282,1.815,2.150,22,-.305,0,true);korunka(.185,1.885,2.125,18,-.300,144*D,false);
// ---------- ťah: päť stĺpcov; krajné a stredný článok v jednom rade, rebierka posunuté o pol článku
const PI=.785,W0=1.88,hr=.30,CX=[[-.405,.19],[0,.262],[.405,.19]],RX=.2205,RW=.170;
function kocka(w,l,h,vyk,r=.034,sag=.042,ko=.105,hl=.078){const n=24,Y=[],R=[];for(let i=0;i<=n;i++){const t=-Math.cos(i/n*Math.PI),y=t*l/2,e=Math.max(0,(Math.abs(y)-l/2+ko)/ko),z=h/2-sag*t*t-hl*(1-Math.sqrt(Math.max(0,1-e*e))),z2=-h/2+.045*(1-Math.sqrt(Math.max(0,1-e*e)));Y.push(y);R.push(obl([[-w/2,z2],[-w/2,z-vyk],[-w/6,z],[w/6,z],[w/2,z-vyk],[w/2,z2]],[.02,r,w/5,w/5,r,.02]));}return[R,Y];}
const rad=[];{const u=useky(6);for(const [x,w]of CX){const [R,Y]=kocka(w*W0,PI*.965,hr,x?.010:.014);for(const [m,g]of posun(teleso(R,Y,q=>q<0?lesk:brus),x*W0,0,0)){m===brus?plocha(g,(X,Y)=>[(X+x*3)/SM,(Y+x*2)/SM]):boxuv(g,x*3);rad.push([m,g]);}}
 // otvory kolíkov na bokoch krajných článkov
 for(const q of[-1,1])for(const y of[-.29,.29]){const c=new THREE.CircleGeometry(.038,24);c.rotateY(q*Math.PI/2);c.translate(q*(.5*W0+.0015),y,-.01);rad.push([tmav,c]);}}
const PAS=[[-.5,-.32,.082],[-.30,.30,.112],[.32,.5,.082]],pasy=(w,z,zo)=>{const o=[];for(const [a,b,h]of PAS)for(let j=0;j<=9;j++){const f=j/9*Math.PI;o.push([lerp(a,b,.5-.5*Math.cos(f))*w,z+zo*h+h*(1-zo)*Math.sin(f)**.42]);}return o;},stred=q=>(q>=11&&q<20)||q>31?sat:rebro;
const reb=[];{const n=18,l=PI*.965,Y=[],R=[],w=RW*W0;for(let i=0;i<=n;i++){const t=-Math.cos(i/n*Math.PI),y=t*l/2,e=Math.max(0,(Math.abs(y)-l/2+.10)/.10),k=.034*t*t+.10*(1-Math.sqrt(Math.max(0,1-e*e))),o=[[-w/2,-hr/2+.03],...pasy(w,hr/2-.124-k,0),[w/2,-hr/2+.03],...pasy(w,0,0).slice(1,-1).map(([x,z])=>[-x,-hr/2+.03-z*.32])];Y.push(y);R.push(o);}
 for(const q of[-1,1])for(const [m,g]of posun(teleso(R,Y,stred),q*RX*W0,0,0)){m===sat?plocha(g,(X,Y)=>[(X+q)/SM,(Y+q)/SM]):boxuv(g,q);reb.push([m,g]);}}
const casti=c=>{const g=new THREE.Group();grp.add(g);for(const [m,e]of c)add(e,m,{do:g});return g;};
// koncové diely medzi nohami: tých istých päť pásov, oblúkom nadväzujú na lunetu
for(const sy of[1,-1]){const zt=y=>-.128-.29*Math.max(0,(y-1.45)/.62)**1.55,Y=[];for(let i=0;i<=12;i++)Y.push(1.50+(2.055-1.50)*i/12);
 const pas=(x0,x1,rezf,m)=>daj(teleso(Y.map(y=>rezf(y,x0,x1)),Y.map(y=>sy*y),m));
 const u=useky(4);for(const [x,w]of CX){const a=(x-w/2)*W0+.004,b=(x+w/2)*W0-.004;pas(a,b,y=>{const z=zt(y)-.02*Math.max(0,(y-2.0)/.055)**2;return obl([[a,z-.26],[a,z],[b,z],[b,z-.26]],[.01,.022,.022,.01]);},q=>q>=0&&u[q]===1?brus:lesk);}
 {const YK=2.445,Yr=[];for(let i=0;i<=26;i++){const t=i/26;Yr.push(1.50+(YK-1.50)*Math.sin(t*Math.PI/2));}
  const zr=y=>y<2.05?zt(y):zt(2.05)-.40*(y-2.05);for(const q of[-1,1]){const w=RW*W0;daj(teleso(Yr.map(y=>{const e=Math.max(0,(y-YK+.10)/.10),k=.10*(1-Math.sqrt(Math.max(0,1-e*e)));return[[-w/2,zr(y)-.27],...pasy(w,zr(y)-.112-k,0),[w/2,zr(y)-.27]].map(([x,z])=>[x+q*RX*W0,z]);}),Yr.map(y=>sy*y),stred));}}
 // spodok: plech okolo viečka so zárezmi otvorenými k nohám, v nich stĺpik; jazýčky v tvare T držia rebierka
 const p=new THREE.Shape(),w=.94,y0=2.035,ys=1.80,rz=.082,li=.50,Rv=1.505,al=Math.acos(w/Rv);p.moveTo(w,Math.sin(al)*Rv);p.lineTo(w,ys-rz);p.lineTo(li+rz,ys-rz);p.absarc(li+rz,ys,rz,-Math.PI/2,Math.PI/2,true);p.lineTo(w,ys+rz);p.lineTo(w,y0);
 for(const q of[1,-1]){const c=q*RX*W0;p.lineTo(c+.075,y0);p.lineTo(c+.075,y0+.07);p.lineTo(c+.150,y0+.07);p.lineTo(c+.150,y0+.17);p.lineTo(c-.150,y0+.17);p.lineTo(c-.150,y0+.07);p.lineTo(c-.075,y0+.07);p.lineTo(c-.075,y0);}
 p.lineTo(-w,y0);p.lineTo(-w,ys+rz);p.lineTo(-li-rz,ys+rz);p.absarc(-li-rz,ys,rz,Math.PI/2,Math.PI*1.5,true);p.lineTo(-w,ys-rz);p.lineTo(-w,Math.sin(al)*Rv);p.absarc(0,0,Rv,Math.PI-al,al,true);
 const v=new THREE.ExtrudeGeometry(p,{depth:.13,bevelEnabled:true,bevelSize:.008,bevelThickness:.010,bevelSegments:2,curveSegments:40});v.translate(0,0,-.635);if(sy<0)v.rotateZ(Math.PI);boxuv(v);add(v,brus);
 const d=new THREE.BoxGeometry(1.84,.40,.05);d.translate(0,sy*1.80,-.485);add(d,tmav,{tien:false});
 for(const q of[-1,1])for(const [r1,l,x]of[[.036,.40,.76],[.052,.17,.66]]){const c=new THREE.CylinderGeometry(r1,r1,l,20);c.rotateZ(Math.PI/2);c.translate(q*x,sy*ys,-.572);boxuv(c);add(c,lesk,{tien:false});}}
// ---------- spona: oblúkový kryt s rytinou, dve tlačidlá, čepele; druhá polovica nesie koncový diel a rozloženú čepeľ
const LS=3.72,obluk=(y,k=.030)=>-k*(y-LS/2)**2+k*(LS/2)**2;
const kryt=()=>{const out=[],K=.30,w=.915,n=40,Y=[],R=[];for(let i=0;i<=n;i++){const y=LS*i/n,e=Math.max(0,(Math.abs(y-LS/2)-LS/2+.05)/.05),z=.215+obluk(y)-.03*(1-Math.sqrt(Math.max(0,1-e*e)));Y.push(y);R.push(obl([[-w,z-.40],[-w,z-.012],[-w*.4,z],[w*.4,z],[w,z-.012],[w,z-.40],[w-.075,z-.40],[w-.075,z-.075],[-w+.075,z-.075],[-w+.075,z-.40]],[.012,.05,.2,.2,.05,.012,.012,.02,.02,.012]));}
 const u=useky(10);for(const [m,g]of teleso(R,Y,q=>q<0?lesk:u[q]===0||u[q]===4?brus:q>=4&&q<20?spona:q<4||q<24?lesk:spod)){boxuv(g,2.2);if(m===spona)plocha(g,(x,y)=>[x/1.86+.5,y/3.8+.01]);out.push([m,g]);}
 for(const q of[-1,1]){const g=new THREE.LatheGeometry([[.105,0],[.105,.045],[.092,.062],[.05,.072],[.0001,.075]].map(e=>V2(...e)),40);g.rotateZ(-q*Math.PI/2);g.translate(q*w,LS*.66,.02+obluk(LS*.66));boxuv(g);out.push([kl(lesk,{side:THREE.DoubleSide}),g]);for(const y of[.10,LS-.12]){const c=new THREE.CircleGeometry(.036,20);c.rotateY(q*Math.PI/2);c.translate(q*(w+.0015),y,.02);out.push([tmav,c]);}}
 const hot=new Set();for(const [,g]of out){const a=g.attributes.position;if(!hot.has(a)){hot.add(a);g.translate(0,K,0);}}return out;};
// čepeľ: tenký prehnutý plech
const cepel=(w,l,h,z0,k)=>{const Y=[],R=[];for(let i=0;i<=28;i++){const y=l*i/28,z=z0-k*(y-l/2)**2+k*(l/2)**2;Y.push(y);R.push(obl([[-w/2,z-h],[-w/2,z],[w/2,z],[w/2,z-h]],.014));}return teleso(R,Y,q=>q<0?lesk:brus).map(([m,g])=>(boxuv(g),[m,g]));};
// koncový diel pred sponou: schodík a naprieč oblý mostík
const mostik=()=>{const o=[],k=(w,l,h,x,y,m)=>{const [R,Y]=kocka(w,l,h,.008,.03,.012,.05,.035);for(const [m2,g]of posun(teleso(R,Y,q=>q<0?lesk:m),x,y,0)){boxuv(g,5+x);o.push([m2,g]);}};
 k(1.67,.23,.27,0,.115,brus);for(const q of[-1,1])k(.27,.26,.27,q*.70,.33,brus);
 const c=new THREE.CapsuleGeometry(.085,.92,8,24);c.scale(1,1,.8);c.rotateZ(Math.PI/2);c.scale(1,1.25,1);c.translate(0,.335,.045);boxuv(c);o.push([rebro,c]);return o;};
// čepeľ z troch pásov: rám, dve dlhé drážky a stredný jazyk s nitom
const cepel3=(w,l,h,z0,k)=>{const o=[],b=w*.235,s=w*.44;for(const [x,ww,dz]of[[-(w-b)/2,b,0],[(w-b)/2,b,0],[0,s,-.012]])o.push(...posun(cepel(ww,l,h,z0+dz,k),x,0,0));const y=l*.72,n=new THREE.SphereGeometry(.05,20,12);n.scale(1,1,.5);n.translate(0,y,z0-h-.014-k*(y-l/2)**2+k*(l/2)**2);boxuv(n);o.push([lesk,n]);return o;};
{const c=spona;c.map=null;c.roughnessMap=null;c.roughness=.34;c.bumpMap=M.steel_polished.bumpMap;c.bumpScale=.9;c.emissiveIntensity=0;c.metalness=1;c.color.setRGB(.66,.66,.65);c.anisotropy=.35;}
// ---------- polovice: [0] od 12 so sponou, [1] od 6 s čepeľou. Články sú tuhé, uhly dáva rovnaká vlna ako pri Longines
const POL=[7,6].map((n,h)=>({n,h,r:[...Array(n)].map(()=>casti(rad)),b:[...Array(n+1)].map(()=>casti(reb)),k:casti(h?[...mostik(),...posunv(cepel3(1.02,3.35,.055,.02,.052),.30)]:[...mostik(),...kryt(),...posunv(cepel3(1.34,3.2,.05,-.05,.030),.42)])}));
for(const P of POL)for(let i=0;i<=P.n;i++){if(i<P.n)P.r[i].scale.x=1-.105*(i+.5)/7;P.b[i].scale.x=1-.105*i/7;if(i===P.n)P.b[i].scale.y=.52;}
for(const P of POL)P.b[0].visible=false;   // prvé rebierko patrí koncovému dielu
const START=[2.075,-.575],SKL=-20*D;
// vlna(r, polovica) → odchýlka uhla vo vzdialenosti r od nohy
function poloz(vlna){for(const P of POL){const s=P.h?-1:1;let y=START[0],z=START[1],pa=SKL*.8;const daj=(g,y,z,a)=>{g.position.set(0,s*y,z);g.rotation.set(0,0,0);if(P.h){g.rotation.set(-a,0,Math.PI);g.rotation.order='XYZ';}else g.rotation.x=a;};
  for(let i=0;i<P.n;i++){const a=SKL+vlna((i+.5)*PI,P.h);daj(P.b[i],y,z,(a+pa)/2);const c=Math.cos(a)*PI,e=Math.sin(a)*PI;daj(P.r[i],y+c/2,z+e/2,a);y+=c;z+=e;pa=a;}
  daj(P.b[P.n],y-Math.cos(pa)*.16,z-Math.sin(pa)*.16,pa);daj(P.k,y,z,SKL+vlna((P.n+1.6)*PI,P.h));}}
// ---------- zafírové sklo: ploché, odraz okna sa po ňom pri otáčaní prekĺzne; hrana skla chytá svetlo
{const s=new THREE.ShaderMaterial({uniforms:{okolie},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
 vertexShader:`varying vec3 vN,vP;varying float vR;void main(){vR=length(position.xy);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform float okolie;varying vec3 vN,vP;varying float vR;${SVET}
 void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);if(!gl_FrontFacing)discard;float c=clamp(dot(N,V),0.,1.),F=.045+.955*pow(1.-c,3.2),b=smoothstep(1.335,1.350,vR);
  vec3 L=svet(reflect(-V,N),.03)*F*(1.+b*2.5);float a=clamp(F*1.5+b*.16,0.,.9);gl_FragColor=vec4(L*.9+b*vec3(.05,.055,.06),a);}`});
 const g=lathe([[1.384,.168],[1.378,.186],[1.350,.2005],[1.338,.202],[.7,.2035],[.0001,.204]],180);const q=add(g,s,{tien:false});q.receiveShadow=false;q.renderOrder=4;}
return{grp,H,Mi,Se,poloz};
}
