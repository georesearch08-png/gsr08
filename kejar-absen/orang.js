"use strict";
/* Gerak lari, jalan dan diam di orang.json: turunan dari Microsoft Rocketbox Avatar Library. Bentuk tokohnya dibuat khusus buat game ini.
MIT License. Copyright (c) 2020 Microsoft.
Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. */
/* Tokoh kartun: satu jala berwarna per titik, 23 tulang gerak + 4 tulang tambahan
   (mata buat kedip, senyum, mulut terbuka, HP di tangan). Semua ada di orang.json. */
let OD=null;const OG={},OM={},OK_={},NT=27;
const dek=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
async function ambilJson(u,maju){const r=await fetch(u);if(!r.ok)throw Error(u);const rd=r.body?.getReader?.();if(!rd)return r.json();const p=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;p.push(value);n+=value.length;maju?.(n)}const a=new Uint8Array(n);let o=0;for(const x of p){a.set(x,o);o+=x.length}return JSON.parse(new TextDecoder().decode(a))}
const LIN=(()=>{const a=new Float32Array(256);for(let i=0;i<256;i++){const c=i/255;a[i]=c<.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)}return a})();
function geoDari(e){const n=e.n,p=dek(e.p,Uint16Array),q=dek(e.q,Int8Array),c=dek(e.c,Uint8Array),P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),U=new Float32Array(n*2).fill(-1);for(let i=0;i<n*3;i++){P[i]=e.lo[i%3]+p[i]*e.s[i%3];N[i]=q[i]/127;C[i]=LIN[c[i]]}if(e.u){const u=dek(e.u,Uint16Array);for(let i=0;i<n*2;i++)U[i]=u[i]/8000-1}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(dek(e.i,Uint16Array),1));
 const j=dek(e.j,Uint8Array),w=dek(e.w,Uint8Array),J=new Uint8Array(n*4),W=new Float32Array(n*4);for(let i=0;i<n;i++){J[i*4]=j[i*2];J[i*4+1]=j[i*2+1];W[i*4]=w[i]/255;W[i*4+1]=1-w[i]/255}/* kain: 1 di baju dan celana, 0 di kepala, tangan, sepatu dan lengan yang telanjang */
 {const B=new Set([0,1,2,3,4,7,8,9,11,12,15,16,17,19,20]),F=new Float32Array(n),H={};let hc=null,hn=0;const wrn=i=>c[i*3]+c[i*3+1]+c[i*3+2];for(let i=0;i<n;i++){const t=w[i]>127?j[i*2]:j[i*2+1];if(t===10||t===18){const k=c[i*3]<<16|c[i*3+1]<<8|c[i*3+2];if(wrn(i)>360&&(H[k]=(H[k]|0)+1)>hn){hn=H[k];hc=i}}}for(let i=0;i<n;i++){const t=w[i]>127?j[i*2]:j[i*2+1];if(!B.has(t))continue;let k=1;if(hc!=null){const a=wrn(i)+1,b=wrn(hc)+1;if(Math.hypot(c[i*3]/a-c[hc*3]/b,c[i*3+1]/a-c[hc*3+1]/b,c[i*3+2]/a-c[hc*3+2]/b)<.022&&[8,9,16,17].includes(t))k=0}F[i]=k}g.setAttribute('kain',new THREE.BufferAttribute(F,1))}
 g.setAttribute('skinIndex',new THREE.BufferAttribute(J,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));
 g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.8,0),1.5);return g}
const ogeo=(n,k)=>OG[n+k]||(OG[n+k]=geoDari(OD.geo[n][k]));
function klip(n){if(OK_[n])return OK_[n];const c=OD.klip[n];return OK_[n]={n:c.n,d:c.d,v:c.v,p:c.p,q:dek(c.q,Int16Array)}}
/* motif batik digambar di HP */
const PLA=[0,['#d9a469','#6b3a1f','#f3dcae'],['#4a7fc4','#17325c','#e6f0fa']];
function pola(i){const t=tx(kvs(256,256,(x,w)=>{const[a,b,c]=PLA[i];x.fillStyle=a;x.fillRect(0,0,w,w);const h=w/2;for(let r=0;r<3;r++)for(let k=0;k<3;k++){const X=k*h+(r%2)*h/2-h/4,Y=r*h/1;x.save();x.translate(X,Y);for(let q=0;q<4;q++){x.rotate(Math.PI/2);x.fillStyle=b;x.beginPath();x.ellipse(0,-30,15,25,0,0,7);x.fill();x.fillStyle=c;x.beginPath();x.ellipse(0,-31,8,16,0,0,7);x.fill();x.fillStyle=b;x.beginPath();x.ellipse(0,-32,2.5,9,0,0,7);x.fill()}x.fillStyle=b;x.beginPath();x.arc(0,0,9,0,7);x.fill();x.fillStyle=c;x.beginPath();x.arc(0,0,4.5,0,7);x.fill();x.restore()}x.fillStyle=c;for(let r=0;r<8;r++)for(let k=0;k<8;k++){x.beginPath();x.arc(k*32+16,r*32+16,2.4,0,7);x.fill()}}));return t}
/* bahan mainan vinil: halus, ada kilap tipis dan cahaya di tepi badan */
function omat(k){const p=OD.orang[k].pola|0;if(OM[p])return OM[p];const m=new THREE.MeshPhongMaterial({vertexColors:true,shininess:22,specular:new THREE.Color(.04,.04,.04),map:p?pola(p):null});
 m.onBeforeCompile=s=>{s.uniforms.tKain={value:tg('n-kain',{lin:1,an:4})};s.vertexShader='attribute float kain;varying float vKa;varying vec3 vBp,vBn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvKa=kain;vBp=position;vBn=normal;');
  s.fragmentShader='uniform sampler2D tKain;varying float vKa;varying vec3 vBp,vBn;\nvec3 lipat(vec3 E,vec3 n,vec2 u,vec3 m){vec3 a=dFdx(E),b=dFdy(E);vec2 c=dFdx(u),d=dFdy(u);vec3 p=cross(b,n),q=cross(n,a),t=p*c.x+q*d.x,e=p*c.y+q*d.y;float g=max(dot(t,t),dot(e,e)),k=g==0.?0.:inversesqrt(g);return normalize(t*(m.x*k)+e*(m.y*k)+n*m.z);}\n'+s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(vKa>.02){vec2 kU=(abs(vBn.x)>abs(vBn.z)?vBp.zy:vBp.xy)*2.3;vec3 kN=texture2D(tKain,kU).xyz*2.-1.,kD=texture2D(tKain,kU*3.7+.3).xyz*2.-1.;kN.xy=(kN.xy*1.1+kD.xy*.5)*vKa;normal=lipat(-vViewPosition,normal,kU,kN);diffuseColor.rgb*=1.-vKa*(.24-.24*smoothstep(.55,1.,kN.z));}');
  if(p)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec4 tP=texture2D(map,vUv);diffuseColor.rgb*=mix(vec3(1.),tP.rgb*1.35/max(vColor.rgb,vec3(.05))*max(vColor.r,max(vColor.g,vColor.b)),step(-.5,vUv.x));');
  s.fragmentShader=s.fragmentShader.replace('#include <output_fragment>','float tR=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),2.6);outgoingLight+=diffuseColor.rgb*tR*.55+vec3(tR*.05);\n#include <output_fragment>')};
 m.customProgramCacheKey=()=>'tokoh'+(p?1:0);return OM[p]=senterin(m)}
const _q1=new THREE.Quaternion(),_q2=new THREE.Quaternion();
/* satu orang bertulang; depan = -z setelah dibungkus grup */
class Orang{
 constructor(k,halus){this.g=new THREE.Group;this.r=new THREE.Group;this.r.rotation.y=Math.PI;this.g.add(this.r);const t=OD.tulang;this.b=t.induk.map(()=>new THREE.Bone);t.induk.forEach((p,i)=>{(p<0?this.r:this.b[p]).add(this.b[i]);this.b[i].position.fromArray(t.lp[i]);if(i>22)this.b[i].quaternion.fromArray(t.lq[i-23])});
  if(!t.IB)t.IB=t.induk.map((_,i)=>{const a=t.ib,o=i*12;return new THREE.Matrix4().set(a[o],a[o+1],a[o+2],a[o+3],a[o+4],a[o+5],a[o+6],a[o+7],a[o+8],a[o+9],a[o+10],a[o+11],0,0,0,1)});
  this.m=null;this.pakai(k,halus);this.t=Math.random()*9;this.kl=null;this.camp=1;this.kd=1+Math.random()*4;this.mk=0;this.mt=0;this.wajah()}
 pakai(k,halus){const key=k+(halus?'*':'');if(this.key===key)return;this.key=key;this.k=k;this.s=OD.orang[k].s;const ge=ogeo(k,halus&&OD.geo[k].hi?'hi':'mid');
  if(!this.m){this.m=new THREE.SkinnedMesh(ge,omat(k));this.m.frustumCulled=false;this.m.castShadow=true;this.r.add(this.m);this.m.bind(new THREE.Skeleton(this.b,OD.tulang.IB),new THREE.Matrix4())}else{this.m.geometry=ge;this.m.material=omat(k)}}
 main(n,langsung){const c=klip(this.s+n);if(this.kl===c)return;if(!langsung&&this.kl){this.dari=this.b.slice(0,23).map(b=>b.quaternion.clone());this.camp=0}this.kl=c;this.nm=n;this.b[26].scale.setScalar(n==='hp'||n==='dudukhp'?1:1e-4)}
 /* kaget(detik): mata melebar, mulut bulat. ngomong(detik): mulut buka tutup */
 kaget(d=.9){this.mk=d}
 bicara(d=1.2){this.mt=d}
 wajah(){const m=this.b[23],kg=this.mk>0,ng=this.mt>0,bk=kg?1.15:ng?.35+.75*Math.abs(Math.sin(this.t*15)):0;const kd=this.kd<.13&&!kg?.08:1;m.scale.set(kg?1.12:1,(kg?1.2:1)*(this.nm==='sorak'&&!kg?.5:1)*kd,1);const sn=bk>.05?1e-4:this.nm==='sorak'?1.45:1;this.b[24].scale.set(sn,sn,bk>.05?1e-4:1);this.b[25].scale.set(bk>.05?.9+bk*.1:1e-4,bk>.05?bk:1e-4,bk>.05?1:1e-4)}
 gerak(dt){const c=this.kl;if(!c)return;this.t+=dt;if((this.kd-=dt)<0)this.kd=1.6+Math.random()*3.6;if(this.mk>0)this.mk-=dt;if(this.mt>0)this.mt-=dt;this.wajah();let f=(this.t/c.d%1+1)%1*c.n;const i=f|0,j=(i+1)%c.n,a=f-i,q=c.q,S=23*4;this.camp=Math.min(1,this.camp+dt*6);
  for(let b=0;b<23;b++){const o=i*S+b*4,p=j*S+b*4;_q1.set(q[o],q[o+1],q[o+2],q[o+3]).normalize();_q2.set(q[p],q[p+1],q[p+2],q[p+3]).normalize();_q1.slerp(_q2,a);if(this.camp<1&&this.dari){_q2.copy(this.dari[b]).slerp(_q1,this.camp);this.b[b].quaternion.copy(_q2)}else this.b[b].quaternion.copy(_q1)}
  const P=c.p,x=i*3,y=j*3;this.b[0].position.set(P[x]+(P[y]-P[x])*a,P[x+1]+(P[y+1]-P[x+1])*a,P[x+2]+(P[y+2]-P[x+2])*a)}
}
const muatOrang=async maju=>{OD=await ambilJson('orang.json',maju)};
