"use strict";
/* ================= jalanan =================
   Banting setir, ngebut dari nyalip mepet, hewan nyebrang, balapan angkot,
   debu, asap, jejak ban, garis kecepatan, dan hawa panas di aspal. */
const diJalan=()=>run?.lvl>=8;
let gasK=0,btK=0;
/* sentakan jempol ke samping waktu di kendaraan */
function sentak(e,q,t){if(!diJalan()||st!=='lari'||run.turun||t<(US.b||0))return;const m=Math.max(30,stage.clientWidth*.1);for(const[w,x,y]of q){const d=e.clientX-x;if(t-w<120&&Math.abs(d)>m&&Math.abs(e.clientY-y)<Math.abs(d)){banting(Math.sign(d));US.b=t+420;US.q=[];return}}}
function banting(s){const M=run.M;if(!M.kend||run.bt?.t>0)return;run.bt={t:.5,s};S.pbt=1;if(hintU)hintAtas(0);P.tx=cl(P.tx+s*(run.c==='bus'?1.5:1.15),-M.b,M.b);main_(IN.decit,AC?.currentTime,.3,run.c==='bus'?.82:1.02,sisiB(-s*.3));try{navigator.vibrate?.(18)}catch{}}
/* nyalip mepet: makin tipis makin gede, empat kali beruntun langsung ngebut */
function mepet(c){if(!diJalan())return;if(c<.3){run.skor+=100;run.mpt=(run.mpt|0)+1;pop('Mepet! +100','#ffc526',2.9,25)}run.gs=(run.gs||0)+(c<.3?1.5:1);if(run.gs>=4&&!(run.gas>0)){run.gs=0;ngebutin(2.6)}}
function ngebutin(d,s='Ngebut!'){run.gas=Math.max(run.gas||0,d);pop(s,'#ff8a3c',3.2,32);tone(110,1.1,'sawtooth',.1,330);hiss(.9,.2,700);if(R()<.6)omong('mepet',null,6)}
/* ---------------- asap, debu, bulu: gumpalan lembut yang selalu menghadap kamera ---------------- */
const ASP=[...Array(110)].map(()=>({t:1}));let ASM=null,aspI=0;
function asap(x,y,z,o={}){const a=ASP[aspI=(aspI+1)%ASP.length];Object.assign(a,{t:0,l:o.l||.9,x,y,z,vx:o.vx||0,vy:o.vy??.5,vz:o.vz||0,s0:o.s0||.25,s1:o.s1||1.1,c:o.c||'#8d8a86',o:o.o||.4,r:R()*6})}
function gambarAsap(){if(!ASM){if(!diJalan())return;const g=new THREE.PlaneGeometry(1,1);g.setAttribute('iO',new THREE.InstancedBufferAttribute(new Float32Array(ASP.length),1));const m=new THREE.MeshBasicMaterial({map:tx(kvs(64,64,x=>{const g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.62)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}),0),transparent:true,depthWrite:false,toneMapped:false});
  m.onBeforeCompile=s=>{s.vertexShader='attribute float iO;varying float vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=iO;');s.fragmentShader='varying float vO;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=vO;')};m.customProgramCacheKey=()=>'asap';ASM=new THREE.InstancedMesh(g,m,ASP.length);ASM.setColorAt(0,new THREE.Color(1,1,1));ASM.frustumCulled=false;ASM.renderOrder=5;ASM.userData.w=1;milik.push(ASM);ikut()}
 let n=0;const O=ASM.geometry.attributes.iO;_q.setFromRotationMatrix(_mv.copy(AKT.G.matrix).invert().multiply(cam.matrixWorld));for(const a of ASP)if(a.t<a.l){const u=a.t/a.l,s=lerp(a.s0,a.s1,1-(1-u)*(1-u));_m.compose(_p.set(a.x,a.y,a.z),_q,_s.set(s,s,s));ASM.setMatrixAt(n,_m);ASM.setColorAt(n,_k.copy(col(a.c)));O.setX(n++,a.o*Math.min(1,u*9)*(1-u))}ASM.count=n;ASM.visible=n>0;if(n){ASM.instanceMatrix.needsUpdate=ASM.instanceColor.needsUpdate=true;O.needsUpdate=true}}
/* letak di belakang satu kendaraan, sudah di koordinat jalan asli */
const dibelakang=(x,z,f)=>{W(x,z);f(WX,WZ,Math.sin(WR),Math.cos(WR))};
/* ---------------- jejak ban ---------------- */
let JBN=null,jbI=0,jbA=null,jbZ=0;
function jejak(x,z){if(!JBN){const g=new THREE.PlaneGeometry(.2,.95);g.rotateX(-Math.PI/2);JBN=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:'#121314',transparent:true,opacity:.42,depthWrite:false}),150);JBN.count=0;JBN.frustumCulled=false;JBN.renderOrder=1;milik.push(JBN);ikut()}
 if(jbA!==AKT){jbA=AKT;jbI=0;JBN.count=0}if(Math.abs(z-jbZ)<.7)return;jbZ=z;const M=run.M;for(const s of[-1,1]){W(x+s*M.hw*.82,z+M.hl*.6);_m.makeRotationY(WR-P.lean*.9).setPosition(WX,.03,WZ);JBN.setMatrixAt(jbI%150,_m);jbI++}JBN.count=Math.min(150,jbI);JBN.instanceMatrix.needsUpdate=true}
/* ---------------- garis kecepatan ---------------- */
let GRS=null;const GRP=[...Array(44)].map(()=>{const a=R()*Math.PI;return[Math.cos(a)*rnd(3.2,7.5),.5+Math.sin(a)*rnd(1.6,5),-R()*60]});
function garisCepat(dt){const on=gasK>.06&&run.M.kend;if(!GRS){if(!on)return;GRS=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(GRP.length*6),3)),new THREE.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false,fog:false}));GRS.frustumCulled=false;GRS.renderOrder=6;milik.push(GRS);ikut()}GRS.visible=on;if(!on)return;GRS.material.opacity=.42*gasK;const A=GRS.geometry.attributes.position;GRP.forEach((p,i)=>{p[2]+=P.v*1.5*dt;if(p[2]>14)p[2]-=74;const z=P.z+p[2],x=P.x*.6+p[0];W(x,z);A.setXYZ(i*2,WX,p[1],WZ);W(x,z-2.2-2.6*gasK);A.setXYZ(i*2+1,WX,p[1],WZ)});A.needsUpdate=true}
/* ---------------- tiap langkah ---------------- */
let aspT=0;
function jalanUp(dt){const on=diJalan()&&st==='lari'&&run.M.kend&&!run.turun;if(run.gas>0)run.gas-=dt;gasK+=((on&&run.gas>0?1:0)-gasK)*(1-Math.exp(-dt*(run.gas>0?4.5:2.6)));const b=run.bt;if(b?.t>0)b.t-=dt;btK+=((on&&b?.t>.16?b.s:0)-btK)*(1-Math.exp(-dt*13));
 for(const a of ASP)if(a.t<a.l){a.t+=dt;const k=Math.exp(-dt*1.4);a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;a.vx*=k;a.vz*=k}
 if(!on)return;const M=run.M,ng=b?.t>0||Math.abs(P.lean)>.3;if(ng){jejak(P.x,P.z);if(R()<.75)for(const s of[-1,1])dibelakang(P.x+s*M.hw*.8,P.z+M.hl*.75,(x,z)=>asap(x,.18,z,{c:run.k==='tj'?'#c9b3a6':'#cfc9bd',s0:.3,s1:1.5,o:.34,l:.75,vy:.45,vx:rnd(-.5,.5)}))}
 if((aspT-=dt)<0){aspT=.075;if(run.gas>0)dibelakang(P.x-M.hw*.6,P.z+M.hl+.1,(x,z,n,c)=>asap(x,.34,z,{c:'#5b5a58',s0:.2,s1:.95,o:.5,l:.6,vx:n*2.2,vz:c*2.2,vy:.35}));
  for(const e of E){if(e.t!=='mobil'&&e.drt!=='saingan'||e.z>P.z-4||e.z<P.z-62)continue;if(e.knl==null)e.knl=e.drt||R()<.3?1:0;if(e.knl&&R()<.62)dibelakang(e.x-.5,e.z+e.hl+.05,(x,z,n,c)=>asap(x,.32,z,{c:e.drt?'#4b4a49':'#77736e',s0:.16,s1:1.05,o:.42,l:1,vx:n*1.3,vz:c*1.3,vy:.4}))}}}
/* ---------------- hewan ---------------- */
const HWN={ayam:['Petok petok!',.72,()=>{tone(1250,.09,'square',.12,900);tone(1450,.14,'square',.1,820,AC?AC.currentTime+.1:0)}],bebek:['Kwek kwek!',.74,()=>{for(const i of[0,.13,.28])main_(IN.kwek,AC?.currentTime+i,.4,rnd(.9,1.15))}],kambing:['Mbeeek!',.5,()=>main_(IN.mbek,AC?.currentTime,.5,rnd(.92,1.08))]};
function senggolHewan(e,m,dx){const h=HWN[e.t];e.done=1;run.gagal=1;run.kombo=0;run.gs=0;P.v*=h[1];if(e.t==='kambing'){run.nabrak++;goyang=RM?0:.14;P.kebal=.8}h[2]();pop(h[0],'#ff8a7d',1.9,26);e.minggir=1;e.lat=0;e.vx=(dx>=0?1:-1)*rnd(6,9);e.vy=e.t==='kambing'?rnd(3,4.5):rnd(4,6);if(e.t!=='kambing')for(let i=0;i<9;i++)dibelakang(e.x,e.z,(x,z)=>asap(x+rnd(-.3,.3),rnd(.3,.9),z,{c:e.t==='bebek'?'#ffffff':pick(['#b5643a','#e9c79a','#ffffff']),s0:.16,s1:.1,o:1,l:rnd(.7,1.3),vx:rnd(-2.6,2.6),vz:rnd(-3,1),vy:rnd(.4,1.8)}))}
/* rombongan hewan menyeberang; jarak menurut kendaraan */
const nyebrang=(jn,o)=>({c:'jalan',n:o.n,get len(){return run.c==='bus'?92:run.c==='van'?66:30},s:'hewan',
 susun(t,tr){const J=run.c==='bus'?58:run.c==='van'?42:17,X=run.M.b+(run.M.hw||.3)+1;t.s=R()<.5?-1:1;t.X=X;for(let i=0;i<o.k;i++)tr(jn,t.s*(X+i*o.r+rnd(-.1,.1)),t.z-J+rnd(-1,1)*o.a,{x2:{ev:t,rot:t.s*Math.PI/2,i,gy:0}})},
 mulai(){HWN[jn][2]()},
 up(t){const J=run.c==='bus'?92:run.c==='van'?60:26;for(const e of E)if(e.ev===t&&!e.minggir){const j=t.t>.1;e.lat=j&&e.x0*t.s>-t.X-.6?-t.s*o.v*(run.c==='kaki'?.8:1):0;e.y=j&&e.lat?Math.abs(Math.sin(T*(o.h||9)+e.i))*.09:0}return lewat_(t,J)}});
TG.kambing=nyebrang('kambing',{n:'Kambing nyebrang! Banting setir',k:5,r:1.02,a:1.1,v:2.5,h:8});
TG.bebek=nyebrang('bebek',{n:'Bebek baris! Lewat belakangnya',k:9,r:.52,a:.12,v:2.35,h:14});
/* ---------------- baris mobil selang-seling ---------------- */
TG.zigzag={c:'jalan',n:'Macet! Banting setir!',get len(){return run.c==='bus'?122:86},s:'',
 susun(t,tr,lv){const bus=run.c==='bus',M=run.M,tp=M.b+M.hw,gw=2*M.hw+(bus?1.75:1.35)-lv*.3;let s=R()<.5?-1:1;(bus?[46,75,104]:[32,53,74]).forEach((j,i)=>{let x=-tp+.9;const X=[];while(x<tp-gw-.5){X.push(x);x+=1.95}X.forEach((x,q)=>tr('mobil',s*x,t.z-j-(q%2)*.8,{v:bus?3.4:2.2,j:R()*5|0}));s=-s})},up:t=>lewat_(t,run.c==='bus'?118:82)};
/* ---------------- balapan lawan angkot sebelah ---------------- */
TG.balap={c:'van',n:'Balapan! Duluan sampai garis',len:0,s:'balap',hijau:1,pj:170,
 bangun(t){const b=new Bd,z=t.z-this.pj;W(0,z);const a=WX,c=WZ,r=WR;for(let i=0;i<12;i++)for(let j=0;j<3;j++){W(-3.3+i*.6,z-j*.5);b.box(WX,.02,WZ,.6,.012,.5,(i+j)%2?'#f4f2ea':'#17191b',0,WR)}W(0,z-.8);const o=new THREE.Group;o.position.set(WX,0,WZ);o.rotation.y=WR;const q=new Bd;for(const s of[-1,1]){q.cyl(s*3.9,0,0,.07,.07,5.3,'#d9dcd9',7)}for(let i=0;i<13;i++)for(let j=0;j<2;j++)q.box(-3.6+i*.6,4.5+j*.36,0,.6,.36,.05,(i+j)%2?'#f4f2ea':'#17191b');o.add(q.mesh());dn.g.add(b.mesh(),o)},
 mulai(t){if(!DRG.saingan)DRG.saingan={A:[[MOB.angkot.d,bahanMobil('angkot','#7a3fb0')]],hw:.84,hl:1.95};const s=P.x>0?-1:1,e=kirim('saingan',s*1.5,P.z+5,run.V);t.e=e;e.x0=s*1.5;t.vx=0;t.nx=s*1.5;tone(70,.9,'sawtooth',.08,150);main_(IN.tin,AC?.currentTime,.3);main_(IN.tin,AC?.currentTime+.2,.3)},
 up(t,dt){const e=t.e,zf=t.z-this.pj;if(!e)return 1;const d=P.z-e.z;/* d>0: saingan di depan */
  e.v=Math.max(7,run.V*(1.035+.075*Math.sin(t.t*1.1+1))+cl(-d*.16,-1.6,3.4));
  /* cari celah: hindari kendaraan di depannya dan pemain */
  let bx=e.x0,bs=-1e9;for(let x=-2.5;x<2.6;x+=.5){let s=-Math.abs(x-e.x0)*.35-Math.abs(x)*.05;for(const q of E)if(q!==e&&!q.drt&&!q.hit&&!q.minggir&&q.hl){const g=Math.abs(q.x-x)-(q.hw||.4)-.95,z=e.z-q.z;if(g<0&&z>-3&&z<26)s-=7/(1+Math.max(0,z)*.12)}if(Math.abs(d)<5.2&&Math.abs(x-P.x)<1.95)s-=6;if(s>bs){bs=s;bx=x}}t.nx=bx;const vx=cl((t.nx-e.x0)*4,-6,6);t.vx+=(vx-t.vx)*(1-Math.exp(-dt*7));e.x0+=t.vx*dt;e.rot=-t.vx*.045;
  for(const q of E)if(q!==e&&!q.drt&&!q.minggir&&!q.hit&&q.t!=='kopi'&&Math.abs(q.x-e.x)<.84+(q.hw||.4)-.1&&Math.abs(e.z-q.z)<2+(q.hl||.5)){q.minggir=1;q.done=1;q.vx=(q.x>=e.x?1:-1)*rnd(5,8);q.vy=.8}
  /* adu samping */if(Math.abs(d)<3.7&&Math.abs(P.x-e.x0)<1.62&&!(t.sg>t.t)){t.sg=t.t+.5;const s=P.x>=e.x0?1:-1;P.tx=cl(P.tx+s*.9,-run.M.b,run.M.b);e.x0-=s*.35;t.vx=-s*3;fx.hit();goyang=RM?0:.12;dibelakang((P.x+e.x0)/2,P.z,(x,z)=>{for(let i=0;i<5;i++)asap(x,.8,z,{c:'#ffd27a',s0:.12,s1:.05,o:1,l:.35,vx:rnd(-3,3),vz:rnd(-3,3),vy:rnd(0,2)})})}
  /* tidak pernah saling menembus */
  if(Math.abs(d)<4.05&&Math.abs(P.x-e.x0)<1.72){const s=e.x0>=P.x?1:-1,x=P.x+s*1.72;if(Math.abs(x)<2.72)e.x0=x;else{e.x0=s*2.72;P.tx=cl(P.tx-s*dt*9,-run.M.b,run.M.b);e.z+=(d<0?1:-1)*dt*7}}
  if(P.z<=zf||e.z<=zf){const m=P.z<=e.z;t.gagal=!m;e.v=m?run.V*.8:run.V*1.35;if(m){run.skor+=800;fx.good();pop('Menang! +800','#ffc526',3.1,32);ngebutin(2,'Ngebut!');setTimeout(()=>omong('menang',null,0),300)}else{fx.bad();pop('Kalah balapan!','#ff8a7d',3,27);setTimeout(()=>omong('kalah',null,0),300)}return 1}return 0}};
/* ---------------- hawa panas: jalan di kejauhan seperti basah ---------------- */
const uPn={value:0},uLg={value:new THREE.Color('#dfe6ea')};
function hawaPanas(m){const h=m.onBeforeCompile,k=m.customProgramCacheKey.call(m);m.onBeforeCompile=s=>{h.call(m,s);s.uniforms.uPn=uPn;s.uniforms.uLg=uLg;s.uniforms.uT=uKn;s.fragmentShader='uniform float uPn,uT;uniform vec3 uLg;\n'+s.fragmentShader.replace('#include <output_fragment>',`if(uPn>.01){float pD=length(vViewPosition),pG=smoothstep(30.,82.,pD)*(1.-smoothstep(210.,330.,pD)),pN=texture2D(tKtr,vUv*vec2(.021,.05)+vec2(0.,uT*.011)).r+texture2D(tKtr,vUv*vec2(.05,.13)-vec2(uT*.013,0.)).g,pW=smoothstep(.72,1.18,pN+.09*sin(vUv.y*5.+uT*5.));outgoingLight=mix(outgoingLight,uLg*.8,pG*pW*.34*uPn);}
#include <output_fragment>`)};m.customProgramCacheKey=()=>k+'+panas';return m}
TG.ayam2=nyebrang('ayam',{n:'Ayam nyebrang!',k:7,r:.5,a:1.6,v:2.7,h:13});
