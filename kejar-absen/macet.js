"use strict";
/* ================= macet =================
   Mobil dekat digambar rinci, yang jauh pakai kotak sederhana, yang di belakang kamera dilewat.
   k: 0-4 mobil, 5 truk boks, 6 truk kontainer, 7 bus antarkota, o0/o1 motor */
const WMC=['#f2f2ee','#f2f2ee','#f2f2ee','#e4e5e1','#17191c','#17191c','#1d2024','#26292d','#7f878b','#9ea4a7','#a9aeb0','#565c60','#5d1a1d','#8e1f28','#1c3350','#54524a','#c4bda9','#2f4438'],WTR=['#f4f3ee','#e6dfc8','#dcdad1','#c9d2d6','#d8c9a0'],WKN=['#1f5f4e','#28487a','#a34a2a','#7c2b26','#66727a','#203a6d','#b98a2c'],WBS=['#f4f3ee','#ebe9e2','#f4f3ee'];
const catAcak=k=>k===5?pick(WTR):k===6?pick(WKN):k===7?pick(WBS):k===3?WTK:pick(WMC);
/* three r149 memakai ulang program shader antar mesh satu bahan, jadi mesh berwarna per salinan butuh bahan sendiri */
function berwarna(g){g.traverse(m=>{if(m.isInstancedMesh&&m.instanceColor){const t=m.material,k='w'+t.uuid;if(!t.userData.w){let c=KM[k];if(!c){c=KM[k]=t.clone();c.userData={w:1};/* clone() tidak membawa tambahan shader */if(Object.hasOwn(t,'onBeforeCompile')){c.onBeforeCompile=t.onBeforeCompile;c.customProgramCacheKey=()=>'w'+t.customProgramCacheKey()}}m.material=c}}})}
/* motor jauh: potret pengendaranya sendiri (belakang dan depan) dipasang di papan tegak, jauh lebih ringan */
const RGO=[];let MTJ=null;
function potretMotor(){const s=new THREE.Scene,w=1.1,t=2;s.add(new THREE.HemisphereLight('#ffffff','#b9b4aa',1.05));const d=new THREE.DirectionalLight('#ffffff',.45);d.position.set(2,5,3);s.add(d);[[0,0],[0,Math.PI],[1,0],[1,Math.PI]].forEach(([j,r],i)=>{const g=new THREE.Group;bagianOjol(j,1).forEach(([ge,ma])=>g.add(new THREE.Mesh(ge,ma)));g.rotation.y=r;g.position.x=(i+.5)*w;s.add(g)});
 const c=new THREE.OrthographicCamera(0,w*4,t-.02,-.02,.1,20);c.position.z=8;const rt=new THREE.WebGLRenderTarget(512,256,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,encoding:THREE.sRGBEncoding}),a=ren.getClearAlpha(),k=ren.getClearColor(new THREE.Color),x=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;ren.setClearColor(0,0);ren.setRenderTarget(rt);ren.clear();ren.render(s,c);ren.setRenderTarget(null);ren.setClearColor(k,a);ren.shadowMap.autoUpdate=x;
 MTJ=new THREE.MeshLambertMaterial({map:rt.texture,alphaTest:.5});for(const j of[0,1]){const L=new Lar;for(const[f,z]of[[0,1],[1,-1]]){const u0=(j*2+f)/4,V=(p,q)=>L.v((p-.5)*w*z,q*t-.02,.15*z,0,.45,.9*z,u0+p/4,q);V(0,0);V(1,0);V(1,1);V(0,0);V(1,1);V(0,1)}const g=L.mesh(MAT).geometry;L.p=[];RGO[j]=g}}
const ringan=j=>{if(!MTJ)potretMotor();return RGO[j]};
const PJK=[4.4,4.5,4.8,4.5,3.8,6.4,11.2,11.2],geserP=(P,o)=>{const S=sisiG(P);return P.map((p,i)=>[p[0]+S[i][0]*o,p[1]+S[i][1]*o])};
/* o.m: peluang satu lajur macet, o.truk: peluang truk, o.dekat(x,z): jarak ke jalur pemain, o.lokal: induknya ikut berputar */
/* lajur [x,z][] dari jalan besar di sekitar jalur PJ; a..c = daerah pemain yang dikosongkan.
   Kiri jalur pemain searah, kanan berlawanan, sesuai lalu lintas kiri. */
function lajurMacet(d,PJ,a,c){const o=[],n=PJ.length,ll=(x,z)=>{let m=1e9,k=0;for(let i=0;i<n;i+=2){const q=(PJ[i][0]-x)**2+(PJ[i][1]-z)**2;if(q<m){m=q;k=i}}const p=PJ[Math.max(0,k-1)],q=PJ[Math.min(n-1,k+1)],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz)||1;return[((x-PJ[k][0])*-dz+(z-PJ[k][1])*dx)/l,dx/l,dz/l,Math.sqrt(m)]};
 for(const r of d.r){if(r[0]>1||r[2]>0)continue;const P=potongP(pasangan(r,4),8);if(P.length<3)continue;const w=r[1]/20,k=Math.max(1,Math.round(w*2/3.3)),lw=w*2/k;for(let i=0;i<k;i++){const Q=geserP(P,-w+(i+.5)*lw);let run_=[],s=0;const tutup=()=>{if(run_.length>2)o.push(s<0?run_.reverse():run_);run_=[];s=0};Q.forEach((p,j)=>{const[t,hx,hz,ds]=ll(p[0],p[1]);if(ds>125||t>a&&t<c&&ds<Math.max(-a,c)+3)return tutup();const q=Q[Math.min(Q.length-1,j+1)],u=Q[Math.max(0,j-1)],vx=q[0]-u[0],vz=q[1]-u[1],v=(vx*hx+vz*hz)/(Math.hypot(vx,vz)||1);if(Math.abs(v)>.6)s+=v*(t<0?1:-1);run_.push(p)});tutup()}}
 if(c>4.3&&a<-9){/* bus: lajur kiri persis di sebelah jalur pemain, dan lajur seberang median kalau memang ada jalannya */
  const RD=d.r.filter(r=>r[0]<2&&!(r[2]>0)).map(r=>[potongP(pasangan(r,4),6),r[1]/20]),ada=(x,z)=>RD.some(([P,w])=>P.some(p=>(p[0]-x)**2+(p[1]-z)**2<(w+1)**2)),S=potongP(PJ,8);
  const kr=geserP(S,S1_(S,-6.95));kr.mo=-1;/* motornya di sisi yang jauh dari bus */o.unshift(kr);for(const q of [8.1,11.4]){let r=[];const tt=()=>{if(r.length>3)o.unshift(r.reverse());r=[]};for(const p of geserP(S,S1_(S,q)))ada(p[0],p[1])?r.push(p):tt();tt()}}
 return o}
/* geserP memakai tanda sendiri; samakan: + = kanan pemain */
const S1_=(S,q)=>{const p=geserP(S,1)[1],dx=S[2][0]-S[0][0],dz=S[2][1]-S[0][1];return((p[0]-S[1][0])*-dz+(p[1]-S[1][1])*dx)>0?q:-q};
class Arus{
 constructor(g,C,maks,y=0,o={}){this.j=[];this.y=y;this.o=o;const L=[],m=o.m??MCT.m,tr=o.truk??MCT.truk,batas=m>.3?(o.maks||400):maks;
  const buat=(P,mt)=>{const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return{P,S,l:S[S.length-1],m:mt,f:R()*6,v:mt?rnd(1.2,2.4):rnd(6.5,11)}};
  const di=(J,s)=>{let i=0;while(i<J.S.length-2&&J.S[i+1]<s)i++;const f=(s-J.S[i])/(J.S[i+1]-J.S[i]||1);return o.dekat?o.dekat(J.P[i][0]+(J.P[i+1][0]-J.P[i][0])*f,J.P[i][1]+(J.P[i+1][1]-J.P[i][1])*f):0};
  C.forEach((P,q)=>{const mt=R()<m,J=buat(P,mt);if(J.l<12)return;let s=rnd(0,mt?4:14);while(s<J.l-3){const k=mt||R()<.7?(R()<tr?5+(R()*3|0):R()*5|0):'o'+(R()*2|0),pj=PJK[k]||2;s+=pj/2;L.push({J,s,k,pr:di(J,s)+R()*(mt?6:60)});s+=pj/2+(mt?rnd(1.1,2.9)+(1-MCT.m)*rnd(1,11):rnd(6,20))}
   if(mt&&o.motor!==0){const K=buat(geserP(P,1.62*(P.mo||1)),0);K.v=rnd(2.6,4.4);let s=rnd(0,9);while(s<K.l-2){L.push({J:K,s,k:'o'+(R()<.62?0:1),pr:di(K,s)+R()*20});s+=R()<.45?rnd(2.3,3.2):rnd(5,17)}}});
  L.sort((a,b)=>a.pr-b.pr);const gr={},HS=new Map,sela=c=>{/* dua lajur yang tumpang tindih di persimpangan: satu saja yang diisi */if(c.k[0]==='o')return 1;const J=c.J;let i=0;while(i<J.S.length-2&&J.S[i+1]<c.s)i++;const f=(c.s-J.S[i])/(J.S[i+1]-J.S[i]||1),x=J.P[i][0]+(J.P[i+1][0]-J.P[i][0])*f,z=J.P[i][1]+(J.P[i+1][1]-J.P[i][1])*f,X=x/5|0,Z=z/5|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const q of HS.get((X+a)+','+(Z+b))||[])if(q[2]!==J&&(q[0]-x)**2+(q[1]-z)**2<8.4)return 0;const y=X+','+Z;HS.has(y)?HS.get(y).push([x,z,J]):HS.set(y,[[x,z,J]]);return 1};L.filter(c=>!c.J.m||c.pr<120).slice(0,batas).filter(sela).forEach(c=>{c.i=0;c.w=col(typeof c.k==='number'?catAcak(c.k):'#ffffff');(gr[c.k]=gr[c.k]||[]).push(c)});
  for(const k in gr){const a=gr[k],oj=k[0]==='o',jn=JNS[k],bg=oj?bagianOjol(+k[1],1):[[MOB[jn].d,bahanMobil(jn)]],bk=(ge,ma,n)=>{const q=new THREE.InstancedMesh(ge,ma,n);q.frustumCulled=false;q.awet=1;q.count=0;g.add(q);return q},nd=o.lokal?0:Math.min(a.length,oj?48:26),D=nd?bg.map(([ge,ma])=>{const q=bk(ge,ma,nd);q.castShadow=true;return q}):[],F=bk(oj?ringan(+k[1]):MOB[jn].j,oj?MTJ:bahanMobil(jn),a.length);F.setColorAt(0,_k);if(nd&&!oj)D[0].setColorAt(0,_k);this.j.push({D,F,a,oj,nd})}
  this.jl=[...new Set(this.j.flatMap(q=>q.a.map(c=>c.J)))];if(o.lokal)this.tik(0)}
 tik(dt){const o=this.o,B=!o.lokal&&mb?mb.g:null,bc=B?Math.cos(B.rotation.y):0,bs=B?Math.sin(B.rotation.y):0,bv=B?MD[AKT.kend]:0,bw=bv?bv.hw:0,bl=bv?bv.hl:0,H=o.lokal?null:dn?.blk,Hc=H?Math.cos(H[2]):0,Hs=H?Math.sin(H[2]):0,cx=KL.x,cz=KL.z;let fx=KL.fx,fz=KL.fz;const fl=Math.hypot(fx,fz)||1;fx/=fl;fz/=fl;
  for(const J of this.jl)J.vv=J.m?J.v*cl(Math.sin(T*.5+J.f)*1.5+.55,0,1.6):J.v;
  for(const{D,F,a,oj,nd}of this.j){let n=0,f=0;for(const c of a){const J=c.J;c.s+=J.vv*dt;if(c.s>=J.l){c.s-=J.l;c.i=0}while(c.i<J.S.length-2&&J.S[c.i+1]<c.s)c.i++;const p=J.P[c.i],q=J.P[c.i+1],l=J.S[c.i+1]-J.S[c.i]||1,u=(c.s-J.S[c.i])/l,x=p[0]+(q[0]-p[0])*u,z=p[1]+(q[1]-p[1])*u,h=Math.atan2(-(q[0]-p[0]),-(q[1]-p[1]));c.h=c.h==null?h:c.h+Math.atan2(Math.sin(h-c.h),Math.cos(h-c.h))*Math.min(1,dt*3+.02);
    let dk=0;if(!o.lokal){const dx=x-cx,dz=z-cz,d=dx*dx+dz*dz;if(dx*fx+dz*fz<-9||d>78400)continue;if(H){/* tidak menembus gedung di ujung jalan */const p=x-H[0],q=z-H[1],w=p*Hs+q*Hc;if(w<4.6&&w>-8&&Math.abs(p*Hc-q*Hs)<H[3]+.8)continue}if(B){/* jangan sampai menembus kendaraan pemain */const p=x-B.position.x,q=z-B.position.z;if(p*p+q*q<64&&Math.abs(p*bc-q*bs)<bw+(oj?.38:.92)-.06&&Math.abs(p*bs+q*bc)<bl+(oj?.95:2.1))continue}dk=d<(oj?1500:2100)&&n<nd}
    _m.makeRotationY(c.h);_m.setPosition(x,this.y,z);if(dk){for(const m of D)m.setMatrixAt(n,_m);if(!oj)D[0].setColorAt(n,c.w);n++}else{F.setMatrixAt(f,_m);F.setColorAt(f++,c.w)}}
   for(const m of D){m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}F.count=f;F.visible=f>0;F.instanceMatrix.needsUpdate=true;F.instanceColor.needsUpdate=true}}
}
/* tingkat macet babak ini, diatur di pasang() */
const MCT={m:.6,truk:.08};
