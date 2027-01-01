"use strict";
/* Stasiun, halte, gerbong dan kendaraan dirakit dari bentuk dasar, lalu digabung per adegan. */
const V3=THREE.Vector3,_m=new THREE.Matrix4(),_n=new THREE.Matrix3(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new V3(),_s=new V3(),_v=new V3();
const CC={},col=h=>CC[h]||(CC[h]=new THREE.Color(h).convertSRGBToLinear());
const GC={},non=g=>g.index?g.toNonIndexed():g;
const gBox=non(new THREE.BoxGeometry(1,1,1));
const gCyl=(k,s=12)=>GC['c'+k.toFixed(2)+s]||(GC['c'+k.toFixed(2)+s]=non(new THREE.CylinderGeometry(k,1,1,s)));
const gSph=(t=1,s=14)=>GC['s'+t+s]||(GC['s'+t+s]=non(new THREE.SphereGeometry(1,s,Math.max(5,Math.round(s*.7*t)),0,Math.PI*2,0,Math.PI*t)));
function gRound(w,h,d,r){const hl=LOD<.6?1:LOD<1?2:4,k=['r',w,h,d,r,hl].join();if(GC[k])return GC[k];const s=new THREE.Shape(),x=w/2-r,y=h/2-r;s.absarc(x,y,r,0,Math.PI/2);s.absarc(-x,y,r,Math.PI/2,Math.PI);s.absarc(-x,-y,r,Math.PI,Math.PI*1.5);s.absarc(x,-y,r,Math.PI*1.5,Math.PI*2);const b=Math.min(r*.6,d*.25),g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:hl>2?2:1,curveSegments:hl});g.translate(0,0,-(d-b*2)/2);return GC[k]=non(g)}
/* LOD: kehalusan bola dan tabung, diturunkan buat kerumunan */
let LOD=1;
class Bd{
 constructor(){this.p=[];this.n=[];this.c=[]}
 g(geo,x,y,z,hex,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,sh=0){
  _m.compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz));_n.getNormalMatrix(_m);
  const a=geo.attributes.position,b=geo.attributes.normal,c=col(hex);
  for(let i=0;i<a.count;i++){const f=sh?1-sh*(.5-a.getY(i)):1;_v.fromBufferAttribute(a,i).applyMatrix4(_m);this.p.push(_v.x,_v.y,_v.z);_v.fromBufferAttribute(b,i).applyMatrix3(_n).normalize();this.n.push(_v.x,_v.y,_v.z);this.c.push(c.r*f,c.g*f,c.b*f)}
  return this}
 /* y = alas */
 box(x,y,z,w,h,d,c,sh=0,ry=0){return this.g(gBox,x,y+h/2,z,c,w,h,d,0,ry,0,sh)}
 cyl(x,y,z,r1,r2,h,c,s=12,sh=0){s=Math.max(5,Math.round(s*LOD));return this.g(gCyl(r2/r1,s),x,y+h/2,z,c,r1,h,r1,0,0,0,sh)}
 sph(x,y,z,r,c,sx=1,sy=1,sz=1,t=1,rx=0,s=14){s=Math.max(5,Math.round(s*LOD));return this.g(gSph(t,s),x,y,z,c,r*sx,r*sy,r*sz,rx)}
 rb(x,y,z,w,h,d,r,c,rx=0,ry=0,rz=0){return this.g(gRound(w,h,d,r),x,y+h/2,z,c,1,1,1,rx,ry,rz)}
 geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));return g}
 mesh(m){const o=new THREE.Mesh(this.geo(),m||MAT);o.matrixAutoUpdate=true;return o}
}
const MAT=new THREE.MeshLambertMaterial({vertexColors:true}),GLOW=new THREE.MeshBasicMaterial({vertexColors:true}),KACA=new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.22,roughness:.05,metalness:.5,depthWrite:false});
function kv(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
let sd=7;const sr=()=>(sd=(sd*16807)%2147483647)/2147483647,sx=(a,b)=>a+sr()*(b-a),sp=a=>a[sr()*a.length|0];
/* ---------------- kendaraan: siluet yang ditarik, bukan kotak ---------------- */
const MCAT=()=>KM.cat||(KM.cat=senterin(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.12}))),MGLAS=()=>KM.glas||(KM.glas=new THREE.MeshStandardMaterial({color:col('#7f979f'),transparent:true,opacity:.36,roughness:.04,metalness:.6,depthWrite:false}));
/* titik [z,y]; lebar w; atas menyempit mulai y0 sebesar k */
function prisma(b,P,w,hex,bv=.05,y0=9,k=0,x=0){const s=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],p[1]))),d=w-bv*2,g=non(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:bv>0,bevelThickness:bv,bevelSize:bv,bevelOffset:-bv,bevelSegments:LOD<.6?1:2,curveSegments:1}));g.translate(0,0,-d/2);g.rotateY(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>y0)p.setX(i,p.getX(i)*(1-(y-y0)*k))}g.computeVertexNormals();b.g(g,x,0,0,hex);g.dispose();return b}
const roda=(b,x,z,r=.31,w=.2)=>{const s=Math.sign(x),q=LOD<.6;b.g(gCyl(1,q?9:16),x,r,z,'#16181a',r,w,r,0,0,Math.PI/2);b.g(gCyl(1,q?7:14),x+s*w*.42,r,z,'#a9b0b3',r*.62,w*.22,r*.62,0,0,Math.PI/2);if(!q)b.g(gCyl(1,8),x+s*w*.52,r,z,'#5d6467',r*.2,w*.1,r*.2,0,0,Math.PI/2)};
/* skuter matik */
function skuter(b,c){const q_=LOD<.6;for(const z of [-.62,.6]){b.g(q_?GC.bnj||(GC.bnj=non(new THREE.TorusGeometry(.215,.062,5,10))):GC.ban||(GC.ban=non(new THREE.TorusGeometry(.215,.062,8,18))),0,.275,z,'#15181a',1,1,1,0,Math.PI/2);b.g(gCyl(1,12),0,.275,z,'#8d9497',.165,.035,.165,0,0,Math.PI/2);b.g(gCyl(1,10),0,.275,z,'#3c4245',.07,.1,.07,0,0,Math.PI/2)}
 prisma(b,[[-.92,.44],[-.78,.56],[-.5,.6],[-.36,.52],[-.5,.5],[-.8,.44]],.15,c,.03);for(const s of [-1,1])b.g(gCyl(1,8),s*.075,.55,-.57,'#9aa1a3',.022,.62,.022,-.2);
 prisma(b,[[-.62,.56],[-.6,.92],[-.5,1.03],[-.38,1.02],[-.34,.7],[-.24,.36],[-.38,.32],[-.5,.42]],.36,c,.05);prisma(b,[[-.6,.62],[-.57,.88],[-.5,.96],[-.54,.7]],.24,'#1d2224',.03);prisma(b,[[-.36,.3],[-.34,.37],[.1,.37],[.1,.28]],.28,'#2a2f31',.02);
 prisma(b,[[-.02,.34],[-.04,.6],[.06,.72],[.7,.8],[.96,.74],[.84,.6],[.5,.4],[.2,.32]],.27,c,.05);prisma(b,[[-.06,.7],[-.02,.77],[.32,.79],[.46,.85],[.84,.87],[.9,.81],[.5,.76],[.1,.68]],.29,'#17191b',.045);
 b.g(gCyl(1,8),0,1.0,-.42,'#202527',.02,.62,.02,0,0,Math.PI/2);for(const s of [-1,1]){b.g(gCyl(1,8),s*.3,1.0,-.41,'#0f1112',.03,.13,.03,0,0,Math.PI/2);b.g(gCyl(1,6),s*.2,1.1,-.42,'#1c2022',.01,.2,.01,0,0,s*-.35);b.sph(s*.25,1.21,-.42,.062,'#23292c',1,.75,.3,1,0,10)}
 b.rb(0,.95,-.5,.26,.15,.14,.06,c);b.sph(0,.9,-.6,.075,'#f3f3e6',1.3,.8,.6,1,0,10);b.rb(0,.68,.93,.18,.08,.07,.03,'#c01d1d');b.box(0,.5,.98,.24,.14,.015,'#f3f3ee');b.box(0,.54,.99,.18,.06,.005,'#24292b');b.g(gCyl(.8,10),.17,.36,.62,'#4b5255',.055,.46,.055,Math.PI/2-.12);b.box(.06,.2,.35,.16,.16,.5,'#33393b');b.box(0,.9,.86,.2,.03,.16,'#33393b')}
/* pengendara kartun di atas skuter mungil: [bentuk, bahan][] */
const OJ={};
function bagianOjol(j,jauh){const kj=j+(jauh?'j':''),L0=LOD;if(OJ[kj])return OJ[kj];LOD=jauh?.5:.9;const b=new Bd;skuter(b,j?['#c2372f','#2f6fb0'][j%2]:'#3a4247');const s=b.geo();s.scale(1.0,.86,.86);LOD=L0;const k=j?'ojol2':'ojol';return OJ[kj]=[[beku(k,'motor',0,jauh?'xl':'mid',0,.47,.09),omat(k)],[s,MCAT()]]}
/* ---------------- benda ---------------- */
const BENDA={};
function benda(k){if(BENDA[k])return BENDA[k];const b=new Bd,L0=LOD;LOD=.75;
 if(k==='kopi'){b.cyl(0,0,0,.17,.23,.52,'#a5673c',16);b.cyl(0,.1,0,.2,.222,.22,'#fff6e6',16);b.cyl(0,.52,0,.25,.25,.05,'#ffffff',16);b.sph(0,.57,0,.23,'#ffffff',1,.45,1,.5,0,14);b.g(gCyl(1,8),.05,.78,0,'#dc2f28',.025,.4,.025,0,0,-.16)}
 else if(k==='kucing'){b.sph(0,.2,.02,.2,'#f29a3a',.85,.8,1.35,1,0,12);b.sph(0,.4,-.25,.17,'#f29a3a',1,.92,.95,1,0,12);for(const s of [-1,1]){b.g(gCyl(.05,4),s*.1,.57,-.24,'#f29a3a',.06,.13,.05);b.sph(s*.06,.42,-.405,.022,'#24130e',1,1.3,.6,1,0,6);b.cyl(s*.09,0,-.15,.045,.05,.16,'#ffe6c4',7);b.cyl(s*.09,0,.2,.045,.05,.16,'#f29a3a',7)}b.sph(0,.36,-.39,.07,'#ffe6c4',1.1,.75,.7,1,0,8);b.sph(0,.375,-.44,.02,'#c0504a',1,1,1,1,0,6);for(let i=0;i<3;i++)b.sph(0,.29,-.02+i*.13,.17,'#cf7418',.82,.6,.16,1,0,10);b.g(gCyl(.8,7),0,.46,.36,'#f29a3a',.04,.42,.04,-.35)}
 else if(k==='basah'){for(const s of [-1,1])b.g(gBox,0,.42,s*.13,'#ffc526',.46,.86,.03,s*.3);b.g(gBox,0,.46,-.155,'#10323c',.2,.24,.02,-.3);b.box(0,.7,-.09,.32,.06,.03,'#dc2f28')}
 else if(k==='koper'){b.rb(0,.08,0,.5,.72,.3,.08,'#c2452f');for(let i=0;i<4;i++)b.box(-.15+i*.1,.16,-.158,.03,.56,.01,'#9c3322');b.box(-.13,.8,0,.03,.32,.03,'#8d9ea2');b.box(.13,.8,0,.03,.32,.03,'#8d9ea2');b.box(0,1.1,0,.3,.05,.05,'#17242b');for(const s of [-1,1])b.sph(s*.18,.05,0,.05,'#17242b',1,1,1,1,0,6)}
 else if(k==='cone'){b.box(0,0,0,.5,.05,.5,'#c94a12');b.cyl(0,.05,0,.19,.03,.68,'#f26a1b',14);b.cyl(0,.27,0,.142,.105,.16,'#ffffff',14)}
 else if(k==='pot'){b.cyl(0,0,0,.3,.38,.46,'#d9d2c4',14,.2);b.cyl(0,.44,0,.34,.34,.04,'#5b4636',12);for(let i=0;i<7;i++){const a=i*.9;b.sph(Math.cos(a)*.17,.72+(i%3)*.15,Math.sin(a)*.17,.22,i%2?'#3f9a57':'#57b06a',1,1,1,1,0,8)}}
 else if(k==='gerobak'){b.rb(0,.42,0,1.15,.62,.72,.06,'#2f8f86');b.box(0,.98,0,1.2,.06,.78,'#e8efe9');for(const a of [-1,1])for(const c of [-1,1])b.box(a*.53,1.02,c*.33,.05,.86,.05,'#7a5236');b.box(0,1.04,0,.95,.42,.5,'#cfe8ee');for(let i=0;i<6;i++)b.box(-.55+i*.22,1.86,0,.22,.07,.92,i%2?'#ffffff':'#dc2f28');for(let i=0;i<6;i++)b.box(-.55+i*.22,1.68,.46,.22,.2,.02,i%2?'#ffffff':'#dc2f28');for(const s of [-1,1])b.g(gCyl(1,14),s*.62,.28,0,'#1b2529',.28,.07,.28,0,0,Math.PI/2);b.box(0,.6,.365,.8,.26,.02,'#fff8e8');for(let i=0;i<4;i++)b.sph(-.27+i*.18,.73,.38,.06,'#b98a63',1,1,.4,1,0,8)}
 else if(k==='blok'){prisma(b,[[-1.3,0],[-1.3,.86],[1.3,.86],[1.3,0]],.5,'#e9e6dd',.05,.2,.55);for(let i=0;i<3;i++)for(const s of [-1,1])b.g(gBox,s*.205,.55,-.85+i*.85,'#d8571d',.02,.26,.5,0,0,s*.12)}
 else if(k==='rambu'){for(const s of [-1,1])b.box(s*.5,0,0,.06,1.5,.06,'#8d9497');b.box(0,.85,.03,1.3,.72,.04,'#f0a020');b.box(0,.9,.055,1.18,.6,.01,'#1b2023');for(let i=0;i<3;i++)b.g(gBox,-.36+i*.36,1.2,.066,'#f0a020',.1,.42,.01,0,0,-.7);b.sph(-.45,1.62,0,.08,'#ff8a1f',1,1,1,1,0,8);b.sph(.45,1.62,0,.08,'#ff8a1f',1,1,1,1,0,8)}
 else if(k==='ayam'){const c='#b5643a';b.sph(0,.24,.02,.15,c,.85,.9,1.3,1,0,12);b.sph(0,.42,-.15,.075,'#c98a55',1,1.15,1,1,0,10);b.g(gCyl(.6,8),0,.33,-.11,'#c98a55',.07,.18,.07,.4);b.g(gCyl(.05,6),0,.415,-.245,'#e6b23a',.025,.07,.025,-1.57);b.box(0,.48,-.15,.02,.06,.09,'#c4261d');b.box(0,.33,-.2,.02,.05,.03,'#c4261d');for(const s of [-1,1]){b.sph(s*.115,.26,.05,.1,'#8a4527',.35,.7,1.25,1,0,8);b.cyl(s*.05,0,.02,.012,.012,.14,'#d9a02e',5);b.sph(s*.05,.435,-.195,.014,'#14100c',1,1,1,1,0,6)}for(let i=0;i<4;i++)b.g(gBox,(i-1.5)*.03,.4,.24,['#1f3a35','#2a2522','#1f3a35','#3a2a20'][i],.02,.26,.09,-.5-i*.06)}
 else if(k==='motor')skuter(b,'#8e2f3f');
 else if(k==='bebek'){b.sph(0,.2,.03,.135,'#f7f5ec',.9,.85,1.45,1,0,12);b.g(gCyl(.75,8),0,.34,-.13,'#f7f5ec',.05,.2,.05,.2);b.sph(0,.46,-.16,.07,'#f7f5ec',1,1,1.1,1,0,10);b.rb(0,.425,-.26,.07,.03,.1,.012,'#f2992e');b.g(gBox,0,.29,.23,'#eceadf',.1,.05,.12,.7);for(const s of[-1,1]){b.sph(s*.11,.22,.05,.09,'#e6e3d6',.35,.7,1.35,1,0,8);b.cyl(s*.05,0,.02,.012,.012,.1,'#f2992e',5);b.box(s*.05,0,-.02,.06,.015,.09,'#f2992e');b.sph(s*.05,.475,-.2,.012,'#14100c',1,1,1,1,0,6)}}
 else if(k==='kambing'){const c='#efe9dc',c2='#6b4a33',h_='#2b2521';b.sph(0,.52,.04,.23,c,.92,.95,1.55,1,0,14);b.sph(0,.53,.2,.22,c2,.94,.93,1.05,1,0,12);b.g(gCyl(.72,8),0,.72,-.32,c,.1,.34,.1,.55);b.sph(0,.9,-.45,.115,c2,.85,1,1.25,1,0,12);b.sph(0,.85,-.575,.066,c,.95,.85,1.1,1,0,8);b.box(0,.74,-.545,.05,.11,.05,c2);for(const s of[-1,1]){b.g(gBox,s*.13,.93,-.4,c2,.13,.03,.07,0,0,s*-.5);b.g(gCyl(.25,6),s*.05,1.05,-.4,h_,.024,.17,.024,-.5,0,s*-.15);b.sph(s*.085,.925,-.525,.018,'#14100c',1,1.2,.6,1,0,6);for(const z of[-.18,.28]){b.cyl(s*.12,0,z,.036,.045,.36,z>0?c2:c,7);b.cyl(s*.12,0,z,.042,.042,.06,h_,7)}}b.g(gBox,0,.66,.42,c,.05,.13,.05,-.6)}
 else if(k==='kardus'){b.box(0,0,0,.52,.42,.44,'#b98a55',.12);b.box(0,.418,0,.1,.006,.445,'#dcc08f');b.box(0,.1,.222,.1,.32,.004,'#dcc08f');b.box(.13,.06,.223,.16,.1,.003,'#8a6238');b.box(0,.424,.0,.004,.004,.44,'#8a6238')}
 else if(k==='karung'){b.sph(0,.2,0,.25,'#d8d0ba',1.12,.82,.95,1,0,12);b.sph(.03,.1,.02,.27,'#cfc6ae',1.08,.4,.95,1,0,12);b.g(gCyl(.7,8),-.02,.43,0,'#c9bfa6',.06,.1,.06);b.g(gCyl(1,8),-.02,.4,0,'#8f3b30',.065,.025,.065);b.box(0,.14,.235,.24,.12,.012,'#3f7a55')}
 else if(BHJ[k])BHJ[k](b);
 else if(k.startsWith('koperT')){const[w1,w2]={koperT:['#2f6fa8','#245684'],koperT2:['#b8443a','#8f2f28'],koperT3:['#3f7f5c','#2d6146'],koperT4:['#d39a2c','#a87718']}[k];b.rb(0,.06,0,.76,.27,.5,.08,w1);for(let i=0;i<4;i++)b.box(-.24+i*.16,.325,0,.03,.012,.42,w2);b.box(0,.12,.254,.5,.1,.01,w2);for(const s of[-1,1])b.g(gCyl(1,8),.36,.07,s*.18,'#17242b',.06,.05,.06,Math.PI/2);b.box(-.44,.17,0,.12,.03,.03,'#9aa6aa');b.box(-.5,.17,0,.03,.04,.26,'#17242b')}
 LOD=L0;return BENDA[k]=b.geo();
}
const BRAD={bebek:.17,kambing:.36,kardus:.3,karung:.27,koperT:.34,koperT2:.34,koperT3:.34,koperT4:.34,ayam:.2,blok:.4,rambu:.5,basah:.3,koper:.34,cone:.3,pot:.4,gerobak:.62,motor:.4};
/* ---------------- lantai ---------------- */
const LT={};
const lantai=k=>k==='paving'?tPaving():tg('t-'+k);
/* potongan lantai di antara lubang: [dekat, jauh] */
const ruasL=(z0,z1,lb=run?.lb)=>{const o=[];let a=z0;for(const[p,q]of(lb||[]).slice().sort((m,n)=>n[0]-m[0])){if(p>=z0||q<=z1)continue;o.push([a,p]);a=q}o.push([a,z1]);return o};
/* dinding dan garis bahaya di bibir lubang; d dalamnya */
function bibir(b,gl,w,d,c){for(const[p,q]of run.lb||[]){for(const[z,e]of[[p,1],[q,-1]]){b.box(0,-d,z+e*.05,w,d-.004,.1,c);const n=Math.round(w/.4);for(let i=0;i<n;i++)b.box(-w/2+(i+.5)*w/n,.0,z+e*.14,w/n,.014,.26,i%2?'#1d2427':'#ffc526')}}}
function plat(k,x,w,L,y=0,s=2.4,bl=0){const g=new THREE.PlaneGeometry(w,L+34);g.rotateX(-Math.PI/2);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/s,u.getY(i)*(L+34)/s);if(bl&&run.lb?.length){const P_=[],N_=[],U_=[],I=[],m0=-L/2+3;for(const[a,c]of ruasL(20,-L-14)){const n=P_.length/3;for(const[px,z]of[[-w/2,a],[w/2,a],[w/2,c],[-w/2,c]]){P_.push(px,0,z-m0);N_.push(0,1,0);U_.push(px/s,(20-z)/s)}I.push(n,n+1,n+2,n,n+2,n+3)}g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N_,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U_,2));g.setIndex(I)}const kl=k==='mrt'||k==='ubin'||k==='batu',m=new THREE.Mesh(g,new THREE.MeshPhongMaterial({map:lantai(k),color:col(k==='tanah'?'#d9e1e8':'#ffffff'),shininess:kl?60:12,...(k==='tanah'||k==='paving'?timbul('n-'+k,.9):{}),specular:new THREE.Color(kl?.2:.06,kl?.2:.06,kl?.2:.06),envMap:kl?cube():null,combine:THREE.MixOperation,reflectivity:kl?.07:0}));if(!kl)senterin(m.material);if(k==='tanah'||k==='paving'||k==='batu')basahin(m.material);m.position.set(x,y,-L/2+3);m.receiveShadow=true;return m}
/* ---------------- kota karangan, dipakai kalau data aslinya belum ada ---------------- */
function kota(g,L,o={}){const G=new Gedung,y=o.y??-1,x0=o.x||16,T=[];for(const s of [-1,1])for(let q=0;q<3;q++)for(let z=24;z>-L-240;z-=sx(13,24)){const w=sx(10,18),h=Math.max(4,(q?sx(16,90):sx(7,34))*(o.h||1)),x=s*(x0+q*30+w/2+sx(0,8));G.kotak(x,y,z,w,h,sx(10,18),h<11?0:h<18?1:2);if(q<2&&sr()<.7)T.push([x-s*(w/2+3),z+sx(-4,4),sx(.8,1.3),sr()*2.2|0])}
 for(let i=0;i<9;i++)G.kotak(-90+i*22+sx(-3,3),y,-L-sx(90,260),sx(14,24),Math.max(8,sx(30,150)*(o.h||1)*(o.h||1)),16,o.h<.6?1:2);
 pohonan(g,T,y);G.pasang(g);if(o.monas)tugu(g,'monas',o.monas*7,-L-420,y)}
const pohon=(T,x,z,s=1,j)=>T.push([x,z,s*.62,j??(sr()*2|0)]);
/* ---------------- papan nama ---------------- */
function papan(txt,k,w=5.6,h=1){const c=MODE[k]?.c||'#10323c',t=kv(1024,Math.round(1024*h/w),(x,W,H)=>{x.fillStyle='#10323c';x.beginPath();x.roundRect(0,0,W,H,26);x.fill();let X=40;if(MODE[k]){x.font='800 '+H*.44+'px "Plus Jakarta Sans",sans-serif';const q=x.measureText(MODE[k].n).width+54;x.fillStyle=c;x.beginPath();x.roundRect(X,H*.2,q,H*.6,18);x.fill();x.lineWidth=6;x.strokeStyle='#fff';x.stroke();x.fillStyle='#fff';x.textBaseline='middle';x.fillText(MODE[k].n,X+27,H*.52);X+=q+34}x.fillStyle='#fff';x.textBaseline='middle';let f=H*.5;x.font='400 '+f+'px "Bowlby One",sans-serif';const m=x.measureText(txt).width;if(m>W-X-30){f*=(W-X-30)/m;x.font='400 '+f+'px "Bowlby One",sans-serif'}x.fillText(txt,X,H*.54)});const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}));o.userData.papan=1;return o}
/* ---------------- ujung lintasan: pintu yang dikejar ---------------- */
/* bus gandeng satu badan yang berhenti melintang di ujung halte: roda, kaca keliling, pintu tengah,
   di belakang pintu kaca otomatis halte. Jalannya satu meter lebih rendah dari lantai halte. */
function ujungTJ(g,tuju,L){
 const z=-L-1.5,b=new Bd,c=new Bd,gl=new Bd,kc=new Bd,k2=new Bd,tt=new Bd,h=new Bd,kd=new THREE.Group,o={dw:2.5},dw=2.5,dh=2.2,y0=.02,D=2.4,zf=z+D/2,jl=-1.12,P=6.1,pt='#f4f6f6',bi='#14609c',or='#e4701e',kg='#18232a',no={'M.H. Thamrin':'1','Patra Kuningan':'6',Pluit:'9',PIK:'1A'}[tuju]||'';
 /* badan: dua potong ujungnya membulat, disambung atap dan ambang pintu */
 for(const e of [-1,1]){const w=P-1.2;b.g(gRound(w,3.2,D,.34),e*(1.2+w/2),.9,z,pt);b.box(e*1.42,-.7,z,.5,3.2,D,pt);
  b.box(e*(1.7+(P-2.1)/2),-.62,zf+.005,P-2.1,.56,.03,bi);b.box(e*(1.7+(P-2)/2),-.02,zf+.008,P-2,.13,.03,or);b.box(e*(1.7+(P-2)/2),.14,zf+.008,P-2,.05,.03,'#ffffff')}
 b.box(0,y0+dh,z,3.4,2.5-y0-dh,D,pt);b.box(0,-.7,z,3.4,.72,D,'#3a4347');b.rb(-.2,2.42,z,P*1.55,.14,D-.3,.06,'#e6e9e9');b.rb(-3.4,2.5,z,2.7,.3,1.7,.1,'#dfe3e3');b.rb(3.1,2.5,z,2.2,.28,1.7,.1,'#dfe3e3');for(let i=0;i<7;i++)b.box(-4.3+i*.3,2.8,z,.1,.02,1.4,'#9aa3a5');
 /* kaca samping dan sekatnya */
 b.rb(-3.75,.72,zf-.01,4.1,1.12,.06,.1,kg);for(const x of [-5.1,-4.05,-2.95])b.box(x,.74,zf+.03,.05,1.08,.02,'#0c1215');b.rb(3.1,.72,zf-.01,2.8,1.12,.06,.1,kg);for(const x of [2.55,3.6])b.box(x,.74,zf+.03,.05,1.08,.02,'#0c1215');b.rb(5.2,.42,zf-.01,1.05,1.42,.06,.1,kg);b.rb(5.2,-.6,zf+.0,.95,.95,.05,.05,'#e9eded');b.box(5.2,-.6,zf+.03,.03,2.4,.02,'#5c676b');
 for(const x of [-4.35,-3.35]){gl.box(x,.9,zf+.025,.5,.6,.01,'#3f6674')}
 /* roda */
 for(const x of [-3.9,4.05]){b.g(gCyl(1,20),x,-.62,zf-.02,'#0f1315',.6,.08,.6,Math.PI/2);b.g(gCyl(1,18),x,jl+.48,zf-.06,'#17191b',.48,.26,.48,Math.PI/2);b.g(gCyl(1,14),x,jl+.48,zf+.075,'#b8bec0',.28,.03,.28,Math.PI/2);b.g(gCyl(1,8),x,jl+.48,zf+.1,'#5d6467',.1,.03,.1,Math.PI/2)}
 /* muka di kanan: kaca besar, lampu, spion, papan nyala; buritan di kiri: kisi mesin, lampu merah */
 b.g(gRound(D-.24,1.5,.08,.16),P+.01,1.12,z,kg,1,1,1,0,Math.PI/2);b.box(P+.03,1.95,z,.05,.3,1.7,'#120e08');gl.box(P+.06,2.0,z,.02,.18,1.4,'#ffae33');for(const e of [-1,1]){b.rb(P+.0,-.32,z+e*.86,.1,.24,.42,.04,'#f6f4e4');b.rb(P+.34,.9,z+e*1.3,.16,.55,.22,.05,'#1b2023');b.box(P+.2,1.42,z+e*1.25,.35,.05,.05,'#1b2023')}b.box(P+.02,-.62,z,.06,.26,D-.3,'#2b3134');
 b.rb(-P+.02,-.5,z,.1,.9,D-.5,.05,'#39424a');for(let i=0;i<5;i++)b.box(-P-.03,-.36+i*.15,z,.02,.05,1.5,'#c3c9ca');for(const e of [-1,1])b.box(-P-.02,.6,z+e*.95,.05,.5,.2,'#d3201f');
 /* di dalam bus */
 gl.box(0,y0,z-1.05,dw+.2,dh,.06,'#fff1cc');gl.box(0,y0+dh-.05,z,dw,.05,2.1,'#fffbe8');for(const x of [-.75,.75]){b.rb(x,y0+.32,z-.72,.95,.14,.5,.06,'#2f5fa0');b.rb(x,y0+.44,z-.95,.95,.6,.12,.05,'#2f5fa0')}gl.box(0,y0+1.2,z-1.0,dw,.68,.04,'#a9d6e2');for(const x of [-1,1])b.g(gCyl(1,8),x*.98,y0+1.05,z+.2,'#e8b52a',.03,2.1,.03);
 const s=papanLED((no?no+'  ':'')+tuju,2.5,.3);s.position.set(3.1,2.1,zf+.03);kd.add(s);
 /* halte: tiang, kaca, lis biru, bingkai pintu menyala */
 const zh=-L+.02;for(const x of [-3.24,-1.42,1.42,3.24])h.box(x,0,zh,.16,2.78,.18,'#dfe4e4');for(const e of [-1,1]){kc.box(e*2.33,.1,zh,1.66,2.3,.04,'#b9d8de');h.box(e*2.33,1.02,zh,1.66,.07,.08,'#c3cacc');h.box(e*2.33,0,zh,1.66,.12,.14,'#8f9a9d')}h.box(0,2.42,zh,6.7,.44,.26,bi);h.box(0,2.36,zh+.02,6.7,.07,.26,or);h.box(0,2.86,zh,6.9,.12,.6,'#e6e8e6');h.box(0,-1.1,-L-.12,7,1.08,.2,'#a9a79d');
 const fc='#ffc526',G2=new Bd;G2.box(-1.29,0,zh+.1,.13,2.36,.08,fc);G2.box(1.29,0,zh+.1,.13,2.36,.08,fc);G2.box(0,2.3,zh+.1,2.6,.13,.08,fc);tt.box(0,.012,-L+.72,dw,.02,1.1,fc);
 /* jalan melintang: busway merah, pembatas, lajur mobil */
 const q=new Bd;q.box(0,jl-.03,z-.1,150,.03,4.4,'#8f5d53');for(const e of [-1,1])q.box(0,jl,z-.1+e*2.05,150,.012,.13,'#eceae2');q.box(0,jl,z-2.75,150,.3,.34,'#c9c6bc');q.box(0,jl-.03,z-8,150,.03,10,'#6b6f72');for(let x=-60;x<60;x+=6)q.box(x,jl,z-7.6,2.6,.012,.13,'#eceae2');q.box(0,jl-.02,z-14.6,150,.16,3.2,'#aaa59a');{const m=q.mesh();m.receiveShadow=true;g.add(m)}
 const ar=new Arus(g,[[[-75,z-5.4],[75,z-5.4]],[[-75,z-10],[75,z-10]]],14,jl);o.tik=dt=>ar.tik(dt);
 const p=papan('ke '+tuju,'tj',5.4,.96);p.position.set(0,3.5,zh+.2);g.add(p);o.pl=p;
 const m=b.mesh(MCAT());m.castShadow=true;kd.add(m,gl.mesh(GLOW));const hm=h.mesh();hm.castShadow=true;g.add(kd,hm,kc.mesh(KACA),G2.mesh(GLOW),tt.mesh(GLOW));
 /* daun pintu bus (ikut jalan) dan pintu kaca halte (tetap di halte) */
 const dl=[];for(const e of [-1,1]){const a=new Bd;a.box(0,0,0,dw/2,dh,.06,'#d5dcde');a.rb(0,.5,.02,dw/2-.24,1.5,.07,.08,kg);const m1=a.mesh();m1.position.set(0,y0,zf-.02);kd.add(m1);const f=new Bd;for(const x of [-.56,.56])f.box(x,0,0,.07,2.3,.06,'#cfd6d8');f.box(0,2.23,0,1.18,.07,.06,'#cfd6d8');f.box(0,0,0,1.18,.09,.06,'#cfd6d8');const m2=f.mesh(),kk=new Bd;kk.box(0,.09,0,1.1,2.14,.03,'#a9ccd4');m2.add(kk.mesh(KACA));m2.position.set(0,0,zh);g.add(m2);dl.push([m1,m2,e])}
 o.kd=kd;o.buka=v=>dl.forEach(([a,c2,e])=>{a.position.x=e*(dw/4+v*(dw/2-.1));c2.position.x=e*(.6+v*1.14)});o.buka(1);return o}
const LVR={krl:{b:'#dfe5e6',a:'#d5261f',a2:'#ffc526',d:'#c3cdd0'},mrt:{b:'#f1f5f6',a:'#174a9c',a2:'#7bc043',d:'#d3dde0'},lrt:{b:'#ffffff',a:'#d5261f',a2:'#1c2b31',d:'#dfe6e8'},tj:{b:'#f4f8f9',a:'#0f6fa8',a2:'#e8590c',d:'#c8d4d8'},jak:{b:'#f6fafb',a:'#1a96b5',a2:'#f29222',d:'#dfe9ec'},akt:{b:'#2f9e4b',a:'#23713a',a2:'#ffffff',d:'#3aae58'}};
function ujung(g,k,tuju,L,wr){
 if(k==='tj')return ujungTJ(g,tuju,L);if(k==='absen'&&RKG[S.d])return ujungRuko(g,S.d,L);
 const z=-L-1.5,b=new Bd,gl=new Bd,o={},kd=new THREE.Group,tt=new Bd;let dw=2.6,dh=2.3,y0=0;
 if(k==='absen'){
  b.box(0,0,-L-9,26,9,.4,'#f4f0e6');b.box(0,0,-L-8.7,26,1.1,.2,'#0f6fa8');b.rb(0,0,-L-7.6,5.4,1.12,1,.1,'#0f6fa8');b.box(0,1.1,-L-7.6,5.6,.09,1.15,'#ffffff');
  for(const s of [-1,1]){b.box(s*8.5,0,-L-1,9,8,.3,'#cfe0e2');b.box(s*4.1,0,-L-1,.3,8,.4,'#10323c');for(let i=0;i<4;i++)b.box(s*(5+i*2.2),0,-L-.8,.12,8,.12,'#10323c')}
  b.box(0,4.1,-L-1,8.4,.5,.5,'#10323c');b.box(0,7.6,-L-1,26,.6,.6,'#10323c');
  for(const x of [-3.9,-1.55,1.55,3.9]){b.rb(x,0,z,.42,1.05,1.7,.1,'#dfe6e8');b.box(x,1.03,z,.36,.05,1.5,'#10323c');gl.box(x,1.08,z+.5,.2,.03,.3,'#38d07a')}
  dw=2.7;dh=.85;y0=.12;o.flap=1;const s=papan('Mesin absen','x',4.6,.86);s.position.set(0,4.95,-L-.6);g.add(s);if(run.lvl===19)o.led=papanMesin(g,0,2.9,-L-7.9,3.9,1.3);
  b.cyl(0,0,0,.001,.001,.001,'#fff');if(!o.led){const jam=new Bd;jam.g(gCyl(1,28),0,3.4,-L-8.6,'#10323c',1.15,.16,1.15,Math.PI/2);jam.g(gCyl(1,28),0,3.4,-L-8.5,'#ffffff',1,.16,1,Math.PI/2);jam.box(0,3.36,-L-8.38,.07,.8,.04,'#dc2f28');jam.g(gBox,-.27,3.38,-L-8.38,'#10323c',.56,.1,.04,0,0,.05);g.add(jam.mesh())}
 }else{
  const p={...LVR[k]};if(k==='akt'&&wr){p.b=wr;p.d=wr;p.a='#10323c'}const kecil=k==='jak'||k==='akt',H=kecil?2.35:3.15,yb=kecil?.28:-.15,h2=kecil?3.1:19;dw=kecil?2.1:2.6;dh=kecil?1.75:2.4;y0=yb+.12;const zf=z+1.4;
  const X1=dw/2,sg=(x1,x2)=>b.box((x1+x2)/2,yb,z,x2-x1,H,2.8,p.b,.12);
  sg(-h2,-X1);sg(X1,h2);b.box(0,y0+dh,z,dw,H-(y0-yb)-dh,2.8,p.b);b.box(0,yb,z,dw,y0-yb,2.8,'#5f7076');
  b.box(0,yb+H,z,h2*2,.18,2.5,kecil?p.b:'#aebcc0');
  /* dalam kabin */
  gl.box(0,y0,z-1.32,dw+.1,dh,.06,'#fff1cc');gl.box(0,y0+dh-.05,z,dw,.05,2.5,'#fffbe8');b.box(0,y0+.35,z-1,dw,.14,.6,k==='mrt'?'#2f6bc0':'#b23a48');b.box(0,y0+.5,z-1.24,dw,.55,.1,k==='mrt'?'#2f6bc0':'#b23a48');gl.box(0,y0+1.25,z-1.27,dw*.8,.6,.04,'#9fd4e2');
  for(const s of [-1,1]){
   b.box(s*(h2+X1)/2,yb+(kecil?.5:.72),zf+.012,h2-X1,.3,.03,p.a);b.box(s*(h2+X1)/2,yb+(kecil?.38:.5),zf+.012,h2-X1,.12,.03,p.a2);
   if(kecil){if(s<0){b.rb(-1.95,yb+1.15,zf-.02,1.3,.72,.08,.08,'#17343f')}else{b.rb(2,yb+1.15,zf-.02,1.4,.72,.08,.08,'#17343f')}b.g(gCyl(1,18),s*2.05,.36,zf-.1,'#1b2529',.38,.26,.38,Math.PI/2);b.g(gCyl(1,14),s*2.05,.36,zf+.04,'#c9d3d5',.2,.05,.2,Math.PI/2)}
   else for(let i=0;i<3;i++){const x=s*(3.4+i*5.8);b.rb(x,yb+1.35,zf-.02,2.7,1.05,.08,.12,'#17343f');gl.box(x-.7,yb+1.45,zf+.035,.24,.8,.01,'#4d7c8a');if(i<2){b.box(s*(6.3+i*5.8),yb+.12,zf+.01,1.9,2.4,.04,p.d);b.box(s*(6.3+i*5.8),yb+.12,zf+.035,.04,2.4,.02,'#52676e');for(const q of [-.47,.47])b.rb(s*(6.3+i*5.8)+q,yb+1.3,zf+.01,.56,.95,.08,.08,'#17343f')}}
  }
  if(kecil){b.rb(3.35,yb,z,.9,1.15,2.7,.16,p.b);b.box(3.6,yb+.62,z+.8,.4,.2,.3,'#ffe9a8')}
  /* bingkai pintu menyala */
  const fc='#ffc526';gl.box(-X1-.07,y0,zf+.05,.14,dh+.14,.08,fc);gl.box(X1+.07,y0,zf+.05,.14,dh+.14,.08,fc);gl.box(0,y0+dh,zf+.05,dw,.14,.08,fc);tt.box(0,.012,zf+.75,dw,.02,1.1,fc);
  {const q=new Bd,rel=!kecil&&k!=='tj';q.box(0,.004,z,60,.012,3.6,rel?'#6b5a4a':'#5f6e74');if(rel)for(const s of [-.7,.7])q.box(0,.02,z+s,60,.07,.1,'#b9c4c6');if(k==='mrt')q.box(0,0,z-2.6,30,4.8,.3,'#2b4652');g.add(q.mesh())}
  const s=papan('ke '+tuju,k,kecil?4.8:5.8,kecil?.86:1.02);s.position.set(0,kecil?3.35:3.95,zf+.1);g.add(s);o.pl=s;o.zf=zf;
 }
 if(k==='absen')g.add(b.mesh(),gl.mesh(GLOW));else{kd.add(b.mesh(),gl.mesh(GLOW));g.add(kd,tt.mesh(GLOW))}
 const daun=[-1,1].map(s=>{const q=new Bd;if(o.flap)q.rb(0,.05,0,dw/2-.24,dh-.05,.07,.06,'#ff6a5e');else{const p=LVR[k];q.box(0,0,0,dw/2,dh,.07,k==='akt'&&wr?wr:p.d);q.rb(0,dh*.42,.02,dw/2-.4,dh*.46,.08,.07,'#17343f');q.box(-s*(dw/4-.03),0,.01,.05,dh,.08,'#37505c')}const m=q.mesh();m.position.set(0,y0,o.flap?z:o.zf-.05);(o.flap?g:kd).add(m);return{m,s}});o.kd=kd;
 o.buka=v=>daun.forEach(({m,s})=>{m.position.x=s*(dw/4+(o.flap?.04:0)+v*(dw/2-(o.flap?.42:.06)));m.visible=!(o.flap&&v>.95)});o.buka(1);o.dw=dw;return o}
/* ---------------- rumah kampung ---------------- */
const WRN=['#f0d3a0','#dda583','#b9d0c8','#eae0c4','#cf9ca4','#c6d0a0'],GTG=['#9c4a35','#a85a3e','#7d4238'];
function rumah(G,b,x,z,s,i){const w=sx(6.4,8.6),dua=i%3===2,h=dua?5.9:3.1,X=x+s*3,f=x,wr=i%2===1,p=wr?2:[0,1,3,5,6][(i/2|0)%5],t=col(WRN[i%6]).clone().lerp(PTH,.72),A=[f,s>0?z-w/2:z+w/2],B=[f,s>0?z+w/2:z-w/2],A2=[x+s*6,A[1]],B2=[x+s*6,B[1]],y1=dua?2.95:h;
   /* tembok muka, samping, lantai dua; atap genteng atau dak */
   pnl(G.pn,p,A,B,0,y1,t);pnl(G.pn,7,B,B2,0,y1,t);pnl(G.pn,7,A2,A,0,y1,t);if(dua){const q=[4,7,1][i%4%3];pnl(G.pn,q===1?4:q,A,B,y1,h,t);pnl(G.pn,7,B,B2,y1,h,t);pnl(G.pn,7,A2,A,y1,h,t);b.box(f-s*.45,y1-.06,z,.95,.14,w,'#b9b2a2');for(let j=0;j<=w/.2;j++)b.box(f-s*.88,y1+.08,z-w/2+j*.2,.025,.85,.025,'#4a5357');b.box(f-s*.88,y1+.92,z,.05,.05,w,'#4a5357');b.box(X,h,z,6.4,.22,w+.3,'#a8a295');b.box(X+s*1.4,h+.2,z-w*.2,1.3,.5,1.3,'#7d7a72');b.cyl(X+s*1.4,h+.7,z-w*.2,.55,.52,1.15,i%4<2?'#2b629b':'#c9692a',12)}
   else{const E=.45,hr=1.75,m=x+s*3,za=z-w/2-.15,zb=z+w/2+.15;bidang(G.g,[f-s*E,h-.18,za],[f-s*E,h-.18,zb],[m,h+hr,zb],[m,h+hr,za],2.4);bidang(G.g,[x+s*(6+E),h-.18,za],[x+s*(6+E),h-.18,zb],[m,h+hr,zb],[m,h+hr,za],2.4);for(const e of[-1,1]){const u=(7%4+.33)/4,v=.94,q=[[f,h],[x+s*6,h],[m,h+hr]];for(const o of[[0,1,2],[2,1,0]])for(const k of o)G.pn.v(q[k][0],q[k][1],z+e*w/2,0,0,e,u+q[k][0]*.002,v,t)}b.box(m,h+hr-.05,z,.3,.12,w+.3,'#8d4430');b.box(f-s*E,h-.3,z,.05,.14,w+.3,'#6d5a48')}
   if(wr){const n=10,c=sp([['#a8392f','#d6d1c2'],['#33608f','#d6d1c2'],['#44774b','#cbc4b0']]);for(let j=0;j<n;j++)b.g(gBox,f-s*.66,2.5,z-w/2+w*(j+.5)/n,c[j%2],1.35,.025,w/n,0,0,s*.24);for(const q of[-1,1])b.cyl(f-s*1.24,0,z+q*w*.44,.03,.03,2.36,'#7c8488',6);
    const g0=s>0?z-w/2+w*.09:z+w/2-w*.09,dr=s>0?1:-1;b.box(f-s*.3,0,g0+dr*w*.27,.6,.92,w*.52,'#7d654d');b.box(f-s*.32,.92,g0+dr*w*.27,.68,.05,w*.55,'#a9a294');for(let j=0;j<15;j++)b.box(f-s*(.16+(j%2)*.24),.97,g0+dr*(w*.03+j*w*.034),.1,.16+(j%3)*.07,.1,['#a3352c','#c69a30','#3f7048','#35628c','#b9713a','#d3cfc2'][j*5%6]);b.box(f-s*.1,2.68,z-dr*w*.1,.08,.46,w*.42,['#2a5c90','#a8392f','#cfcbbd'][i%3])}
   else{if(i%4===0){for(let j=0;j<Math.floor(w/.24);j++)b.box(f-s*1.05,0,z-w/2+j*.24,.03,1.25,.03,'#2f3a3e');b.box(f-s*1.05,1.22,z,.05,.05,w,'#2f3a3e')}for(let j=0;j<4;j++){const pz=z-w*.05+j*.6;b.cyl(f-s*.5,0,pz,.13,.17,.28,['#9c5438','#5d6366','#a59c89'][j%3],10);semak(f-s*.5,.2,pz,sx(.32,.5),3)}}}
/* tiang listrik beton dan kabel semrawut */
function kabel(b,x,L,s=1){for(let z=4;z>-L-30;z-=26){b.cyl(x,0,z,.15,.1,7.6,'#a9a69c',8);b.box(x,6.9,z,1.5,.09,.09,'#6c6f70');b.box(x,6.2,z,1.1,.07,.07,'#6c6f70');b.box(x-s*.2,4.6,z,.35,.5,.25,'#7d8385');for(let q=0;q<7;q++){const y=[7,7,7,6.3,6.3,5.6,5.3][q],dx=[-.6,0,.6,-.4,.4,.1,-.1][q],sg=.35+q*.09;let py=y,pz=z;for(let j=1;j<=5;j++){const u=j/5,yy=y-sg*4*u*(1-u),zz=z-26*u,l=Math.hypot(yy-py,zz-pz);b.g(gBox,x+dx,(yy+py)/2,(zz+pz)/2,'#1f2426',.022,.022,l,Math.atan2(yy-py,-(zz-pz)));py=yy;pz=zz}}}}
/* ---------------- suasana ---------------- */
const SUASANA={krl:{f:'#ddd8c9',a:190,b:1050,h:['#dfe9f2','#8f8576'],hi:.62,si:.98},mrt:{f:'#1b3b49',a:34,b:120,h:['#eef3f5','#9aa6aa'],hi:.92,si:.28},lrt:{f:'#dcdcd0',a:240,b:1200,h:['#e2edf4','#8f8c80'],hi:.62,si:.98},tj:{f:'#dedace',a:170,b:1050,h:['#dfe9f2','#8f8576'],hi:.6,si:1},jak:{f:'#e0dacb',a:120,b:800,h:['#e6ecef','#96897a'],hi:.64,si:.98},absen:{f:'#dcdcd2',a:190,b:1100,h:['#e2ecf2','#949084'],hi:.62,si:1}};
/* tanah, jalan lurus dan lajur mobil untuk adegan karangan */
function alas(g,L,y,o={}){const A=new THREE.Group,Pn=new Lar,T=new Lar,Pv=new Lar,Ku=new Lar,J=new Lar,M=new Lar,B=new Lar,Bl=new Lar;for(const[x,z]of[[-1,-1],[1,1],[1,-1],[-1,-1],[-1,1],[1,1]])T.v(x*1500,0,z*1500,0,1,0,x*1500/9,z*1500/9);const P=[[0,260],[0,-L-700]],S=potongP(P,3.6);
 for(const[x,w,tr=2.6,ln=2]of o.jalan||[]){pita(Pv,P,x-w-tr,x+w+tr,0,4);pita(Ku,P,x-w-.3,x+w+.3);if(tr>2)for(const e of[-1,1])pita(Pn,P,x+e*(w+tr*.55)-.16,x+e*(w+tr*.55)+.16);pita(J,P,x-w,x+w,0,8);for(let i=1;i<ln;i++)for(let q=0;q<S.length-1;q+=3)pita(M,[S[q],S[q+1]],x-w+i*2*w/ln-.08,x-w+i*2*w/ln+.08)}
 for(const x of o.bus||[]){pita(B,P,x-1.75,x+1.75,0,8);for(const s of [-1,1])pita(M,P,x+s*1.8-.07,x+s*1.8+.07)}
 for(const x of o.rel||[]){pita(Bl,P,x-2.1,x+2.1,0,3)}
 const add=(q,m)=>{const r=q.mesh(m);if(r)A.add(r)};add(T,o.rumput?datar('rumput',2,tRumput):datar('tanah',0,tTanah,timbul('n-tanah',.9)));add(Ku,datar('kanstin',4.5,null,{color:col('#b9b5aa')}));add(Pv,datar('trotoar',4,tPaving,timbul('n-paving',.8)));add(Pn,datar('pemandu',4.2,null,{color:col('#a8893c')}));add(J,datar('jalan',7,tAspal));add(Bl,datar('balas',8,tBalas));add(B,datar('busway',10,tBusway));add(M,datar('marka',11,null,{color:col('#eceae2')}));A.position.y=y;g.add(A);
 return o.lajur?new Arus(g,o.lajur.map(x=>x[1]>0?[[x[0],-L-300],[x[0],160]]:[[x[0],160],[x[0],-L-300]]),o.mobil||34,y+.01,{dekat:(x,z)=>Math.max(0,z-24,-L-90-z),truk:o.truk}):null}
/* tempat lari ke pintu */
function bangun(k,tuju,dari,L,d,wr,pil){
 sd=1+(Math.random()*1e6|0);const ZB=run.lvl!=null&&run.si===0?34:0,GB=ZB?new THREE.Group:null,g=new THREE.Group,b=new Bd,gl=new Bd,kc=new Bd,T=[],td=[],th=k==='akt'?'jak':k==='mrt'&&dari==='Blok M'?'lrt':k,mid=-L/2+3,len=L+34;let ar=null,kota_=null,mob=[];
 const nama=(z,y=4.4,w=3)=>{if(z<-L+(pil?36:15))return;const s=papan(dari,'x',w,.58);s.position.set(0,y,z);g.add(s);td.push(s);b.box(-w*.38,y+.28,z,.05,.6,.05,'#52676e');b.box(w*.38,y+.28,z,.05,.6,.05,'#52676e')};
 const asli=(y,ki)=>{kota_=kotaAsli(d,{kaki:ki,mobil:60});kota_.g.position.y=y;g.add(kota_.g)},lewat=(q,x,y,z,v,mt)=>{const m=new THREE.Mesh(q,mt||MCAT());m.position.set(x,y,z);if(v>0)m.rotation.y=Math.PI;m.userData.v=v;m.awet=1;m.castShadow=true;g.add(m);mob.push(m)};
 if(th==='krl'){
  {const q=plat('ubin',0,7.6,L,0,2.4,1);kilap(q.material,1.5,4.42);g.add(q)}bibir(b,gl,7.56,1.1,'#aaa79c');const bol=z=>(run.lb||[]).some(([p,q])=>z<p+.1&&z>q-.1);for(const s of [-1,1]){for(const[p,q]of ruasL(20,-L-14)){b.box(s*3.72,-1.1,(p+q)/2,.16,1.12,p-q,'#c9c7bd');b.box(s*3.28,.0,(p+q)/2,.34,.022,p-q,'#dba820')}for(let z=14;z>-L-16;z-=.36)if(!bol(z))b.box(s*3.28,.02,z,.26,.012,.18,'#c49414')}
  alas(g,L,-1.32,{rel:[5.4,-5.4,9.6]});for(const x of [5.4,-5.4,9.6])for(const q of [-.65,.65])b.box(x+q,-1.18,mid-60,.07,.14,len+240,'#8f9494');for(const x of [5.4,-5.4])for(let z=14;z>-L-50;z-=.9)b.box(x,-1.28,z,2.3,.1,.24,'#8a8176');
  lewat(rangkaian('krl',5),9.6,-1.05,-60,21);
  {const m=new THREE.Mesh(rangkaian('krl',4),MCAT());m.position.set(-5.5,-1.05,-L*.5+6);m.awet=1;m.castShadow=true;g.add(m)}
  for(let z=8;z>-L+4;z-=9)for(const s of [-1,1]){b.g(gCyl(1,12),s*2.15,2.35,z,'#e4e6e2',.13,4.7,.13);b.box(s*2.15,0,z,.4,.9,.4,'#b9bcb8');b.g(gBox,s*2.9,4.55,z,'#d3d6d3',1.9,.12,.12,0,0,s*.18)}
  for(const s of [-1,1]){b.g(gBox,s*2.55,4.86,mid-2,'#c9ced0',4.6,.09,len-14,0,0,s*.09);gl.box(s*1.5,4.42,mid-2,.12,.06,len-20,'#fffbe8');b.box(s*2.15,4.5,mid-2,.12,.16,len-14,'#aab0b1')}
  for(let z=0;z>-L+10;z-=34)nama(z-12,3.55);
  for(const s of [-1,1])for(let z=2;z>-L+10;z-=18){b.box(s*2.15,.42,z-4.5,.42,.06,1.9,'#8d979b');for(const q of [-.8,.8])b.box(s*2.15,0,z-4.5+q,.34,.42,.06,'#5c676b')}
  for(let z=20;z>-L-120;z-=28){for(const s of [-1,1])b.box(s*7.6,-1.3,z,.22,7.6,.22,'#8f9698');b.box(0,6.1,z,15.4,.16,.16,'#8f9698')}for(const x of [-5.4,5.4])b.box(x,5.1,mid-40,.025,.025,len+180,'#2c3234');
  {const pn=R()<.7,K=[];if(pn){/* peron sebelah penuh sesak */const l2=L+20,m2=-L/2-2;b.box(14.6,-1.3,m2,5.2,1.3,l2,'#b9b7ad');b.box(12.2,.0,m2,.34,.022,l2,'#dba820');b.box(14.8,4.3,m2,5.4,.12,l2,'#a9643f');for(let z=6;z>-L-10;z-=9){b.cyl(15.4,0,z,.13,.13,4.3,'#d6d9d6',8);b.box(14.8,4.05,z,5.2,.16,.14,'#8f5a3c')}sesak(g,12.75,16.6,2,-L+4,0,Math.PI/2)}else for(let z=18;z>-L-90;z-=9)pohon(T,13+sx(0,3),z,sx(1.1,1.7));
   kampung(g,{x0:pn?18.6:17,x1:pn?31:38,sisi:[1],z0:10,z1:-L-90,y:-1.3},K);kampung(g,{x0:9.4,x1:30,sisi:[-1],z0:10,z1:-L-90,y:-1.3},K);if(ZB){kampung(GB,{x0:9.4,x1:30,z0:10+ZB,z1:10,y:-1.3},[]);kampung(GB,{x0:0,x1:44,z0:ZB+46,z1:ZB+14,y:-1.3},[]);const q=new THREE.Mesh(rangkaian('krl',4),MCAT());q.position.set(5.5,-1.05,34);q.awet=1;q.castShadow=true;GB.add(q)};kelapa(g,K,-1.3);pohonan(g,T,-1.3);langitKota(g,{z:-L-210,y:-1.3})}
 }else if(th==='mrt'){
  {const q=plat('mrt',0,8.8,L);kilap(q.material,1.4,4.56);g.add(q)}for(const s of [-1,1]){b.box(s*3.3,0,mid,.3,.02,len,'#dba820');
   if(s>0){b.box(4.3,2.7,mid,.2,2.1,len,'#e4e8e8');b.box(4.18,2.75,mid,.04,.22,len,'#174a9c');kc.box(4.3,.1,mid,.06,2.6,len,'#b9d8de');b.box(4.3,0,mid,.14,.12,len,'#7d959b');for(let z=14;z>-L-10;z-=2.6)b.box(4.3,0,z,.1,2.7,.1,'#9aa7ab');b.box(8.6,-1,mid,.3,6,len+60,'#2c3b42');b.box(6.4,-1.1,mid,4.2,.1,len+60,'#23323a');lewat(rangkaian('mrt',3),6,-.9,-20,-23)}
   else{b.box(s*4.4,0,mid,.2,4.8,len,'#e3e7e6',.08);for(let z=14;z>-L-10;z-=1.5)b.box(s*4.29,0,z,.02,4.6,.025,'#b9c1c2');b.box(s*4.28,2.95,mid,.06,.2,len,'#174a9c');b.box(s*4.28,0,mid,.08,.3,len,'#6f7d82')}
   if(s<0)for(let z=6;z>-L;z-=8){const c=sp(['#b12a55','#1b5f98','#d8a02a','#2f7d46','#c65a26']);b.box(s*4.26,.9,z,.1,1.7,2.9,'#2a3338');gl.box(s*4.2,.98,z,.04,1.54,2.74,c);gl.sph(s*4.19,1.75,z+.5,.42,'#fff6dc',.12,1,1,1,0,14);gl.box(s*4.175,1.25,z-.5,.03,.16,1.1,'#ffffff');gl.box(s*4.175,1.55,z-.6,.03,.12,.8,'#ffffff')}
   for(let z=2;z>-L+4;z-=12){b.cyl(s*3.75,0,z,.3,.3,4.8,'#cdd3d3',20);b.cyl(s*3.75,0,z,.32,.32,.25,'#7d8a8e',20)}}
  b.box(0,4.7,mid,9,.2,len,'#4c585e');for(let z=14;z>-L-10;z-=.5)b.box(0,4.6,z,9,.09,.1,'#66747a');for(let z=10;z>-L;z-=4){gl.box(-1.4,4.56,z,.22,.06,2.8,'#ffffff');gl.box(1.4,4.56,z,.22,.06,2.8,'#ffffff')}
  for(let z=0;z>-L+10;z-=34)nama(z-12,3.9);
 }else if(th==='lrt'){
  const aks=k==='mrt'?'#174a9c':'#b3272a';g.add(plat('lrt',0,8,L));for(const s of [-1,1]){b.box(s*3.35,0,mid,.3,.025,len,'#dba820');b.box(s*3.95,-.5,mid,.24,.62,len,aks);for(let z=14;z>-L-10;z-=1.9)b.box(s*3.95,.1,z,.06,1.25,.06,'#c3cacc');b.box(s*3.95,1.32,mid,.09,.06,len,'#dfe4e4');kc.box(s*3.95,.2,mid,.03,1.05,len,'#b9d8de')}
  for(let z=8;z>-L+3;z-=7){for(const s of [-1,1]){b.g(gBox,s*3.5,2.2,z,'#e3e6e4',.18,4.5,.26,0,0,s*.06);b.g(gBox,s*1.75,4.75,z,'#e3e6e4',3.7,.2,.2,0,0,s*-.15)}gl.box(0,4.72,z,1.6,.05,.16,'#fff6cc')}
  kc.box(0,5.24,mid-2,2,.04,len-14,'#cfe4ea');for(const s of [-1,1]){b.g(gBox,s*2.5,4.9,mid-2,'#d9dddb',3.3,.07,len-14,0,0,s*-.15);for(let z=8;z>-L;z-=1.75)b.g(gBox,s*1.95,4.9,z,'#bfc5c4',4.2,.05,.06,0,0,s*-.15)}
  b.box(0,-1.2,mid,8,.7,len,'#bdbbb2');lewat(rangkaian(k==='mrt'?'mrt':'lrt',4),6.2,-.75,-46,-20);b.box(6.2,-1.55,mid-60,4,.7,len+360,'#bdbbb2');b.box(8.1,-.9,mid-60,.2,.8,len+360,'#c9c6bc');for(const q of [-.65,.65])b.box(6.2+q,-.86,mid-60,.08,.12,len+360,'#8d9494');
  for(let z=0;z>-L+10;z-=35)nama(z-8.5,3.75);
  if(d)asli(-d.y-1.1,7);else{for(let z=0;z>-L-140;z-=26)b.cyl(3,-12,z,1.1,1.1,10.6,'#bab8af',14);ar=alas(g,L,-12,{jalan:[[14,6.4,3,4],[-14,6.4,3,4]],lajur:[[9.4,1],[12.6,1],[15.8,1],[19,1],[-9.4,-1],[-12.6,-1],[-15.8,-1],[-19,-1]],mobil:46,truk:.42});const K=[];for(let z=20;z>-L-160;z-=13){pohon(T,24,z,sx(1.3,1.8));pohon(T,-24,z+4,sx(1.3,1.8))}pohonan(g,T,-12);kampung(g,{x0:28,x1:64,z0:20,z1:-L-150,y:-12},K);kelapa(g,K,-12);{const q=new THREE.Group,b2=new Bd;q.position.y=-12;const a2=layang(q,b2,-L-70,{y:8.4});for(let z=10;z>-L-120;z-=26)for(const s of [-1,1])lampuL(b2,s*21.6,z,-s,10);const m=b2.mesh();m.castShadow=true;q.add(m);g.add(q);const a1=ar;ar={tik:dt=>{a1.tik(dt);a2.tik(dt)}}}langitKota(g,{z:-L-240,y:-12,h:[90,230]})}
 }else if(th==='tj'){
  const L2=L-13.7,mid=-L2/2+3,len=L2+34;g.add(plat('baja',0,6.6,L2,0,1.6));for(const s of [-1,1]){b.box(s*3.3,-.5,mid,.16,.52,len,'#14609c');b.box(s*3.3,1.25,mid,.07,.07,len,'#dfe4e4');b.box(s*3.3,.15,mid,.05,.05,len,'#c3cacc');kc.box(s*3.3,.2,mid,.03,1.04,len,'#b9d8de');kc.box(s*3.3,1.32,mid,.03,1.4,len,'#b9d8de');for(let z=14;z>-L;z-=2.2)b.box(s*3.3,.0,z,.07,2.9,.07,'#c3cacc');b.box(s*3.22,2.72,mid,.05,.1,len,'#e4701e')}
  for(let z=8;z>-L+3;z-=6.6){for(const s of [-1,1])b.box(s*3.25,0,z,.14,3.7,.14,'#e3e6e4');b.box(0,3.62,z,6.6,.14,.12,'#d3d8d8');for(const s of [-1,1])gl.box(s*1.3,3.6,z-3.3,.12,.05,2.6,'#fffbe8')}const mr=(8-L)/2,lr=L+10;kc.box(0,3.86,mr,1.7,.04,lr,'#cfe4ea');for(const s of [-1,1]){b.g(gBox,s*2.32,3.86,mr,'#e6e8e6',2.95,.08,lr,0,0,s*-.05);b.box(s*3.78,3.5,mr,.06,.34,lr,'#14609c');b.box(s*3.79,3.42,mr,.06,.08,lr,'#e4701e')}
  /* pintu samping bernomor, bangku besi, peta koridor: ciri halte busway */
  for(let z=-13;z>-L+34;z-=17)for(const s of [-1,1]){b.box(s*3.22,2.3,z,.1,.3,2.5,'#14609c');gl.box(s*3.16,2.4,z,.02,.1,2.1,'#ffb02e');b.box(s*3.24,0,z,.1,2.3,.1,'#5c676b');for(const e of [-1,1])b.box(s*3.24,0,z+e*1.2,.12,2.3,.1,'#ffc526')}
  for(let z=-21;z>-L+34;z-=17){const s=z%2?1:-1;b.box(s*2.95,.42,z,.34,.05,2.2,'#aeb6b8');for(const e of [-.9,.9])b.box(s*2.95,0,z+e,.3,.42,.05,'#6f7a7e')}
  for(let z=0;z>-L+10;z-=32)nama(z-12,3.05,2.6);b.box(0,-1.1,mid,6,.62,len,'#b7b4aa');
  if(d)asli(-1.12,5.4);else{ar=alas(g,L,-1.12,{jalan:[[11,7,3,4],[-11,7,3,4]],bus:[5.6,-5.6],lajur:[[5.6,1],[9.2,1],[12.4,1],[15.6,1],[-9.2,-1],[-12.4,-1],[-15.6,-1]],mobil:46});for(let z=24;z>-L-170;z-=11)if(z>-L+6||z<-L-20)for(const s of [-1,1])pohon(T,s*20.2,z+sx(-1,1),sx(1.1,1.6));pohonan(g,T,-1.12);const K=[];kampung(g,{x0:24,x1:52,z0:20,z1:-L-110,y:-1.12},K);kelapa(g,K,-1.12);langitKota(g,{z:-L-210,y:-1.12})}
  lewat(MOB.bus.d,-5.7,-1.1,-L-60,-13,bahanMobil('bus'));
 }else if(th==='jak'){
  if(d){g.add(plat('paving',0,7.2,L,0,2.4));for(const s of [-1,1])b.box(s*3.62,-.16,mid,.2,.17,len,'#b9b5aa');asli(-.14,5.6)}
  else if(run.tema==='gang'||run.tema==='kali'){
   const kl=run.tema==='kali',s0=R()<.5?-1:1,G=new Gedung,K=[],hs=kl?[-s0]:[-1,1];g.add(plat('tanah',0,7.4,L,0,4.8,1));if(run.lb?.length){/* got melintang: dindingnya beton, airnya hitam */bibir(b,gl,7.4,.55,'#8b867a');for(const[p,q]of run.lb){const w_=new THREE.Mesh(new THREE.PlaneGeometry(7.4,p-q).rotateX(-Math.PI/2),KM.got||(KM.got=new THREE.MeshPhongMaterial({map:tKali(),color:col('#8f8a70'),envMap:cube(),combine:THREE.MixOperation,reflectivity:.1,shininess:40,specular:new THREE.Color(.15,.15,.15)})));w_.position.set(0,-.42,(p+q)/2);g.add(w_)}}alas(g,L,-.15,{});let i=0;for(const s of hs)for(let z=10+(ZB?31.6:0);z>-L+5;z-=7.9)rumah(G,b,s*3.72,z,s,i++);if(ZB){kampung(GB,{x0:0,x1:36,z0:ZB+36,z1:ZB+10},[]);kampung(GB,{x0:10.4,x1:39,sisi:hs,z0:22+ZB,z1:22},[])}
   if(kl){kali(g,b,{s:s0,x0:5.1,w:8.4,L,z1:-L+4});kampung(g,{x0:19.5,x1:41,sisi:[s0],z0:22,z1:-L+6},K)}
   kampung(g,{x0:10.4,x1:39,sisi:hs,z0:22,z1:-L+6},K);kampung(g,{x0:0,x1:42,z0:-L-9,z1:-L-66},K);isiGang(g,b,L,3.62,hs,{});if(LPJ)bohlam(b,gl,L);if(kl)for(let z=-10;z>-L;z-=24)jemuran(b,-s0*3.7,s0*3.4,4.5,z,.9);
   kabel(b,(kl?-s0:s0)*3.3,L-30,kl?-s0:s0);G.pasang(g);kelapa(g,K,-.1);if(!kl)for(const s of [-1,1]){const G2=new Gedung;for(let j=0;j<3;j++)G2.kotak(s*sx(46,62),0,-L*.2-j*34,sx(16,20),sx(58,96),sx(14,18),2,{f:4});G2.pasang(g,0)}langitKota(g,{z:-L-190})}
  else{g.add(plat('paving',0,7.2,L,0,2.4));b.box(3.62,-.16,mid,.22,.19,len,'#c3c0b6');for(let z=14;z>-L-4;z-=2.4)b.box(3.62,-.155,z,.24,.19,1.2,'#2b3033');
   const G=new Gedung;ar=alas(g,L,-.15,{jalan:[[9.2,5.4,1.6,2]],lajur:[[6.4,-1],[11.6,1]],mobil:20});let i=0;for(let z=8;z>-L-8;z-=8.6)rumah(G,b,-3.75,z,-1,i++);for(let z=26;z>-L-60;z-=9)rumah(G,b,16.6,z,1,i++);
   for(let j=0;j<5;j++)G.kotak(-14+j*7.4,0,-L-14,7,sx(3.6,7.4),6,0);for(let z=4;z>-L-40;z-=17)pohon(T,4.4,z,1.15);kabel(b,-3.35,L);kabel(b,15.2,L,-1);G.pasang(g);pohonan(g,T,-.1);const K=[];kampung(g,{x0:10.4,x1:38,sisi:[-1],z0:22,z1:-L-90},K);kampung(g,{x0:23.5,x1:44,sisi:[1],z0:22,z1:-L-90},K);kelapa(g,K,-.1);langitKota(g,{z:-L-190})}
 }else if(RKG[S.d]){ar=jalanRuko(g,b,gl,T,L,S.d);pohonan(g,T,-.1);kota(g,L,{y:-.12,x:38,h:.42})
 }else{
  g.add(plat('batu',0,9.4,L));for(const s of [-1,1]){for(let z=6;z>-L+6;z-=9){b.rb(s*4.5,0,z,1.3,.5,3.2,.08,'#b9b4a8');b.box(s*4.5,.48,z,1.1,.05,3,'#4b4034');for(let q=0;q<6;q++)semak(s*4.5+sx(-.2,.2),.5,z-1.35+q*.54,sx(.36,.5),4);T.push([s*4.5,z,.62,1])}for(let z=2;z>-L+6;z-=18){b.cyl(s*3.65,0,z-4,.05,.05,5.4,'#b9c0c2',8);b.sph(s*3.65,5.4,z-4,.16,'#f5f1e0',1,1,1,1,0,10)}}
  pohonan(g,T,.4,.8);if(d)asli(-.06,7.5);else{ar=alas(g,L,-.06,{jalan:[[17,5,3,3],[-17,5,3,3]],lajur:[[14.4,1],[18.6,1],[-14.4,-1],[-18.6,-1]],mobil:26});kota(g,L,{y:-.06,x:27,h:1.3})}
  /* gedung kantor tujuan */
  const G=new Gedung;G.tambah([[-17,-L-44],[17,-L-44],[17,-L-9.4],[-17,-L-9.4]],116,8.6,2,'',0,{f:0,t:'#eef6f8'});G.pasang(g);b.box(0,8.2,-L-22,36,.6,30,'#cfcbc0');b.box(0,8.8,-L-6.6,27,.34,.4,'#8f979a');
 }
 if(tuju&&['krl','mrt','lrt','tj'].includes(k)){const x9=k==='tj'?[-2.6,-1.33,0,1.33,2.6]:[-3.05,-1.95,-.72,.72,1.95,3.05];for(const x of x9){if(k==='tj'&&[-2.6,2.6].includes(x)===false&&x===0)continue;b.rb(x,0,-5.5,.26,1.02,1.5,.09,'#cfd5d6');b.box(x,1,-5.5,.22,.05,1.3,'#20282b');gl.box(x,1.06,-5,.16,.03,.24,'#38d07a')}}
 if(pil)sekat(g,b,gl,kc,pil,td,{krl:3.7,mrt:4,lrt:3.9,tj:3.2}[th]);
 const bm=b.mesh();bm.castShadow=bm.receiveShadow=true;g.add(bm,gl.mesh(GLOW));if(kc.p.length)g.add(kc.mesh(KACA));
 const u=tuju?k==='absen'||run.k==='absen'?ujung(g,k,tuju,L,wr):ujungRata(g,k,tuju,L):null;
 if(GB)g.add(GB);return{g,mob,u,L,th,bl:GB,tanda:td,tik:dt=>{ar?.tik(dt);kota_?.tik(dt);u?.tik?.(dt)},asli:!!kota_}}
const awet=q=>[MOBG,RK,BENDA,OG,BK].some(o=>Object.values(o).includes(q));
function buang(o){o.traverse(m=>{if(m.geometry&&!m.awet&&!awet(m.geometry))m.geometry.dispose();if(m.isInstancedMesh)m.dispose();if(m.isSkinnedMesh)m.skeleton.dispose();const t=m.material;if(t&&!m.awet&&t!==MAT&&t!==GLOW&&t!==KACA&&!awetKota(t)&&!Object.values(OM).includes(t)){if(t.map&&!Object.values(LT).includes(t.map)&&!Object.values(TK).includes(t.map))t.map.dispose();t.dispose()}})}
/* ---------------- rangkaian kereta (memanjang sepanjang z) ---------------- */
const RK={};
function rangkaian(k,n){if(RK[k+n])return RK[k+n];const b=new Bd,p=LVR[k];
 for(let i=0;i<n;i++){const z=(i-(n-1)/2)*20.4;b.g(gRound(2.86,2.7,19.6,.24),0,1.95,z,p.b);b.box(0,.25,z,2.3,.45,18.6,'#2c3336');for(const q of [-6.8,6.8])b.rb(0,.05,z+q,2.2,.5,2.8,.1,'#22282a');b.rb(0,3.22,z-4,1.8,.26,4.4,.1,'#b3b9ba');b.rb(0,3.22,z+4.4,1.8,.26,4.4,.1,'#b3b9ba');
  for(const s of [-1,1]){b.box(s*1.432,.98,z,.02,.26,19.2,p.a);b.box(s*1.432,.8,z,.02,.12,19.2,p.a2);b.box(s*1.432,3.0,z,.02,.14,19.2,p.a);for(let q=0;q<4;q++){const Z=z-7.3+q*4.87;if(q<3)b.rb(s*1.42,1.72,Z+2.43,.05,.98,2.7,.02,'#1b2428');b.box(s*1.436,.66,Z,.02,2.25,1.45,p.d);b.box(s*1.445,.66,Z,.012,2.25,.03,'#4b565a');for(const e of [-.36,.36])b.rb(s*1.442,1.66,Z+e,.02,1.02,.5,.008,'#1b2428')}}
  if(i===0||i===n-1){const s=i?1:-1;b.rb(0,1.6,z+s*9.82,2.4,1.32,.12,.1,'#12191c');b.rb(0,.62,z+s*9.8,2.76,.9,.14,.08,p.a);for(const x of [-1,1])b.rb(x*.95,1.02,z+s*9.88,.42,.2,.08,.06,'#f7f3e2')}}
 return RK[k+n]=b.geo()}
/* ---------------- kendaraan yang dikendalikan ---------------- */
function kendaraan(k,tuju,wr,p){
 const g=new THREE.Group,b=new Bd,kc=new Bd,o={g},tj=k==='tj',q0=tj?'bus':'angkot';
 /* badan dengan lubang kaca belakang, isi kabin di dalamnya */
 const bd=new THREE.Mesh(MOB[q0].d,bahanMobil(tj?'bus':k==='jak'?'jak':'angkot',tj||k==='jak'?null:wr,tj?lubang('bus',0,2.02,2.06,1,.1,2.5,3.44):lubang('angkot',0,1.54,1.36,.68,.1,1.72,2.02)));bd.castShadow=true;bd.awet=1;g.add(bd);
 const dl=new Bd,nyl=new Bd,kt=(w,y0,y1,z0,z1,ya,yb)=>{/* kotak dalam: lantai, dinding, langit-langit, jendela terang */const zm=(z0+z1)/2,l=z1-z0;dl.box(0,y0-.05,zm,w,.05,l,'#565c60');dl.box(0,y1,zm,w,.04,l,'#cfd2cf');dl.box(0,y0,z0,w,y1-y0,.04,'#8d9599');nyl.box(0,ya+.1,z0+.05,w*.8,yb-ya-.1,.02,'#b9cad3');for(const s of[-1,1]){dl.box(s*w/2,y0,zm,.04,ya-y0,l,'#a9afb0');dl.box(s*w/2,yb,zm,.04,y1-yb,l,'#c3c7c6');nyl.box(s*(w/2+.01),ya,zm,.02,yb-ya,l,'#aebfc8');for(let z=z0+.6;z<z1;z+=1.2)dl.box(s*w/2,ya,z,.05,yb-ya,.08,'#3a4144')}};
 if(tj){const L=10;kt(2.3,.62,2.9,-4.3,L/2-.16,1.42,2.6);for(const s of[-1,1])for(let i=0;i<5;i++){const z=-L*.36+i*1.35;dl.rb(s*.82,1.0,z,.5,.95,.1,.05,'#2f5c96');dl.rb(s*.82,1.0,z-.24,.5,.12,.5,.05,'#2f5c96')}for(const x of[-.5,.5])dl.box(x,2.5,0,.03,.03,8.4,'#d8a92c');nyl.box(0,2.87,0,.3,.03,8.2,'#fff6df');kc.box(0,1.53,L/2-.02,2.04,.98,.015,'#8fa9b2');const s=papanLED(({'M.H. Thamrin':'1','Patra Kuningan':'6',Pluit:'9',PIK:'1A'}[tuju]||'')+'  '+tuju,1.86,.32);s.position.set(0,3.02,L/2+.03);g.add(s);o.y=.62;o.z=L/2-.95}
 else{const L=4;kt(1.42,.5,1.79,-.85,L/2-.12,1.17,1.7);for(const s of[-1,1])dl.rb(s*.5,.5,.5,.42,.3,2.1,.06,'#3a4a5c');kc.box(0,1.2,L/2-.015,1.35,.67,.012,'#8fa9b2');dl.rb(0,2.0,.2,1.3,.24,.32,.05,'#23282b');const s=papanLED(tuju,1.18,.17);s.position.set(0,2.125,.375);g.add(s);o.y=.5;o.z=L/2-.62}
 const bm=dl.mesh(MBSH());g.add(bm,nyl.mesh(GLOW),kc.mesh(MGLAS()));
 /* penumpang di kaca belakang, melambai */
 const q=new Orang(p,1);q.main('dadah',1);q.g.rotation.y=Math.PI;q.g.scale.setScalar(k==='tj'?.98:.8);q.g.position.set(k==='tj'?.1:0,k==='tj'?.64:.52,o.z);g.add(q.g);o.org=q;
 if(k==='tj')hadirin(g,[[-.55,2.2,0],[.6,1.2,.4],[-.5,-.2,0],[.45,-1.7,.2]],.64);return o}
function papanLED(txt,w,h){const t=kv(512,Math.round(512*h/w),(x,W,H)=>{x.fillStyle='#120e08';x.fillRect(0,0,W,H);x.fillStyle='#ffae33';x.textAlign='center';x.textBaseline='middle';let f=H*.72;x.font='800 '+f+'px "Plus Jakarta Sans",sans-serif';const m=x.measureText(txt).width;if(m>W-30){f*=(W-30)/m;x.font='800 '+f+'px "Plus Jakarta Sans",sans-serif'}x.fillText(txt,W/2,H*.55);x.fillStyle='rgba(0,0,0,.35)';for(let i=0;i<W;i+=4)x.fillRect(i,0,1.2,H);for(let i=0;i<H;i+=4)x.fillRect(0,i,W,1.2)});return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false}))}
/* ---------------- di dalam gerbong ---------------- */
const KUR={krl:'#8c3240',mrt:'#2c5b9e',lrt:'#a53a42'},LTK={krl:'#8f989a',mrt:'#b3babc',lrt:'#a3abad'};
const P_z=()=>P.z;/* di kabin(), P dipakai buat panjang petak luar */
const DDK=[['h1','duduk'],['p1','dudukhp'],['w5','duduk'],['h3','dudukhp'],['p3','duduk'],['w2','dudukhp'],['p5','duduk'],['h4','duduk'],['p2','dudukhp'],['w7','duduk']];
function kabin(k,tuju,L,d,dari){
 sd=1+(Math.random()*1e6|0);const g=new THREE.Group,b=new Bd,gl=new Bd,kc=new Bd,p=LVR[k],LC=18,X=2.5,dd=[],dp=[],INK_='#2a3337';
 const z1=9,z2=-L-2.4,mid=(z1+z2)/2,len=z1-z2;{const f=plat(k==='mrt'?'mrt':'lrt',0,5,len-34,0,1.6);f.position.z=mid;kilap(f.material,.85,3.33,2.5);g.add(f)}b.box(0,-.1,mid,5,.09,len,LTK[k]);
 for(const s of [-1,1]){b.box(s*X,2.56,mid,.14,.82,len,'#e6eae9');b.g(gBox,s*(X-.42),3.12,mid,'#dde2e1',.95,.07,len,0,0,s*-.42);b.box(s*1.28,2.42,mid,.04,.04,len,'#c9d0d2');b.box(s*(X-.08),2.6,mid,.03,.1,len,p.a);gl.box(s*.85,3.33,mid,.24,.04,len,'#fffdf2');b.box(s*.5,3.31,mid,.2,.06,len,'#c3caca')}
 b.box(0,3.36,mid,5,.12,len,'#d9dedd');
 for(let c=0;z1-c*LC>z2;c++){const z0=z1-c*LC,zE=z0-LC;
  if(c){for(const s of [-1,1]){b.box(s*2.14,0,z0,.76,3.36,.7,'#d6dcdb',.08);b.box(s*1.74,0,z0,.06,2.95,.8,'#5c676b')}b.box(0,2.95,z0,3.6,.45,.7,'#d6dcdb');b.box(0,.006,z0,3.2,.02,.9,'#52595c');const q=papanLED('Berikutnya '+tuju,2.3,.27);q.position.set(0,3.14,z0+.37);g.add(q)}
  for(const s of [-1,1]){
   for(const dz of [4.6,13.4]){const z=z0-dz,kel=false;
    if(kel){for(const e of [-1,1]){const q=new Bd;q.box(0,0,0,.1,2.32,.92,p.d);q.box(.06,1,0,.03,1.05,.56,'#6f8f99');const m=q.mesh(MBSH());m.position.set(-X,0,z+e*.48);g.add(m);dp.push([m,z,e]);gl.box(-X+.1,0,z+e*1.02,.16,2.42,.14,'#ffc526')}gl.box(-X+.1,2.34,z,.16,.14,2.18,'#ffc526');gl.box(-1.1,.014,z,2.7,.02,1.5,'#ffc526');for(let i=0;i<3;i++)b.g(gBox,-.5-i*.75,.03,z,INK_,.34,.02,.34,0,Math.PI/4);const n=papanLED('Turun di '+tuju,1.9,.3);n.rotation.y=Math.PI/2;n.position.set(-X+.2,2.72,z);g.add(n);const n2=papanLED('Turun di '+tuju,2.6,.36);n2.position.set(0,2.62,z-3.6);g.add(n2)}
    else for(const e of [-1,1]){const y=z+e*.48;b.box(s*X,0,y,.1,.95,.92,p.d);b.box(s*X,2.2,y,.1,.36,.92,p.d);for(const q of [-.39,.39])b.box(s*X,.95,y+q,.1,1.3,.14,p.d);kc.box(s*X,.95,y,.03,1.3,.64,'#b9d8de');b.box(s*(X-.02),0,z+e*1,.2,2.36,.1,p.a);b.box(s*(X-.055),0,z,.01,2.3,.02,'#4b565a')}b.box(s*(X-.4),.004,z,.7,.012,1.9,'#d9a51f');for(const e of [-1,1]){b.g(gCyl(1,8),s*1.62,1.55,z+e*1.35,'#c9ced0',.022,3.1,.022)}
    gl.box(s*(X-.09),2.62,z,.02,.34,1.7,'#ffffff');b.box(s*(X-.105),2.77,z,.02,.05,1.5,p.a);for(let i=0;i<6;i++)b.sph(s*(X-.115),2.795,z-.65+i*.26,.035,'#10323c',.4,1,1,1,0,6)}
   for(const [a,w] of [[1.9,2.6],[9,5.6],[16.1,2.6]]){const z=z0-a;b.box(s*X,0,z,.14,.92,w+1,'#e6eae9');b.rb(s*(X-.34),.21,z,.5,.15,w,.06,KUR[k]);b.box(s*(X-.2),.03,z,.24,.2,w-.1,'#5c676b');b.rb(s*(X-.12),.4,z,.12,.5,w,.05,KUR[k]);kc.box(s*X,.92,z,.03,1.64,w+.6,'#b9d8de');b.box(s*X,.9,z-w/2-.39,.14,1.7,.22,'#e6eae9');b.box(s*X,.9,z+w/2+.39,.14,1.7,.22,'#e6eae9');if(w>4)b.box(s*X,.9,z,.12,1.7,.09,'#e6eae9');
    b.box(s*(X-.22),2.62,z,.36,.03,w,'#aeb6b8');for(let q=0;q<3;q++)if(sr()<.5)b.rb(s*(X-.24),2.65,z-w/2+.5+q*w/3,.3,.26,.42,.08,sp(['#23282b','#5b2f2f','#2c4a6b','#6a6552']));
    const n=Math.round(w/.72);for(let i=0;i<n;i++)if(sr()<.84&&z>-L-5)dd.push([s*(X-.42),z-w/2+(i+.5)*w/n,s,sr()*DDK.length|0])}
   for(let z=z0-1;z>zE+.6;z-=.95){b.box(s*1.28,1.58,z,.022,.86,.018,'#e6e4da');b.g(GC.gt||(GC.gt=non(new THREE.TorusGeometry(.085,.018,5,10))),s*1.28,1.49,z,'#eeece4',1,1,1,0,Math.PI/2)}
  }}
 const zp=z2+.1;b.box(0,-.09,zp-.7,3.4,.09,1.3,'#4a5356');for(const s of[-1,1]){b.box(s*1.93,0,zp,1.16,3.4,.24,'#d6dcdb');b.box(s*1.93,.9,zp+.13,.7,1.4,.02,'#27343a');b.box(s*1.37,0,zp+.06,.08,2.5,.3,p.a);gl.box(s*1.33,0,zp+.23,.07,2.5,.03,'#ffc526');b.g(gCyl(1,8),s*1.52,1.4,zp+.3,'#e0b52c',.025,1.7,.025)}b.box(0,2.5,zp,2.8,.9,.24,'#d6dcdb');gl.box(0,2.47,zp+.23,2.7,.07,.03,'#ffc526');gl.box(0,.012,zp+.95,2.3,.02,1.3,'#ffc526');
 {const n=papanLED('Turun di '+tuju,2.5,.36);n.position.set(0,2.8,zp+.14);g.add(n)}
 const dd2=[-1,1].map(e=>{const q=new Bd,k2=new Bd;q.box(0,0,0,1.3,2.46,.07,p.d);q.box(0,.95,.02,1.0,1.15,.06,'#6f8f99');q.box(-e*.64,0,.02,.04,2.46,.08,'#37505c');q.box(0,.45,.04,1.3,.12,.02,p.a);const m=q.mesh(MBSH());m.position.set(e*.65,0,zp);g.add(m);return[m,e]});
 g.add(b.mesh(MBSH()),gl.mesh(GLOW),kc.mesh(KACA));
 /* penumpang duduk: yang dekat halus, yang jauh ringan, yang sudah lewat enggak digambar */
 const hpD=dd.filter(q=>DDK[q[3]][1]==='dudukhp').map(([x,z,s])=>[x,z,s]);const DM=DDK.map(([o,ps],i)=>{const a=dd.filter(q=>q[3]===i);if(!a.length)return null;return{a,m:['lo','xl'].map(l=>{const m=new THREE.InstancedMesh(beku(o,ps,0,l),omat(o),a.length);m.frustumCulled=false;m.awet=1;g.add(m);return m})}}).filter(Boolean);
 const aturDuduk=z0=>DM.forEach(({a,m})=>{const n=[0,0];for(const[x,z,s]of a){if(z>z0+6)continue;const q=z>z0-11?0:1;_m.makeRotationY(s*Math.PI/2);_m.setPosition(x-s*.02,.36-OD.pinggul+.075,z);m[q].setMatrixAt(n[q]++,_m)}m.forEach((w,q)=>{w.count=n[q];w.visible=n[q]>0;w.instanceMatrix.needsUpdate=true})});aturDuduk(0);
 const o={g,hpD,mob:[],u:null,L,kel:{z:zp-.2,y:0,w:2.7,h:2.5,dw:2.2,tutup:1,bk:0},pintuD:v=>dd2.forEach(([m,e])=>{m.position.x=e*(.65+v*1.28);m.visible=v<.98}),kv:k==='mrt'?34:k==='lrt'?24:27};
 /* pemandangan luar: kota asli yang digeser menurut posisi kereta di relnya, atau petak karangan */
 const trw=()=>{const P=60,ub=new THREE.Group,t=new Bd,tg=new Bd;for(const s of [-1,1]){t.box(s*4.5,-2,-P/2,.3,8,P,'#3a474c');for(let i=0;i<3;i++)t.box(s*4.3,.5+i*.35,-P/2,.08,.1,P,['#8a4a22','#2f5f8f','#7d8b8f'][i]);for(let z=0;z<P;z+=10){tg.box(s*4.25,2,-z,.1,.16,2.4,'#ffe9a8');t.box(s*4.3,-2,-z-5,.2,8,.5,'#263237')}}t.box(0,5,-P/2,9.4,.2,P,'#263237');t.box(0,-2.2,-P/2,9.4,.2,P,'#1d272b');ub.add(t.mesh(),tg.mesh(GLOW));const l=new THREE.Group;for(let i=0;i<4;i++){const c=i?ub.clone():ub;c.position.z=P-i*P;l.add(c)}g.add(l);return[l,P]};
 if(d){const q=kotaAsli(d,{mobil:46,orang:0,lokal:1}),J=jalurDari(d),py=new THREE.Group;q.g.position.y=-(d.y?d.y+.3:1.25);py.add(q.g);g.add(py);o.asli=1;o.kota=py;o.J=J;o.sj=0;o.dj=d.L;const tr=k==='mrt'&&tuju==='Istora'?trw():null;if(tr){tr[0].visible=false;o.trw=tr;o.gelap=.6}
  o.tik=(dt,pr)=>{q.tik(dt);const u=pr<.7?pr:.7+.3*((pr-.7)/.3-((pr-.7)/.3)**2/2),s=u/.85*o.dj;o.sj+=(s-o.sj)*(1-Math.exp(-dt*4));o.laju=pr<.7?1:Math.max(0,1-(pr-.7)/.3);W(0,-o.sj,J);const x=WX,z=WZ,r=WR,c=Math.cos(-r),n=Math.sin(-r);py.rotation.y=-r;py.position.set(-(x*c+z*n),0,-(z*c-x*n)-L/2);if(tr){const gl2=pr>o.gelap;py.visible=!gl2;tr[0].visible=gl2;if(gl2)tr[0].position.z=(tr[0].position.z+34*o.laju*dt)%tr[1]}}}
 else{const[l,P]=k==='mrt'?trw():(()=>{const P=120,ub=new THREE.Group,t=new Bd,v=new Bd,G=new Gedung,T=[],y=k==='lrt'?-12:-1.25;
   if(k==='lrt'){for(const s of [-1,1])v.box(s*3.4,-1.6,-P/2,.25,1.1,P,'#c9c6bc');for(let z=0;z<P;z+=30)t.cyl(0,0,-z-10,1,1,10,'#bab8af',12)}else for(const x of [5.6,-5.2]){for(const q of [-.65,.65])t.box(x+q,.12,-P/2,.07,.14,P,'#8f9494');for(let z=0;z<P;z+=30)t.box(x+2.2,0,-z,.22,7.4,.22,'#8d9698')}
   for(let i=0;i<16;i++){pohon(T,sx(11,14),-i*7.5-sx(0,3),sx(1,1.7));pohon(T,-sx(9.5,12),-i*7.5-sx(0,3),sx(1,1.7))}
   const K=[];
   const gy=new THREE.Group;gy.position.y=y;if(k==='lrt'){macetDiam(gy,[[9.4,1,.4],[12.6,1,.4],[15.8,1,.3],[-9.4,-1,.4],[-12.6,-1,.3]],P,0);for(let z=-8;z>-P;z-=30)for(const s of [-1,1])lampuL(t,s*19,z,-s,10)}kampung(gy,{x0:k==='lrt'?23:15.5,x1:k==='lrt'?48:37,z0:0,z1:-P+4},K);for(let i=0;i<5;i++)G.kotak((i%2?1:-1)*sx(62,90),0,-i*24-8,sx(16,22),sx(50,120),sx(14,18),2);kelapa(gy,K);gy.add(t.mesh());pohonan(gy,k==='lrt'?T.slice(0,8).map(q=>[Math.sign(q[0])*20.5,q[1]*2,q[2],q[3]]):T,0,k==='lrt'?1.3:1);G.pasang(gy,0);ub.add(gy);if(v.p.length)ub.add(v.mesh());const l=new THREE.Group;for(let i=0;i<5;i++){const c=i?ub.clone():ub;c.position.z=P-i*P;l.add(c)}g.add(l);alas(g,L,y,{rel:k==='krl'?[0,5.6,-5.2]:[],jalan:k==='lrt'?[[13,6.4,3,3],[-13,6.4,3,3]]:[]});return[l,P]})();
  o.luar=l;o.kvs=o.kv;o.tik=(dt,pr,tr)=>{const q=tr?0:1-Math.pow(cl((pr-.8)/.2,0,1),1);o.kvs=lerp(o.kvs,o.kv*q,1-Math.exp(-dt*5));o.laju=o.kvs/o.kv;l.position.z=(l.position.z+o.kvs*dt)%P;for(const c of l.children){const z=l.position.z+c.position.z;c.visible=z-P<P_z()+14&&z>P_z()-250}}}
 /* peron tujuan, muncul pas kereta melambat */
 const pr=new Bd,pg=new THREE.Group;pr.box(-6.2,-.2,-L-1,7.2,.2,26,'#b9b9b2');pr.box(-3,0,-L-1,.4,.02,26,'#dba820');for(let i=0;i<4;i++)pr.cyl(-5,0,-L-11+i*7,.16,.16,4.6,'#d6d9d6',12);pr.box(-5.2,4.5,-L-1,5,.12,26,'#cfd3d1');const pn=papan(tuju,'x',3.4,.62);pn.rotation.y=Math.PI/2;pn.position.set(-6.5,2.2,-L-1.4);pg.add(pr.mesh(),pn);hadirin(pg,[[-5.2,-L-4,-1.4],[-6,-L+2.6,-1.7],[-4.8,-L+4.4,-1.2],[-6.4,-L-6.4,-1.6]],0);pg.visible=false;g.add(pg);o.peron=pg;const tk=o.tik;let zz=0;o.tik=(...a)=>{if(Math.abs(P.z-zz)>2){zz=P.z;aturDuduk(zz)}tk(...a)};return o}
/* ---------------- jalan raya & gang ---------------- */
function halte(g,nama_,x,z,r,w=5){/* halte di median, pintu menghadap busway di kiri */const h=new THREE.Group,b=new Bd,kc=new Bd,gl=new Bd,P=26;b.box(0,0,0,3.3,1.02,P,'#b7b4aa');b.box(0,1,0,3.5,.08,P+.2,'#8f9699');for(const s of [-1,1]){for(let q=-P/2;q<=P/2+.01;q+=3.25)b.box(s*1.66,1.08,q,.12,2.7,.12,'#dfe3e2');kc.box(s*1.66,1.12,0,.03,2.5,P,'#b9d8de');b.box(s*2,3.74,0,.08,.34,P+1.6,'#14609c');b.box(s*2.01,3.66,0,.08,.08,P+1.6,'#e4701e');b.box(s*1.66,2.1,0,.05,.05,P,'#c3cacc')}b.box(0,3.78,0,4,.14,P+1.6,'#e6e8e6');b.box(0,3.92,0,2.4,.12,P,'#d3d8d8');gl.box(0,3.7,0,.2,.05,P-2,'#fffbe8');for(let i=0;i<4;i++){const q=-9+i*6;b.box(-1.68,1.08,q,.1,2.35,2,'#a9c3ca');b.box(-1.74,1.08,q,.02,2.35,.05,'#4b565a');gl.box(-1.75,3.44,q,.05,.09,2,'#39d27a')}
 const m=b.mesh();m.castShadow=m.receiveShadow=true;h.add(m,kc.mesh(KACA),gl.mesh(GLOW));const s=papan(nama_,'tj',w,.8);s.position.set(-.4,4.55,P/2+.6);h.add(s);hadirin(h,[[-.6,5,1.5],[.4,3,1.6],[-.7,.8,1.4],[.3,-2,1.7],[-.5,-4.6,1.5],[.5,-7,1.2],[-.4,8.6,1.6]],1.08);h.position.set(x,0,z);h.rotation.y=r;g.add(h)}
function jalanRaya(k,tuju,L,d,dari){
 sd=1+(Math.random()*1e6|0);const g=new THREE.Group,b=new Bd,T=[],mid=-L/2+3,o={g,mob:[],u:null,L};let ar=null;
 const tulis_=(z,J)=>{const t=tek('tulisbus',()=>tx(kvs(128,512,x=>{x.fillStyle='rgba(240,236,222,.86)';x.font='800 34px "Plus Jakarta Sans",sans-serif';x.textAlign='center';x.translate(64,330);x.scale(1,4.4);x.fillText('BUSWAY',0,0,120)}),0));const m=new THREE.Mesh(new THREE.PlaneGeometry(2.7,9),KM.tb||(KM.tb=Object.assign(new THREE.MeshLambertMaterial({map:t,alphaTest:.4,depthWrite:false}),{urut:-48.5})));m.geometry.rotateX(-Math.PI/2);W(J?-J.g:2.4,z,J);m.position.set(WX,0,WZ);m.rotation.y=WR;m.renderOrder=-48.5;g.add(m)};
 if(k==='tj'){
  if(d){const q=kotaAsli(d,{mobil:100}),J=jalurDari(d,-2.4),pi=d.art.find(a=>a[2]==='sd');if(pi)o.poi=[pi[0]/2,pi[1]/2];g.add(q.g);o.tik=q.tik;o.J=J;o.asli=1;const S=[];for(let z=26;z>-L-240;z-=4){W(2.4+2.35,z,J);S.push([WX,WZ])}tarik(b,S,kp(-.16,.16,0,.34),0,'#c9c6bc');for(const z of [-26,-96,-166,-L-20])tulis_(z,J);{const A=[];for(let z=-22;z>-L+34;z-=34){W(2.4+3.1,z,J);A.push([WX,WZ,WR])}spanduk(g,A)}
   W(2.4+4.3,-L-3,J);halte(g,tuju,WX,WZ,WR,5.4)}
  else{ar=alas(g,L,0,{jalan:[[-8.4,6.6,3.4,4],[14.6,6.6,3.4,4]],bus:[2.4,8.6],lajur:[[8.6,1],[11.4,1],[14.6,1],[17.8,1],[-10.4,-1],[-13.4,-1]],mobil:70,truk:.34});const a1=ar;const J=new Lar;pita(J,[[0,260],[0,-L-700]],-6.3,4.5,0,8);g.add(J.mesh(datar('koridor',9,tAspal)));for(const s of [4.75])b.box(s,0,mid-60,.32,.34,L+360,'#c9c6bc');for(const z of [-26,-96,-166])tulis_(z);for(let z=30,i=0;z>-L-260;z-=11,i++){if(i%3===0||z<-L-90)pohon(T,-18.4,z+sx(-1,1),sx(.95,1.25));pohon(T,23.6,z+sx(-1,1),sx(1.2,1.8));if(z>-L+24||z<-L-22)if(sr()<.5)pohon(T,5.6,z,.8,2)}halte(g,tuju,6.7,-L-3,0,5.4);pohonan(g,T);const K=[],q2=[];{const G=new Gedung,a=-L*.3,c=-L*.74,jb=(z0,z1)=>deretToko(g,b,G,-1,-21,z0,z1);jb(28,a+9);jb(a-9,c+9);jb(c-9,-L-90);G.pasang(g);kabel(b,-20.1,L,1);baliho(g,b,[[-18.6,-L*.2,0],[-18.6,-L*.44,1,6.4,5.6],[-18.6,-L*.62,3],[-18.6,-L*.9,2],[23.8,-L*.36,1,5.6],[23.8,-L*.82,0,5.6]])}kampung(g,{x0:27.5,x1:56,z0:24,z1:-L-130,sisi:[1]},K);kampung(g,{x0:33,x1:56,z0:24,z1:-L-130,sisi:[-1]},K);kelapa(g,K);for(let z=-6;z>-L-60;z-=32){lampuL(b,-15.8,z,1,10);lampuL(b,21.9,z-12,-1,10)}pagarHijau(b,5.6,20,-L+18,1);[-L*.3,-L*.74].forEach((z,i)=>q2.push(layang(g,b,z,{y:9.8,ln:i?-34:34,br:i?-1:1,kosong:x=>Math.abs(x)<23.5&&Math.abs(x-5.6)>1})));rambuH(g,b,-15.6,4.9,-L*.14,'Dalam Kota|Semanggi  Grogol');rambuH(g,b,-15.6,4.9,-L*.55,tuju+'|1 km');langitKota(g,{z:-L-240,h:[90,230]});o.tik=dt=>{a1.tik(dt);q2.forEach(a=>a.tik(dt))}}
 }else if(d){const q=kotaAsli(d,{mobil:50,kaki:4.5}),J=jalurDari(d,0);g.add(q.g);o.tik=q.tik;o.J=J;o.asli=1;const S=[];for(let z=26;z>-L-60;z-=4){W(0,z,J);S.push([WX,WZ])}const A=new Lar,K=new Lar,M=new Lar,Pv=new Lar;pita(Pv,S,-6.4,6.4,0,4);pita(K,S,-3.95,3.95);pita(A,S,-3.7,3.7,0,8);const S2=potongP(S,2);for(let i=0;i<S2.length-1;i+=4)pita(M,[S2[i],S2[i+1]],-.07,.07);g.add(Pv.mesh(datar('trotoar',4,tPaving,timbul('n-paving',.8))),K.mesh(datar('kanstin2',8.5,null,{color:col('#b9b5aa')})),A.mesh(datar('koridor',9,tAspal)),M.mesh(datar('marka',11,null,{color:col('#eceae2')})));
  for(let z=-18;z>-L+6;z-=44){W(0,z,J);const m=new THREE.Mesh(polisiTidur(),MAT);m.position.set(WX,0,WZ);m.rotation.y=WR;m.awet=1;g.add(m)}if(!run.sg?.[run.si+1]){W(-4.4,-L-1,J);const s=papan(tuju,'x',3.4,.62);s.position.set(WX,2.7,WZ);s.rotation.y=WR;g.add(s);b.cyl(WX,0,WZ,.05,.05,2.6,'#6c7679',8)}
 }else{
  const tm=run.tema,s0=R()<.5?-1:1,K=[];ar=alas(g,L,0,tm==='macet'?{jalan:[[0,3.8,.8,2],[11.2,5,1.4,3]],lajur:[[7.9,1],[11.2,1],[14.5,1]],mobil:40}:{jalan:[[0,3.8,.8,2]]});const G=new Gedung;let i=0;for(let z=22;z>-L-70;z-=8.7){if(tm!=='kali'||s0>0)rumah(G,b,-4.8,z,-1,i++);if(tm==='macet')rumah(G,b,17.9,z-3,1,i++);else if(tm!=='kali'||s0<0)rumah(G,b,4.8,z-3,1,i++)}
  if(tm==='kali'){kali(g,b,{s:s0,x0:5.6,w:9,L,pinggir:4.7,z0:40,z1:-L-90});kampung(g,{x0:20.5,x1:42,sisi:[s0],z0:26,z1:-L-90},K)}if(tm==='macet'){pagarHijau(b,5.1,30,-L-90,1);const A=[];for(let z=-14;z>-L-20;z-=36)A.push([5.1,z,0]);spanduk(g,A)}
  for(const s of tm==='kali'?[-s0]:[-1,1])kampung(g,{x0:tm==='macet'&&s>0?25:12,x1:tm==='macet'&&s>0?46:40,sisi:[s],z0:26,z1:-L-90},K);kelapa(g,K);if(LPJ){const q=new Bd;bohlam(b,q,L,4.15,17,3.9);g.add(q.mesh(GLOW))}
  for(let z=-18;z>-L+6;z-=44){const m=new THREE.Mesh(polisiTidur(),MAT);m.position.set(0,0,z);m.awet=1;g.add(m)}
  for(let z=6;z>-L-60;z-=21){if(tm!=='kali'||s0>0)pohon(T,-5.2,z,1.1);if(sr()<.5&&tm!=='macet'&&(tm!=='kali'||s0<0))pohon(T,5.4,z-10,1)}{const s=tm==='kali'?-s0:tm==='macet'?-1:1;kabel(b,s*4.35,L,-s)}
  if(tm!=='macet')for(let z=-26;z>-L;z-=44)for(let j=0;j<13;j++)b.g(GC.bd||(GC.bd=non(new THREE.CylinderGeometry(.24,.24,.012,3))),-3.6+j*.6,5.05+Math.pow((j-6)/6,2)*.7,z,['#b5342c','#e9e6dc','#d9a427','#2f6a9c'][j%4],1,1,1,Math.PI/2,0,Math.PI);
  if(!run.sg?.[run.si+1]){const s=papan(tuju,'x',3.6,.66);s.position.set(-2.6,3.2,-L-1);g.add(s);b.box(-4.2,0,-L-1.1,.09,3.5,.09,'#52595c');b.box(-1,0,-L-1.1,.09,3.5,.09,'#52595c')}G.pasang(g);pohonan(g,T);langitKota(g,{z:-L-220});
 }
 if(!run.hiK){const nx=run.sg?.[run.si+1],NL=nx&&run.L[nx.i];if(k==='tj')o.dmg=dermaga(g,o.J||null);if(nx){const kk=nx.j==='ab'?'absen':NL[0],dr2=HALTE[kk+'|'+tuju]||tuju;o.kel=kk==='jak'?gapura(g,-L-18,'Selamat datang di '+tuju,o.J||null,6.4):mukaStasiun(g,-L-18,kk,kk==='absen'?'Kantor '+OFFICE[S.d]:kk==='tj'?'Halte '+dr2:'Stasiun '+dr2.replace(/^Stasiun /,''),o.J||null);W(0,-L-18,o.J||null);o.blk=[WX,WZ,WR,kk==='jak'?4.6:6.2]}}
 if(b.p.length){const m=b.mesh();m.castShadow=m.receiveShadow=true;g.add(m)}if(!o.tik)o.tik=dt=>ar?.tik(dt);return o}
let PTD=null;function polisiTidur(){if(PTD)return PTD;const b=new Bd;for(let j=0;j<12;j++)b.rb(-3.44+j*.625,-.06,0,.62,.13,.7,.05,j%2?'#d9a51f':'#23282a');return PTD=BENDA.ptd=b.geo()}

/* beranda: Bundaran HI, pemain berdiri di median Sudirman menghadap kamera */
function latarHI(d){const g=new THREE.Group,a=d.art.find(x=>x[2]==='sd'),tx_=a[0]/2,tz=a[1]/2,J0=jalurDari(d,0);for(let z=52;z>-200;z-=4){W(7,z,J0);if(Math.hypot(WX-tx_,WZ-tz)<222)break}const ox=WX,oz=WZ,h=Math.atan2(-(tx_-ox),-(tz-oz))+.1,P=[];for(let i=-20;i<20;i++)P.push(ox-Math.sin(h)*i*4,oz-Math.cos(h)*i*4);const q=kotaAsli(d,{mobil:90,sepi:(x,z)=>{const u=x-ox,v=z-oz,f=-u*Math.sin(h)-v*Math.cos(h),l=Math.abs(u*Math.cos(h)-v*Math.sin(h));return f>-12&&f<120&&l<4+f*.2}});g.add(q.g);const Pv=new Lar;pita(Pv,[[ox+Math.sin(h)*30,oz+Math.cos(h)*30],[ox-Math.sin(h)*16,oz-Math.cos(h)*16]],-3.4,3.4,0,4);g.add(Pv.mesh(datar('trotoar2',12,tPaving)));return{g,mob:[],u:null,L:56,J:jalurDari({path:P,s0:80},0),tik:q.tik,asli:1}}
