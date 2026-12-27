"use strict";
/* ================= data ================= */
const MODE={
 krl:{n:'KRL',c:'#d5261f',full:'KRL Commuter Line'},
 mrt:{n:'MRT',c:'#174a9c',full:'MRT Jakarta'},
 lrt:{n:'LRT',c:'#b3176a',full:'LRT'},
 tj:{n:'TJ',c:'#0b7285',full:'TransJakarta'},
 jak:{n:'JAK',c:'#c25400',full:'JakLingko'},
 akt:{n:'AKT',c:'#23713a',full:'Angkot'}
};
const HOME={bekasi:'Bekasi',depok:'Depok',bogor:'Bogor',tangerang:'Tangerang'};
const OFFICE={scbd:'SCBD',kuningan:'Kuningan',simatupang:'TB Simatupang',thamrin:'Thamrin',pluit:'Pluit',pik:'PIK',gading:'Kelapa Gading'};
/* [moda, turun di, menit, ongkos, arah MRT: u=utara s=selatan] */
const RT={
 bekasi:{
  scbd:[['akt','Bekasi Barat',12,5000],['lrt','Dukuh Atas',44,17000],['mrt','Istora',7,5000,'s']],
  kuningan:[['akt','Bekasi Barat',12,5000],['lrt','Rasuna Said',38,15000],['tj','Patra Kuningan',10,3500]],
  simatupang:[['krl','Sudirman',46,4000],['mrt','Fatmawati',22,11000,'s'],['jak','TB Simatupang',12,0]],
  thamrin:[['akt','Stasiun Bekasi',12,5000],['krl','Sudirman',46,4000],['tj','M.H. Thamrin',12,3500]],
  pluit:[['lrt','Cikoko',28,12000],['tj','Pluit',58,3500],['jak','Muara Karang',12,0]],
  pik:[['akt','Stasiun Bekasi',12,5000],['krl','Gondangdia',50,4000],['tj','PIK',42,3500]],
  gading:[['krl','Manggarai',33,3000],['lrt','Boulevard Utara',24,5000],['jak','Kelapa Gading',10,0]]},
 depok:{
  scbd:[['akt','Stasiun Depok',12,5000],['krl','Sudirman',40,4000],['mrt','Istora',7,5000,'s']],
  kuningan:[['krl','Cawang',27,3000],['lrt','Kuningan',8,7000],['jak','Mega Kuningan',10,0]],
  simatupang:[['krl','Tanjung Barat',16,3000],['tj','Cilandak',24,3500],['jak','TB Simatupang',10,0]],
  thamrin:[['akt','Sawangan',12,5000],['tj','Lebak Bulus',48,3500],['mrt','Bundaran HI',30,14000,'u']],
  pluit:[['krl','Cawang',27,3000],['tj','Pluit',58,3500],['jak','Muara Karang',12,0]],
  pik:[['akt','Stasiun Depok',12,5000],['krl','Gondangdia',42,4000],['tj','PIK',42,3500]],
  gading:[['krl','Manggarai',32,3000],['lrt','Boulevard Utara',24,5000],['jak','Kelapa Gading',10,0]]},
 bogor:{
  scbd:[['akt','Botani Square',14,5000],['tj','Blok M',74,3500],['mrt','Istora',8,4000,'u']],
  kuningan:[['akt','Stasiun Bogor',14,5000],['krl','Cawang',62,5000],['lrt','Kuningan',8,7000]],
  simatupang:[['akt','Stasiun Bogor',14,5000],['krl','Tanjung Barat',50,5000],['tj','Cilandak',24,3500]],
  thamrin:[['akt','Stasiun Bogor',14,5000],['krl','Sudirman',80,6000],['tj','M.H. Thamrin',12,3500]],
  pluit:[['krl','Cawang',62,5000],['tj','Pluit',58,3500],['jak','Muara Karang',12,0]],
  pik:[['akt','Stasiun Bogor',14,5000],['krl','Gondangdia',82,6000],['tj','PIK',42,3500]],
  gading:[['akt','Stasiun Bogor',14,5000],['krl','Manggarai',70,5000],['lrt','Boulevard Utara',24,5000],['jak','Kelapa Gading',10,0]]},
 tangerang:{
  scbd:[['akt','Stasiun Tangerang',12,5000],['krl','Sudirman',56,4000],['mrt','Istora',7,5000,'s']],
  kuningan:[['krl','Sudirman',56,4000],['lrt','Rasuna Said',6,5000],['jak','Mega Kuningan',10,0]],
  simatupang:[['krl','Sudirman',56,4000],['mrt','Fatmawati',22,11000,'s'],['jak','TB Simatupang',12,0]],
  thamrin:[['akt','Stasiun Tangerang',12,5000],['krl','Sudirman',56,4000],['tj','M.H. Thamrin',12,3500]],
  pluit:[['krl','Grogol',28,3000],['tj','Pluit',28,3500],['jak','Muara Karang',12,0]],
  pik:[['krl','Grogol',28,3000],['tj','Pluit',28,3500],['jak','PIK',22,0]],
  gading:[['akt','Stasiun Tangerang',12,5000],['krl','Manggarai',63,4000],['lrt','Boulevard Utara',24,5000],['jak','Kelapa Gading',10,0]]}
};
const AKTC={bekasi:'#e2662a',depok:'#2f8fd0',bogor:'#2f9e4b',tangerang:'#c93a5b'};
const AKTT={bekasi:'Angkot',depok:'Angkot',bogor:'Angkot',tangerang:'Angkot'};
const WHO=[
 {n:'Raka',k:'raka',ms:'b_misi1',sm:'b_sampai1',t:'Anak magang. Telat sekali, chat HRD.'},
 {n:'Sari',k:'sari',ms:'j_misi2',sm:'j_sampai2',t:'Admin finance. Jam 9 kurang 1 itu masih pagi.'},
 {n:'Bimo',k:'bimo',ms:'j_misi3',sm:'j_sampai1',t:'Anak IT. Meeting pagi itu bug.'},
 {n:'Tasya',k:'tasya',ms:'b_misi2',sm:'b_sampai2',t:'Anak agensi. Tidur jam 3, absen jam 9.'},
 {n:'Pak Joko',k:'joko',ms:'j_misi1',sm:'j_sampai1',t:'Komuter 22 tahun. Hafal semua pintu.'}
];
const R=Math.random,rnd=(a,b)=>a+R()*(b-a),pick=a=>a[R()*a.length|0],cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const TAU=Math.PI*2;
const rp=n=>(n<0?'-':'')+'Rp'+Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+$)/g,'.');
const jam=m=>{m=Math.floor(m);return String(m/60|0).padStart(2,'0')+'.'+String(m%60).padStart(2,'0')};
/* ================= simpanan ================= */
/* kolom lama (uang, it, cap, ...) dari versi pertama tetap ikut tersimpan */
const DEF={v:1,rev:0,rek:{},main:0,who:0,snd:1,o:'bekasi',d:'scbd'};
let S=structuredClone(DEF),DB=null,dbReady=false,dbT=0;
const KEY='kejar-absen';
function load(){try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(j&&j.v)S={...structuredClone(DEF),...j}}catch{}}
function save(){S.rev=(S.rev|0)+1;try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}if(DB&&dbReady){clearTimeout(dbT);dbT=setTimeout(()=>{DB.set(JSON.parse(JSON.stringify(S))).catch(()=>{})},900)}}
async function cloud(){
 try{
  if(!window.claude?.use)return;
  const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;
  const id=await user.id();if(!id)return;
  const doc=db.doc('data/users/'+id+'/save'),s=await doc.get();
  if(s.metadata?.fromCache)return;
  DB=doc;dbReady=true;
  if(s.exists){const j=JSON.parse(JSON.stringify(s.data()));if(j&&j.v&&(j.rev|0)>(S.rev|0)){S={...structuredClone(DEF),...j};try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}if(st==='home')beranda()}else if((S.rev|0)>(j.rev|0))save()}
  else if(S.rev)save();
 }catch{}
}
/* ================= suara ================= */
let AC=null,MG,FG,nb,mTimer=0,mStep=0,mNext=0,mSong='home',mCepat=0;
/* Di iPhone, suara web ikut mati saat HP mode senyap. Sesi "playback" dan audio hening
   yang diputar dari ketukan membuat suara game tetap keluar. */
let HN=null,RB=null,EN=null;
function hening(){
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
 try{
  if(!HN){const n=4000,b=new DataView(new ArrayBuffer(44+n)),w=(o,t)=>[...t].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');b.setUint32(4,36+n,true);w(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,8000,true);b.setUint32(28,8000,true);b.setUint16(32,1,true);b.setUint16(34,8,true);w(36,'data');b.setUint32(40,n,true);for(let k=0;k<n;k++)b.setUint8(44+k,128);HN=new Audio(URL.createObjectURL(new Blob([b.buffer],{type:'audio/wav'})));HN.loop=true;HN.setAttribute('playsinline','')}
  if(HN.paused)HN.play().catch(()=>{});
 }catch{}
}
function au(ringan){
 if(!S.snd)return;
 try{
  if(!ringan)hening();
  if(!AC){
   AC=new(window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();FG=AC.createGain();MG.gain.value=.62;FG.gain.value=1.15;
   const hp=AC.createBiquadFilter(),cp=AC.createDynamicsCompressor(),up=AC.createGain(),lim=AC.createDynamicsCompressor(),out=AC.createGain();hp.type='highpass';hp.frequency.value=105;cp.threshold.value=-26;cp.ratio.value=4;cp.attack.value=.004;cp.release.value=.16;up.gain.value=1.9;lim.threshold.value=-7;lim.ratio.value=20;lim.knee.value=2;lim.attack.value=.001;lim.release.value=.08;out.gain.value=.82;
   MG.connect(hp);FG.connect(hp);hp.connect(cp);cp.connect(up);up.connect(lim);lim.connect(out);out.connect(AC.destination);window.__lim=out;
   nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;
   /* gemuruh rel dan mesin, dinyalakan lewat laju() */
   const ns=AC.createBufferSource(),nf=AC.createBiquadFilter(),ng=AC.createGain();ns.buffer=nb;ns.loop=true;nf.type='bandpass';nf.Q.value=.7;ng.gain.value=0;ns.connect(nf);nf.connect(ng);ng.connect(FG);ns.start();RB={f:nf,g:ng};
   const o1=AC.createOscillator(),o2=AC.createOscillator(),ef=AC.createBiquadFilter(),eg=AC.createGain();o1.type='sawtooth';o2.type='square';ef.type='lowpass';ef.frequency.value=950;eg.gain.value=0;o1.connect(ef);o2.connect(ef);ef.connect(eg);eg.connect(FG);o1.start();o2.start();EN={a:o1,b:o2,g:eg};
   mNext=AC.currentTime+.1;mTimer=setInterval(seq,70);
  }
  if(AC.state!=='running')AC.resume().catch(()=>{});
 }catch{AC=null}
}
function diam(){if(HN)HN.pause();if(AC)AC.suspend().catch(()=>{})}
/* rel: 0..1 keras gemuruh, fc: warna suaranya; mesin: nada dasar mesin atau 0 */
let lj='';
function laju(rel,fc=500,mesin=0,kuat=.05){if(!AC||!RB)return;const k=[rel.toFixed(2),fc|0,mesin|0].join();if(k===lj)return;lj=k;const t=AC.currentTime;RB.g.gain.setTargetAtTime(rel,t,.12);RB.f.frequency.setTargetAtTime(fc,t,.12);EN.g.gain.setTargetAtTime(mesin?kuat:0,t,.1);if(mesin){EN.a.frequency.setTargetAtTime(mesin,t,.09);EN.b.frequency.setTargetAtTime(mesin*1.505,t,.09)}}
function jegleg(v=1){if(!AC)return;const t=AC.currentTime;[0,.13].forEach((d,i)=>{hiss(.05,.42*v,1500-i*250,t+d);hiss(.09,.5*v,420,t+d);tone(190,.08,'triangle',.3*v,80,t+d)})}
function tone(f,d,ty='square',v=.1,f2=0,at=0,out){if(!AC||!S.snd)return;const t=at||AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(out||FG);o.start(t);o.stop(t+d+.02)}
function hiss(d,v,fc,at=0,out,ty='bandpass'){if(!AC||!S.snd)return;const t=at||AC.currentTime,s=AC.createBufferSource(),g=AC.createGain(),b=AC.createBiquadFilter();s.buffer=nb;b.type=ty;b.frequency.value=fc;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(g);g.connect(out||FG);s.start(t);s.stop(t+d)}
const fx={
 coin(){tone(990,.07,'square',.06);tone(1480,.12,'square',.05,0,AC?AC.currentTime+.06:0)},
 jump(){tone(260,.16,'triangle',.2,620)},
 land(){hiss(.09,.18,300)},
 hit(){tone(190,.28,'sawtooth',.16,60);hiss(.2,.3,700)},
 good(){[523,659,784,1047].forEach((f,i)=>tone(f,.13,'triangle',.16,0,AC?AC.currentTime+i*.06:0))},
 ok(){tone(587,.1,'triangle',.15);tone(784,.14,'triangle',.14,0,AC?AC.currentTime+.08:0)},
 bad(){tone(311,.18,'square',.09);tone(233,.3,'square',.09,0,AC?AC.currentTime+.15:0)},
 tap(){tone(720,.05,'triangle',.12)},
 whoosh(){hiss(.18,.16,1500)},
 horn(){tone(392,.22,'sawtooth',.07);tone(494,.22,'sawtooth',.07)},
 doors(){[880,698,880,698].forEach((f,i)=>tone(f,.16,'sine',.12,0,AC?AC.currentTime+i*.17:0))},
 stamp(){hiss(.09,.5,240,0,0,'lowpass');tone(120,.12,'sine',.4,50)}
};
/* musik asli: ketukan kendang, bas, melodi pentatonik */
const N=(r,s)=>r*Math.pow(2,s/12);
const SONG={
 home:{b:104,r:110,ch:[0,0,5,7],ld:[12,null,15,17,null,19,17,15,12,null,10,12,null,null,7,null, 12,null,15,17,19,null,22,19,17,null,15,17,15,12,null,null]},
 van:{b:126,r:123.5,ch:[0,5,0,7],ld:[12,12,null,15,null,17,15,null,19,null,17,15,12,null,10,null, 7,null,10,12,null,15,12,null,17,15,12,null,10,12,null,null]},
 tj:{b:134,r:98,ch:[0,0,3,5],ld:[19,null,17,15,null,12,15,null,17,null,19,22,null,19,17,null, 24,null,22,19,null,17,19,null,15,17,15,12,null,10,12,null]},
 krl:{b:116,r:110,ch:[0,3,5,7],ld:[15,null,12,null,15,17,null,12,null,10,12,null,7,null,null,null, 15,null,17,null,19,17,null,15,null,12,10,null,12,null,null,null]},
 mrt:{b:112,r:130.8,ch:[0,7,5,5],ld:[12,null,null,19,null,null,17,null,15,null,null,12,null,null,10,null, 12,null,null,19,null,null,22,null,24,null,null,19,null,null,17,null]},
 lrt:{b:96,r:116.5,ch:[0,5,3,7],ld:[19,null,null,17,15,null,17,null,null,12,null,null,15,null,null,null, 17,null,null,19,22,null,19,null,null,17,15,null,12,null,null,null]}
};
function seq(){
 if(!AC||!S.snd||document.hidden||tirai){if(AC)mNext=AC.currentTime+.1;return}
 const s=SONG[mSong]||SONG.home,q4=60/s.b/4/(mCepat?1.18:1);
 while(mNext<AC.currentTime+.22){
  const i=mStep%16,bar=(mStep/16|0),ch=s.ch[bar%4],t=mNext+(i%2?q4*.12:0);
  if(i===6||i===8||i===14){tone(240,.17,'sine',.55,92,t,MG);hiss(.025,.2,900,t,MG)}
  if(i===0||i===10){tone(170,.2,'sine',.55,70,t,MG);hiss(.03,.22,500,t,MG)}
  if(i===4||i===12||i===3)hiss(.05,.24,1900,t,MG);
  if(i%2===0)hiss(.03,.07,7500,t,MG,'highpass');
  if([0,3,6,8,11,14].includes(i)){const f=N(s.r,ch+(i===6||i===14?7:i===11?12:0));tone(f,.18,'triangle',.3,0,t,MG);tone(f*2,.12,'square',.045,0,t,MG)}
  if(i===4||i===12)[0,3,7].forEach(q=>tone(N(s.r*2,ch+q),.1,'square',.045,0,t,MG));
  const l=s.ld[mStep%32];if(l!=null&&(bar%8<6)){const f=N(s.r*2,l);tone(f,.24,'triangle',.26,0,t,MG);tone(f*2,.16,'square',.035,0,t,MG)}
  mStep++;mNext+=q4;
 }
}
