"use strict";
/* ================= tampilan ala foto =================
   Warna kalem dengan kontras lembut, tembok berlumut dan bernoda air, aspal bekas ban dan tambalan,
   lampu rem menyala, kolong mobil gelap. Semua dihitung di kartu grafis, tanpa lintasan gambar tambahan. */
/* x kepekatan warna, y kontras, z terang */
const uFt={x:.82,y:.24,z:1},uLr={value:1},uRm={value:.6};
const GLF='vec3 ftG(vec3 c,vec3 u){float l=dot(c,vec3(.299,.587,.114));c=clamp(mix(vec3(l),c,u.x)*u.z,0.,1.);c=mix(c,c*c*(3.-2.*c),u.y);return c*mix(vec3(.955,.985,1.045),vec3(1.025,1.,.955),smoothstep(.1,.75,l));}\n';
{const C=THREE.ShaderChunk;C.fog_pars_fragment=C.fog_pars_fragment.replace(/#endif\s*$/,'uniform vec3 uFt;\n'+GLF+'#endif');C.fog_fragment=C.fog_fragment.replace(/#endif\s*$/,'gl_FragColor.rgb=ftG(gl_FragColor.rgb,uFt);\n#endif');for(const k in THREE.ShaderLib){const u=THREE.ShaderLib[k].uniforms;if(u?.fogColor)u.uFt={value:uFt}}}
/* langit tidak kena kabut, jadi gradasinya dipasang sendiri */
function gradasi(m){m.onBeforeCompile=s=>{s.uniforms.uFt={value:uFt};s.fragmentShader='uniform vec3 uFt;\n'+GLF+s.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor.rgb=ftG(gl_FragColor.rgb,uFt);')};m.customProgramCacheKey=()=>'langitfoto';return m}
/* lumut, lelehan air dan cipratan tanah di muka tembok. P posisi, N arah, K kekuatan, kc bagian yang bukan kaca */
const LUMUT=(P,N,K,kc='1.')=>`{vec3 lA=abs(${N});float lV=(1.-step(max(lA.x,lA.z),lA.y))*uLr*${K}*${kc};if(lV>.01&&dot(vViewPosition,vViewPosition)<9000.){lV*=1.-smoothstep(60.,94.,length(vViewPosition));vec2 lU=(lA.x>lA.z?${P}.zy:${P}.xy);float lB=texture2D(tKtr,lU*.057+.21).r,lS=texture2D(tKtr,vec2(lU.x*.62,lU.y*.045)).b,lH=texture2D(tKtr,vec2(lU.x*1.9+.3,lU.y*.09)).b,lG=texture2D(tKtr,lU*.9).g;
float lM=smoothstep(.47,.74,lS*.62+lB*.5+(lG-.5)*.25),lR=smoothstep(.5,.72,lH*.7+lB*.34);
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.37,.38,.34)+vec3(.004,.006,.003),lM*.66*lV);diffuseColor.rgb*=1.-.26*lR*lV;
float lD=1.-smoothstep(.05,1.5,${P}.y+(lB-.5)*1.7);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.5,.47,.42),lD*.6*lV);}}`;
/* pasang lumut di bahan yang sudah punya tambahan sendiri */
function lumutin(m,K,kunci,kc){const h=m.onBeforeCompile,k=Object.hasOwn(m,'customProgramCacheKey')?m.customProgramCacheKey.call(m):'';m.onBeforeCompile=s=>{h.call(m,s);s.uniforms.tKtr=uKtr;s.uniforms.uLr=uLr;s.vertexShader='varying vec3 vLp;varying vec3 vLn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 lP=vec4(position,1.);vec3 lN=normal;\n#ifdef USE_INSTANCING\nlP=instanceMatrix*lP;lN=mat3(instanceMatrix)*lN;\n#endif\nvLp=lP.xyz;vLn=lN;}');
 s.fragmentShader=(s.fragmentShader.includes('sampler2D tKtr')?'':'uniform sampler2D tKtr;\n')+'uniform float uLr;varying vec3 vLp;varying vec3 vLn;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',LUMUT('vLp','vLn',K.toFixed(2),kc)+'\n#include <normal_fragment_begin>')};m.customProgramCacheKey=()=>k+'+lumut'+kunci;return m}
/* aspal: bekas roda memanjang dan tambalan persegi searah jalan */
const ASPALK=`if(dot(vViewPosition,vViewPosition)<6400.){float gS=texture2D(tKtr,vec2(vUv.x*1.7+.13,vUv.y*.03)).r,gT=texture2D(tKtr,vec2(vUv.x*4.9,vUv.y*.07+.4)).g;diffuseColor.rgb*=.80+.36*smoothstep(.28,.74,gS*.6+gT*.4);
vec2 pQ=vUv*vec2(2.35,.72),pC=floor(pQ),pF=fract(pQ);float pH=fract(sin(dot(pC,vec2(41.3,289.1)))*43758.5453);if(pH<.085){vec2 pD=min(pF-.05,.95-pF)*vec2(3.4,11.1);float pE=min(pD.x,pD.y),pI=smoothstep(0.,.06,pE);diffuseColor.rgb*=mix(1.,pH<.05?.72:1.2,pI)*(1.-.42*pI*(1.-smoothstep(.05,.17,pE)));}}`;
/* kanstin hitam putih yang catnya sudah aus */
const KANSTIN=`{float kZ=vUv.y*3.4,kW=clamp(fwidth(kZ)*1.6,0.,1.),kT=mix(step(.5,fract(kZ)),.5,kW),kN=texture2D(tKtr,vKp.xz*.7).g,kO=texture2D(tKtr,vKp.xz*.13).r;diffuseColor.rgb=mix(vec3(.022,.023,.025),vec3(.42,.41,.38)*(.62+.6*kO),kT);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.145,.135),smoothstep(.5,.68,kN*.6+kO*.5)*.75);}`;
const AUS='{float aS=texture2D(tKtr,vKp.xz*.83).g*.55+texture2D(tKtr,vKp.xz*.19).r*.5;if(aS>.66)discard;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.076,.08),smoothstep(.5,.62,aS)*.8);}';
/* ---------------- kolong mobil ---------------- */
const KLG=[],NKLG=170;let KLM=null;
function gambarKolong(){if(!KLM){const t=tx(kvs(64,128,(x,w,h)=>{const d=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=Math.max(0,Math.abs(i/(w-1)*2-1)-.5)/.5,v=Math.max(0,Math.abs(j/(h-1)*2-1)-.74)/.26,r=Math.min(1,Math.hypot(u,v));d.data[(j*w+i)*4+3]=255*Math.pow(1-r,1.6)}x.putImageData(d,0,0)}),0),g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);KLM=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:t,color:'#000000',transparent:true,opacity:.8,depthWrite:false,fog:false,toneMapped:false}),NKLG);KLM.frustumCulled=false;KLM.renderOrder=-47;milik.push(KLM);ikut()}
 const on=!!AKT&&!AKT.sk?.gelap&&run.c!=='kabin';KLM.visible=on;if(!on)return;let n=0;const t=(x,y,z,h,w,l)=>{if(n>=NKLG)return;_m.compose(_p.set(x,y+.03+n*.00006,z),_q.setFromEuler(_e.set(0,h,0)),_s.set(w,1,l));KLM.setMatrixAt(n++,_m)};
 if(run.M.kend&&mb)t(mb.g.position.x,0,mb.g.position.z,mb.g.rotation.y,run.M.hw*2+1,run.M.hl*2+.9);for(const e of E)if(e.t==='mobil'&&!e.hit){W(e.x,e.z);t(WX,0,WZ,WR+(e.rot||0),2.75,(e.hl||2.2)*2+.9)}for(const[x,y,z,h,hl]of KLG)t(x,y,z,h,2.75,hl*2+.9);KLM.count=n;KLM.instanceMatrix.needsUpdate=true}
/* ---------------- deretan toko, pagar berlumut, baliho ---------------- */
const MTKO=()=>KM.mtko||(KM.mtko=(()=>{const m=new THREE.MeshLambertMaterial({map:tg('f-toko',{jepit:1}),vertexColors:true});m.onBeforeCompile=s=>{s.uniforms.uMl=uMl;s.fragmentShader='uniform float uMl;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','{vec4 eT=texture2D(map,vUv);totalEmissiveRadiance+=eT.rgb*(1.-eT.a)*(.14+.8*uMl);}')};m.customProgramCacheKey=()=>'toko';return lumutin(m,.45,'t')})());
/* q: x,y,lebar,tinggi di gambar; A ke B kiri ke kanan dilihat dari depan */
const PTK={toko:[0,1,2,3].map(i=>[i*512,0,512,400]),pagar:[0,400,1024,320],seng:[1024,400,1024,320],bal:[0,1,2,3].map(i=>[i*512,720,512,304])};
function ptk(L,q,A,B,y0,y1,t=PTH){const dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz)||1,n=[-dz/l,0,dx/l],u0=(q[0]+2)/2048,u1=(q[0]+q[2]-2)/2048,v1=1-(q[1]+2)/1024,v0=1-(q[1]+q[3]-2)/1024,V=(P,y,u,v)=>L.v(P[0],y,P[1],...n,u,v,t);V(A,y0,u0,v0);V(B,y0,u1,v0);V(B,y1,u1,v1);V(A,y0,u0,v0);V(B,y1,u1,v1);V(A,y1,u0,v1)}
/* satu sisi jalan: s -1 kiri, 1 kanan; x letak muka toko */
function deretToko(g,b,G,s,x,z0,z1){const L=new Lar,M=[[],[],[],[]];let k=sr()*4|0,j=sr()*3|0;for(let z=z0;z>z1;j++){const AB=(a,c)=>s<0?[[x,a],[x,c]]:[[x,c],[x,a]];
  if(j%4<2){const n=1+(sr()<.65),w=5.3*n,m=z-w/2,h=sx(5.6,10.4);for(let i=0;i<n;i++)ptk(L,PTK.toko[k++%4],...AB(z-i*5.3,z-(i+1)*5.3),0,4.15);b.box(x+s*4.6,0,m,9.1,4.15,w-.04,'#8f8b81');G.kotak(x+s*4.5,4.15,m,9,h,w,1,{f:5});b.box(x-s*.55,4.05,m,1.25,.14,w,'#7d7a71');if(sr()<.6){b.box(x-s*.3,5.1,m,.5,.9,w*.5,['#b5342c','#2a5a9c','#d3a21f','#3c8a5a'][k%4])}for(let i=0;i<4*n;i++)if(sr()<.42)M[sr()*4|0].push([x-s*1.35,z-.9-i*1.25,s*(1.2+sx(-.16,.16))]);z-=w+.1}
  else{const sg=j%4===3,w=10;ptk(L,sg?PTK.seng:PTK.pagar,...AB(z,z-w),0,sg?2.7:2.9);b.box(x+s*.14,0,z-w/2,.22,sg?2.6:2.86,w,sg?'#5b6d79':'#8a877d');if(!sg)b.box(x+s*.1,2.84,z-w/2,.42,.14,w,'#7f7c73');z-=w}}
 const c0=g.children.length;M.forEach((a,i)=>parkir(g,motorP(i),MCAT(),a));for(const m of g.children.slice(c0))m.castShadow=false;const q=L.mesh(MTKO());if(q){q.castShadow=true;g.add(q)}}
/* baliho di tiang, menghadap arah datang */
function baliho(g,b,A){const L=new Lar;A.forEach(([x,z,i,w=6.4,y=5.2,r=0])=>{const h=w*.594,c=Math.cos(r)*w/2,n=Math.sin(r)*w/2;ptk(L,PTK.bal[i%4],[x-c,z+n+.12],[x+c,z-n+.12],y,y+h);b.g(gBox,x,y+h/2,z,'#3a4043',w+.2,h+.2,.2,0,r);for(const e of[-.3,.3])b.cyl(x+e*w*Math.cos(r),0,z-.15-e*w*Math.sin(r),.17,.15,y+.3,'#6d7274',8);b.g(gBox,x,y-.3,z+.5,'#4a5053',w*.96,.06,.7,0,r);for(const e of[-.3,0,.3])b.box(x+e*w,y-.24,z+.8,.3,.12,.16,'#22272a')});const q=L.mesh(MTKO());if(q)g.add(q)}
