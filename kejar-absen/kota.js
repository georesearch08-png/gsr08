"use strict";
/* Kota asli. Data kota-*.json dipotong dari OpenStreetMap (© kontributor OpenStreetMap, ODbL):
   tapak dan tinggi gedung, jalan, kali, taman, rel, pohon, nama. Skala 1:1, satuan setengah meter.
   Berkas kota-*.json dan peta.json turunan basis data ODbL, jadi ikut berlisensi ODbL 1.0. */
const KT={};
function ambilKota(k){if(KT[k])return KT[k].p;const o=KT[k]={d:null};o.p=fetch('kota-'+k+'.json?v=64b82485').then(r=>r.ok?r.json():null).then(d=>o.d=d).catch(()=>{delete KT[k];return null});return o.p}
/* ---------------- jalur melengkung: koordinat main (x, z) ke dunia ---------------- */
let JL=null,WX=0,WZ=0,WR=0;
function jalurDari(d,g=0){const P=d.path,n=P.length/2,N_=(n-1)*4+1,X=new Float32Array(N_),Z=new Float32Array(N_),H=new Float32Array(N_),at=(i,k)=>P[cl(i,0,n-1)*2+k],cr=(a,b,c,e,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-e)*t*t+(3*b-a-3*c+e)*t*t*t);
 for(let i=0;i<N_;i++){const j=Math.min(n-2,i/4|0),t=i/4-j;X[i]=cr(at(j-1,0),at(j,0),at(j+1,0),at(j+2,0),t);Z[i]=cr(at(j-1,1),at(j,1),at(j+1,1),at(j+2,1),t)}
 let ph=0;for(let i=0;i<N_;i++){const a=Math.max(0,i-4),b=Math.min(N_-1,i+4);let h=Math.atan2(-(X[b]-X[a]),-(Z[b]-Z[a]));while(h-ph>Math.PI)h-=TAU;while(h-ph<-Math.PI)h+=TAU;H[i]=ph=h}
 return{X,Z,H,n:N_,s0:d.s0,g}}
function W(x,z,J=JL){if(!J){WX=x;WZ=z;WR=0;return}const s=J.s0-z,q=cl(s,0,J.n-1.001),i=q|0,f=q-i,h=J.H[i]+(J.H[i+1]-J.H[i])*f,c=Math.cos(h),n=Math.sin(h),e=s-q;x+=J.g;WX=J.X[i]+(J.X[i+1]-J.X[i])*f+x*c-n*e;WZ=J.Z[i]+(J.Z[i+1]-J.Z[i])*f-x*n-c*e;WR=h}
/* ---------------- bahan ---------------- */
const KM={},ASPAL={jalan:1,koridor:1,busway:1,tol:1,gang:1};
const datar=(k,o,u,x={})=>KM[k]||(KM[k]=(()=>{const m=Object.assign(new THREE.MeshLambertMaterial({map:u?u():null,depthWrite:false,...x}),{urut:-60+o});if(u){/* pola besar supaya ubinnya tidak kelihatan berulang */m.onBeforeCompile=s=>{s.uniforms.tKtr=uKtr;s.fragmentShader='uniform sampler2D tKtr;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{vec3 q=texture2D(tKtr,vUv*.093).rgb,w=texture2D(tKtr,vUv*.31+.5).rgb;diffuseColor.rgb*=(.78+.44*q.r)*(.88+.24*w.r);}'+(k in ASPAL?ASPALK:''))};m.customProgramCacheKey=()=>'datar'+(k in ASPAL?'a':'');if(k==='koridor'||k==='jalan'||k==='busway'){hawaPanas(m);if(!HEMAT)Object.assign(m,timbul('n-aspal',.55))}}else{if(k.startsWith('kanstin')){m.defines={USE_UV:''};m.userData.ekor=KANSTIN}else if(k==='marka')m.userData.ekor=AUS;kotorin(m,.6)}if(k in BSHK)basahin(m,BSHK[k]);return m})());
/* kaca tiap petak jendela miring sedikit, jadi pantulannya pecah-pecah seperti gedung asli */
const fasad=i=>KM['f'+i]||(KM['f'+i]=(()=>{const F=FS[i],m=new THREE.MeshStandardMaterial({map:tg('f-'+F.n),roughnessMap:tg('f-'+F.n+'-k',{lin:1,an:4}),vertexColors:true,roughness:1,metalness:1,envMapIntensity:1});m.metalnessMap=m.roughnessMap;const pc=`vec2(${(F.n==='pita'?F.c*2:F.c).toFixed(1)},${(F.f*(i<2?2:1)).toFixed(1)})`;
 m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <color_fragment>','vec3 fK=texture2D(roughnessMap,vUv).rgb;diffuseColor.rgb*=mix(vec3(1.),vColor,max(fK.r,.25));').replace('#include <normal_fragment_maps>',`{vec2 c=floor(vUv*${pc});vec2 h=fract(sin(vec2(dot(c,vec2(12.9898,78.233)),dot(c,vec2(39.425,11.135))))*43758.5453)-.5;normal=normalize(normal+(viewMatrix*vec4(h.x,h.y*.7,h.x*.6,0.)).xyz*${(F.m*2).toFixed(3)}*step(.6,fK.b));}`)};m.customProgramCacheKey=()=>'fasad'+i;return lumutin(nyalain(m,pc,F.n==='ruko'||F.n==='lobi'?'.5':'.0'),F.n==='ruko'||F.n==='rumah'?1:.62,'f','(1.-.75*step(.6,fK.b))')})());
const MATAP=()=>KM.atap||(KM.atap=new THREE.MeshLambertMaterial({map:tAtap(),vertexColors:true,color:'#b9b7b2'}));
const awetKota=m=>Object.values(KM).includes(m);
class Lar{constructor(){this.p=[];this.n=[];this.u=[];this.c=[]}
 v(x,y,z,a,b,c,u,v,t){this.p.push(x,y,z);this.n.push(a,b,c);this.u.push(u,v);if(t)this.c.push(t.r,t.g,t.b)}
 mesh(m,o={}){if(!this.p.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));if(this.c.length)g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));const q=new THREE.Mesh(g,m);q.castShadow=!!o.cs;q.receiveShadow=o.rs!==0;if(m.urut!=null){q.renderOrder=m.urut;q.frustumCulled=false}return q}}
/* ---------------- gedung ---------------- */
const WTM=['#ffffff','#f3ead9','#dfe8ea','#f1dfcb','#e6e6dc','#d8dfe0','#efe6d6'],WRM=['#fbf3e2','#f1d9b4','#cfe0da','#f0c9b0','#e9e6da','#d9e2c4','#f6e0a8','#dcd2e2'],WGT=['#ffffff','#dcc7bd','#c9b2a6','#f0dcd0'];
class Gedung{
 constructor(){this.pn=new Lar;this.f=FS.map(()=>new Lar);this.a=new Lar;this.g=new Lar;this.k=0}
 dinding(i,A,B,y0,y1,t){const L=this.f[i],F=FS[i],dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz);if(l<.05||y1-y0<.05)return;const nx=dz/l,nz=-dx/l,b=Math.max(l<F.bw*.7?l/F.bw:1,Math.round(l/F.bw)),fl=Math.max(1,Math.round((y1-y0)/F.fh)),u0=(this.k*3%F.c)/F.c,u1=u0+b/F.c,v0=i<5?(this.k*5%F.f)/F.f:0,v1=v0+fl/F.f,q=(P,y,u,v)=>L.v(P[0],y,P[1],nx,0,nz,u,v,t);q(B,y0,u0,v0);q(A,y0,u1,v0);q(A,y1,u1,v1);q(B,y0,u0,v0);q(A,y1,u1,v1);q(B,y1,u0,v1)}
 muka(L,pts,t,s=2){/* bidang atap, uv menurut kemiringan */const[a,b,c]=pts,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;const e=ny<0?-1:1;nx*=e/l;ny*=e/l;nz*=e/l;const ul=Math.hypot(ux,uy,uz)||1,U=[ux/ul,uy/ul,uz/ul],V=[ny*U[2]-nz*U[1],nz*U[0]-nx*U[2],nx*U[1]-ny*U[0]];const T=pts.length===4?[0,1,2,0,2,3]:[0,1,2];if(e<0)T.reverse();for(const i of T){const p=pts[i],x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2];L.v(p[0],p[1],p[2],nx,ny,nz,(x*U[0]+y*U[1]+z*U[2])/s,(x*V[0]+y*V[1]+z*V[2])/s,t)}}
 /* pg: titik [x,z] searah; h puncak; mh dasar; gd 0 rumah 1 sedang 2 tinggi; y tanah */
 tambah(pg,h,mh=0,gd=2,nm='',y=0,o={}){
  let A=0;const n=pg.length;for(let i=0;i<n;i++){const a=pg[i],b=pg[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}if(Math.abs(A)<8)return;if(A<0)pg=pg.slice().reverse();A=Math.abs(A)/2;
  const k=++this.k,r=(k*7919%97)/97,r2=(k*104729%89)/89,ap=/part|esiden|ondomin|Wisma .*(Melati|Mawar)|Tower \d+ - Wisma/i.test(nm)||(!nm&&h>45&&r<.22),ho=/Hotel|Hilton|Pullman|Marriott|Hyatt|Kempinski|Meli/i.test(nm);
  const F=o.f??(gd===0?(r<.55?6:r<.8?5:3):gd===1?(r<.42?5:r<.66?2:r<.86?3:6):ap?4:ho?(r<.5?3:2):h>95?(r<.55?0:r<.85?1:2):h>40?(r<.36?0:r<.56?1:r<.82?2:3):(r<.36?2:r<.62?3:r<.8?0:5));
  const t=col(o.t||(F===6||F===5?WRM[k%8]:F<2?['#ffffff','#e4f0f2','#d6e6ea','#fff4e4','#cfe4dc'][k%5]:WTM[k%7])).clone().multiplyScalar(.9+r2*.16),lb=mh<1&&h>17&&gd>0?5+(r2>.5?1.4:0):0;
  const yb=y+mh,yt=y+h;for(let i=0;i<n;i++){const a=pg[i],b=pg[(i+1)%n];if(lb)this.dinding(7,a,b,yb,yb+lb,WT_);this.dinding(F,a,b,yb+lb,yt,t)}
  if(gd===0&&n===4&&!mh){const cx=(pg[0][0]+pg[1][0]+pg[2][0]+pg[3][0])/4,cz=(pg[0][1]+pg[1][1]+pg[2][1]+pg[3][1])/4,E=.5;let q=pg.map(p=>{const d=Math.hypot(p[0]-cx,p[1]-cz)||1;return[p[0]+(p[0]-cx)/d*E,p[1]+(p[1]-cz)/d*E]});const e0=Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]),e1=Math.hypot(q[2][0]-q[1][0],q[2][1]-q[1][1]);if(e1>e0)q=[q[1],q[2],q[3],q[0]];const pd=Math.min(e0,e1),pj=Math.max(e0,e1),hr=pd*.3,c=Math.min(.45,pd/2/pj),m=(a,b,w)=>[a[0]+(b[0]-a[0])*w,a[1]+(b[1]-a[1])*w],R0=m(q[3],q[0],.5),R1=m(q[1],q[2],.5),a=m(R0,R1,c),b=m(R0,R1,1-c),T=(p,yy)=>[p[0],yy,p[1]],g=col(WGT[k%4]);const y1=yt-.05,y2=yt+hr;this.muka(this.g,[T(q[0],y1),T(q[1],y1),T(b,y2),T(a,y2)],g,2.4);this.muka(this.g,[T(q[2],y1),T(q[3],y1),T(a,y2),T(b,y2)],g,2.4);this.muka(this.g,[T(q[1],y1),T(q[2],y1),T(b,y2)],g);this.muka(this.g,[T(q[3],y1),T(q[0],y1),T(a,y2)],g);return F}
  const C=pg.map(p=>new THREE.Vector2(p[0],p[1])),ro=col(gd===0?['#b98a72','#a9aeb0','#8f6a5a','#b9b6aa'][k%4]:['#c9c7be','#b3b5b2','#d6d2c6'][k%3]);for(const T of THREE.ShapeUtils.triangulateShape(C,[])){const[a,b,c]=T.map(i=>pg[i]),s=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);for(const p of s>0?[a,c,b]:[a,b,c])this.a.v(p[0],yt,p[1],0,1,0,p[0]/8,p[1]/8,ro)}
  return F}
 kotak(x,y,z,w,h,d,gd=2,o){const a=w/2,b=d/2;this.tambah([[x-a,z-b],[x+a,z-b],[x+a,z+b],[x-a,z+b]],h,0,gd,'',y,o)}
 pasang(g,cs=1){this.f.forEach((L,i)=>{const m=L.mesh(fasad(i),{cs});if(m)g.add(m)});const a=this.a.mesh(MATAP(),{cs}),b=this.g.mesh(MGTG(),{cs}),p=this.pn.mesh(MPNL(),{cs});if(p)g.add(p);if(a)g.add(a);if(b)g.add(b)}
}
const WT_=new THREE.Color(1,1,1);
/* ---------------- pita jalan dan bentuk yang ditarik sepanjang garis ---------------- */
function sisiG(P){const n=P.length,R_=[];for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[Math.min(n-1,i+1)];let x1=b[0]-a[0],z1=b[1]-a[1],x2=c[0]-b[0],z2=c[1]-b[1],l1=Math.hypot(x1,z1),l2=Math.hypot(x2,z2);if(!l1){x1=x2;z1=z2;l1=l2}if(!l2){x2=x1;z2=z1;l2=l1}if(!l1){R_.push([1,0,1]);continue}x1/=l1;z1/=l1;x2/=l2;z2/=l2;let tx_=x1+x2,tz=z1+z2,l=Math.hypot(tx_,tz)||1;tx_/=l;tz/=l;const m=Math.min(1.8,1/Math.max(.4,tx_*x1+tz*z1));R_.push([-tz*m,tx_*m,m])}return R_}
function pita(L,P,a,b,y=0,s=6,t){/* a..b: jarak kiri..kanan dari garis */const S=sisiG(P);let q=0;for(let i=0;i<P.length-1;i++){const p=P[i],r=P[i+1],A=S[i],B=S[i+1],l=Math.hypot(r[0]-p[0],r[1]-p[1]),q2=q+l,V=(o,e,w,v)=>L.v(o[0]+e[0]*w,y,o[1]+e[1]*w,0,1,0,w/s,v/s,t);V(p,A,a,q);V(r,B,b,q2);V(r,B,a,q2);V(p,A,a,q);V(p,A,b,q);V(r,B,b,q2);q=q2}}
/* penampang [[x,y],...] ditarik jadi benda; hs: tinggi per titik */
function tarik(b,P,C,y,hex,hs){const S=sisiG(P),c=typeof hex==='string'?col(hex):hex;for(let i=0;i<P.length-1;i++){const p=P[i],r=P[i+1],A=S[i],B=S[i+1],y0=hs?hs[i]:y,y1=hs?hs[i+1]:y,dx=r[0]-p[0],dz=r[1]-p[1],l=Math.hypot(dx,dz)||1,rx=-dz/l,rz=dx/l;for(let j=0;j<C.length;j++){const u=C[j],v=C[(j+1)%C.length],ex=v[0]-u[0],ey=v[1]-u[1],el=Math.hypot(ex,ey)||1,nl=ey/el,ny=-ex/el,sg=C.balik?-1:1,N_=[rx*nl*sg,ny*sg,rz*nl*sg];const a=[p[0]+A[0]*u[0],y0+u[1],p[1]+A[1]*u[0]],d=[p[0]+A[0]*v[0],y0+v[1],p[1]+A[1]*v[0]],e=[r[0]+B[0]*u[0],y1+u[1],r[1]+B[1]*u[0]],f=[r[0]+B[0]*v[0],y1+v[1],r[1]+B[1]*v[0]];const T=C.balik?[a,d,f,a,f,e]:[a,f,d,a,e,f];for(const t of T){b.p.push(...t);b.n.push(...N_);b.c.push(c.r,c.g,c.b)}}}}
/* kotak penampang searah: kiri-bawah, kanan-bawah, kanan-atas, kiri-atas */
const kp=(x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const potongP=(P,st=8)=>{const o=[P[0]];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/st));for(let j=1;j<=n;j++)o.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}return o};
const pasangan=(a,i=0)=>{const o=[];for(;i<a.length-1;i+=2)o.push([a[i]/2,a[i+1]/2]);return o};
/* ---------------- lalu lintas ---------------- */
const WMB=['#f4f4f0','#f4f4f0','#23262a','#8d9397','#b9bdbf','#7a1f22','#1f3b5e','#5c5a52','#d9d4c5'];
/* ---------------- tulisan nama gedung ---------------- */
const SINGKAT=n=>n.replace(/^Kementerian (.{26}).*/,'Kementerian').replace(/, a Luxury.*|Republik Indonesia$|Jakarta$/,'').replace(/Badan Pengawas Pemilu RI?/,'Bawaslu').trim();
function namaGedung(g,A){/* A: [{t,x,y,z,r,w,h}] */if(!A.length)return;const n=Math.min(12,A.length);A=A.slice(0,n);const H=84,c=kvs(1024,H*n,x=>{x.textAlign='center';x.textBaseline='middle';A.forEach((a,i)=>{let f=58;x.font='800 '+f+'px "Plus Jakarta Sans",sans-serif';const w=x.measureText(a.t).width;if(w>990){f*=990/w;x.font='800 '+f+'px "Plus Jakarta Sans",sans-serif'}a.p=Math.min(1,w/1024+.02);x.fillStyle='rgba(20,34,42,.75)';x.fillText(a.t,515,H*(i+.5)+3);x.fillStyle='#ffffff';x.fillText(a.t,512,H*(i+.5))})}),L=new Lar;
 A.forEach((a,i)=>{const h=a.h,w=Math.min(a.w,h*1024/H*a.p),hh=w/(1024*a.p)*H,cs_=Math.cos(a.r),sn=Math.sin(a.r),V=(u,v)=>L.v(a.x+cs_*u*w/2,a.y+v*hh,a.z-sn*u*w/2,sn,0,cs_,.5+u*a.p/2,1-(i+1-v)/n);V(-1,0);V(1,0);V(1,1);V(-1,0);V(1,1);V(-1,1)});
 const m=L.mesh(new THREE.MeshBasicMaterial({map:tx(c,0),transparent:true,depthWrite:false,fog:true}),{rs:0});m.renderOrder=3;g.add(m)}
/* ---------------- tugu ---------------- */
function tugu(g,k,x,z,y=0){if(k!=='monas'&&k!=='sd')return;const b=new Bd;
 if(k==='monas'){const s='#e9ebe6';b.cyl(x,y,z,34,34,3,'#c9c6bb',4);b.g(gCyl(2.6,4),x,y+11.5,z,'#dcded8',9.5,17,9.5,0,Math.PI/4);b.box(x,y+19,z,44,2.2,44,'#e4e5df');b.g(gCyl(.34,4),x,y+66,z,s,5.6,94,5.6,0,Math.PI/4);b.box(x,y+112,z,8.4,3.4,8.4,'#dfe1db');b.sph(x,y+121,z,3.8,'#e6b53a',1,1.9,1,1,0,12);b.sph(x+.8,y+127,z,2,'#f2cf62',1,1.6,1,1,0,10)}
 else if(k==='sd'){b.cyl(x,y,z,24,24,.5,'#a59f92',40);b.cyl(x,y+.45,z,21.5,21.5,.12,'#7fa3ac',40);b.cyl(x,y+.5,z,10,10,.5,'#bdb7aa',32);for(const s of [-1,1]){b.box(x+s*1.5,y+.8,z,.9,15,3.4,'#c9c3b5',.1);b.g(gBox,x+s*1.5,y+15.4,z,'#d3cdc0',1.3,1.2,4)}b.box(x,y+15.6,z,4.4,1,4.6,'#bfb9ab');
  /* sepasang patung melambai menyambut dari arah utara */
  if(OD){const mb_=KM.prg||(KM.prg=new THREE.MeshPhongMaterial({color:col('#4f5f52'),shininess:40,specular:col('#8a8f70')}));[-.95,.95].forEach((dx,i)=>{const m=new THREE.Mesh(patung(i),mb_);m.scale.setScalar(3.1);m.position.set(x+dx,y+16.6,z);m.castShadow=true;m.awet=1;g.add(m)})}
  for(let i=0;i<26;i++){const a=i/26*TAU;b.g(gCyl(.3,6),x+Math.cos(a)*16.5,y+1.8,z+Math.sin(a)*16.5,'#dfeaec',.16,2.8,.16)}}
 const m=b.mesh();m.castShadow=true;g.add(m)}
/* ---------------- orang diam: dibekukan sekali, dipakai berulang ---------------- */
const BK={};
function beku(k,kl,t=0,lod='lo',dx=0,dy=0,dz=0){const y=k+kl+t+lod;if(BK[y])return BK[y];const o=new Orang(k);o.t=t;o.main(kl,1);o.t=t;o.kd=9;o.gerak(0);o.g.updateMatrixWorld(true);const s=ogeo(k,lod),p=s.attributes.position,n=s.attributes.normal,J=s.attributes.skinIndex.array,G=s.attributes.skinWeight.array,N_=p.count,P=new Float32Array(N_*3),Q=new Float32Array(N_*3),D=[dx,dy,dz],M=o.b.map((b,i)=>new THREE.Matrix4().multiplyMatrices(b.matrixWorld,OD.tulang.IB[i]).elements);
 for(let i=0;i<N_;i++){const x=p.getX(i),yy=p.getY(i),z=p.getZ(i),a=n.getX(i),b=n.getY(i),c=n.getZ(i);for(let q=0;q<2;q++){const w=G[i*4+q];if(!w)continue;const e=M[J[i*4+q]];for(let r=0;r<3;r++){P[i*3+r]+=w*(e[r]*x+e[4+r]*yy+e[8+r]*z+e[12+r]+D[r]);Q[i*3+r]+=w*(e[r]*a+e[4+r]*b+e[8+r]*c)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Q,3));g.setAttribute('color',s.attributes.color);g.setAttribute('uv',s.attributes.uv);g.setIndex(s.index);g.computeBoundingSphere();o.m.skeleton.dispose();return BK[y]=g}
/* patung Selamat Datang */
const PTG=[];
function patung(i){if(PTG[i])return PTG[i];const e=OD.patung[i],p=dek(e.p,Uint16Array),P=new Float32Array(p.length);for(let q=0;q<p.length;q++)P[q]=e.lo[q%3]+p[q]*e.s[q%3];const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(new THREE.BufferAttribute(dek(e.i,Uint16Array),1));g.computeVertexNormals();return PTG[i]=g}
const DIAM_=[['h1','hp',2],['p1','diam',1],['w5','hp',4],['p5','diam',3],['h3','diam',2],['w7','jalan',.3],['p3','hp',1],['w1','jalan',.7],['p6','jalan',.4],['h4','jalan',.5]];
function hadirin(g,A,y=0){/* A: [[x,z,rot]] */const G=DIAM_.map(()=>[]);A.forEach((a,i)=>G[(i*7+(a[3]|0))%DIAM_.length].push(a));G.forEach((a,i)=>{if(!a.length)return;const[k,c,t]=DIAM_[i],m=new THREE.InstancedMesh(beku(k,c,t),omat(k),a.length);a.forEach(([x,z,r],j)=>{_m.makeRotationY(r);_m.setPosition(x,y,z);m.setMatrixAt(j,_m)});m.frustumCulled=false;m.castShadow=true;m.awet=1;g.add(m)})}
/* ---------------- rakit satu adegan ---------------- */
function kotaAsli(d,o={}){
 const g=new THREE.Group,G=new Gedung,b=new Bd,cs_=1,N=d.nm,bus=d.j==='bus',PJ=[],nP=d.path.length/2;for(let i=0;i<nP;i++)PJ.push([d.path[i*2],d.path[i*2+1]]);
 const dekat=(x,z)=>{let m=1e9,k=0;for(let i=0;i<nP;i+=2){const a=PJ[i],q=(a[0]-x)**2+(a[1]-z)**2;if(q<m){m=q;k=i}}return[Math.sqrt(m),k]};
 /* tanah */
 const T0=new Lar,Tr=new Lar,Ta=new Lar,Tj=[0,1,2,3].map(()=>new Lar),Tb=new Lar,Mk=new Lar,Ku=new Lar,Pv=new Lar,Pn=new Lar;
 for(const[x,z]of[[-1,-1],[1,1],[1,-1],[-1,-1],[-1,1],[1,1]])T0.v(x*1500,0,z*1500,0,1,0,x*1500/9,z*1500/9);
 for(const a of d.a){const P=pasangan(a,1),L=a[0]===1?Ta:a[0]===2?Pv:Tr;for(const T of THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(...p)),[])){const[u,v,w]=T.map(i=>P[i]),s=(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]);for(const p of s>0?[u,w,v]:[u,v,w])L.v(p[0],0,p[1],0,1,0,p[0]/7,p[1]/7)}}
 for(const w of d.w){const P=pasangan(w,1),h=w[0]/20;pita(Ta,P,-h,h);pita(Ku,P,-h-1.2,-h);pita(Ku,P,h,h+1.2)}
 const atas=[],LY=6.2;
 for(const r of d.r){const P=pasangan(r,4),c=r[0],w=r[1]/20;if(P.length<2)continue;if(r[2]>0){atas.push([c,w,r[2],P]);continue}
  if(c<=2){pita(Pv,P,-w-3.2,w+3.2,0,4);pita(Ku,P,-w-.35,w+.35);for(const e of[-1,1])pita(Pn,P,e*(w+1.9)-.17,e*(w+1.9)+.17);pita(Tj[c?1:0],P,-w,w,0,8);
   if(c<2){const n=Math.max(1,Math.round(w*2/3.4)),lw=w*2/n;for(const s of [-1,1])pita(Mk,P,s*(w-.3)-.07,s*(w-.3)+.07);const S=potongP(P,3.6);for(let i=1;i<n;i++)for(let q=0;q<S.length-1;q+=3)pita(Mk,[S[q],S[q+1]],-w+i*lw-.08,-w+i*lw+.08)}}
  else if(c===4){pita(Ku,P,-w-.3,w+.3);pita(Tb,P,-w,w,0,8);for(const s of [-1,1])pita(Mk,P,s*(w-.2)-.07,s*(w-.2)+.07)}
  else if(c===3){pita(Ku,P,-w-.7,w+.7);pita(Tj[2],P,-w,w,0,8)}else pita(Pv,P,-1.4,1.4,0,4)}
 if(bus){const S=PJ;pita(Tj[3],S,-8.7,2.1,0,8);pita(Tb,S,-1.75,1.75,0,8)}
 const add=(L,m)=>{const q=L.mesh(m);if(q)g.add(q)};
 add(T0,datar('tanah',0,tTanah));add(Tr,datar('rumput',2,tRumput));add(Ku,datar('kanstin',3,null,{color:col('#b9b5aa')}));add(Pv,datar('trotoar',4,tPaving,timbul('n-paving',.8)));add(Pn,datar('pemandu',4.2,null,{color:col('#a8893c')}));add(Ta,datar('air',5,()=>tg('t-air'),{envMap:cube(),combine:THREE.MixOperation,reflectivity:.42}));
 add(Tj[2],datar('gang',6,tAspal));add(Tj[1],datar('jalan',7,tAspal));add(Tj[0],datar('tol',7.5,tAspal));add(Tj[3],datar('koridor',9,tAspal));add(Tb,datar('busway',10,tBusway));add(Mk,datar('marka',11,null,{color:col('#c9c7be')}));
 /* gedung dan nama */
 const nama=[];
 for(const q of d.b){const h=q[0]/10,mh=q[1]/10,P=pasangan(q,4),nm=q[3]>=0?N[q[3]]:'';if(o.sepi&&P.some(p=>o.sepi(p[0],p[1])))continue;G.tambah(P,h,mh,q[2],nm);
  if(nm&&mh<3&&h>12&&nm.length<44){let be=null;for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l<9)continue;const mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2,[dd,ix]=dekat(mx,mz),v=PJ[Math.max(0,ix-14)];let nx=(c[1]-a[1])/l,nz=-(c[0]-a[0])/l,A=0;for(let j=0;j<P.length;j++){const u=P[j],w=P[(j+1)%P.length];A+=u[0]*w[1]-w[0]*u[1]}if(A<0){nx=-nx;nz=-nz}const vx=v[0]-mx,vz=v[1]-mz,hd=(vx*nx+vz*nz)/(Math.hypot(vx,vz)||1);if(hd<.22||dd>85)continue;const sk=dd-Math.min(l,30)*.6-hd*22;if(!be||sk<be.sk)be={sk,x:mx+nx*.35,z:mz+nz*.35,r:Math.atan2(nx,nz),w:l*.86,dd}}
   if(be)nama.push({t:SINGKAT(nm),...be,h:be.dd>45?5:3.2,y:Math.min(h-4,be.dd>45?24:15+(q[3]%3)*1.6)})}}
 nama.sort((a,c)=>a.sk-c.sk);{const ada=new Set;namaGedung(g,nama.filter(a=>a.t&&!ada.has(a.t)&&ada.add(a.t)))}
 G.pasang(g,cs_);
 /* jalan layang dan JPO */
 const uj=atas.flatMap(a=>[a[3][0],a[3][a[3].length-1]]),sam=p=>uj.filter(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<1).length>1;
 for(const[c,w,ly,P]of atas){const S=potongP(P,8);let l=0;const D=[0];for(let i=1;i<S.length;i++)D.push(l+=Math.hypot(S[i][0]-S[i-1][0],S[i][1]-S[i-1][1]));const tp=Math.min(48,l*.36),/* yang melintang di atas jalur bus dinaikkan, supaya kamera tidak menembusnya */sl=bus&&S.some(p=>dekat(...p)[0]<9),y=c===5?sl?7.7:5.4:sl?Math.max(8.9,LY*ly):LY*ly,a0=c<5&&!sam(P[0]),a1=c<5&&!sam(P[P.length-1]),hs=D.map(q=>y*Math.min(1,a0?q/tp:1,a1?(l-q)/tp:1));
  if(c===5){const W2=1.5;tarik(b,S,kp(-W2,W2,-.35,0),y,'#a9aeb0');for(const s of [-1,1]){tarik(b,S,kp(s*W2-.05,s*W2+.05,0,1.05),y,'#c8d2d6');tarik(b,S,kp(s*W2-.06,s*W2+.06,2.3,2.5),y,'#c94b2c')}tarik(b,S,kp(-W2-.35,W2+.35,2.5,2.62),y,'#e3e6e4');for(let i=0;i<S.length;i++){const[dd]=dekat(...S[i]);if((i===0||i===S.length-1||i%3===0)&&dd>(bus?9.6:4.5))b.cyl(S[i][0],0,S[i][1],.32,.32,y-.3,'#b8bbb9',8)}}
  else{tarik(b,S,kp(-w-.4,w+.4,-1.3,0),0,'#b6b3aa',hs);tarik(b,S,kp(-w,w,-.02,.03),0,'#5c5f62',hs);for(const s of [-1,1])tarik(b,S,kp(s*(w+.2)-.16,s*(w+.2)+.16,0,.95),0,'#c9c6bc',hs);for(let i=2;i<S.length-1;i+=4){const[dd]=dekat(...S[i]);if(hs[i]>3.4&&dd>(bus?10.5:5.5))b.box(S[i][0],0,S[i][1],Math.min(3,w*.7),hs[i]-1.2,1.7,'#b3b0a6',.12)}}}
 /* rel */
 const tl=[];
 for(const r of d.l){const P=pasangan(r,2),y=r[1]/10;if(P.length<2)continue;if(y<1){pita(Tj[2],P,-1.7,1.7);const L=new Lar;pita(L,P,-2.1,2.1,0,3);const q=L.mesh(datar('balas',8,tBalas));if(q)g.add(q);for(const s of [-.72,.72])tarik(b,P,kp(s-.05,s+.05,0,.16),.02,'#9aa0a0');const S=potongP(P,2.4);continue}
  const S=potongP(P,10);tarik(b,S,[[-1.3,-1.9],[1.3,-1.9],[2.25,-.5],[2.25,.75],[2.02,.75],[2.02,0],[-2.02,0],[-2.02,.75],[-2.25,.75],[-2.25,-.5]],y-1,'#c2c0b7');for(const s of [-.72,.72])tarik(b,S,kp(s-.05,s+.05,0,.16),y-1,'#8f9696');
  for(let i=1;i<S.length;i+=3){const p=S[i];if(tl.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<14))continue;const[dd]=dekat(...p);if(dd<(bus?3.2:d.j==='rel'?-1:o.kaki||4))continue;tl.push(p);b.cyl(p[0],0,p[1],.95,.95,y-2.9,'#bab8af',12,.15);b.g(gCyl(.45,12),p[0],y-3,p[1],'#bab8af',2.3,1.5,1.5,Math.PI)}}
 {const m=b.mesh();m.castShadow=m.receiveShadow=true;g.add(m)}
 /* pohon */
 const T=[];for(let i=0;i<d.t.length;i+=2){const x=d.t[i]/2,z=d.t[i+1]/2;if(o.sepi?.(x,z))continue;const h=((d.t[i]*31+d.t[i+1]*17)%100+100)%100;T.push([x,z,.82+h%37/80,h<46?0:h<88?1:2])}pohonan(g,T);
 /* orang di trotoar jalan besar */
 if(OD&&o.orang!==0){const A=[];for(const r of d.r){if(r[0]!==1||r[2]>0)continue;const P=potongP(pasangan(r,4),17),S=sisiG(P),w=r[1]/20+1.8;for(let i=0;i<P.length-1&&A.length<34;i++)for(const s of [-1,1]){if(((i*13+A.length*7)%10)>4)continue;const x=P[i][0]+S[i][0]*w*s,z=P[i][1]+S[i][1]*w*s,[dd]=dekat(x,z);if(dd<(bus?10:o.kaki||6)||dd>75)continue;const h=Math.atan2(-(P[i+1][0]-P[i][0]),-(P[i+1][1]-P[i][1]));A.push([x,z,h+(i%2?Math.PI:0)])}}hadirin(g,A)}
 for(const a of d.art)tugu(g,a[2],a[0]/2,a[1]/2);
 /* macet: lajur dibuat dari badan jalannya sendiri, selain jalur pemain */
 const mcA=MCT.m>.3,ar=new Arus(g,mcA?lajurMacet(d,PJ,bus?-10.2:-(o.kaki||4)-1.3,bus?4.4:(o.kaki||4)+1.3):d.c.map(c=>pasangan(c)),o.mobil??90,0,{dekat:(x,z)=>dekat(x,z)[0],lokal:o.lokal,m:mcA?1:0});
 return{g,tik:dt=>ar.tik(dt)}}
/* kota karangan buat daerah yang datanya belum ada */
