"use strict";
/* Kantor ruko: PIK, Pluit dan Kelapa Gading. Tiap gaya punya beberapa petak yang dirakit sekali,
   lalu diulang sepanjang jalan. Koordinat petak: x samping, y atas, z=0 garis muka, +z ke jalan. */
const RKG={pik:{w:6,n:6},pluit:{w:5.4,n:4},gading:{w:4.6,n:9}};
const MKR=()=>KM.kruko||(KM.kruko=new THREE.MeshPhongMaterial({vertexColors:true,envMap:cube(),combine:THREE.MixOperation,reflectivity:.17,shininess:90,specular:new THREE.Color(.22,.22,.22)}));
/* papan nama toko: satu gambar, dua kolom. Semua namanya karangan. */
const TOKO=[['Kopi Tepi','#23302c','#f2e3bf'],['Bakmi Ahoy','#c22a22','#ffe27a'],['Klinik Gigi Senyum','#ffffff','#1277a8'],['Kirim Kilat','#d4231f','#ffffff'],['Kantor Notaris','#e9e4d6','#2c3338'],['Les Mandarin','#f7c325','#8a1717'],['Listrik Terang','#1a56a0','#ffffff'],['Salon Kece','#d64a8d','#ffffff'],['Dimsum Mami','#ffffff','#c22a22'],['Laundry Wangi','#37b3c8','#ffffff'],['Optik Jelas','#ffffff','#1d8a4c'],['Pempek Nyebur','#f0eee6','#0f5a9c'],['Martabak Juragan','#f39a1d','#5a1208'],['DIJUAL','#d9231d','#ffe93b'],['DISEWAKAN','#f7e22a','#c4171a'],['PT CUAN TERUS','#10323c','#ffc526'],['Apotek Segar','#1f9a56','#ffffff'],['Servis AC','#ffffff','#1f6fc0'],['Petshop Meong','#7c4fc0','#ffffff'],['Cetak Cepat','#ffffff','#d0207a'],['KELAPA GADING','#2b2523','#e9d9b4'],['Ruko Elang Laut','#3d4348','#ffffff'],['Bengkel Gas Pol','#20262a','#ff8a1f'],['Barbershop','#17212b','#e8453c']];
const MTOKO=()=>KM.toko||(KM.toko=new THREE.MeshLambertMaterial({map:tx(kvs(1024,1536,x=>{x.textAlign='center';x.textBaseline='middle';TOKO.forEach(([t,a,c],i)=>{const X=(i%2)*512,Y=(i/2|0)*128;x.fillStyle=a;x.fillRect(X,Y,512,128);x.strokeStyle=c;x.globalAlpha=.35;x.lineWidth=5;x.strokeRect(X+8,Y+8,496,112);x.globalAlpha=1;let f=74;const F=()=>x.font=(i%3?'800 '+f+'px "Plus Jakarta Sans",sans-serif':'400 '+f*.9+'px "Bowlby One",sans-serif');F();const w=x.measureText(t).width;if(w>450){f*=450/w;F()}x.fillStyle=c;x.fillText(t,X+256,Y+68)})}),0),side:THREE.DoubleSide}));
const plang=(s,i,x,y,z,w,h,ry=0)=>{const c=Math.cos(ry),n=Math.sin(ry),u0=(i%2)/2+.004,v1=1-(i/2|0)/12-.004,V=(a,b)=>s.v(x+c*a*w/2,y+h/2+b*h/2,z-n*a*w/2,n,0,c,u0+(a+1)/2*.492,v1-(1-b)/2*.0753);V(-1,-1);V(1,-1);V(1,1);V(-1,-1);V(1,1);V(-1,1)};
const gTri=()=>GC.tri||(GC.tri=(()=>{const g=new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-.5,0),new THREE.Vector2(.5,0),new THREE.Vector2(0,1)]),{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return non(g)})());
const gSet=()=>GC.stg||(GC.stg=(()=>{const s=new THREE.Shape;s.absarc(0,0,1,0,Math.PI);const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:9});g.translate(0,0,-.5);return non(g)})());
/* jendela: bingkai, kaca, kisi tegak dan mendatar */
function jdl(b,k,x,y,z,w,h,n,bk,kc,at=0,t=.06){b.box(x,y-t,z,w+t*2,h+t*2,.08,bk);k.box(x,y,z+.03,w,h,.05,kc);for(let i=1;i<n;i++)b.box(x-w/2+i*w/n,y,z+.06,.055,h,.05,bk);if(at)b.box(x,y+h*(1-at),z+.06,w,.055,.05,bk)}
function acl(b,x,y,z){b.box(x,y,z,.84,.6,.34,'#e6e4da',.12);b.g(gCyl(1,12),x-.13,y+.3,z+.175,'#a9adab',.25,.02,.25,Math.PI/2);b.g(gCyl(1,12),x-.13,y+.3,z+.185,'#5d6466',.21,.02,.21,Math.PI/2);b.g(gCyl(1,8),x-.13,y+.3,z+.2,'#c9ccc8',.06,.02,.06,Math.PI/2);b.box(x+.28,y+.06,z+.175,.12,.48,.01,'#c4c5be')}
const pot_=(b,x,z,j)=>{b.cyl(x,0,z,.16,.21,.32,['#b0603c','#8e4a33','#3b4247'][j%3],9);if(j%2)for(let i=0;i<7;i++){const a=i*.9;b.g(gCyl(.05,4),x+Math.cos(a)*.11,.66,z+Math.sin(a)*.11,i%2?'#4f7d3c':'#6f9a48',.045,.82,.03,Math.sin(a)*.42,0,-Math.cos(a)*.42)}else for(let i=0;i<4;i++)b.sph(x+(i%2-.5)*.22,.55+i*.13,z+((i>>1)-.5)*.2,.2,i%2?'#3f7a40':'#5b924c',1,1,1,1,0,7)};
const PETAK={
 /* abu-abu tiga lantai, kaca hijau, AC berjejer di lis, pintu lipat merah bata */
 pik(b,k,s,i,kt){const w=6,h=3,c=['#cbd1d6','#c1c8ce','#d3d6d6','#b9c1c8','#cdd2d4','#c6ccd2'][i%6],lis='#e4e7e6',tua='#646b72',kc=['#0f7a5e','#0c6c55','#1a8268'][i%3],bk='#eef1ef';
  b.box(0,3.5,-4.2,w,7.4,8,c,.07);b.box(0,10.85,-.25,w,.5,.8,'#aeb5bb');b.box(0,10.5,-.05,w,.35,.3,lis);for(let j=0;j<4;j++)b.box(0,9.98+j*.13,-.18,w-.6,.05,.06,'#8f979e');for(let j=0;j<3;j++)b.box(0,7.04+j*.13,-.18,w-.6,.05,.06,'#8f979e');
  b.box(0,7.5,-.16,3.7,2.35,.16,lis);jdl(b,k,0,7.72,-.06,3.15,1.9,3,bk,kc,.27);b.box(0,6.48,.15,w-.5,.46,.75,lis);
  jdl(b,k,.3,4.5,-.16,4,1.75,4,bk,kc,.28);b.box(0,3.5,.3,w,.24,1.05,lis);b.box(0,2.78,.05,w,.74,.6,tua);
  const n=[5,3,4,2,5,4][i%6];for(let j=0;j<n;j++)acl(b,-2.35+j*1.02,3.74,.5);if(i%2===0){acl(b,-2.45,4.75,.02);b.box(-2.45,4.7,.02,.7,.05,.4,'#7d858a')}
  b.box(-h,0,.06,.34,10.9,.4,'#b1b8bf');b.box(-h,2.55,.3,.42,.55,.3,'#4d545a');for(let q=0;q<4;q++)b.g(gBox,-h+.24+q*.05,6.9,.24,'#1f2427',.028,7.2,.028,0,0,(q-1.5)*.007);
  b.box(0,2.72,-2.2,w,.08,4.4,'#50565c');
  if(kt)return;b.box(0,0,-.85,w,.16,2.4,'#cfcdc5');b.box(0,.16,-1.5,w,2.6,.2,'#5a6067');
  if(i%2===0){for(const e of [-1,1]){b.box(e*1.5,.16,-1.33,1.05,2.4,.09,'#c4472b');for(let j=0;j<5;j++)b.box(e*1.5,.32+j*.5,-1.27,1,.035,.03,'#8b2d1a')}jdl(b,k,0,.2,-1.34,1.86,2.25,2,'#c9ced0','#1c2629');b.box(1.5,.75,-1.25,.6,1.3,.02,'#eee7d8');b.box(1.5,.95,-1.235,.42,.5,.02,'#7a5236')}
  else{jdl(b,k,0,.34,-1.34,3.7,2.05,4,'#e8e4d9','#7d9c99');b.box(2.55,.2,-1.3,.35,.5,.2,'#e2ded0')}
  if(i===1)plang(s,13,.5,4.75,.02,3.5,1.35);else if(i===3)plang(s,14,.2,4.75,.02,3.2,1.2);plang(s,[0,17,22,4,2,19][i%6],0,2.86,.37,2.7,.6)},
 /* putih krem, tiang dan lis warna peach, kusen gelap, carport bersekat tembok */
 pluit(b,k,s,i,kt){const w=5.4,h=2.7,c=['#f5f1e8','#e6d6b8','#efe8da','#e2d8c4'][i%4],p=['#e5a784','#c88d73','#e5a784','#d8c4a2'][i%4],p2=['#c97f55','#a66d56','#c97f55','#b39a70'][i%4],kc='#2b343a',bk='#22282b';
  b.box(0,3.2,-4.2,w,7.8,8,c,.05);b.box(0,10.95,-.25,w,.45,.6,c);b.box(0,11.38,-.2,w,.1,.75,p2);
  b.box(-h,0,-.08,.52,11,.34,p);for(let y=.7;y<10.8;y+=.64)b.box(-h,y,.1,.52,.035,.03,p2);
  for(const y of [6.95,10.3]){b.box(0,y,-.12,w,.36,.24,p);b.box(0,y+.36,-.08,w,.08,.36,p2);b.box(-h,y-.04,.02,.6,.5,.36,p);b.g(gCyl(.03,4),-h,y+.2,.27,'#f1c7ac',.24,.16,.24,Math.PI/2,0,0)}
  b.box(0,3.16,.02,w,.2,.42,p);b.box(0,3.36,.08,w,.14,.6,p2);b.box(0,3.5,.14,w,.1,.76,p);
  for(const y of [4.55,8.0]){b.box(0,y-.12,-.17,3.5,1.6,.12,p);b.box(0,y+1.46,-.05,3.8,.13,.42,p);b.box(0,y+1.59,0,4.05,.13,.56,p2);b.box(0,y-.36,-.05,3.9,.16,.44,p);b.box(0,y-.2,-.05,3.7,.1,.34,p2);jdl(b,k,0,y,-.1,3,1.28,4,bk,kc)}
  if(i%2)acl(b,1.55,3.62,.3);
  if(kt)return;
  if(i%2===0){const a=i?'#8f9ba0':'#c07c2b',a2=i?'#6d797e':'#8a5218';b.box(0,0,-.55,w-.5,2.55,.1,a);for(let j=0;j<19;j++)b.box(-2.25+j*.25,0,-.48,.07,2.55,.07,a2);b.box(0,2.55,-.55,w-.5,.6,.08,'#262b2e');for(let j=0;j<12;j++)b.g(gBox,-2.1+j*.38,2.85,-.49,'#59605f',.03,.6,.03,0,0,j%2?.6:-.6)}
  else{b.box(0,0,-1,w-.3,3.1,.1,'#d9d2c2');jdl(b,k,0,.12,-.92,3.9,2.2,3,'#d6dadb','#51646b');b.g(gBox,0,2.66,.55,i===1?'#8b9195':'#d98fa6',w-.5,.06,2.3,.26);for(let j=0;j<10;j++)b.g(gBox,-2.2+j*.49,2.7,.55,i===1?'#6f767a':'#f1ece2',.09,.05,2.3,.26);if(i===1)plang(s,3,-1.75,3.0,1.75,1.7,.85,.35);else plang(s,8,0,3.5,.56,3.6,1.05)}
  b.box(0,-.02,2.1,w,.06,4.2,'#a5a298');for(let j=0;j<3;j++)pot_(b,-h+.5,1.1+j*.75,j+i)},
 /* deretan warna-warni gaya Eropa: jendela lengkung, atap segitiga, gerigi */
 gading(b,k,s,i,kt){const w=4.6,h=2.3,q=i%9,c=['#5b6789','#ecd092','#f2dfb0','#dd7fab','#dfa936','#7c2239','#f0f1ea','#9873cb','#eeaa8c'][q],tr=q===6?'#2f9a50':'#f7f3ea',sg=[0,3,6,7].includes(q),kc=q===6?'#4f8f72':'#7f9da8';
  b.box(0,3.3,-4.2,w-.03,9.1,8,c,.05);for(const e of [-1,1])b.box(e*(h-.1),3.5,-.14,.17,8.9,.14,tr);
  b.box(0,3.2,.02,w,.34,.6,'#f4efe4');b.box(0,6.4,-.08,w,.18,.34,tr);b.box(0,12.2,-.06,w,.24,.4,tr);
  if(sg){b.g(gTri(),0,12.4,-.55,c,w,2.15,.7);const l=Math.hypot(h,2.15),a=Math.atan2(2.15,h);for(const e of [-1,1])b.g(gBox,e*h/2,13.52,-.2,tr,l+.12,.2,.62,0,0,-e*a);b.sph(0,14.65,-.2,.16,tr,1,1,1,1,0,8);
   b.box(0,7.0,-.16,2.35,3.45,.12,tr);b.g(gSet(),0,10.44,-.16,tr,1.175,1.175,.12);k.box(0,7.12,-.09,2.05,3.32,.06,kc);k.g(gSet(),0,10.44,-.09,kc,1.02,1.02,.06);for(const x of [-.34,.34])b.box(x,7.12,-.04,.06,3.9,.04,tr);for(const y of [8.2,9.3,10.42])b.box(0,y,-.04,2.05,.07,.04,tr)}
  else{b.box(0,12.4,-.35,w,.7,.5,c);for(let j=0;j<8;j++)b.box(-h+.33+j*.565,12.5,-.06,.26,.52,.12,tr);b.box(0,13.05,-.2,w+.1,.2,.8,tr);
   b.box(0,9.4,-.16,1.75,1.55,.12,tr);b.g(gSet(),0,10.95,-.16,tr,.875,.8,.12);k.box(0,9.5,-.09,1.5,1.45,.06,kc);k.g(gSet(),0,10.95,-.09,kc,.75,.68,.06);b.box(0,9.5,-.04,.06,2.1,.04,tr);b.box(0,10.9,-.04,1.5,.06,.04,tr);b.box(0,9.22,-.02,2.05,.16,.36,tr);
   for(const x of [-.62,.62])jdl(b,k,x,6.95,-.14,.82,1.6,1,tr,kc,0,.11);b.box(0,8.66,0,2.5,.14,.5,tr)}
  for(const x of q%2?[-.95,0,.95]:[-.68,.68])jdl(b,k,x,4.15,-.14,q%2?.62:.95,1.55,1,tr,kc,.3,.1);if(q%3)acl(b,q%2?1.3:-1.35,5.95,.1);
  for(const e of [-1,1])b.box(e*(h-.22),0,.0,.44,3.2,.44,q===6?'#2f9a50':q===5?'#7c2239':'#e9e2d2',.1);b.box(0,2.62,-.1,w-.9,.6,.3,c);
  if(kt)return;b.box(0,0,-1.2,w,3.2,.12,'#e4ddcf');jdl(b,k,0,.14,-1.1,3.3,2.25,3,'#dfe3e2','#4e646c');b.box(0,0,-.5,w,.12,1.6,'#c9c4b8');plang(s,[6,11,12,7,1,23,16,18,9][q],0,2.66,.08,3.5,.52)}
};
const PTK_={};
function petak(g,i){const y=g+i;if(PTK_[y])return PTK_[y];const L0=LOD;LOD=.55;const b=new Bd,k=new Bd,s=new Lar;PETAK[g](b,k,s,i);LOD=L0;const m=s.mesh(MTOKO(),{rs:0});return PTK_[y]=[[b.geo(),MAT],[k.geo(),MKR()],...(m?[[m.geometry,MTOKO()]]:[])]}
/* A: [[x,z,rot,jenis]] */
function deret(g,gy,A){const n=RKG[gy].n;for(let j=0;j<n;j++){const a=A.filter(q=>q[3]%n===j);if(!a.length)continue;petak(gy,j).forEach(([ge,ma],w)=>{const m=new THREE.InstancedMesh(ge,ma,a.length);a.forEach(([x,z,r],i)=>{_m.makeRotationY(r);_m.setPosition(x,0,z);m.setMatrixAt(i,_m)});m.frustumCulled=false;m.castShadow=!w;m.receiveShadow=true;m.awet=1;g.add(m)})}}
const MTRP={};
const motorP=j=>MTRP[j]||(MTRP[j]=(()=>{const L0=LOD;LOD=.5;const b=new Bd;skuter(b,['#a4212a','#1f2326','#2f5fa8','#e2e4e2'][j]);LOD=L0;return b.geo()})());
function parkir(g,ge,ma,A,w){if(!A.length)return;const m=new THREE.InstancedMesh(ge,ma,A.length);A.forEach(([x,z,r,y=0],i)=>{_m.makeRotationY(r);_m.setPosition(x,y,z);m.setMatrixAt(i,_m);if(w)m.setColorAt(i,col(catAcak(w-1)))});m.frustumCulled=false;m.castShadow=true;m.awet=1;g.add(m)}
function jalanRuko(g,b,gl,T,L,gy){
 const w=RKG[gy].w,A=[],q0=R()*9|0,mo=[[],[],[],[]],mb_=[[],[],[],[],[]],ps=(x,r,z0=12,z1=-L-1)=>{let i=0;for(let z=z0;z>z1+w/2;z-=w)A.push([x,z-w/2,r,q0+i+++(r>0?0:4)])};let ar;
 if(gy==='pik'){
  g.add(plat('paving',0,8.6,L));ps(-6.6,Math.PI/2);ps(20,-Math.PI/2);b.box(4.4,-.1,-L/2+3,.22,.2,L+30,'#c3c0b6');
  for(let z=6;z>-L+7;z-=rnd(.72,.95))if(R()<.72)mo[R()*4|0].push([-4.35+rnd(-.12,.12),z,Math.PI/2+rnd(-.12,.12)]);for(let z=3;z>-L+4;z-=rnd(6.2,9))mb_[R()*5|0].push([5.7,z,0]);
  for(let z=-9;z>-L+10;z-=rnd(17,25)){b.cyl(-4.1,0,z,.36,.3,.72,'#1f5fae',12);b.cyl(-4.1,.62,z,.38,.38,.07,'#2a74c9',12);b.sph(-4.1,.78,z,.27,'#d8322b',1,.75,1,1,0,8)}
  for(let z=0;z>-L-10;z-=16)pohon(T,16.2,z,.95,1);ar=alas(g,L,-.12,{jalan:[[11.2,3.8,1,2]],lajur:[[9.4,-1],[13,1]],mobil:16})
 }else if(gy==='pluit'){
  g.add(plat('lrt',0,8.4,L));ps(-8.9,Math.PI/2);ps(18.8,-Math.PI/2);b.box(4.3,-.1,-L/2+3,.22,.2,L+30,'#b7b3a8');
  for(const[x,r]of[[-8.9,1],[18.8,-1]])for(let z=12;z>-L-1+w/2;z-=w){b.box(x+r*2.1,0,z,4.2,1.25,.16,'#edeae2',.3);if(z<8&&R()<.62)mb_[[2,2,0,1,4][R()*5|0]].push([x+r*2.35,z-w/2+rnd(-.2,.3),r*Math.PI/2,.03]);else if(R()<.6)for(let j=0;j<2;j++)mo[R()*4|0].push([x+r*1.6,z-w/2+j*.8,r*Math.PI/2])}
  kabel(b,3.75,L,-1);for(let z=-9;z>-L;z-=26)for(let j=0;j<4;j++){/* kabel nyebrang ke ruko */const x0=3.75,x1=-8.6,y0=6.6-j*.2,y1=5.6-j*.5,dz=(j-1.5)*3;for(let i=0;i<6;i++){const u=i/6,v=(i+1)/6,f=q=>[x0+(x1-x0)*q,y0+(y1-y0)*q-3*q*(1-q),z-13+dz*q],a=f(u),c=f(v),l=Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]);_v.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]).normalize();b.g(gBox,(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2,'#1c2124',l,.026,.026,0,-Math.asin(_v.z),Math.atan2(-_v.y,-_v.x))}}
  for(let z=-4;z>-L-10;z-=21)pohon(T,4.9,z,1,1);ar=alas(g,L,-.12,{jalan:[[9.3,3.6,1,2]],lajur:[[7.5,-1],[11.1,1]],mobil:14})
 }else{
  g.add(plat('paving',0,8.6,L));ps(-12.6,Math.PI/2);ps(24,-Math.PI/2);b.box(-8.4,-.06,-L/2+3,8.2,.08,L+30,'#a7a49a');b.box(4.4,-.1,-L/2+3,.22,.2,L+30,'#c3c0b6');
  for(let z=4;z>-L+8;z-=10.5){/* bak tanaman bergaris */b.box(-4.95,0,z,1.1,.62,4.4,'#a8574d');for(let j=0;j<6;j++)b.box(-4.39,.04,z-1.8+j*.72,.03,.5,.32,'#ead9c2');b.box(-4.95,.6,z,1.3,.12,4.6,'#efe4d2');b.box(-4.95,.7,z,.95,.06,4.1,'#4b4034');for(let j=0;j<7;j++)semak(-4.95+rnd(-.2,.2),.72,z-1.7+j*.56,rnd(.38,.52),4);pohon(T,-4.95,z,1.35,R()<.7?0:1)}
  for(let z=5;z>-L+4;z-=3)if(R()<.7)mb_[R()*5|0].push([-8.6,z,Math.PI/2]);
  for(let z=-3;z>-L-20;z-=24){b.cyl(4.7,0,z,.11,.07,7.6,'#8d9598',9);for(const e of [-1,1]){b.g(gBox,4.7+e*.85,7.85,z,'#8d9598',1.8,.07,.07,0,0,e*.28);b.box(4.7+e*1.85,8.08,z,.75,.09,.24,'#5c6569');gl.box(4.7+e*1.85,8.05,z,.6,.03,.18,'#fff8e0')}}
  for(const e of [-1,1]){b.box(e*4.7,0,-15,1,3.1,1,'#e6d5b2',.1);b.box(e*4.7,0,-15,1.06,1,1.06,'#8a3b41');b.box(e*4.7,3.1,-15,1.3,.2,1.3,'#f4ead4');b.sph(e*4.7,3.62,-15,.36,'#f4ead4',1,1,1,1,0,12)}
  b.box(-7.9,0,-15,5.4,1.7,.5,'#efe4d0',.1);b.box(-7.9,1.7,-15,5.7,.16,.7,'#f7efe0');const s=new Lar;plang(s,20,-7.9,.5,-14.72,4,.9);g.add(s.mesh(MTOKO(),{rs:0}));
  for(let z=2;z>-L-20;z-=12)pohon(T,17.4,z,1.25,0);ar=alas(g,L,-.12,{jalan:[[10.9,5.2,1.2,3]],lajur:[[7.4,-1],[10.9,1],[14.3,1]],mobil:18})}
 /* deret di ujung, kantornya di tengah */
 {const n=RKG[gy].n,k0=gy==='gading'?3:0;for(let j=-4;j<=4;j++)if(j)A.push([j*w,-L-1.2,0,(k0+j+n*4)%n])}if(gy==='pluit')for(let j=-3;j<=4;j++)b.box((j-.5)*w,0,-L+.9,.16,1.25,4.2,'#edeae2',.3);
 deret(g,gy,A);mo.forEach((a,j)=>parkir(g,motorP(j),MCAT(),a));mb_.forEach((a,j)=>parkir(g,MOB[JNS[j]].d,bahanMobil(JNS[j]),a,j+1));
 return ar}
/* ruko kantor: lantai bawah terbuka, isinya meja depan, jam dan mesin absen */
function ujungRuko(g,gy,L){
 const w=RKG[gy].w,Z=-L-1.2,G=new THREE.Group,b=new Bd,k=new Bd,s=new Lar,gl=new Bd,o={dw:2.6},rw=w-.5,ak={pik:'#c4472b',pluit:'#c07c2b',gading:'#2f7f8f'}[gy],zp=-1.45;G.position.z=Z;
 PETAK[gy](b,k,s,{pik:0,pluit:0,gading:3}[gy],1);
 for(const e of [-1,1]){const lb=(rw-2.7)/2;b.box(e*(1.35+lb/2),0,zp,lb,2.75,.14,gy==='pik'?'#5a6067':'#e9e2d3');if(gy==='pik'){b.box(e*(1.35+lb/2),.05,zp+.1,lb-.1,2.5,.06,ak);for(let j=0;j<5;j++)b.box(e*(1.35+lb/2),.2+j*.5,zp+.14,lb-.12,.035,.03,'#8b2d1a')}else if(gy==='pluit')for(let j=0;j<5;j++)b.box(e*(1.42+j*.22),0,zp+.12,.12,2.65,.12,j%2?'#c07c2b':'#8a5218');else jdl(b,k,e*(1.35+lb/2),.4,zp+.08,lb-.25,1.9,1,'#f7f3ea','#8da9b2')}
 b.box(0,2.55,zp,rw,.35,.16,'#d9d4c7');
 /* ruang dalam */
 gl.box(0,0,-8.5,rw,2.9,.1,'#e6dfcd');gl.box(0,0,-8.42,rw,.95,.06,gy==='gading'?'#2b7686':gy==='pik'?'#2c5f7a':'#a8652a');gl.box(0,.95,-8.4,rw,.05,.08,'#f7f4ea');for(const e of [-1,1])gl.box(e*rw/2,0,-5,.08,2.9,7,'#cfc8b6');gl.box(0,2.86,-5,rw,.06,7,'#dcd8cc');for(const z of [-3.4,-6.2])gl.box(0,2.83,z,1.6,.05,.4,'#ffffff');b.box(0,-.03,-4.9,rw,.05,7.1,'#c9c5ba');b.box(0,.0,-.55,2,.035,1.1,'#5b4a3c');
 plang(s,15,.55,1.75,-8.36,2,.5);gl.g(gCyl(1,24),-1.2,2.05,-8.4,'#10323c',.46,.06,.46,Math.PI/2);gl.g(gCyl(1,24),-1.2,2.05,-8.37,'#ffffff',.4,.06,.4,Math.PI/2);gl.box(-1.2,2.03,-8.32,.035,.32,.02,'#dc2f28');gl.g(gBox,-1.32,2.05,-8.32,'#10323c',.24,.045,.02,0,0,.05);
 b.rb(-.9,0,-7.3,2.3,1.05,.6,.06,ak);b.box(-.9,1.05,-7.3,2.5,.06,.75,'#efe9dc');b.box(-1.3,1.11,-7.35,.55,.38,.05,'#1b2226');b.box(rw/2-.45,0,-7.9,.42,1.05,.42,'#e8ecec');b.cyl(rw/2-.45,1.05,-7.9,.17,.17,.42,'#6fb4d8',12);pot_(b,-rw/2+.45,-7.7,2);pot_(b,rw/2-.45,-2.3,1);
 /* mesin absen */
 b.box(1.02,0,-2.35,.14,1.02,.14,'#2a3337');b.rb(1.02,.98,-2.33,.4,.5,.14,.05,'#23292c');gl.box(1.02,1.22,-2.25,.28,.17,.01,'#38d07a');gl.box(1.02,1.05,-2.25,.12,.12,.01,'#ff6a5e');
 const fc='#ffc526';for(const e of [-1,1])gl.box(e*1.36,0,zp+.12,.1,2.55,.08,fc);gl.box(0,2.5,zp+.12,2.8,.1,.08,fc);gl.box(0,.01,.55,2.4,.02,1.1,fc);
 const m=b.mesh();m.castShadow=m.receiveShadow=true;G.add(m,k.mesh(MKR()),gl.mesh(GLOW));const sm=s.mesh(MTOKO(),{rs:0});if(sm)G.add(sm);
 const p=papan('Mesin absen','x',3.1,.62);p.position.set(0,gy==='pik'?3.1:3.0,gy==='pik'?.42:.62);G.add(p);
 const dn_=[-1,1].map(e=>{const q=new Bd,f='#d6dbdc';q.box(0,0,0,1.26,.09,.06,f);q.box(0,2.36,0,1.26,.09,.06,f);for(const x of [-.6,.6])q.box(x,0,0,.07,2.45,.06,f);q.box(-e*.5,.95,.05,.04,.5,.05,'#8c9598');const a=q.mesh(),c=new Bd;c.box(0,.09,0,1.18,2.27,.03,'#a9c6cc');a.add(c.mesh(KACA));G.add(a);return[a,e]});
 o.buka=v=>dn_.forEach(([a,e])=>a.position.set(e*(.64+v*1.16),0,zp-.12));o.buka(1);o.kd=new THREE.Group;g.add(G);return o}
