"use strict";
/* ================= lompat, gelantungan, lantai mengilap, senter =================
   Satu jempol: usap ke atas buat lompat, tahan di udara buat gelantungan di pegangan kereta. */
const RENDAH=new Set(['koper','koperT','koperT2','koperT3','koperT4','kardus','karung','basah','cone','pot','kucing']);
const tahan=()=>pid!=null||!!kd.ArrowUp||!!window.__tahan;
let lmpS=1,lmpK=0,gtK=0,pijak=0;
function lompat(){if(run.plt)return bangkit();if(st!=='lari'||run.M.kend||run.turun||run.jbl||run.spt||run.gtg)return 0;if(P.y>.02){if(P.vy<0&&P.y<.4)run.bf=.12;return 0}
 P.vy=5.7;P.y=.021;lmpS=-lmpS;me.o.dari=me.o.b.slice(0,23).map(b=>b.quaternion.clone());me.o.camp=0;tone(230,.16,'triangle',.13,520);main_(IN.kain,AC?.currentTime,.3,1.35);if(hintU)hintAtas(0);return 1}
/* petunjuk usap ke atas */
let hintU=0;function hintAtas(v,s='Usap ke atas buat lompat'){hintU=v;const h=$('#hint');h.classList.toggle('naik',v===1);h.classList.toggle('turun',v===2);if(v){h.lastElementChild.textContent=s;h.style.display='block'}else{h.lastElementChild.textContent='Geser jempol buat nyelip';h.style.display=hintOn?'block':'none'}}
/* usapan: gerak ke atas yang cepat di layar, tanpa mengganggu geseran kiri kanan */
const US={q:[],k:0};
function usapMulai(e){US.q=[[e.timeStamp,e.clientX,e.clientY]]}
function usapGerak(e){const t=e.timeStamp,q=US.q;q.push([t,e.clientX,e.clientY]);while(q.length>1&&t-q[0][0]>150)q.shift();if(run.M?.kend){sentak(e,q,t);return}if(t<US.k)return;const m=Math.max(24,stage.clientHeight*.034);for(const[,x,y]of q){const d=y-e.clientY;if(d>m&&Math.abs(e.clientX-x)<d*1.25){lompat();US.k=t+260;US.q=[];return}if(-d>m&&Math.abs(e.clientX-x)<-d*1.25&&nunduk()){US.k=t+260;US.q=[];return}}}
/* kejeblos di celah, lalu manjat lagi di seberangnya */
function jeblos(t){run.jbl={t:0,z0:P.z,x:P.x,zb:t.lb[1]-.55};t.gagal=1;run.nabrak++;run.kombo=0;me.o.kaget(1.3);P.vy=0;goyang=RM?0:.16;fx.hit();hiss(.3,.35,240);try{navigator.vibrate?.(60)}catch{}const id=omong('jeblos',null,0);pop(id?UC[id][2]:'Kejeblos!','#ff8a7d',2.1,id?21:28)}
function jeblosUp(dt){const j=run.jbl,a=j.t;j.t+=dt;const u=j.t;if(a<.26&&u>=.26){if(run.k==='akt'||run.k==='jak'){hiss(.5,.4,1200);cipratan(9)}else main_(IN.l_cor,AC?.currentTime,.7,.7)}
 if(u<.26){P.y=-.82*(u/.26)**2;P.z=lerp(j.z0,j.z0-.9,u/.26)}else if(u<.58){P.y=-.82;P.z=j.z0-.9}else if(u<1.02){const q=(u-.58)/.44;P.y=lerp(-.82,0,q)+1.1*4*q*(1-q)*.6;P.z=lerp(j.z0-.9,j.zb,q);if(a<.58){tone(200,.18,'triangle',.14,460)}}else{P.y=0;P.z=j.zb;P.v=3.4;P.kebal=.8;P.kdp=.5;run.jbl=null;napakDarat()}P.ph+=dt*6}
/* mendarat: bunyi, debu tipis, badan memendek sebentar */
function napakDarat(){pijak=1;if(AC&&IN.siap){const t=AC.currentTime,k=IN['l_'+lantaiK()];main_(k,t,.34,.84);main_(k,t+.035,.26,.95)}hiss(.07,.1,300)}
function gerakLompat(dt,y0){if(y0>.02&&P.y<=0&&!run.jbl&&!run.M.kend&&st==='lari'){napakDarat();if(run.bf>0){run.bf=0;lompat()}}if(run.bf>0)run.bf-=dt;pijak*=Math.exp(-dt*9);const a=!run.M.kend&&st==='lari'&&!run.gtg?cl(P.y/.9,-.5,1):0;lmpK+=(a-lmpK)*(1-Math.exp(-dt*(a>lmpK?9:5)));const g=run.gtg?1:0;gtK+=(g-gtK)*(1-Math.exp(-dt*7))}
/* putar satu tulang terhadap sumbu badan, dipakai buat melipat kaki */
const _ax=new THREE.Vector3(1,0,0),_qw=new THREE.Quaternion,_qi=new THREE.Quaternion,_qr=new THREE.Quaternion;
function tekuk(o,b,a){const I=OD.tulang.induk;_qw.identity();for(let p=I[b],L=[];p>=0;p=I[p]){L.push(p);if(I[p]<0)for(let i=L.length-1;i>=0;i--)_qw.multiply(o.b[L[i]].quaternion)}_qi.copy(_qw).invert();_qr.setFromAxisAngle(_ax,a);o.b[b].quaternion.premultiply(_qw).premultiply(_qr).premultiply(_qi)}
/* ring pegangan terdekat di belakang atau depan pemain */
const ringDekat=z=>{const m=((9-z)%18+18)%18,k=cl(Math.round((m-1)/.95),0,17);return z+m-(1+k*.95)};
let ringK=0;
/* ---------------- barang yang numpuk di lantai gerbong ---------------- */
TG.gantung={c:'kabin',n:'Barang numpuk! Usap atas, terus tahan',len:20,s:'gantung',
 bangun(t){const A=[[],[],[],[],[],[]],U=[0,0,0,1,1,1,2,3,4,5];for(let z=t.a-.25;z>t.b;z-=.52)for(let x=-1.3+rnd(0,.2);x<1.36;x+=rnd(.46,.6))A[pick(U)].push([x+rnd(-.05,.05),0,z+rnd(-.1,.1),rnd(-.5,.5)+(R()<.3?Math.PI/2:0),rnd(.88,1.1)]);tebar(dn.g,A,i=>benda(['kardus','karung','koperT','koperT2','koperT3','koperT4'][i]),null,MBSH());const gl=new Bd;for(const s of[-1,1])gl.box(s*1.28,1.36,(t.a+t.b)/2,.03,.02,t.a-t.b+1.6,'#3df08c');const m=gl.mesh(GLOW);dn.g.add(m)},
 mulai(t){for(const s of[-1,1])run.pn.push({x:s*.93,z:t.a+7.5,n:6,d:1.15,t:T,l:3.2,s:.42,h:1});if(!S.pgt)hintAtas(1,'Usap ke atas, terus tahan')},
 up(t,dt){const h=tahan(),on=run.gtg===t;
  if(!on&&h&&P.y>.3&&P.z<t.a+2.6&&P.z>t.b+.5){run.gtg=t;t.s=P.x>=0?1:-1;t.ok=1;ringK=0;P.vy=0;if(hintU)hintAtas(0);S.pgt=1;main_(IN.gant,AC?.currentTime,.5);me.o.bicara(.6)}
  if(run.gtg===t){const r=ringDekat(P.z);if(Math.abs(r-ringK)>.4){ringK=r;main_(IN.gant,AC?.currentTime,.42,rnd(.92,1.1),sisiB(t.s*.3));t.n=(t.n||0)+1;if(t.n>1){run.skor+=40;tone(440*Math.pow(2,Math.min(t.n,12)/12),.07,'triangle',.11)}}
   if(!h||P.z<t.b-.15){run.gtg=null;P.vy=P.z<t.b+.3?2.5:.4;main_(IN.kain,AC?.currentTime,.3,1.2);if(P.z<t.b+.3){t.sls=1;run.skor+=300;run.kombo++;run.kt=3.6;run.maks=Math.max(run.maks,run.kombo);pop('Mendarat! +300','#ffc526',1.95,29)}}}
  else if(P.z<t.a+.1&&P.z>t.b&&P.y<.4&&P.kebal<=0&&P.ngebut<=0)sandung(t,pick(['Kesandung kardus!','Karung siapa nih!','Nyangkut koper!']));
  return P.z<t.b-.9}};
function sandung(t,s){t.gagal=1;run.nabrak++;run.kombo=0;P.stun=.45;P.v*=.35;P.kebal=1;P.vy=2.6;P.y=Math.max(P.y,.03);me.o.kaget(.9);goyang=RM?0:.14;fx.hit();main_(IN.l_cor,AC?.currentTime,.6,.8);try{navigator.vibrate?.(45)}catch{}const id=omong('tabrak',null,1.5);pop(id?UC[id][2]:s,'#ff8a7d',2.1,id?20:24)}
/* ---------------- lantai bolong ---------------- */
TG.lubang={c:'kaki',n:'Awas bolong! Usap ke atas',len:17.5,s:'lubang',
 mulai(t){if(run.k==='krl'&&!run.umB){run.umB=1;ngomong('b_umum1')}if(!S.plb)hintAtas(1)},
 up(t){const[a,b]=t.lb;if(P.z<a-.18&&P.z>b+.2&&P.y<.06&&!run.jbl)jeblos(t);if(P.y>.2&&P.z<a)S.plb=1;if(P.z<b-.1&&!t.gagal&&!t.ps){t.ps=1;run.skor+=100;run.kombo++;run.kt=3.6;run.maks=Math.max(run.maks,run.kombo)}return P.z<b-.9&&!run.jbl}};
/* barang berjejer menutup lebar jalan */
TG.palang={c:'jalan',n:'Ketutup barang! Lompat',len:21,s:'',
 susun(t,tr){const kb=run.c==='kabin',w=kb?1.34:2.86,J=kb?['koperT','koperT2','kardus','karung']:run.k==='tj'||run.k==='mrt'||run.k==='lrt'||run.k==='krl'?['koper','kardus','koperT3','koperT4']:['cone','kardus','karung','pot'];for(const j of[12,19.5])for(let x=-w;x<=w+.02;x+=w*2/Math.round(w*2/.54))tr(pick(J),x,t.z-j+rnd(-.1,.1),{x2:{rot:rnd(-.3,.3),plg:1}})},
 mulai(){if(!S.plb)hintAtas(1)},up:t=>P.z<t.z-20.5};
/* kereta ngegas: koper meluncur dari depan */
TG.luncur={c:'kabin',n:'Ngegas! Koper meluncur, lompat!',len:30,s:'koper',
 mulai(t){t.i=0;t.nx=.35;run.ol=1;tone(70,1.4,'sawtooth',.06,150);for(const e of E)if(e.t==='orang'&&e.z>P.z-16)e.o.o.kaget(.8);S.plb||hintAtas(1)},
 up(t,dt){run.ol=Math.max(0,(run.ol||0)-dt*.5);if(t.i<3&&t.t>=t.nx&&P.z>t.z-22){const pn=t.i===1?pick([-1,1]):0;for(let x=-1.14;x<1.2;x+=.57){if(pn&&x*pn>.3)continue;const e=barang(pick(['koperT','koperT2','koperT3','koperT4']),x+rnd(-.04,.04),P.z-17-rnd(0,.5),-5.2);e.rot=rnd(-.35,.35);e.plg=1;e.ev=t}t.i++;t.nx+=1.25;hiss(1.3,.13,900);hiss(1.2,.16,240)}return t.i>=3&&!E.some(e=>e.ev===t&&!e.done)||P.z<t.z-36}};
/* lampu gerbong padam panjang, tinggal senter HP */
TG.gelap={c:'kabin',n:'Lampu mati! Senter HP nyala',len:0,s:'gelap',mulai(){run.glt=1;tone(320,.6,'sawtooth',.1,45);setTimeout(()=>tone(1500,.05,'sine',.1),520)},up(t){run.glt=1;if(P.z<-run.Lz+15){run.glt=0;tone(520,.12,'square',.05);return 1}return 0}};
/* ---------------- lantai mengilap dan senter ---------------- */
const uGl={value:0},uSn={value:0},uSp={value:new THREE.Vector3},uSd={value:new THREE.Vector3(0,0,-1)},uTp={value:0};
const SNT=`{vec3 sO=-vViewPosition-uSp;float sL=length(sO)+.001,sC=dot(sO/sL,uSd),sK=smoothstep(.76,.975,sC)*(1.-smoothstep(4.,15.,sL))*1.5+smoothstep(.96,.995,sC)*(1.-smoothstep(5.,18.,sL))*.9+.3*exp(-sL*sL*.55);outgoingLight+=diffuseColor.rgb*sK*uSn*vec3(1.,.95,.84)*(.3+.7*clamp(dot(normal,-sO/sL),0.,1.));}\n`;
/* tambahkan senter ke satu bahan, di belakang tambahan shader yang sudah ada */
function senterin(m){const h=m.onBeforeCompile,k=m.customProgramCacheKey;m.onBeforeCompile=s=>{h.call(m,s);s.uniforms.uSn=uSn;s.uniforms.uSp=uSp;s.uniforms.uSd=uSd;s.fragmentShader='uniform float uSn;uniform vec3 uSp,uSd;\n'+s.fragmentShader.replace('#include <output_fragment>','if(uSn>.01)'+SNT+'#include <output_fragment>')};const q=Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey')?k.call(m):'';m.customProgramCacheKey=()=>q+'+snt';return m}
/* x,h: letak lampu memanjang di langit-langit. d: jarak dinding berjendela, 0 kalau tidak ada */
function kilap(m,x,h,d=0){m.onBeforeCompile=s=>{s.uniforms.uGl=uGl;s.vertexShader='varying vec3 vLp,vLc;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLp=position;vLc=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;');
  s.fragmentShader='uniform float uGl;varying vec3 vLp,vLc;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(d?`diffuseColor.rgb*=1.-.62*smoothstep(${(d-1.15).toFixed(2)},${(d-.25).toFixed(2)},abs(vLp.x));`:''))
   .replace('#include <output_fragment>',`{vec3 kV=normalize(vLp-vLc);vec2 kN=(texture2D(map,vUv*1.37).rg-texture2D(map,vUv*.43+.2).gb)*.07;vec3 kR=reflect(kV,normalize(vec3(kN.x,1.,kN.y)));float kT=${h.toFixed(2)}/max(kR.y,.03),kX=abs(vLp.x+kR.x*kT),kB=.1+.035*kT,kF=.06+.62*pow(1.-clamp(kR.y,0.,1.),2.2);
vec3 kK=vec3(1.,.985,.93)*smoothstep(.13+kB,.0,abs(kX-${x.toFixed(2)}))*kF*1.15;
${d?`float kW=(${d.toFixed(2)}-sign(kR.x)*vLp.x)/max(abs(kR.x),.02),kY=kR.y*kW;kK+=vec3(.66,.74,.8)*smoothstep(.8,1.1,kY)*smoothstep(2.7,2.3,kY)*kF*.55;`:''}outgoingLight+=kK*(1.-.94*uGl);}
#include <output_fragment>`)};const q='kilap'+[x,h,d].join();m.customProgramCacheKey=()=>q;return senterin(m)}
/* letak senter di mata kamera, dihitung tiap gambar */
function aturSenter(){uGl.value=run.gl||0;const on=run.M&&!run.M.kend&&run.gl>.02;uSn.value=on?run.gl*1.25:0;if(on){cam.updateMatrixWorld();_kv.set(P.x+.16,1.05+Math.max(0,P.y),P.z-.25).applyMatrix4(AKT.G.matrix).applyMatrix4(cam.matrixWorldInverse);uSp.value.copy(_kv);_kv.set(P.x+.16+(P.tx-P.x)*.9,.55,P.z-6.4).applyMatrix4(AKT.G.matrix).applyMatrix4(cam.matrixWorldInverse);uSd.value.copy(_kv).sub(uSp.value).normalize()}}
/* layar HP yang menyala di gerbong gelap */
let HPG=null;const LHP=[];
function cahayaHp(){const on=run.gl>.05&&run.c==='kabin';if(!HPG){if(!on)return;const t=tx(kvs(64,64,x=>{const g=x.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'rgba(190,232,255,1)');g.addColorStop(.16,'rgba(150,212,255,.6)');g.addColorStop(.5,'rgba(90,160,230,.18)');g.addColorStop(1,'rgba(60,120,210,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}),0);HPG=new THREE.InstancedMesh(new THREE.PlaneGeometry(.95,.95),new THREE.MeshBasicMaterial({map:t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}),70);HPG.frustumCulled=false;HPG.renderOrder=3;milik.push(HPG);ikut()}
 HPG.visible=on;if(!on)return;let n=0;const pas=(x,y,z,s)=>{if(n<70){_m.compose(_p.set(x,y,z),_q.identity(),_s.setScalar(s*run.gl*(.92+.08*Math.sin(T*9+x*7+z))));HPG.setMatrixAt(n++,_m)}};for(const e of E)if(e.t==='orang'&&e.o.o.nm==='hp'&&!e.hit)pas(e.x-Math.sin(e.rot)*.3,.86,e.z-Math.cos(e.rot)*.3,.8);for(const[x,z,s]of dn.hpD||[])if(z<P.z+4&&z>P.z-24)pas(x-s*.3,.82,z,.7);HPG.count=n;HPG.instanceMatrix.needsUpdate=true}
senterin(MAT);
