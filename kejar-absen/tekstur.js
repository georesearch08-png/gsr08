"use strict";
/* Tekstur kota digambar di HP saat game dibuka: kaca gedung, beton, aspal, daun, langit. */
let bn=11;const br_=()=>(bn=(bn*16807)%2147483647)/2147483647,bx=(a,b)=>a+br_()*(b-a);
const kvs=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d',{willReadFrequently:true}),w,h);return c};
const tx=(c,ul=1)=>{const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;if(ul)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
/* derau halus yang bisa disambung */
function derau(n,s){const g=new Float32Array(s*s);for(let i=0;i<g.length;i++)g[i]=br_();return(x,y)=>{x=(x/n%1+1)%1*s;y=(y/n%1+1)%1*s;const a=x|0,b=y|0,u=x-a,v=y-b,p=u*u*(3-2*u),q=v*v*(3-2*v),A=(a+1)%s,B=(b+1)%s;return(g[b*s+a]*(1-p)+g[b*s+A]*p)*(1-q)+(g[B*s+a]*(1-p)+g[B*s+A]*p)*q}}
function kasar(x,w,h,amt,sk=[4,16,64]){const f=sk.map(s=>derau(w,s)),d=x.getImageData(0,0,w,h),a=d.data;for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i+=4){let v=0;f.forEach((q,z)=>v+=(q(k,j)-.5)/(z*.6+1));v=(v+(br_()-.5)*.5)*amt;a[i]+=v;a[i+1]+=v;a[i+2]+=v}x.putImageData(d,0,0)}
const TK={};const tek=(k,f)=>TK[k]||(TK[k]=f());
/* ---------------- tanah ---------------- */
const tAspal=()=>tg('t-aspal'),tBusway=()=>tg('t-busway'),tPaving=()=>tg('t-paving'),tTanah=()=>tg('t-tanah'),tRumput=()=>tg('t-rumput'),tBalas=()=>tg('t-balas');
/* ---------------- fasad: tiap tekstur = petak x lantai. bw lebar petak m, c petak, fh tinggi lantai m, f lantai ---------------- */
const FS=[{n:'kacabiru',bw:1.6,c:8,fh:3.7,f:6,m:.05},{n:'kacagelap',bw:1.5,c:8,fh:3.6,f:6,m:.045},{n:'pita',bw:2.4,c:6,fh:3.6,f:6,m:.03},{n:'petak',bw:3,c:4,fh:3.5,f:6,m:.02},{n:'apart',bw:3.4,c:4,fh:3.1,f:6,m:.02},{n:'ruko',bw:4.4,c:4,fh:3.6,f:3,m:.02},{n:'rumah',bw:3.4,c:8,fh:3.3,f:2,m:.02},{n:'lobi',bw:5,c:4,fh:5,f:1,m:.02}];
const tAtap=()=>tg('t-atap');
/* ---------------- langit pagi Jakarta ---------------- */
let CUBE=null;
const tLangit=(j='cerah')=>tg('l-'+(j==='terik'||j==='pagi'?'biru':j==='hujan'||j==='badai'?'mendung':j),{jepit:1,an:4});
function cube(){if(CUBE)return CUBE;const sisi=()=>kvs(128,128,x=>{const g=x.createLinearGradient(0,0,0,68);g.addColorStop(0,'#86afce');g.addColorStop(.6,'#c4d6dc');g.addColorStop(1,'#eee7d6');x.fillStyle=g;x.fillRect(0,0,128,68);x.fillStyle='#77787a';x.fillRect(0,68,128,60);for(let i=0;i<13;i++){const h=bx(6,40),w=bx(7,17),v=bx(105,170)|0;x.fillStyle=`rgba(${v},${v+8},${v+14},.85)`;x.fillRect(bx(-5,125),70-h,w,h)}x.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<5;i++){x.beginPath();x.ellipse(bx(0,128),bx(6,34),bx(14,30),bx(3,8),0,0,7);x.fill()}});
 const at=kvs(128,128,x=>{x.fillStyle='#6f9dc4';x.fillRect(0,0,128,128);x.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<9;i++){x.beginPath();x.ellipse(bx(0,128),bx(0,128),bx(12,34),bx(6,16),1,0,7);x.fill()}}),bw=kvs(16,16,x=>{x.fillStyle='#6c6c6a';x.fillRect(0,0,16,16)});
 CUBE=new THREE.CubeTexture([sisi(),sisi(),at,bw,sisi(),sisi()]);CUBE.encoding=THREE.sRGBEncoding;CUBE.needsUpdate=true;return CUBE}
