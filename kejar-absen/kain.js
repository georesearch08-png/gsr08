"use strict";
/* ================= kain jemuran =================
   Kain digantung di tali, diayun angin, berkibar kalau dilewati, dan nyangkut kalau ditabrak.
   Gerak ayunnya dihitung seperti bandul teredam per helai; lengkungnya dibentuk di kartu grafis. */
const UKN=[[1.5,1.42],[.95,1.15],[.8,.8],[.8,.82],[.84,.86],[.62,.98],[.52,.98],[.78,1.12]];/* lebar, tinggi tiap petak t-jemur */
const WJK=[['#ffffff','#dfe9f2','#f6e2d8'],['#ffffff','#e8d8c8'],['#ffffff','#e2564b','#f2b632','#5aa271','#3d78b8','#2c3136','#d77fae'],['#ffffff','#ffd9a8','#ffd2dc'],['#ffffff'],['#f3c34a','#e98a9b','#7fc0d8','#ffffff'],['#ffffff','#b8b4ac'],['#ffffff','#ffc9d6','#ffe3a4']];
const uKn={value:0};
const KNV=`attribute vec4 iS;attribute vec4 iA;uniform float uT;varying float vLh;
void kainS(vec3 p,out vec3 o,out vec3 n){float s=-p.y,x=p.x*iS.x,an=iA.x*(.4+.6*s)+.075*sin(uT*1.9+iA.z+s*1.4)*s+.03*sin(uT*4.3+iA.z*2.+x*3.)*s,c=cos(an),q=sin(an),f=.026*s+.006,w=s*7.-uT*15.+x*4.;
o=vec3(x,-c*s*iS.y,-q*s*iS.y+f*sin(x*15.+iA.z*3.)+iA.y*s*.1*sin(w));float a=f*15.*cos(x*15.+iA.z*3.)+iA.y*s*.4*cos(w),b=iA.y*s*.7*cos(w)/iS.y;n=normalize(vec3(-a*c,-q+b,c));}
`;
function kibarin(m){const h=m.onBeforeCompile,dp=m.isMeshDepthMaterial;m.onBeforeCompile=s=>{s.uniforms.uT=uKn;s.vertexShader=KNV+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvUv=(vec2(mod(iS.z,4.),floor(iS.z/4.))+uv)*vec2(.25,.5);').replace('#include <beginnormal_vertex>','vec3 kO,kN;kainS(position,kO,kN);vec3 objectNormal=kN;').replace('#include <begin_vertex>',(dp?'vec3 kO,kN;kainS(position,kO,kN);':'')+'vec3 transformed=kO;vLh=iA.w;');
  s.fragmentShader='varying float vLh;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vLh<.99&&fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)>vLh)discard;');
  /* kain tipis: cahaya dari belakang tembus */
  if(!dp)s.fragmentShader=s.fragmentShader.replace('#include <lights_lambert_pars_fragment>',THREE.ShaderChunk.lights_lambert_pars_fragment.replace('float dotNL = saturate( dot( geometry.normal, directLight.direction ) );','float kL=dot(geometry.normal,directLight.direction);float dotNL=saturate(kL)+.62*saturate(-kL);'))};m.customProgramCacheKey=()=>'kain'+(dp?'d':'');return m}
const MKAIN=()=>KM.kain||(KM.kain=kibarin(new THREE.MeshLambertMaterial({map:tg('t-jemur',{jepit:1,an:4}),...timbul('n-jemur',1,{jepit:1}),alphaTest:.5,side:THREE.DoubleSide}))),MKAINB=()=>KM.kainb||(KM.kainb=kibarin(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tg('t-jemur',{jepit:1,an:4}),alphaTest:.5,side:THREE.DoubleSide})));
let GKN=null;const gKain=()=>{if(GKN)return GKN;const g=new THREE.PlaneGeometry(1,1,6,8);g.translate(0,-.5,0);return GKN=g};
/* A: daftar helai {x,y,z,r,j jenis,w,h,c warna}. hidup: helai bisa diayun satu-satu */
function kainM(A,hidup){const n=A.length,g=gKain().clone(),S_=new Float32Array(n*4),Q=new Float32Array(n*4),m=new THREE.InstancedMesh(g,MKAIN(),n);
 A.forEach((a,i)=>{S_.set([a.w,a.h,a.j,0],i*4);a.ph=R()*6;Q.set([0,0,a.ph,1],i*4);_m.compose(_p.set(a.x,a.y,a.z),_q.setFromEuler(_e.set(0,a.r||0,0)),_s.set(1,1,1));m.setMatrixAt(i,_m);m.setColorAt(i,col(a.c||'#ffffff'))});
 g.setAttribute('iS',new THREE.InstancedBufferAttribute(S_,4));g.setAttribute('iA',new THREE.InstancedBufferAttribute(Q,4));m.frustumCulled=false;m.castShadow=true;m.customDepthMaterial=MKAINB();m.userData.w=1;if(hidup){m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);g.attributes.iA.setUsage(THREE.DynamicDrawUsage)}return m}
/* pilih helai yang muat di sisa tali */
function pilihKain(l,rn=R){const a=UKN.map((u,i)=>i).filter(i=>UKN[i][0]<=l+.02);if(!a.length)return null;const j=a[rn()*a.length|0];return{j,w:UKN[j][0],h:UKN[j][1],c:WJK[j][rn()*WJK[j].length|0]}}
/* jemuran hiasan di atas gang, dikumpulkan waktu babak dirakit */
let KNL=null;
/* ---------------- deretan jemuran yang menghalangi jalan ---------------- */
TG.jemuran={c:'kaki',n:'Jemuran tetangga! Cari celahnya',len:31,s:'',
 bangun(t){const A=[],y=2.1,X=2.78;let g=rnd(-1.2,1.2);t.br=[];for(const j of t.j||[13,19.5,26]){const z=t.z-j,gw=1.62-run.lv*.3;g=cl(g+pick([-1,1])*rnd(1.1,1.9),-1.5,1.5);if(Math.abs(g)<.25)g=.5*pick([-1,1]);const B=[],b=new Bd;
   for(const s of[-1,1]){let e=s*g+gw/2;/* jarak dari tengah ke sisi s */while(X-.1-e>.5){const k=pilihKain(X-.05-e);if(!k)break;const a={...k,x:s*(e+k.w/2),y:y-.02,z,r:0,th:0,om:0,rp:0,lh:1,u:0};A.push(a);B.push(a);for(const q of[-.36,.36])b.box(a.x+q*k.w,y-.06,z,.035,.1,.035,sp(['#e2564b','#3d78b8','#f2b632','#5aa271']));e+=k.w+rnd(.03,.1)}}
   b.box(0,y,z,X*2,.02,.02,'#e9e6dc');for(const s of[-1,1]){b.cyl(s*X,0,z,.045,.04,2.3,'#7d8a8e',7);b.cyl(s*X,0,z,.16,.14,.12,'#a9a498',8)}const q=b.mesh();q.castShadow=true;dn.g.add(q);t.br.push({z,g,gw,B,lw:0,q})}
  t.A=A;t.m=kainM(A,1);dn.g.add(t.m);(dn.kain=dn.kain||[]).push(t)},
 up(t){return P.z<t.br[t.br.length-1].z-2.5}};
/* dipanggil tiap langkah: angin lewat, tabrakan, ayunan yang mereda */
function kainUp(dt){uKn.value=T;if(!dn?.kain||st!=='lari')return;for(const t of dn.kain){if(P.z>t.z+3||P.z<t.br[t.br.length-1].z-16)continue;let ub=0;
  for(const r of t.br){const d=P.z-r.z;r.q.visible=d>-1.3;if(d>5||d<-14)continue;
   if(!r.lw&&d<=.12){r.lw=1;let k=null,dk=9;for(const a of r.B){const q=Math.abs(P.x-a.x)-a.w/2;if(q<dk){dk=q;k=a}}
    if(dk<.08&&P.kebal<=0&&P.ngebut<=0)kenaJemur(t,k);else{const s=k&&k.x>P.x?1:-1;main_(IN.kain,AC?.currentTime,.34,rnd(.95,1.2),sisiB(s*.6));if(dk<.52)nyelip({x:P.x+s})}
    for(const a of r.B){const q=Math.max(0,Math.abs(P.x-a.x)-a.w/2);a.om+=(P.ngebut>0?9:5.5)*Math.exp(-q*1.5);a.rp=Math.max(a.rp,1.1*Math.exp(-q*.9))}}
   for(const a of r.B){if(a.u){a.u=Math.min(1,a.u+dt/.62);a.th=-.5-a.u*.9;a.rp=1.6}else{a.om+=(-10.2*Math.sin(a.th)/a.h-2.1*a.om)*dt;a.th=cl(a.th+a.om*dt,-1.5,1.5);a.rp*=Math.exp(-dt*1.25)}
    /* yang sudah di belakang pemain memudar supaya tidak menutupi kamera */a.lh=a.u?(a.u<1?1:0):cl(1-(-d-.55)/.7,0,1);if(a.lh<.16)a.lh=0}ub=1}
  if(ub){const q=t.m.geometry.attributes.iA,M=t.m.instanceMatrix;let g=0;t.A.forEach((a,i)=>{q.setXYZW(i,a.th,a.rp,a.ph,a.lh);if(a.u){/* terbang ke arah kamera */const u=a.u*a.u,k=1+.15*a.u;_m.compose(_p.set(lerp(a.x0,P.x*.8+a.sd*.16,halus(a.u*1.3)),lerp(a.y,3.3,halus(a.u*1.15)),lerp(a.z0,P.z+4.3,u)),_q.setFromEuler(_e.set(0,a.sd*a.u*.7,a.sd*a.u*.5)),_s.set(k,k,k));t.m.setMatrixAt(i,_m);g=1}});q.needsUpdate=true;if(g)M.needsUpdate=true}}}
function kenaJemur(t,a){a.u=.001;a.x0=a.x;a.z0=a.z;a.sd=a.x>=P.x?1:-1;t.gagal=1;run.nabrak++;run.kombo=0;P.stun=.5;P.v*=.34;P.kebal=.9;me.o.kaget(1.1);goyang=RM?0:.1;main_(IN.kain,AC?.currentTime,1,.72);hiss(.16,.3,520);try{navigator.vibrate?.(45)}catch{}let id=pick(a.j===7?['b_jemur2']:a.j===1?['b_jemur3','j_jemur2']:['b_jemur1','j_jemur1']);if(!UC[id]||!ngomong(id)&&S.snd&&SB)id=null;pop(id?UC[id][2]:pick(['Kena jemuran!','Baju siapa nih!','Gelap, woi!']),'#ff8a7d',2.1,id?20:25)}
