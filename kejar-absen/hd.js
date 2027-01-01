"use strict";
/* ================= grafis HD =================
   Panorama kota (dirender lebih dulu, disimpan per lapisan: warna, cahaya matahari, lampu jendela, jarak),
   kabut yang warnanya ikut arah matahari, kabut rendah, lampu jendela gedung, lampu jalan, sinar nembus kabut. */
const hx3=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]},isi3=(o,a)=>{o.x=a[0];o.y=a[1];o.z=a[2]};
/* uniform yang dipakai semua bahan; benda polos supaya tiap bahan menunjuk ke angka yang sama */
const uSf={x:1,y:1,z:1},uSv={x:0,y:0,z:-1},uUv={x:0,y:1,z:0},uKb={x:0,y:0,z:0},uMl={value:0};
{const C=THREE.ShaderChunk;C.fog_pars_vertex='#ifdef USE_FOG\nvarying float vFogDepth;varying vec3 vFogP;\n#endif';C.fog_vertex='#ifdef USE_FOG\nvFogDepth=-mvPosition.z;vFogP=mvPosition.xyz;\n#endif';
 C.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor,uSf,uSv,uUv,uKb;varying float vFogDepth;varying vec3 vFogP;uniform float fogNear,fogFar;\n#endif';
 C.fog_fragment=`#ifdef USE_FOG
{float fD=length(vFogP)+.001;float fF=smoothstep(fogNear,fogFar,vFogDepth);vec3 fC=fogColor;
if(uKb.x>.0)fC=mix(fC,uSf,pow(max(dot(vFogP/fD,uSv),0.),4.)*uKb.x);
if(uKb.y>.0){float fH=max(0.,dot(vFogP,uUv)+uKb.z);fF=max(fF,(1.-exp(-fD*uKb.y))*exp(-fH*.16));}
gl_FragColor.rgb=mix(gl_FragColor.rgb,fC,fF);}
#endif`;for(const k in THREE.ShaderLib){const u=THREE.ShaderLib[k].uniforms;if(u?.fogColor)Object.assign(u,{uSf:{value:uSf},uSv:{value:uSv},uUv:{value:uUv},uKb:{value:uKb}})}}
/* sifat tiap langit. am cahaya langit, su cahaya matahari di gedung jauh, hz tebal udara, sf warna kabut di arah matahari, sk kuatnya, kb kabut rendah, ml lampu kota, gl pendar matahari, sr sinar */
const HDL={cerah:{am:[.82,.82,.83],su:[.6,.54,.46],hz:1.6,ml:0},biru:{am:[.8,.83,.88],su:[.72,.64,.54],hz:1.35,ml:0},terik:{am:[.86,.84,.8],su:[.82,.73,.6],hz:1.5,ml:0},mendung:{am:[.76,.78,.8],su:[0,0,0],hz:1.9,ml:.08},sore:{am:[.86,.74,.76],su:[1.5,.86,.42],hz:1.25,sf:'#f6cf94',sk:.75,ml:.12},hujan:{am:[.72,.76,.8],su:[0,0,0],hz:2.3,ml:.16},badai:{am:[.34,.39,.46],su:[0,0,0],hz:2.1,ml:.5},
 subuh:{am:[.17,.17,.34],su:[.10,.04,.05],hz:.9,sf:'#eeb592',sk:.85,kb:.0035,ml:1,pd:0},fajar:{am:[.66,.58,.6],su:[1.7,1.05,.5],hz:1.35,sf:'#ffdf9c',sk:.95,kb:.0042,ml:.34,gl:1,sr:1},pagi:{am:[1,.99,1.02],su:[1.42,1.18,.84],hz:.9,sf:'#ffeec2',sk:.6,ml:0,gl:.55,sr:.35}};
Object.assign(LGN,{subuh:{f:'#8b7395',s:'#ffb48a',si:.6,h:'#a4b4da',g:'#6c6a72',hi:1.16,ar:[24,14,-46],ex:1},fajar:{f:'#b3a69b',s:'#ffc27a',si:1.9,h:'#d3c0bb',g:'#9a866f',hi:.94,ar:[25,17,-46],ex:1},pagi:{f:'#c3d0da',s:'#ffe6bd',si:1.6,h:'#bfd3ea',g:'#98897a',hi:.74,ar:[34,34,-32],ex:1}});
/* ---------------- panorama kota ---------------- */
let KJA=null,KJB=null,KJT=null;const uKj={tA:{value:null},tB:{value:null},tL:{value:null},tL2:{value:null},uFj:{value:0},uFt:{value:null},uAm:{value:new THREE.Vector3(1,1,1)},uSu:{value:new THREE.Vector3(1,1,1)},uSd:{value:new THREE.Vector2(0,1)},uHz:{value:1},uMl,uKl:{value:0},uKy:{value:0},uDm:{value:new THREE.Color(1,1,1)}};
/* lapisan abu-abu bertumpuk (matahari, lampu, jarak) digabung jadi satu gambar tiga kanal */
async function muatKota(){try{const[a,b]=await Promise.all(['k-kota','k-lapis'].map(k=>fetch(k+'.webp?v=b040ce45').then(r=>{if(!r.ok)throw k;return r.blob()}).then(b=>createImageBitmap(b))));const w=HEMAT?a.width>>1:a.width,h=HEMAT?a.height>>1:a.height,c=document.createElement('canvas');c.width=w;c.height=h*3;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0,w,h*3);const d=x.getImageData(0,0,w,h*3).data,n=w*h,o=new Uint8Array(n*4);for(let i=0;i<n;i++){o[i*4]=d[i*4];o[i*4+1]=d[(i+n)*4];o[i*4+2]=d[(i+n*2)*4];o[i*4+3]=255}
  let ia=a;if(HEMAT){const q=document.createElement('canvas');q.width=w;q.height=h;q.getContext('2d').drawImage(a,0,0,w,h);ia=q}
  const at=t=>{t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.flipY=false;t.anisotropy=2;t.needsUpdate=true;return t};KJA=at(new THREE.Texture(ia));KJA.premultiplyAlpha=false;KJB=at(new THREE.DataTexture(o,w,h,THREE.RGBAFormat));uKj.tA.value=KJA;uKj.tB.value=KJB}catch(e){console.warn('panorama',e)}}
const LT0=-1.2,LT1=13.8;
function siapKota(){const n=90,m=6,P=[],U=[],I=[],R_=1240;for(let j=0;j<=m;j++){const la=(LT0+(LT1-LT0)*j/m)*Math.PI/180;for(let i=0;i<=n;i++){const a=i/n*TAU;P.push(Math.sin(a)*R_,Math.tan(la)*R_,Math.cos(a)*R_);U.push(-i/n*3,j/m)}}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;I.push(a,a+1,b,b,a+1,b+1)}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
 uKj.uFt.value=uFt;KJT=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:uKj,side:THREE.DoubleSide,transparent:true,depthWrite:false,vertexShader:'varying vec2 vU;varying vec3 vD;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vD=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform vec3 uFt;
`+GLF+`uniform sampler2D tA,tB,tL,tL2;uniform float uFj;uniform vec3 uAm,uSu,uDm;uniform vec2 uSd;uniform float uHz,uMl,uKl,uKy;varying vec2 vU;varying vec3 vD;
void main(){vec4 a=texture2D(tA,vU);if(a.a<.02)discard;vec3 b=texture2D(tB,vU).rgb;vec2 d=normalize(vD.xz);float c=dot(d,uSd),la=vD.y/length(vD.xz);
vec3 al=pow(a.rgb,vec3(2.2));float lu=dot(al,vec3(.25,.6,.15))+.004,s=pow(b.r,2.2)*1.6;
/* gedung di seberang matahari kena cahaya depan, yang searah matahari tinggal siluet */
float w=smoothstep(.62,-.45,c);vec3 k=al*uAm*1.9+al/lu*s*uSu*w;
/* udara: makin jauh makin larut ke warna langit di cakrawala, di arah yang sama */
vec2 su=vec2(acos(clamp(c,-.999,.999))/3.14159,.035);vec3 hz=mix(texture2D(tL,su).rgb,texture2D(tL2,su).rgb,uFj);hz=pow(hz,vec3(2.2))*uDm;
float f=1.-exp(-(b.b*b.b*.9+b.b*.35)*uHz*(1.+.9*max(c,0.)));f=clamp(f+.55*exp(-max(la,0.)*38.)*min(uHz*.5,.9)+uKy*exp(-max(la,0.)*14.),0.,1.);
k=mix(k,hz,f);
float r=fract(sin(dot(floor(vU*vec2(4096.,512.)/3.),vec2(12.9898,78.233)))*43758.5453);
k+=mix(vec3(1.,.66,.30),vec3(.86,.93,1.),step(.72,r))*b.g*uMl*(1.-.5*f)*.95;k*=1.+uKl*1.2;
gl_FragColor=vec4(pow(clamp(k,0.,1.),vec3(1./2.2)),a.a*smoothstep(-.021,-.012,la));gl_FragColor.rgb=ftG(gl_FragColor.rgb,uFt);}`}));KJT.frustumCulled=false;KJT.renderOrder=-69;KJT.visible=false;scn.add(KJT)}
/* ---------------- pendar matahari dan sinar yang menembus kabut ---------------- */
let MTH=null,SNR=null;const texGlow=()=>tek('pendar',()=>tx(kvs(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=20;i++){const u=i/20;g.addColorStop(u,`rgba(255,255,255,${(Math.pow(1-u,2.6)).toFixed(4)})`)}x.fillStyle=g;x.fillRect(0,0,128,128)}),0));
const BAH=(o)=>new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false,...o});
function siapMatahari(){MTH=new THREE.Group;for(const[s,o,c]of[[620,.5,'#ffb765'],[150,.9,'#fff0c8']]){const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s),BAH({map:texGlow(),color:c,opacity:o}));m.userData.o=o;m.renderOrder=-64;m.frustumCulled=false;MTH.add(m)}MTH.visible=false;scn.add(MTH);
 const t=tek('sinar',()=>tx(kvs(64,128,x=>{const g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.3,'rgba(255,255,255,.7)');g.addColorStop(.55,'rgba(255,255,255,1)');g.addColorStop(.75,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,128);x.globalCompositeOperation='destination-in';const v=x.createLinearGradient(0,0,0,128);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(.25,'rgba(0,0,0,.9)');v.addColorStop(.7,'rgba(0,0,0,.7)');v.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=v;x.fillRect(0,0,64,128)}),0));
 SNR=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),BAH({map:t,side:THREE.DoubleSide}),16);SNR.setColorAt(0,new THREE.Color(1,1,1));SNR.frustumCulled=false;SNR.renderOrder=7;SNR.visible=false;scn.add(SNR)}
const _ax1=new THREE.Vector3,_ax2=new THREE.Vector3,_ax3=new THREE.Vector3;
/* dipanggil tiap gambar, sesudah kamera jadi */
function gambarHD(){if(!SNR){if(!HDL[AKT?.sk?.j]?.gl&&!AKT?.sk?.fj)return;siapMatahari()}const o=nyingsing(AKT.sk),K=o.K||HDL[o.j]||{},on=!o.gelap&&K.sr&&run.c!=='kabin'&&!irit&&st!=='hasil';SNR.visible=!!on;if(!on)return;
 const S_=_ax1.set(sun.position.x-sun.target.position.x,0,sun.position.z-sun.target.position.z),l=S_.length()||1;S_.multiplyScalar(1/l);const el=.42;_ax1.set(S_.x*Math.cos(el),Math.sin(el),S_.z*Math.cos(el));const y=YAW(AKT)+(AKT.kend||run.M.kend?WR:0),dr=run.M.kend?9:5.5;W(0,P.z);_kv.set(WX,0,WZ).applyMatrix4(AKT.G.matrix);const bx=_kv.x,bz=_kv.z,by=AKT.G.matrix.elements[13],fx_=-Math.sin(y),fz=-Math.cos(y),rx=Math.cos(y),rz=-Math.sin(y);
 _ax3.set(-cam.matrixWorld.elements[8],-cam.matrixWorld.elements[9],-cam.matrixWorld.elements[10]);const hd=cl(_ax3.x*S_.x+_ax3.z*S_.z,0,1);let n=0;for(let i=0;i<16;i++){const q=i*dr+((-P.z*-1)%dr),z=6+i*dr-((((-P.z)%dr)+dr)%dr),id=i+Math.floor(-P.z/dr),h=((Math.sin(id*127.1)*43758.5)%1+1)%1,x=(h-.5)*(run.M.kend?26:13),w=1.1+h*2.2,L=run.M.kend?30:17;if(z<3)continue;const px=bx+fx_*z+rx*x,pz=bz+fz*z+rz*x;
  _ax2.set(cam.position.x-px,cam.position.y-by-4,cam.position.z-pz).cross(_ax1).normalize();_kv.copy(_ax2).cross(_ax1).normalize();_mv.makeBasis(_ax2,_ax1,_kv);_m.copy(_mv).scale(_s.set(w*(run.M.kend?1.8:1),L,1)).setPosition(px+_ax1.x*L*.42,by+_ax1.y*L*.42,pz+_ax1.z*L*.42);SNR.setMatrixAt(n,_m);const a=K.sr*(.05+.13*hd)*(.6+.4*Math.sin(T*.5+id*1.7))*Math.min(1,(z-3)/6)*(1-i/17);SNR.setColorAt(n++,_k.setRGB(a,a*.78,a*.42))}
 SNR.count=n;SNR.instanceMatrix.needsUpdate=true;SNR.instanceColor.needsUpdate=true}
/* fajar menyingsing ikut jam di layar: 05.35 masih gelap, 06.50 matahari sudah naik */
const fajarKini=()=>{const a=cl((jamKini()[0]-335)/75,0,1);return a*a*(3-2*a)};
function nyingsing(o){const b=o.fj;if(!b)return o;const m=fajarKini();if(m<.004)return o;if(m>.996)return b;const q=o.cm||(o.cm={...o,fj:null,f:o.f.clone(),ms:o.ms.clone(),mh:o.mh.clone(),mg:o.mg.clone(),ar:[0,0,0],K:{}});if(q.mx===m)return q;q.mx=m;q.j=m<.5?'subuh':'fajar';for(const k of['f','ms','mh','mg'])q[k].lerpColors(o[k],b[k],m);for(const k of['n','u','hi','si'])q[k]=lerp(o[k],b[k],m);for(let i=0;i<3;i++)q.ar[i]=lerp(o.ar[i],b.ar[i],m);
 const A=HDL.subuh,B=HDL.fajar,K=q.K;for(const k of['am','su'])K[k]=A[k].map((v,i)=>lerp(v,B[k][i],m));for(const k of['hz','sk','kb','ml','gl','sr'])K[k]=lerp(A[k]||0,B[k]||0,m);K.sf='#'+_k.set(A.sf).lerp(_kf.set(B.sf),m).getHexString();return q}
const _kf=new THREE.Color;let DMF=null;
function domeFajar(o){if(!DMF){if(!o.mx)return;DMF=new THREE.Mesh(dome.geometry,gradasi(new THREE.MeshBasicMaterial({map:tLangit('fajar'),side:THREE.DoubleSide,fog:false,depthWrite:false,toneMapped:false,transparent:true})));DMF.renderOrder=-69.8;DMF.frustumCulled=false;dome.add(DMF);DMF.updateMatrixWorld(true)}DMF.visible=!!o.mx;if(o.mx){DMF.material.opacity=o.mx;DMF.material.map=tLangit('fajar')}}
/* dipanggil dari pakaiSk: y = arah hadap babak */
function pasangHD(o,c){const K=o.K||HDL[o.j]||HDL.cerah,g=o.gelap,n=Math.sin(YAW(c)),k=Math.cos(YAW(c)),sx_=o.ar[0]*k+o.ar[2]*n,sz=-o.ar[0]*n+o.ar[2]*k,l=Math.hypot(sx_,sz)||1;uMl.value=g?0:(K.ml||0)*(K===HDL.fajar&&run.lvl!=null?1-.8*cl((jamKini()[0]-410)/50,0,1):1);const kt=c===AKT?kbK:0;
 if(KJA){if(!KJT)siapKota();KJT.visible=!g;if(!g){KJT.position.copy(cam.position);isi3(uKj.uAm.value,K.am);isi3(uKj.uSu.value,K.su);uKj.uSd.value.set(sx_/l,sz/l);uKj.uHz.value=K.hz;uKj.tL.value=dome.material.map;uKj.tL2.value=o.mx?tLangit('fajar'):dome.material.map;uKj.uFj.value=o.mx||0;uKj.uDm.value.copy(dome.material.color);uKj.uKl.value=uKl.value;uKj.uKy.value=(K.kb?.25:0)+kt*.9}}
 const sf=K.sf&&!g;isi3(uSf,hx3(K.sf||'#ffffff'));uKb.x=sf?K.sk*(1-.5*kt):0;uKb.y=g?0:(run.c==='kabin'&&c===AKT?0:(K.kb||0))+kt*(run.M?.kend?.052:.085);const e=cam.matrixWorldInverse.elements,M=c.G.matrix.elements;const sl=Math.hypot(sx_,o.ar[1]*.35,sz),a=sx_/sl,b=o.ar[1]*.35/sl,d=sz/sl;uSv.x=e[0]*a+e[4]*b+e[8]*d;uSv.y=e[1]*a+e[5]*b+e[9]*d;uSv.z=e[2]*a+e[6]*b+e[10]*d;uUv.x=e[4];uUv.y=e[5];uUv.z=e[6];uKb.z=cam.position.y-M[13];
 if(MTH||K.gl&&!g){if(!MTH)siapMatahari();MTH.visible=!!K.gl&&!g;if(MTH.visible){/* letak matahari di gambar langit: 4 derajat buat fajar */const h=o.j!=='pagi'?lerp(-.03,.07,o.mx||1):.62,q=1150;MTH.position.set(cam.position.x+sx_/l*q*Math.cos(h),q*Math.sin(h)+cam.position.y*.3,cam.position.z+sz/l*q*Math.cos(h));MTH.quaternion.copy(cam.quaternion);for(const m of MTH.children)m.material.opacity=m.userData.o*K.gl*(1-.7*kt)}}}
/* ---------------- lampu jendela di gedung dekat ---------------- */
function nyalain(m,pc,sp){const h=m.onBeforeCompile,k=m.customProgramCacheKey.call(m);m.onBeforeCompile=q=>{h.call(m,q);q.uniforms.uMl=uMl;q.fragmentShader='uniform float uMl;\n'+q.fragmentShader.replace('#include <output_fragment>',`if(uMl>.01){vec2 nC=floor(vUv*${pc});float nV=dot(vColor,vec3(37.,91.,53.)),nA=fract(sin(dot(nC,vec2(41.31,289.17))+nV)*43758.5453),nB=fract(sin(dot(nC,vec2(97.13,13.71))+nV*1.7)*24634.6345),nL=fract(sin(nC.y*17.3+nV)*1543.21);
float nG=smoothstep(.35,.62,fK.b)+${sp}*(1.-fK.r)*step(fK.b,.35);float nO=step(1.-(.10+.34*uMl)-.25*step(.86,nL),nA);
outgoingLight+=mix(vec3(1.,.62,.26),vec3(.78,.9,1.),step(.68,nB))*nG*nO*(.35+.75*nB)*uMl*1.15;}
#include <output_fragment>`)};m.customProgramCacheKey=()=>k+'+jendela';return m}
/* ---------------- lampu jalan dan bohlam gang ---------------- */
let LPJ=null;/* [x,y,z,jenis] jenis 0 tiang jalan, 1 bohlam */
const MLP=()=>KM.mlp||(KM.mlp=Object.assign(new THREE.PointsMaterial({map:texGlow(),size:3.4,sizeAttenuation:true,color:'#ffd08a',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}))),MLG=()=>KM.mlg||(KM.mlg=BAH({map:texGlow(),color:'#ff9f45',opacity:.5}));
function pasangLampu(g){const A=LPJ||[];LPJ=null;if(!A.length)return;const p=new THREE.BufferGeometry;p.setAttribute('position',new THREE.Float32BufferAttribute(A.flatMap(a=>[a[0],a[1],a[2]]),3));const q=new THREE.Points(p,MLP());q.frustumCulled=false;q.renderOrder=5;q.userData.lmp=1;const pg=new THREE.PlaneGeometry(1,1);pg.rotateX(-Math.PI/2);const I=new THREE.InstancedMesh(pg,MLG(),A.length);A.forEach(([x,y,z,j],i)=>{const s=j?8.5:16;_m.makeScale(s,1,s).setPosition(x,.05+(i%5)*.004,z);I.setMatrixAt(i,_m)});I.frustumCulled=false;I.renderOrder=2;I.userData.lmp=1;g.add(q,I)}
/* tali bohlam di gang, buat jalan sebelum terang */
function bohlam(b,gl,L,x=3.05,jr=10.5,y=2.7){for(let z=-4,i=0;z>-L+6;z-=jr,i++){const s=i%2?1:-1;b.box(s*(x+.28),y+.25,z,.6,.035,.035,'#3a3f42');b.cyl(s*x,y+.08,z,.05,.05,.16,'#2a2e30',6);gl.sph(s*x,y-.02,z,.11,'#ffe7b0',1,1,1,1,0,8);LPJ?.push([s*x,y-.02,z,1])}}
