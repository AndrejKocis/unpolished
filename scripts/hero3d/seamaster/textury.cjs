// Textúry Omegy Seamaster 2551.80 obkreslené z vlastných fotiek (rozmery v cm, stred = os ručičiek).
// Spustenie: node scripts/hero3d/seamaster/textury.cjs   (sharp je závislosť webu; písma Avenir, Futura a Helvetica sú z macOS)
const sharp=require('sharp'),fs=require('fs'),path=require('path'),OUT=path.join(__dirname,'../assets/');
const D=Math.PI/180,svg=(w,h,b)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${b}</svg>`);
const crv=p=>{let d=`M${p[0]}`;for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c,k=6;d+=`C${b[0]+(c[0]-a[0])/k},${b[1]+(c[1]-a[1])/k} ${c[0]-(e[0]-b[0])/k},${c[1]-(e[1]-b[1])/k} ${c}`;}return d;};
// nápis Seamaster: ťahy odčítané z narovnanej fotky ciferníka (mriežka 6.3–22 × 4.5–7.6)
const SEA=[[[6.35,6.7],[6.3,7.2],[6.7,7.55],[7.5,7.6],[8.3,7.2],[8.6,6.6],[8.2,6.15],[7.4,5.92],[7.05,5.6],[7.2,5.2],[7.9,5],[8.7,5.05],[9.2,5.4],[9.2,5.75]],
 [[8.95,6.6],[9.6,6.38],[10.4,6],[10.65,5.6],[10.3,5.45],[9.9,5.8],[9.85,6.4],[10.2,6.75],[10.8,6.6],[11.05,6.2]],[[12.25,5.58],[11.8,5.45],[11.2,5.8],[11,6.4],[11.3,6.75],[11.8,6.4],[12.25,5.55]],[[12.25,5.55],[12,6.4],[12.25,6.72],[12.65,6.5],[13.35,5.45]],
 [[13.35,5.45],[12.8,6.72]],[[12.95,6.4],[13.55,5.65],[13.88,5.6],[13.75,6],[13.35,6.72]],[[13.5,6.4],[14.2,5.6],[14.58,5.55],[14.5,5.95],[14.2,6.45],[14.45,6.75],[14.95,6.5],[15.1,6.2]],
 [[16.15,5.58],[15.7,5.45],[15.2,5.9],[15.05,6.5],[15.35,6.75],[15.8,6.4],[16.15,5.55]],[[16.15,5.55],[15.98,6.4],[16.25,6.72],[16.7,6.45],[17.5,5.25]],[[17.5,5.25],[17.45,5.8],[17.75,6.4],[17.4,6.75],[16.9,6.65]],[[17.6,6.65],[18.1,6.2],[18.95,4.55]],
 [[18.95,4.55],[18.2,6.25],[18.4,6.75],[18.9,6.52],[19.7,6.1],[20.3,5.7],[20.15,5.4],[19.7,5.5],[19.35,6.2],[19.6,6.75],[20.2,6.5],[21.1,5.1]],[[18.15,5.42],[19.15,5.3]],[[21.1,5.1],[21.15,5.5],[21.55,5.6],[21.25,6.4],[21.5,6.72],[22,6.3]]];
const sea=(x,y,w,c,sw)=>{const k=w/15.75;return`<g transform="translate(${x-w/2},${y}) scale(${k}) translate(-6.27,-6.1)" fill="none" stroke="${c}" stroke-width="${sw/k}" stroke-linecap="round" stroke-linejoin="round">${SEA.map(p=>`<path d="${crv(p)}"/>`).join('')}</g>`;};
const LOGO=fs.readFileSync(path.join(__dirname,'../../../public/watches/2531.80/logo.svg'),'utf8');
const logo=async(w,c)=>sharp(Buffer.from(LOGO.replace(/currentColor/g,c)),{density:300}).trim().resize({width:Math.round(w)}).png().toBuffer({resolveWithObject:true});
// text s presnou šírkou a výškou: vykreslí sa veľký, oreže a natiahne
const text=async(t,font,w,h,c,x)=>sharp(await sharp(svg(3200,420,`<text x="60" y="290" font-family="${font}" font-size="240" ${x||''} fill="${c}">${t}</text>`)).trim().png().toBuffer()).resize(Math.round(w),Math.round(h),{fit:'fill'}).png().toBuffer();
const normal=async(h,W,H,k,out,q)=>{const n=Buffer.alloc(W*H*3);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,gx=(h[x<W-1?i+1:i]-h[x?i-1:i])*k,gy=(h[y<H-1?i+W:i]-h[y?i-W:i])*k,z=1/Math.hypot(gx,gy,1);n[i*3]=128-gx*z*127;n[i*3+1]=128+gy*z*127;n[i*3+2]=128+z*127;}await sharp(n,{raw:{width:W,height:H,channels:3}}).webp({quality:q}).toFile(OUT+out);};
const sed=async(b,W,H,blur)=>{const {data}=await sharp(b).resize(W,H).blur(blur).removeAlpha().greyscale().raw().toBuffer({resolveWithObject:true});return Float32Array.from(data);};
(async()=>{
 // ---------- ciferník ±1.33
 {const Z=2048,k=Z/2.66,X=x=>(x+1.33)*k,Y=y=>(1.33-y)*k,bi='#e9ecec',px=.002852,T=[];let s='';
  for(let i=0;i<60;i++){const h=i%5===0,a=i*6*D,r1=h?1.215:1.232,r2=1.292;if(i===15)continue;s+=`<path d="M${X(Math.sin(a)*r1)} ${Y(Math.cos(a)*r1)}L${X(Math.sin(a)*r2)} ${Y(Math.cos(a)*r2)}" stroke="${bi}" stroke-width="${h?.020*k:.0095*k}"/>`;}
  s+=sea(X(0),Y(-.325),.62*k,bi,.0130*k);s+=`<rect x="${X(.8755)}" y="${Y(.15)}" width="${.379*k}" height="${.30*k}" fill="none" stroke="#c9ced1" stroke-width="${.010*k}"/>`;
  const put=async(b,x,y)=>{const m=await sharp(b).metadata();T.push({input:b,left:Math.round(X(x)-m.width/2),top:Math.round(Y(y)-m.height/2)});};
  const L=await logo(.47*k,bi);await put(L.data,0,.575);
  await put(await text('PROFESSIONAL','Avenir',.690*k,.070*k,bi,'font-weight="700" letter-spacing="14"'),0,-.437);
  await put(await text('CHRONOMETER','Avenir',.745*k,.070*k,bi,'font-weight="700" letter-spacing="14"'),0,-.534);
  await put(await text('300m/1000ft','Avenir',.765*k,.112*k,bi,'font-weight="600"'),0,-.640);
  for(const [t,a0,st] of[['SWISS',191,-2.0],['MADE',169.5,-2.35]]){const n=t.length;for(let i=0;i<n;i++){const a=(a0-(i-(n-1)/2)*-st)*D,c=await sharp(await text(t[i],'Helvetica',t[i]==='I'?.010*k:t[i]==='W'?.040*k:.030*k,.040*k,bi,'font-weight="500"')).rotate((a/D-180),{background:'#0000'}).toBuffer();await put(c,Math.sin(a)*1.175,Math.cos(a)*1.175);}}
  // vlnky: prevýšenie vodorovných vĺn, sklon hrebeňov ako na fotke
  const h=new Float32Array(Z*Z);for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){const u=x/k-1.33,v=1.33-y/k,f=(v+.030*Math.sin(u/.262*2*Math.PI))/.0745;h[y*Z+x]=Math.cos(f*2*Math.PI);}
  const bg=Buffer.alloc(Z*Z*3);let sd=3;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
  for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){const i=y*Z+x,g=h[i],q=1+.16*Math.max(-1,Math.min(1,g*1.4))+(rn()-.5)*.05;bg[i*3]=19*q;bg[i*3+1]=36*q;bg[i*3+2]=51*q;}
  await sharp(bg,{raw:{width:Z,height:Z,channels:3}}).composite([{input:svg(Z,Z,s)},...T]).webp({quality:90}).toFile(OUT+'om_dial.webp');
  const h2=await sharp(Buffer.from(h.map(v=>127+127*v)),{raw:{width:Z,height:Z,channels:1}}).resize(1024).raw().toBuffer();await normal(Float32Array.from(h2.length===1024*1024?h2:h2.filter((_,i)=>i%(h2.length/1048576)===0)),1024,1024,.011,'om_dial_n.webp',84);}
 // ---------- vložka lunety ±1.72
 {const Z=2048,k=Z/3.44,c=Z/2,bi='#dfe5ea',P=(r,a)=>[c+Math.sin(a*D)*r*k,c-Math.cos(a*D)*r*k];let s=`<rect width="${Z}" height="${Z}" fill="#213a5c"/>`;
  for(let m=0;m<60;m++){const a=m*6;if(m===0)continue;const c5=m%5===0,num=m>15&&m%10===0;if(m<=15||(c5&&!num)){const [r1,r2,w]=c5?[1.425,1.665,.040]:[1.425,1.565,.026];s+=`<path d="M${P(r1,a)}L${P(r2,a)}" stroke="${bi}" stroke-width="${w*k}"/>`;}else{const q=P(1.440,a);s+=`<circle cx="${q[0]}" cy="${q[1]}" r="${.0165*k}" fill="${bi}"/>`;}}
  s+=`<path d="M${P(1.425,0)}L${P(1.70,-7.3)}A${1.7*k} ${1.7*k} 0 0 1 ${P(1.70,7.3)}Z" fill="#cfd6da"/>`;
  // hranaté číslice ako na originálnej vložke, čítajú sa zvonku ku stredu
  const G={0:'M-3,-5H3Q5,-5 5,-3V7Q5,9 3,9H-3Q-5,9 -5,7V-3Q-5,-5 -3,-5Z',2:'M-5,-2V-3Q-5,-5 -3,-5H3Q5,-5 5,-3V-1L-5,9H5.8',3:'M-5.6,-5H5L-.5,1H3Q5,1 5,3V7Q5,9 3,9H-3Q-5,9 -5,7V6',4:'M3,9.9V-4L-5.6,5.6H6.2',5:'M5.4,-5H-4.4V1H3Q5,1 5,3V7Q5,9 3,9H-3Q-5,9 -5,7V6'};
  for(const n of[20,30,40,50]){const q=P(1.578,n*6),g=.0112*k;s+=`<g transform="translate(${q}) rotate(${n*6}) scale(${g}) translate(0,-2)" fill="none" stroke="${bi}" stroke-width="3.1" stroke-linejoin="round">${[...String(n)].map((d,i)=>`<path transform="translate(${i?8.1:-8.1},0)" d="${G[d]}"/>`).join('')}</g>`;}
  // patina eloxovaného hliníka: vyblednutie do svetlejšej, jemné zrno dokola, vlásočnice a odreniny na holý kov tam, kde ich má kus (25, 50, 55)
  const m=await sharp(svg(Z,Z,s)).removeAlpha().raw().toBuffer();let sd=9;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
  let t='';for(let i=0;i<230;i++){const a=rn()*360,r1=1.40+rn()*.30,l=(.02+rn()**4*.34),u=rn()*Math.PI*2,p=P(r1,a);t+=`<path d="M${p}q${Math.cos(u)*l*k/2+rn()*8} ${Math.sin(u)*l*k/2} ${Math.cos(u)*l*k} ${Math.sin(u)*l*k}" fill="none" stroke="#fff" stroke-opacity="${.10+rn()**2*.45}" stroke-width="${.8+rn()*1.1}"/>`;}
  // skupina škrabancov okolo 18–23 a jednotlivé odreniny
  for(let i=0;i<16;i++){const p=P(1.42+rn()*.2,100+rn()*42),l=(.05+rn()*.16)*k,u=(-38+(rn()-.5)*24)*D;t+=`<path d="M${p}l${Math.cos(u)*l} ${Math.sin(u)*l}" stroke="#fff" stroke-opacity="${.2+rn()*.5}" stroke-width="${1+rn()*1.6}"/>`;}
  const kaz=(r0,a,v)=>{const p=P(r0,a);let q='';for(let i=0;i<9;i++){const u=i/9*Math.PI*2,w=v*k*(.5+rn()*.7);q+=`${i?'L':'M'}${p[0]+Math.cos(u)*w} ${p[1]+Math.sin(u)*w*.6}`;}t+=`<path d="${q}Z" fill="#fff" fill-opacity=".85"/>`;};
  for(const [r0,a,v]of[[1.50,153,.016],[1.545,146,.010],[1.44,309,.013],[1.45,318,.008],[1.43,331,.012],[1.66,212,.008],[1.69,75,.010],[1.685,254,.009],[1.41,41,.007]])kaz(r0,a,v);for(let i=0;i<46;i++)kaz(rn()<.6?1.675+rn()*.025:1.405+rn()*.02,rn()*360,.003+rn()*.006);
  const w=await sharp(svg(Z,Z,`<rect width="${Z}" height="${Z}" fill="#000"/>${t}`)).removeAlpha().extractChannel(0).raw().toBuffer();
  const G2=96,mr=Array.from({length:G2*G2},rn),sum=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,e=(i,j)=>mr[((j%G2+G2)%G2)*G2+((i%G2+G2)%G2)],c1=u*u*(3-2*u),c2=v*v*(3-2*v);return(e(X,Y)*(1-c1)+e(X+1,Y)*c1)*(1-c2)+(e(X,Y+1)*(1-c1)+e(X+1,Y+1)*c1)*c2;};
  const zr=Float32Array.from({length:Z},()=>rn()-.5),R3=Buffer.alloc(Z*Z*3);
  for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){const i=y*Z+x,rr=Math.hypot(x-c,y-c)/k;if(rr>1.75||rr<1.35){R3[i*3]=128;R3[i*3+1]=100;R3[i*3+2]=220;continue;}
   const mk=Math.min(1,Math.max(0,(m[i*3]-31)/170)),ob=sum(x/150,y/150)*.55+sum(x/47,y/47)*.3+sum(x/15,y/15)*.15,hr=Math.max(0,1-Math.min(1.705-rr,rr-1.392)/.035),g=(rn()-.5),o=w[i]/255,zt=zr[Math.min(Z-1,rr*k|0)];
   const vy=(ob-.42)*.55+hr*hr*.22;const ho=[196,200,202],ci=[92,112,140];for(let j=0;j<3;j++){let q=m[i*3+j];q=mk>.5?q*(.90-(ob-.4)*.30):q+(ci[j]-q)*Math.max(0,vy)*.75;if(mk<=.5)q*=.90+ob*.22;q=q+(ho[j]-q)*o*(mk>.5?-.35:.80);m[i*3+j]=Math.max(0,Math.min(255,q*(1+g*.07)));}
   R3[i*3]=Math.max(0,Math.min(255,150+zt*26+g*34-o*90));R3[i*3+1]=Math.max(0,Math.min(255,(.36+(ob-.45)*.26+mk*.18+hr*.06-o*.05+g*.05)*255));R3[i*3+2]=mk>.5?185:205;}
  await sharp(R3,{raw:{width:Z,height:Z,channels:3}}).resize(1024).webp({quality:80}).toFile(OUT+'om_luneta_r.webp');
  await sharp(m,{raw:{width:Z,height:Z,channels:3}}).webp({quality:82}).toFile(OUT+'om_luneta.webp');}
 // ---------- zadné viečko ±1.0 (jednotka = polomer kruhu zárezov); obkreslené z narovnanej fotky, medailón natočený ako na kuse
 {const Z=1536,R=.905,k=Z/2,h=new Float32Array(Z*Z);
  for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){const u=x/k-1,v=y/k-1,f=(u*.93+v*-.36+.040*Math.sin((v*.93+u*.36)/.300*2*Math.PI))/.080,q=f-Math.floor(f);h[y*Z+x]=60+120*(q<.7?Math.sin(q/.7*Math.PI/2):Math.cos((q-.7)/.3*Math.PI/2));}
  // morský koník: plné plochy s ostrou hranou, súradnice v pixeloch narovnanej mriežky (stred 524, polomer 506), nápis je v nej otočený o 39°
  const a=[],PL='#b4b4b4',PZ='#555',body=t=>t.trim().split(/\s+/).map(q=>q.split(',').map(Number)),F=(t,c=PL)=>a.push(`<path d="${crv([...body(t),body(t)[0]])}Z" fill="${c}"/>`),H=(t,c=PL)=>a.push(`<path d="M${t.trim().replace(/\s+/g,'L')}Z" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`),S=(t,w,c=PZ)=>a.push(`<path d="${crv(body(t))}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`);
  // telo, oblúk chvosta a otvor v ňom
  F('382,442 400,434 470,428 543,424 549,470 553,520 560,560 530,585 527,603 560,600 610,597 655,602 698,628 722,662 724,700 708,732 688,754 656,740 640,762 648,790 625,812 604,840 603,862 622,872 655,862 676,842 700,866 668,890 630,914 592,920 562,900 553,868 562,846 584,832 586,800 560,778 556,806 545,846 534,868 532,850 546,826 540,800 510,785 440,772 360,758 300,736 258,706 232,672 221,630 225,588 246,552 290,540 340,520 372,540 382,500');
  F('524,748 548,706 582,680 616,667 642,676 655,700 645,728 622,752 596,772 578,784 556,776 536,764',PZ);
  F('604,858 606,836 624,816 650,806 676,812 684,826 668,850 640,867 616,871',PZ);
  // horná plutva
  H('105,414 124,428 150,434 178,434 208,424 236,400 262,378 288,366 312,364 336,372 354,392 364,420 369,468 340,478 322,488 336,506 352,523 318,513 318,551 288,540 270,568 256,548 236,528 222,508 209,521 200,498 194,478 160,489 128,491 124,466 108,458');
  F('271,436 276,414 292,403 310,405 321,418 321,440 310,455 290,461 275,452',PZ);
  S('254,408 238,432 240,462 256,486 284,498',4);S('128,445 160,452 190,448 216,432',4);S('326,455 356,466',3);S('375,436 373,480 377,538',5);
  // dolná plutva
  H('655,738 688,753 726,760 746,750 768,744 767,769 790,769 794,795 822,829 796,833 803,861 774,862 776,891 740,897 710,901 700,886 678,884 690,860 664,826 645,820 660,806 652,794 672,784');S('690,872 712,848 742,822 776,802',5);S('706,836 742,790 768,772',3.5);S('712,866 752,856 790,858',3.5);S('672,822 684,790 694,776',3.5);
  // hlava s hrivou
  F('496,284 522,268 560,264 610,262 656,254 672,246 680,234 694,240 706,258 716,278 730,304 738,340 734,376 720,416 700,452 676,478 650,494 630,503 616,488 609,460 608,425 616,392 632,366 640,352 608,346 582,334 566,318 548,314 528,325 512,328 510,319 528,308 521,301 498,303 494,296 516,291');
  S('694,268 681,300 679,350 682,400 668,470',4.5);for(const l of['720,288 688,326','731,316 686,362','736,348 685,396','731,382 682,428','716,418 675,456'])S(l,4.5);
  F('600,290 606,270 620,266 626,282 622,300 610,300',PZ);F('634,292 640,272 652,268 655,284 648,298',PZ);S('606,288 618,280',4,PL);S('636,288 648,280',4,PL);S('612,350 640,353 666,345',3.5);S('496,293 514,291',3);
  // stuha na hrudi
  S('538,398 554,384 562,356 576,352 586,378 587,420 578,462 572,500 578,540 596,564 616,564 630,548 626,522 612,500 602,482',29,PZ);S('538,398 554,384 562,356 576,352 586,378 587,420 578,462 572,500 578,540 596,564 616,564 630,548 626,522 612,500 602,482',19,PL);
  S('553,398 546,440 552,486 564,518',11,PZ);S('556,400 550,440 556,484 566,512',5,PL);
  // krídlo s krúžkami a perím
  S('553,541 500,547 440,566 388,596 344,640 302,712',5);F('300,716 318,680 352,636 398,600 446,575 482,564 498,570 496,590 458,606 412,638 374,680 352,713',PZ);F('308,710 324,683 356,642 402,606 448,582 481,571 491,575 489,586 454,600 406,632 368,674 347,707');
  F('526,604 522,640 502,676 464,688 453,672 474,632 500,598',PZ);F('519,610 514,638 497,669 468,679 461,670 480,636 502,607');
  for(const [x,y]of[[330,696],[343,672],[361,650],[381,630],[402,613],[425,600],[449,589],[476,579],[506,616],[492,640],[478,662]])a.push(`<circle cx="${x}" cy="${y}" r="8" fill="none" stroke="${PZ}" stroke-width="3.4"/>`);
  for(const l of['352,716 404,704 452,640','370,727 402,720 392,704','402,722 460,690','430,736 520,690','446,748 552,700','520,700 580,690 616,667'])S(l,5);
  const L=await sharp(Buffer.from(LOGO.replace(/currentColor/g,'#b4b4b4')),{density:300}).trim().png().toBuffer(),lm=await sharp(L).metadata(),om=await sharp(L).extract({left:Math.round(lm.width*.27),top:0,width:Math.round(lm.width*.46),height:Math.round(lm.height*.57)}).trim().resize({width:170}).png().toBuffer();
  const Q=1480,mg=Q/20;let t='';const UH=[-61,-47,-33.5,-17,-1.5,11,23,36.5,50.5];'SEAMASTER'.split('').forEach((c,i)=>{t+=`<text transform="translate(740,740) rotate(${UH[i]}) translate(0,-506)" text-anchor="middle" font-family="Palatino" font-weight="700" font-size="172" fill="#b4b4b4">${c}</text>`;});
  const med=await sharp(svg(Q,Q,`<circle cx="740" cy="740" r="725" fill="#555"/><g transform="translate(740,740) rotate(-39) scale(${725/506}) translate(-524,-524)">${a.join('')}</g>${t}`)).composite([{input:om,left:Math.round(9.35*mg),top:Math.round(15.8*mg)}]).png().toBuffer();
  const mw=Math.round(.96*k),mr=await sharp(await sharp(med).resize(mw,mw).png().toBuffer()).rotate(-71.6,{background:'#0000'}).png().toBuffer(),mm=await sharp(mr).metadata(),cx=.0133,cy=.0467;
  const vl=await sharp(Buffer.from(h.map(v=>v)),{raw:{width:Z,height:Z,channels:1}}).png().toBuffer();
  const pole=await sharp(vl).toColourspace('srgb').composite([{input:mr,left:Math.round(Z/2+cx*k-mm.width/2),top:Math.round(Z/2+cy*k-mm.height/2)},{input:svg(Z,Z,`<path fill-rule="evenodd" fill="#d8d8d8" d="M0 0H${Z}V${Z}H0ZM${k-R*k} ${k+.04*k}a${R*k} ${R*k} 0 1 0 ${2*R*k} 0a${R*k} ${R*k} 0 1 0 ${-2*R*k} 0"/>`)}]).png().toBuffer();
  // viečko sa má dívať 12 hore: na fotke je 12 vpravo
  const o=await sharp(pole).rotate(-90).png().toBuffer();
  const f=await sed(o,Z,Z,1.6);await normal(f,Z,Z,.034,'om_viecko_n.webp',86);
  // farba: v priehlbinách a pozdĺž hrán tmavšia usadenina, plochy svetlé; podklad medailónu jemne pieskovaný
  const sir=await sed(o,Z,Z,9);let sd=5;const rn=()=>(sd=sd*16807%2147483647)/2147483647;await sharp(Buffer.from(f.map((v,i)=>Math.max(0,Math.min(255,(v<108&&Math.hypot(i%Z-Z/2,(i/Z|0)-Z/2)<.56*k?140:205)+Math.min(0,v-sir[i])*1.1+Math.max(0,v-sir[i])*.45+(rn()-.5)*16)))),{raw:{width:Z,height:Z,channels:1}}).resize(1024).webp({quality:82}).toFile(OUT+'om_viecko_c.webp');}
 // ---------- rytina spony: šírka 1.86 × dĺžka 3.8
 {const W=640,H=1312,k=W/1.86,L=await logo(1.10*k,'#000');const b=await sharp(svg(W,H,`<rect width="${W}" height="${H}" fill="#fff"/>${sea(W/2,1.08*k,1.16*k,'#000',.030*k)}`)).composite([{input:L.data,left:Math.round(W/2-L.info.width/2),top:Math.round(.24*k)},{input:await text('PROFESSIONAL','Avenir',1.50*k,.105*k,'#000','font-weight="600" letter-spacing="30"'),left:Math.round(W/2-.75*k),top:Math.round(1.28*k)}]).png().toBuffer();
  // jemné pozdĺžne brúsenie a škrabance z nosenia
  let sd=11;const rn=()=>(sd=sd*16807%2147483647)/2147483647,h=Float32Array.from(await sed(b,W,H,1.1)),st=new Float32Array(W);let c='';
  for(let i=0;i<150;i++){const x=rn()*W,y=rn()*H,l=(.04+rn()**3*.75)*k,u=(rn()<.6?90+(rn()-.5)*50:rn()*180)*Math.PI/180,dx=Math.cos(u)*l,dy=Math.sin(u)*l,o=(rn()-.5)*l*.25;c+=`<path d="M${x} ${y}q${dx/2-dy/l*o} ${dy/2+dx/l*o} ${dx} ${dy}" fill="none" stroke="#000" stroke-opacity="${.18+rn()*.5}" stroke-width="${.7+rn()*.9}"/>`;}
  const r=await sed(Buffer.from(svg(W,H,`<rect width="${W}" height="${H}" fill="#fff"/>${c}`)),W,H,.5);
  for(let x=0;x<W;x++)st[x]=(rn()-.5);for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(rn()<.02)st[x]=(rn()-.5);h[y*W+x]+=st[x]*9+(r[y*W+x]-255)*.22;}
  await normal(h,W,H,.012,'om_spona_n.webp',86);}
})();
