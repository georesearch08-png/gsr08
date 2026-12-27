"use strict";
/* Suara orang: satu berkas mp3 berisi semua ucapan, dipotong menurut suara.json
   [mulai, lama, teks, logat b/j, kelamin L/P]. */
let UC={},SA=null,SB=null,SBp=0,SV=null,omAkhir=0;const KAT={};
async function muatSuara(){try{const[j,a]=await Promise.all([fetch('suara.json').then(r=>r.json()),fetch('suara.mp3').then(r=>r.arrayBuffer())]);SA=a;UC=j;for(const k in UC){const c=k.split('_')[1].replace(/\d+$/,'');(KAT[c]=KAT[c]||[]).push(k)}KAT.sopir=['b_marah1','j_sopir'].filter(k=>UC[k])}catch{}}
function siapSuara(){if(SA&&AC&&!SB&&!SBp){SBp=1;try{AC.decodeAudioData(SA.slice(0)).then(b=>{SB=b;SV=AC.createGain();SV.gain.value=1.9;SV.connect(FG)}).catch(()=>{})}catch{}}}
/* ucapkan satu kalimat; musik mengecil sebentar */
function ngomong(id,paksa){const u=UC[id];siapSuara();if(!u||!AC||!S.snd||!SB||AC.state!=='running')return false;const t=AC.currentTime;if(t<omAkhir&&!paksa)return false;try{const s=AC.createBufferSource(),q=AC.createGain();s.buffer=SB;s.playbackRate.value=.98+R()*.05;q.gain.value=1;s.connect(q);q.connect(SV);s.start(t,u[0],u[1]+.05);omAkhir=t+u[1]+.12;MG.gain.setTargetAtTime(.2,t,.03);MG.gain.setTargetAtTime(.62,omAkhir,.18);return true}catch{return false}}
/* pilih acak dari satu jenis ucapan, menurut kelamin yang bicara, jeda minimal cd detik */
const omT={};
function omong(kat,jk,cd=1.2){const a=(KAT[kat]||[]).filter(k=>!jk||UC[k][4]===(jk==='m'?'L':'P'));if(!a.length)return null;if(T-(omT[kat]??-99)<cd)return null;let id=pick(a);if(a.length>1&&id===omT.akhir)id=a[(a.indexOf(id)+1)%a.length];if(!ngomong(id)&&S.snd&&SB)return null;omT[kat]=T;omT.akhir=id;return id}
const JRS={'Stasiun Bekasi':'b_stasiun','Stasiun Depok':'b_stasiun','Stasiun Bogor':'b_stasiun','Stasiun Tangerang':'b_stasiun','Bekasi Barat':'b_bekasi',Sawangan:'b_sawangan','Botani Square':'b_botani'};
function panggil(){let id=null;if(run.k==='akt')id=JRS[run.tuju];else if(run.k==='jak')id=pick(['b_naik1','b_naik2']);else if(run.s.j==='st'&&R()<.75)id=pick(KAT.dagang||['']);if(id&&UC[id]&&(ngomong(id)||!S.snd))toast('"'+UC[id][2]+'"',2.2)}
/* rintik hujan */
let RT_=null,rtk=0;
function rintik(v){if(!AC||!nb||v===rtk)return;if(!RT_){const s=AC.createBufferSource(),f=AC.createBiquadFilter();RT_=AC.createGain();RT_.gain.value=0;s.buffer=nb;s.loop=true;f.type='highpass';f.frequency.value=2600;s.connect(f);f.connect(RT_);RT_.connect(FG);s.start()}rtk=v;RT_.gain.setTargetAtTime(v?.075:0,AC.currentTime,.4)}

/* ================= tantangan =================
   n: tulisan, len: panjang daerah tanpa kerumunan biasa, s: jenis ucapan,
   susun: taruh benda dari awal, mulai/up: jalannya, up mengembalikan 1 kalau selesai */
const lewat_=(t,len)=>P.z<t.z-len,klakson=(f=520)=>{tone(f,.16,'square',.13);tone(f*1.26,.16,'square',.1);tone(f,.24,'square',.13,0,AC?AC.currentTime+.22:0);tone(f*1.26,.24,'square',.1,0,AC?AC.currentTime+.22:0)};
const kejar=(jrk,v,b,tl)=>({mulai(t){t.n=run.lv>.45?2:1;t.i=0;t.nx=0;t.jd=[]},up(t){
 if(t.i<t.n&&t.t>=t.nx){const x=cl(P.x,-b,b);run.pn.push({x,z:P.z-(run.M.kend?9:4),n:run.M.kend?11:9,d:run.M.kend?4.6:3.3,t:T,l:tl+jrk/(v+run.V)+.15,s:run.M.kend?1.25:.95});t.jd.push([t.t+tl,x]);t.nx+=tl+(run.M.kend?jrk/(v+run.V)+.15:.35);t.i++;klakson(t.i>1?600:520)}
 while(t.jd.length&&t.t>=t.jd[0][0]){const x=t.jd.shift()[1],e=barang('ojol',x,P.z-jrk,-v,R()<.6?0:1);e.gy=0;e.galak=1;laju_()}
 return t.i>=t.n&&!t.jd.length&&t.t>tl*t.n+1&&!E.some(e=>e.galak&&!e.hit&&e.z<P.z+1)}});
const laju_=()=>tone(150,.9,'sawtooth',.09,260);
const TG={
 motor:{c:'kaki',n:'Awas, motor naik trotoar!',len:30,s:'motor',...kejar(44,10,1.85,.95)},
 lawan:{c:'van',n:'Awas, motor lawan arah!',len:58,s:'awasmotor',...kejar(78,13,2.2,1)},
 panas:{c:'kaki',n:'Awas, air panas mau lewat!',len:31,s:'panas',susun(t,tr){t.s=R()<.5?-1:1;[[t.s,14.5],[-t.s,23.5]].forEach(([s,j],i)=>{tr('gerobak',s*2.5,t.z-j,{x2:{ev:t,sd:s,i,rot:Math.PI/2}});tr('orang',s*3.25,t.z-j,{kl:'jalan',rot:s*Math.PI/2,x2:{ev:t,sd:s,i,laju:0}})})},up(t){for(const e of E)if(e.ev===t&&!e.hit&&!e.minggir){const j=t.t>e.i*.95&&e.x0*e.sd>-2.7;e.lat=j?-e.sd*1.75:0;if(e.t==='orang')e.laju=j?1.5:0}return lewat_(t,29)}},
 rombong:{c:'kaki',n:'Rombongan lewat, cari celahnya!',len:33,s:'rombong',susun(t,tr,lv){let g=rnd(-1,1);[13,19.5,26].forEach(j=>{g=cl(g+pick([-1,1])*rnd(.8,1.5),-1.5,1.5);const ph=R()*6;for(let x=-2.75;x<2.8;x+=.68)if(Math.abs(x-g)>1.06-lv*.12)tr('orang',x,t.z-j,{v:.9,x2:{ph,gy:.72,om:1.25}})})},up:t=>lewat_(t,31)},
 rem:{c:'kabin',n:'Rem mendadak! Ke lingkaran!',len:17,dp:3.5,s:'rem',mulai(t){t.x=P.x>0?-1.02:1.02;t.T=1.65;run.cin={x:t.x,t:T}},up(t){if(t.t<t.T){run.cin.p=t.t/t.T;return 0}if(!t.rm){t.rm=1;run.cin=null;run.rem=1;hiss(.7,.34,2300);tone(1900,.6,'sawtooth',.05,700);const ok=Math.abs(P.x-t.x)<.46;try{navigator.vibrate?.(40)}catch{}if(!ok){run.nabrak++;run.kombo=0;P.stun=.75;P.v*=.25;me.o.kaget(1.2);pop('Kepental!','#ff8a7d',2,27);fx.hit()}else{P.v*=.8;t.bonus=1}}return t.t>t.T+.5}},
 mati:{c:'kabin',n:'Lampu gerbong mati!',len:0,s:'mati',mulai(){run.glt=1;tone(320,.5,'sawtooth',.1,60)},up(t){if(t.t>3.9)run.glt=0;return t.t>4.4}},
 arus:{c:'kabin',n:'Penumpang baru masuk!',len:30,s:'misi_',susun(t,tr,lv){let g=0;[10,15,20,25].forEach(j=>{g=cl(g+pick([-1,1])*rnd(.7,1.3),-.85,.85);if(Math.abs(g)<.3)g=.5*pick([-1,1]);for(const s of [-1,1])for(let x=g+s*(.77-lv*.05);Math.abs(x)<1.42;x+=s*.58)tr('orang',x,t.z-j+rnd(-.25,.25),{v:-1.25})})},up:t=>lewat_(t,27)},
 galian:{c:'jalan',n:'Ada galian, pindah jalur!',len:78,s:'galian',susun(t,tr,lv){const s=t.s=R()<.5?-1:1,b=run.c==='bus'?4.6:3.3,q=run.c==='bus'?1:.7;tr('rambu',s*(b-1.2),t.z-24*q,{x2:{tembok:1,rot:0}});for(let i=0;i<7;i++)tr('cone',s*(b-(b-.45)*i/6),t.z-(28+i*3.3)*q,{x2:{tembok:1,rot:0}});for(let i=0;i<10;i++)tr('blok',s*.42,t.z-(51+i*2.7)*q,{x2:{tembok:1,rot:0}})},up:t=>lewat_(t,run.c==='bus'?80:58)},
 nyelonong:{c:'bus',n:'Awas, motor nyelonong!',len:72,s:'awasmotor',mulai(t){t.i=0;t.sd=R()<.5?-1:1;$('#awas').lastChild.textContent='Motor nyelonong dari '+(t.sd>0?'kanan!':'kiri!');klakson(640)},up(t){if(t.i<2&&t.t>.3+t.i*1.25){const s=t.i?-t.sd:t.sd,e=barang('ojol',s*5.6,P.z-38,9,t.i%2);e.gy=0;e.lat=-s*2.4;e.miring=s;e.ev=t;t.i++;if(t.i===2)klakson(560)}for(const e of E)if(e.ev===t&&!e.hit){if(e.x0*e.miring<-5.6)e.lat=0;e.rot=e.lat?e.miring*.32:0}return lewat_(t,70)}},
 banjir:{c:'bus',n:'Banjir! Cari jalan yang kering!',len:112,s:'banjir',bangun(t){t.x=pick([-2.3,0,2.3]);const L=new Lar;for(const[a,b]of[[-5.6,t.x-1.75],[t.x+1.75,5.4]]){if(b-a<.4)continue;const S=[[],[]];for(let i=0;i<=16;i++){const z=t.z-42-i*3,w=Math.sin(i*1.7)*.28;W(a-w*.4,z);S[0].push([WX,WZ]);W(b+(a<-5?w*.35:0),z);S[1].push([WX,WZ])}for(let i=0;i<16;i++){const p=[S[0][i],S[1][i],S[1][i+1],S[0][i],S[1][i+1],S[0][i+1]];for(const q of p)L.v(q[0],0,q[1],0,1,0,q[0]/6,q[1]/6)}}const m=L.mesh(datar('banjir',12,tTanah,{color:col('#6f5c3a'),envMap:cube(),combine:THREE.MixOperation,reflectivity:.17,side:THREE.DoubleSide}));if(m)dn.g.add(m)},mulai(t){run.pn.push({x:t.x,z:t.z-14,n:16,d:4.6,t:T,l:4.1,s:1.25,h:1})},up(t){const d=P.z<t.z-41&&P.z>t.z-90;const b=d&&Math.abs(P.x-t.x)>.9;if(b&&!run.basah){hiss(.5,.4,900);if(!t.gagal){t.gagal=1;run.kombo=0;pop('Kena banjir!','#ff8a7d',2,26)}}run.basah=b?1:0;if(b&&R()<.7)cipratan(5);return P.z<t.z-91&&!(run.basah=0)}},
 ayam:{c:'van',n:'Ayam nyebrang!',len:52,s:'ayam',susun(t,tr){t.s=R()<.5?-1:1;for(let i=0;i<6;i++)tr('ayam',t.s*(2.9+rnd(0,.5)),t.z-34-rnd(-3,3)-(i>3?7:0),{x2:{ev:t,i,rot:t.s*Math.PI/2}})},up(t){for(const e of E)if(e.ev===t&&!e.minggir)e.lat=t.t>.25+e.i*.12&&e.x0*t.s>-3.1?-t.s*(2.1+e.i*.16):0;return lewat_(t,48)}},
 jemput:{c:'van',n:'Ada penumpang! Merapat ke kiri',len:54,s:'kiri',hijau:1,susun(t,tr){tr('orang',-3.25,t.z-40,{kl:'dadah',rot:Math.PI,x2:{ev:t,naik:1}})},mulai(t){run.pn.push({x:-2.25,z:t.z-10,n:8,d:4.4,t:T,l:3.2,s:1.2,h:1})},up(t){const e=E.find(e=>e.ev===t);if(e&&!t.dpt&&Math.abs(P.z-e.z)<2.4&&P.x<-1.35){t.dpt=1;lepasin(e);E.splice(E.indexOf(e),1);run.skor+=300;fx.good();P.v*=.6;pop('Naik satu! +300','#8ff0b4',2,26)}if(P.z<t.z-43){t.gagal=!t.dpt;return 1}return 0}}
};
const PIL={kaki:['motor','panas','rombong'],kabin:['rem','mati','arus'],bus:['galian','nyelonong','banjir'],van:['ayam','lawan','jemput','galian']};
/* rencana satu babak: jenisnya digilir supaya tidak berulang dalam satu perjalanan */
function rencana(){const c=run.c,L=run.Lz,sl=run.pil?[-18]:c==='kaki'?(run.lv<.25?[-24]:[-19,-52]):c==='kabin'?[-19,-54]:c==='bus'?[-.15*L,-.42*L,-.69*L]:[-.13*L,-.4*L,-.67*L],o=[];for(const z of sl){const kd_=c==='bus'||c==='van',n_=o.length;if(kd_&&(n_===0||n_===2&&R()<.5)){/* tiap naik bus atau angkot pasti ada yang minta jalan */if(!run.tas.drt?.length)run.tas.drt=DRR.slice().sort(()=>R()-.5);o.push({k:run.tas.drt.shift(),z,on:0,t:0});continue}let b=run.tas[c];if(!b?.length)b=run.tas[c]=PIL[c].slice().sort(()=>R()-.5);let k=b.shift();if(o.length&&o[o.length-1].k===k&&b.length){b.push(k);k=b.shift()}if((k==='panas')&&['krl','mrt','lrt'].includes(run.k)&&b.length&&R()<.5){b.push(k);k=b.shift()}o.push({k,z,on:0,t:0})}if(run.pil)o.push({k:'jalur',z:run.pil.z0+22,on:0,t:0});return o}
function awas(s,hijau){const e=$('#awas');e.lastChild.textContent=s;e.className=hijau?'hj':'';void e.offsetWidth;e.classList.add('on');awT=2}let awT=0;
function tantang(dt){
 siapSuara();if(awT>0&&(awT-=dt)<=0)$('#awas').classList.remove('on');
 run.rem=Math.max(0,(run.rem||0)-dt*1.25);if(run.gl!==run.glt){run.gl=Math.abs(run.gl-run.glt)<.02?run.glt:lerp(run.gl,run.glt,1-Math.exp(-dt*9))}
 for(const c of CP)if(c.t<1)c.t+=dt*1.5;
 if(st!=='lari'||run.turun)return;
 if(!run.jual&&run.c==='kabin'&&run.tt>.9){run.jual=1;const id=siapaO().ms;if(ngomong(id))pop(UC[id][2],'#fff',1.95,22)}
 if(run.hujan&&!run.hjn&&run.tt>.5){run.hjn=1;const id=omong('hujan',null,0);awas('Hujan, jalannya licin!');if(id)toast('"'+UC[id][2]+'"',2)}
 if(!run.mct&&run.M.kend&&run.tt>.8&&MCT.m>.5){run.mct=1;if(R()<.75){const id=omong('macet',null,0);if(id)toast('"'+UC[id][2]+'"',2)}}
 for(const t of run.tg){const q=TG[t.k];
  if(!t.on&&P.z<t.z){t.on=1;t.t=0;t.h0=run.nabrak;run.ev=t;run.rint++;awas(q.n,q.hijau);if(!q.hijau)[0,.14].forEach(d=>tone(1180,.1,'square',.1,0,AC?AC.currentTime+d:0));else fx.ok();q.mulai?.(t);if(q.s&&q.s!=='misi_')setTimeout(()=>omong(q.s,null,0),q.s==='kiri'?0:160)}
  if(t.on===1){t.t+=dt;if(run.gagal&&run.ev===t){t.gagal=1;run.gagal=0}if(q.up(t,dt))nilaiT(t)}}
}
let gwT=0;
function nilaiT(t){t.on=2;if(run.ev===t)run.ev=null;const ok=!t.gagal&&run.nabrak===t.h0;if(!ok)return;run.lolos++;run.skor+=400;pop('Lolos! +400','#8ff0b4',2.2,29);fx.ok();if(R()<.55)setTimeout(()=>omong('lolos',null,5),200)}
function tutupT(){for(const t of run.tg)if(t.on===1)nilaiT(t);run.cin=null;run.glt=0;run.basah=0;run.pn=[];$('#awas').classList.remove('on')}
/* ================= gambar: panah jalur, lingkaran pegangan, hujan, cipratan ================= */
let PN=null,CN=null,HJ_=null,CI=null;const CP=[...Array(48)].map(()=>({t:1}));
function siapT(){if(PN)return;
 const tp=tx(kvs(64,64,x=>{x.fillStyle='#fff';x.beginPath();x.moveTo(6,44);x.lineTo(32,12);x.lineTo(58,44);x.lineTo(58,58);x.lineTo(32,28);x.lineTo(6,58);x.closePath();x.fill()}),0),g=new THREE.PlaneGeometry(1.3,1.3);g.rotateX(-Math.PI/2);PN=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:tp,transparent:true,depthWrite:false,fog:false,toneMapped:false}),60);PN.frustumCulled=false;PN.renderOrder=2;PN.count=0;PN.setColorAt(0,new THREE.Color(1,1,1));milik.push(PN);
 CN=new THREE.Group;const r=new THREE.RingGeometry(.40,.5,40);r.rotateX(-Math.PI/2);const d=new THREE.CircleGeometry(.4,30);d.rotateX(-Math.PI/2);const mb_=o=>new THREE.MeshBasicMaterial({color:'#ffc526',transparent:true,opacity:o,depthWrite:false,fog:false,toneMapped:false});CN.add(new THREE.Mesh(r,mb_(1)),new THREE.Mesh(d,mb_(.35)));const pl=new THREE.Mesh(new THREE.CylinderGeometry(.028,.028,3.1,10),mb_(.95));pl.position.y=1.55;CN.add(pl);CN.position.y=.03;CN.visible=false;CN.children.forEach(m=>m.renderOrder=2);milik.push(CN);
 const p=[];for(let i=0;i<460;i++){const x=(R()-.5)*15,y=R()*11,z=-R()*24+3;for(const o of [0,11])p.push(x,y+o,z,x+.05,y+o+.42,z)}const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(p,3));HJ_=new THREE.LineSegments(h,new THREE.LineBasicMaterial({color:'#e6eef2',transparent:true,opacity:.42,depthWrite:false,fog:false}));HJ_.frustumCulled=false;HJ_.visible=false;HJ_.renderOrder=4;scn.add(HJ_);
 CI=new THREE.InstancedMesh(new THREE.SphereGeometry(.09,5,4),new THREE.MeshLambertMaterial({color:'#cfd3c6',transparent:true,opacity:.8}),CP.length);CI.frustumCulled=false;CI.count=0;milik.push(CI);ikut()}
function cipratan(n){let i=0;for(const c of CP)if(c.t>=1&&i<n){i++;const s=pick([-1,1]);W(P.x+s*1.35,P.z+rnd(-4,4));Object.assign(c,{t:0,x:WX,z:WZ,vx:Math.cos(WR)*s*rnd(2,5),vz:-Math.sin(WR)*s*rnd(2,5),vy:rnd(3,5.5),s:rnd(.7,1.9)})}}
function gambarT(){if(!PN)siapT();let n=0;run.pn=run.pn.filter(p=>T-p.t<p.l);
 for(const p of run.pn){const u=T-p.t;for(let i=0;i<p.n&&n<60;i++){const z=p.z-i*p.d;if(z>P.z+2)continue;const a=.55+.45*Math.sin(u*13+(p.h?-1:1)*i*.9);W(p.x,z);_m.compose(_p.set(WX,.035,WZ),_q.setFromEuler(_e.set(0,WR+(p.h?0:Math.PI),0)),_s.setScalar(p.s*(.8+.25*a)*Math.min(1,u*8)));PN.setMatrixAt(n,_m);PN.setColorAt(n,_k.copy(col(p.b?(Math.floor(u*7)+i)%2?'#ff2a1c':'#2a62ff':p.h?'#18d468':'#ff2a1c')).multiplyScalar(.6+.4*a));n++}}
 PN.count=n;if(n){PN.instanceMatrix.needsUpdate=true;PN.instanceColor.needsUpdate=true}
 const c=run.cin;CN.visible=!!c&&st==='lari';if(CN.visible){W(c.x,P.z-.35);CN.position.set(WX,.03,WZ);const q=1+.18*Math.sin(T*14);CN.children[0].scale.set(q,1,q);const ok=Math.abs(P.x-c.x)<.46;for(const m of CN.children)m.material.color.copy(col(ok?'#1fd66b':'#ffb400'));CN.children[1].scale.setScalar(.2+.8*(c.p||0))}
 HJ_.visible=!!run.hujan&&!['home','selesai','hasil'].includes(st);if(HJ_.visible){HJ_.position.set(cam.position.x,-((T*15)%11),cam.position.z);HJ_.rotation.y=YAW(AKT)+(run.M.kend?WR:0)}
 let k=0;for(const c of CP)if(c.t<1){const u=c.t/1.5;_m.makeScale(c.s,c.s,c.s);_m.setPosition(c.x+c.vx*u,.1+c.vy*u-9*u*u,c.z+c.vz*u);CI.setMatrixAt(k++,_m)}CI.count=k;if(k)CI.instanceMatrix.needsUpdate=true}
const _k=new THREE.Color;
/* suasana hujan: langit kelabu, tanah lebih gelap */
const BSH=['jalan','koridor','busway','trotoar','tanah','gang','trotoar2','kanstin'];
