"use strict";
/* ================= kendaraan yang minta jalan =================
   ambulans, pemadam, rombongan pejabat (dua pengawal, sedan, dua mobil besar) datang dari belakang. */
const LPA=()=>KM.lpa||(KM.lpa=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false})),LPB=()=>KM.lpb||(KM.lpb=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
const TDR=['PEMADAM','AMBULANS','112','DARURAT'],MTDR=()=>KM.tdr||(KM.tdr=new THREE.MeshLambertMaterial({map:tx(kvs(512,256,x=>{x.textAlign='center';x.textBaseline='middle';TDR.forEach((t,i)=>{x.fillStyle=i===0||i===2?'#c3181c':'#ffffff';x.fillRect(0,i*64,512,64);x.fillStyle=i===0||i===2?'#ffffff':'#c3181c';x.font='400 46px "Bowlby One",sans-serif';x.fillText(t,256,i*64+35)})}),0),side:THREE.DoubleSide}));
/* tulisan menghadap samping (s=±1) atau belakang (s=0) */
const tls=(L,i,x,y,z,w,h,s)=>{const n=s?[s,0,0]:[0,0,1],d=s?[0,-s]:[1,0],V=(a,c)=>L.v(x+d[0]*a*w/2,y+c*h/2,z+d[1]*a*w/2,...n,(a+1)/2*.8+.1,1-(i+(1-c)/2)/4);V(-1,-1);V(1,-1);V(1,1);V(-1,-1);V(1,1);V(-1,1)};
const DRG={};
/* [[bentuk, bahan]...], hw, hl */
function darurat(k){if(DRG[k])return DRG[k];const L0=LOD;LOD=.8;const b=new Bd,A=new Bd,B=new Bd,t=new Lar,mr='#ff2318',br='#2a62ff';let o;
 if(k==='damkar'){const w=2.32;for(const s of[-1,1]){tls(t,0,s*(w/2+.012),.86,.9,2.7,.3,s);for(const[z,y,l]of[[-2.55,2.6,.36],[3.5,2.58,.16]])(s<0?A:B).rb(s*.48,y,z,.78,.22,l,.06,s<0?mr:br)}b.rb(0,2.54,-2.55,1.8,.08,.42,.03,'#20262a');tls(t,0,0,2.36,3.66,1.7,.24,0);o={hw:1.2,hl:3.65,m:'damkar'}}
 else if(k==='ambulans'){const w=1.94;for(const s of[-1,1]){tls(t,1,s*(w/2+.012),2.08,.2,1.5,.24,s);for(const[z,y,q,l]of[[-.75,2.46,.62,.28],[2.36,2.42,.4,.14]])(s<0?A:B).rb(s*.36,y,z,q,.19,l,.05,s<0?mr:br)}b.rb(0,2.39,-.75,1.5,.08,.34,.03,'#20262a');tls(t,1,0,2.2,2.665,1.3,.2,0);o={hw:1,hl:2.65,m:'amb'}}
 else if(k==='patwal'){skuter(b,'#f1f2ee');b.rb(0,.92,.88,.5,.34,.34,.06,'#f1f2ee');for(const s of [-1,1])b.rb(s*.27,.5,.74,.2,.36,.5,.05,'#f1f2ee');b.g(gBox,0,1.36,-.52,'#9fc3cf',.42,.46,.02,-.35);const s=b.geo();s.scale(1.06,.86,.9);for(const e of [-1,1]){(e<0?A:B).rb(e*.17,.78,-.56,.13,.13,.1,.03,e<0?mr:br);(e<0?A:B).rb(e*.13,1.12,.86,.2,.12,.12,.03,e<0?mr:br)}LOD=L0;return DRG[k]={A:[[beku('patwal','motor',0,'mid',0,.47,.09),omat('patwal')],[s,MCAT()],[A.geo(),LPA()],[B.geo(),LPB()]],hw:.42,hl:1.05}}
 else{const sd=k==='sedan',z=sd?-2.3:-2.44,y=sd?.42:.6;for(const s of[-1,1]){(s<0?A:B).box(s*.3,y,z,.2,.09,.05,s<0?mr:br);(s<0?A:B).box(s*.5,sd?1.1:1.62,sd?1.58:2.2,.26,.05,.05,s<0?mr:br)}if(sd){b.cyl(.72,.9,-1.9,.012,.012,.42,'#e9ecec',5);b.box(.72,1.22,-1.81,.01,.08,.2,'#d8201f');b.box(.72,1.14,-1.81,.01,.08,.2,'#ffffff')}A.box(-.35,sd?1.47:1.84,.1,.2,.14,.2,mr);LOD=L0;return DRG[k]={A:[[MOB[k].d,bahanMobil(k,'#08090b')],[b.p.length?b.geo():new THREE.BufferGeometry(),MAT],[A.geo(),LPA()],[B.geo(),LPB()]],hw:.95,hl:2.35}}
 LOD=L0;const tm=t.mesh(MTDR(),{rs:0});return DRG[k]={A:[[MOB[o.m].d,bahanMobil(o.m)],[tm.geometry,MTDR()],[A.geo(),LPA()],[B.geo(),LPB()],[b.geo(),MCAT()]],...o}}
function kirim(k,x,z,v){const D=darurat(k),e=barang('cone',x,z,0);e.o.m.forEach((m,i)=>{m.visible=!!D.A[i]&&!!D.A[i][0].attributes.position;if(m.visible){m.geometry=D.A[i][0];m.material=D.A[i][1]}});e.t='drt';e.drt=k;e.v=v;e.hw=D.hw;e.hl=D.hl;e.done=1;e.rot=0;e.gy=0;return e}
/* sirene: ambulans naik turun, pemadam dua nada, pejabat tet tot wut wut */
let srT=0,srN=0;
/* nada yang ditahan sampai hampir habis, biar sirenenya bertenaga */
function nadaS(f,d,ty,v,f2,at,o){if(!AC||!S.snd)return;const t=at||AC.currentTime,q=AC.createOscillator(),g=AC.createGain(),l=AC.createBiquadFilter();q.type=ty;l.type='lowpass';l.frequency.value=3400;q.frequency.setValueAtTime(f,t);if(f2)q.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.setValueAtTime(v,t+d*.82);g.gain.linearRampToValueAtTime(0,t+d);q.connect(l);l.connect(g);g.connect(o||FG);q.start(t);q.stop(t+d+.02)}
function sirene(j,dz,dt,px=0){const c=Math.sin(T*22)>0;LPA().color.setScalar(c?1.25:.22);LPB().color.setScalar(c?.22:1.25);if((srT-=dt)>0)return;const jk=cl(1.3/(1+Math.abs(dz)/12),.1,1.15),k=jk*1.5,p=lerp(.91,1.07,halus((dz+9)/18)),at=AC?AC.currentTime:0,o=sisiB(cl(px*.32,-.8,.8)*Math.min(1,jk));srN++;kalahSirene(Math.min(1,jk));
 if(j==='ambulans'){nadaS(610*p,.38,'sawtooth',.13*k,1300*p,0,o);nadaS(1300*p,.38,'sawtooth',.12*k,620*p,at+.37,o);srT=.74}
 else if(j==='damkar'){nadaS(392*p,.5,'sawtooth',.16*k,392*p,0,o);tone(196*p,.5,'square',.06*k);nadaS(523*p,.5,'sawtooth',.16*k,523*p,at+.43,o);tone(262*p,.5,'square',.06*k,0,at+.43);if(srN%2)tone(1760,.16,'triangle',.1*k);srT=.86}
 else{tone(932*p,.12,'square',.13*k,0,0,o);tone(659*p,.14,'square',.14*k,0,at+.16,o);for(const i of [0,1])nadaS(380*p,.19,'sawtooth',.17*k,1350*p,at+.38+i*.23,o);srT=1.02;if(dz<34&&dz>-26)pop(srN%2?'Tet tot!':'Wut wut!',srN%2?'#ff6a5c':'#7db4ff',2.6,25)}}
const RMB={ambulans:['ambulans'],damkar:['damkar'],pejabat:['patwal','patwal','sedan','suv','suv']},JRK={ambulans:0,damkar:0,pejabat:7.4};
const minta=(j,n,mk)=>({c:'jalan',n,get len(){return run.c==='bus'?112:76},s:j,
 mulai(t){const bus=run.c==='bus';t.sd=Math.abs(P.x)>.3?Math.sign(P.x):R()<.5?-1:1;t.x=t.sd*(bus?2.2:1.5);t.k=t.k;t.E=[];t.p={x:t.x,z:P.z,n:bus?9:8,d:bus?5.2:4.4,t:T,l:99,s:bus?1.7:1.35,b:1};run.pn.push(t.p);srT=0;srN=0;awas(n+' Ke '+(t.sd>0?'kiri!':'kanan!'));awT=3},
 up(t,dt){const bus=run.c==='bus',R_=RMB[j];t.p.z=Math.floor(P.z/t.p.d)*t.p.d+t.p.d;const dk=t.E[0]?t.E.reduce((m,e)=>Math.abs(e.z-P.z)<Math.abs(m)?e.z-P.z:m,99):58-t.t*16;sirene(j,dk,dt,t.x-P.x);
  if(!t.ada&&t.t>1.75){t.ada=1;const v=run.V+(bus?17:14);let z=P.z+(bus?25:17);R_.forEach((k,i)=>{t.E.push(kirim(k,t.x+(k==='patwal'?(i?.55:-.55):0),z,v));z+=k==='patwal'?(i?6:.4):JRK[j]})}
  for(const e of t.E){for(const q of E)if(q!==e&&!q.drt&&!q.minggir&&!q.hit&&q.t!=='kopi'&&Math.abs(q.x-e.x)<e.hw+(q.hw||.4)+.3&&e.z-q.z>-1&&e.z-q.z<16){q.minggir=1;q.done=1;q.vx=(q.x>=e.x?1:-1)*rnd(6,9);q.vy=0}
   if(!t.kena&&Math.abs(e.x-P.x)<e.hw+run.M.hw-.12&&Math.abs(e.z-P.z)<e.hl+run.M.hl-.2){t.kena=1;t.gagal=1;run.nabrak++;run.kombo=0;run.skor=Math.max(0,run.skor-300);P.stun=.55;P.v*=.4;P.kebal=1.4;P.tx=cl(-t.sd*(bus?1.6:1.4),-run.M.b,run.M.b);fx.hit();goyang=RM?0:.3;try{navigator.vibrate?.([50,50,50])}catch{}pop(mk+' -300','#ff8a7d',2.2,26)}}
  if(t.ada&&t.E.every(e=>e.z<P.z-(bus?16:11))){if(!t.usai){t.usai=1;run.pn=run.pn.filter(p=>p!==t.p)}}else if(!t.ada||!t.usai)return 0;
  /* nebeng: jalan di belakangnya kosong, buntutin biar ikut kencang */
  if(diJalan()&&t.usai&&!t.gagal){const e=t.E.reduce((m,e)=>e.z>m.z?e:m);t.nbT=(t.nbT||0)+dt;const lm=t.nbT<4.6;for(const q of t.E)q.v=lm?run.V*1.3+1.5:run.V+(bus?17:14);if(lm&&Math.abs(P.x-e.x)<(bus?1.5:1.2)&&P.z-e.z<46){if(!t.nbg){t.nbg=1;run.skor+=300;pop('Nebeng! +300','#8ff0b4',3,29);setTimeout(()=>omong('nebeng',null,0),150)}run.gas=Math.max(run.gas||0,.35);run.skor+=Math.round(dt*120)}}
  return t.E.every(e=>e.z<P.z-46)?1:0}});
TG.ambulans=minta('ambulans','Ambulans!','Jangan halangin ambulans!');
TG.damkar=minta('damkar','Pemadam lewat!','Pemadam kehalang!');
TG.pejabat=minta('pejabat','Pejabat lewat!','Diklakson pengawal!');
const DRR=['pejabat','ambulans','damkar'];
